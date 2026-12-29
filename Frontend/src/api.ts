/**
 * Typed HTTP client for the HoneyHive Home-Baker FastAPI backend.
 *
 * Uses VITE_API_URL (defaulting to http://localhost:8000) and surfaces all
 * network, validation, and multi-agent workflow errors explicitly.
 */

const rawBaseUrl = (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:8000";
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export type ExtractionStatus = "EXTRACTED" | "PARTIAL_OR_UNREADABLE";

export interface ExtractLabelResponse {
  ingredient_name: string;
  brand_name: string;
  ingredients_text: string;
  confirmed_allergens: string[];
  precautionary_statements: string[];
  missing_evidence: string[];
  extraction_status: ExtractionStatus;
  model_used: string;
  review_status: string;
}

export interface EquipmentPayload {
  name: string;
  usage?: string;
  allergens?: string[];
  exposureKnown?: boolean | null;
  lastCleaned?: string;
  notes?: string;
}

export interface AssessRequestPayload {
  ingredient_name: string;
  brand_name: string;
  ingredients_text: string;
  confirmed_allergens: string[];
  precautionary_statements: string[];
  recipe_name: string;
  existing_recipe_allergens: string[];
  customer_name: string | null;
  customer_allergens_to_avoid: string[];
  customer_precautionary_rule: string | null;
  selected_equipment: (string | EquipmentPayload)[];
  cleaning_status: string;
}

export type BakerRiskLevel =
  | "HIGH_CONCERN"
  | "REVIEW_REQUIRED"
  | "INSUFFICIENT_EVIDENCE"
  | "NO_CONFLICTS_DETECTED";

export interface BakerSummary {
  risk_level: BakerRiskLevel;
  headline: string;
  plain_language_summary: string;
  ingredient: string;
  recipe_name: string;
  confirmed_allergens: string[];
  all_recipe_confirmed_allergens: string[];
  precautionary_statements: string[];
  newly_introduced_allergens: string[];
  customer_conflicts: {
    customer_name: string | null;
    confirmed_matches: string[];
    precautionary_matches: string[];
    equipment_matches: string[];
    precautionary_rule: string | null;
    summary: string;
  };
  cross_contact_summary: {
    selected_equipment: string[];
    cleaning_status: string;
    risk_level: "HIGH" | "MEDIUM" | "LOW" | "UNKNOWN";
    explanation: string;
  };
  missing_evidence: string[];
  uncertainties: string[];
  recommended_next_steps: string[];
  human_decision_required: boolean;
  safety_notice: string;
}

export interface AgentOutputEnvelope {
  execution_status?: string;
  agent_name?: string;
  error?: string;
  review_status?: string;
  result?: Record<string, unknown>;
}

export interface ValidationReport {
  status?: string;
  error?: string;
  reference_validation?: Record<string, unknown>;
  coverage_validation?: Record<string, unknown>;
  review_status?: string;
}

export interface ExecutionLogEntry {
  node?: string;
  status?: string;
  duration_seconds?: number;
  target?: string;
  requested_agents?: string[];
  [key: string]: unknown;
}

export interface AgentTrace {
  mapped_case: Record<string, unknown>;
  final_report: Record<string, unknown>;
  agent1_output: AgentOutputEnvelope | null;
  agent2_output: AgentOutputEnvelope | null;
  agent3_output: AgentOutputEnvelope | null;
  validation_reports: Record<string, ValidationReport | null | undefined>;
  validation_history: Record<string, unknown>[];
  evidence_validation_status: string;
  unresolved_validation_issues: Record<string, unknown>[];
  recheck_count: number;
  execution_log: ExecutionLogEntry[];
  errors: string[];
}

export interface AssessResponse {
  case_id: string;
  workflow_status: string;
  review_status: string;
  production_release_authorized: boolean;
  baker_summary: BakerSummary;
  agent_trace: AgentTrace;
}

export class ApiError extends Error {
  status: number;
  responseBody?: Partial<AssessResponse> & { detail?: unknown };

  constructor(
    message: string,
    status: number,
    responseBody?: Partial<AssessResponse> & { detail?: unknown },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.responseBody = responseBody;
  }
}

function extractErrorMessage(
  status: number,
  body: Record<string, unknown> | null,
  fallback: string,
): string {
  if (body) {
    if (typeof body.detail === "string" && body.detail.trim()) {
      return body.detail.trim();
    }
    if (Array.isArray(body.detail) && body.detail.length > 0) {
      const messages = body.detail
        .map((item) => {
          if (typeof item === "object" && item !== null && "msg" in item) {
            return String((item as { msg: unknown }).msg);
          }
          return String(item);
        })
        .filter(Boolean);
      if (messages.length > 0) return messages.join("; ");
    }
    const trace = body.agent_trace as AgentTrace | undefined;
    if (trace?.errors?.length) {
      return `Multi-agent verification failed: ${trace.errors.join("; ")}`;
    }
    const summary = body.baker_summary as BakerSummary | undefined;
    if (summary?.headline) {
      return summary.headline;
    }
  }
  return `${fallback} (HTTP ${status})`;
}

async function parseJsonSafely(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const parsed = await response.json();
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * Upload a package label photo to POST /api/extract-label and return extracted
 * ingredient and allergen fields along with any explicit missing_evidence warnings.
 */
export async function extractLabel(
  file: File,
  signal?: AbortSignal,
): Promise<ExtractLabelResponse> {
  const formData = new FormData();
  formData.append("file", file);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/extract-label`, {
      method: "POST",
      body: formData,
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ApiError(
      `Could not connect to the HoneyHive backend at ${API_BASE_URL}. Make sure the FastAPI server is running.`,
      0,
    );
  }

  const body = await parseJsonSafely(response);
  if (!response.ok || !body) {
    throw new ApiError(
      extractErrorMessage(response.status, body, "Label extraction failed"),
      response.status,
      body ?? undefined,
    );
  }

  return body as unknown as ExtractLabelResponse;
}

/**
 * Submit home-baker assessment inputs to POST /api/assess to run the
 * multi-agent LangGraph verification workflow.
 */
export async function runAssessment(
  payload: AssessRequestPayload,
  signal?: AbortSignal,
): Promise<AssessResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/assess`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ApiError(
      `Could not connect to the HoneyHive backend at ${API_BASE_URL}. Make sure the FastAPI server is running.`,
      0,
    );
  }

  const body = await parseJsonSafely(response);
  if (!response.ok || !body) {
    throw new ApiError(
      extractErrorMessage(response.status, body, "Allergen assessment failed"),
      response.status,
      body ?? undefined,
    );
  }

  const result = body as unknown as AssessResponse;
  if (result.workflow_status !== "COMPLETED") {
    throw new ApiError(
      result.agent_trace?.errors?.join("; ") ||
        "The multi-agent verification workflow did not complete cleanly.",
      response.status,
      result,
    );
  }

  return result;
}
