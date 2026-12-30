import { EquipmentLibrary } from "./EquipmentLibrary";
import { defaultEquipment, type EquipmentRecord } from "./equipment-data";
import { CustomerPicker, SearchableDropdown } from "./CustomerPicker";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CustomersLibrary, IngredientsLibrary, RecipesLibrary } from "./LibraryPages";
import {
  defaultCustomers,
  defaultIngredients,
  defaultRecipes,
  type CustomerRecord,
  type IngredientRecord,
  type RecipeRecord,
} from "./library-data";
import {
  ApiError,
  extractLabel,
  runAssessment,
  type AgentTrace,
  type AssessRequestPayload,
  type AssessResponse,
  type EquipmentPayload,
} from "./api";
import {
  STORAGE_KEYS,
  clearAllDemoStorage,
  loadListFromStorage,
  saveListToStorage,
} from "./storage";

type IconName =
  | "home"
  | "check"
  | "book"
  | "ingredient"
  | "history"
  | "equipment"
  | "settings"
  | "help"
  | "arrow"
  | "swap"
  | "replace"
  | "recipe"
  | "alert"
  | "search"
  | "chevron"
  | "upload"
  | "back"
  | "shield"
  | "clock"
  | "close"
  | "menu"
  | "profile";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9" />
        <path d="M9 20v-6h6v6" />
      </>
    ),
    check: (
      <>
        <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    book: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
      </>
    ),
    ingredient: (
      <>
        <path d="M8 3h8" />
        <path d="M9 3v4l-3 4v9h12v-9l-3-4V3" />
        <path d="M6 13h12" />
      </>
    ),
    history: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    equipment: (
      <>
        <path d="M3 11h18" />
        <path d="M3 11c0 5 4 9 9 9s9-4 9-9" />
        <path d="M9 21h6" />
        <path d="m14 11 5-8" />
        <path d="m17 2 4 2" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.7 9a2.5 2.5 0 1 1 3.8 2.1c-1 .6-1.5 1.1-1.5 2.4" />
        <path d="M12 17h.01" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    swap: (
      <>
        <path d="M4 7h13" />
        <path d="m14 4 3 3-3 3" />
        <path d="M20 17H7" />
        <path d="m10 14-3 3 3 3" />
      </>
    ),
    replace: (
      <>
        <path d="M4 7h10" />
        <path d="m11 4 3 3-3 3" />
        <path d="M20 17H10" />
        <path d="m13 14-3 3 3 3" />
        <circle cx="18" cy="7" r="2" />
        <circle cx="6" cy="17" r="2" />
      </>
    ),
    recipe: (
      <>
        <path d="M6 3h12v18H6z" />
        <path d="M9 7h6M9 11h6M9 15h4" />
      </>
    ),
    alert: (
      <>
        <path d="M10.3 3.8 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
    upload: (
      <>
        <path d="M12 16V4" />
        <path d="m7 9 5-5 5 5" />
        <path d="M5 20h14" />
      </>
    ),
    back: (
      <>
        <path d="M19 12H5" />
        <path d="m10 17-5-5 5-5" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 4 6v5c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6l-8-3Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12" />
        <path d="M18 6 6 18" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

const navItems: { label: string; icon: IconName }[] = [
  { label: "Home", icon: "home" },
  { label: "Check Allergens", icon: "check" },
  { label: "My Recipes", icon: "book" },
  { label: "Ingredients", icon: "ingredient" },
  { label: "History", icon: "history" },
];

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo">
      <div className="logo-mark" aria-hidden="true">
        <span>H</span>
      </div>
      {!compact && (
        <div>
          <strong>HoneyHive</strong>
          <small>Every ingredient matters.</small>
        </div>
      )}
    </div>
  );
}

function Status({
  children,
  type = "warning",
}: {
  children: ReactNode;
  type?: "warning" | "info" | "success";
}) {
  return (
    <span className={`status status-${type}`}>
      <span aria-hidden="true" />
      {children}
    </span>
  );
}

function Sidebar({ active, onNavigate }: { active: string; onNavigate: (v: string) => void }) {
  return (
    <aside className="sidebar">
      <Logo />
      <nav aria-label="Main navigation">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={active === item.label ? "active" : ""}
            onClick={() => onNavigate(item.label)}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-secondary">
        {[
          ["My Customers", "profile"],
          ["Kitchen Equipment", "equipment"],
          ["Help & Support", "help"],
        ].map(([label, icon]) => (
          <button key={label} onClick={() => onNavigate(label)}>
            <Icon name={icon as IconName} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div className="profile">
        <div className="avatar">NA</div>
        <div>
          <strong>Nimali’s Bakes</strong>
          <span>Home bakery</span>
        </div>
        <Icon name="chevron" size={16} />
      </div>
    </aside>
  );
}

function MobileHeader({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="mobile-header">
      <Logo />
      <button className="icon-button" aria-label="Open navigation menu" onClick={onMenu}>
        <Icon name="menu" />
      </button>
    </header>
  );
}

function MobileNav({ active, onNavigate }: { active: string; onNavigate: (v: string) => void }) {
  return (
    <nav className="mobile-nav" aria-label="Main navigation">
      {navItems.map((item) => (
        <button
          key={item.label}
          className={active === item.label ? "active" : ""}
          onClick={() => onNavigate(item.label)}
        >
          <Icon name={item.icon} />
          <span>{item.label === "Check Allergens" ? "Check" : item.label.replace("My ", "")}</span>
        </button>
      ))}
    </nav>
  );
}

function SafetyNotice() {
  return (
    <div className="safety-notice">
      <Icon name="shield" />
      <p>
        <strong>Safety reminder.</strong> HoneyHive helps identify potential allergen risks. Always
        review original labels and kitchen practices before preparing products for customers. It
        does not certify that a product is safe or allergen-free.
      </p>
    </div>
  );
}

type FlowType = "brand" | "replace" | "recipe";
type RiskStatus =
  | "Review required"
  | "On hold — evidence missing"
  | "Review completed"
  | "Change rejected";
type Scenario = {
  type: FlowType;
  title: string;
  short: string;
  instruction: string;
  original: string;
  originalBrand: string;
  candidate: string;
  candidateBrand: string;
  originalStatement: string;
  candidateStatement: string;
  confirmed: string[];
  introduced: string[];
  precautionary: string[];
  affected: string[];
  customerAvoid: string;
  crossContact: string[];
  missing: string[];
  evidence: { source: string; excerpt: string }[];
};
type Assessment = {
  id: string;
  type: FlowType;
  trigger: string;
  original: string;
  candidate: string;
  affected: string[];
  confirmed: string[];
  precautionary: string[];
  crossContact: string[];
  missing: string[];
  conflict: string;
  decision: string;
  notes: string;
  status: RiskStatus;
  timestamp: string;
};

const scenarios: Record<FlowType, Scenario> = {
  brand: {
    type: "brand",
    title: "Change Ingredient Brand",
    short: "Compare two brands of the same ingredient",
    instruction: "Choose your current brand and the new brand you are considering.",
    original: "Semi-Sweet Chocolate Chips",
    originalBrand: "Ceylon Choice",
    candidate: "Dark Chocolate Chips",
    candidateBrand: "BakeWell",
    originalStatement: "Contains milk. May contain soy.",
    candidateStatement: "Contains milk and hazelnuts. May contain other tree nuts.",
    confirmed: ["Milk", "Hazelnuts"],
    introduced: ["Hazelnuts"],
    precautionary: ["Other tree nuts"],
    affected: ["Chocolate Chip Cookies"],
    customerAvoid: "Hazelnuts, tree nuts",
    crossContact: ["Stand mixer and bowls also used for nut products"],
    missing: ["Stand mixer cleaning method is not recorded"],
    evidence: [
      {
        source: "BakeWell package label",
        excerpt: "Contains milk and hazelnuts. May contain other tree nuts.",
      },
      { source: "Saved Ceylon Choice label", excerpt: "Contains milk. May contain soy." },
    ],
  },
  replace: {
    type: "replace",
    title: "Replace an Ingredient",
    short: "Check a different ingredient substitute",
    instruction: "Choose the ingredient you want to remove and the substitute you plan to use.",
    original: "Unsalted Butter",
    originalBrand: "Highland Dairy",
    candidate: "Baking Margarine",
    candidateBrand: "SunSpread",
    originalStatement: "Contains milk.",
    candidateStatement: "Contains soy. May contain peanuts.",
    confirmed: ["Soy"],
    introduced: ["Soy"],
    precautionary: ["Peanuts"],
    affected: ["Butter Cake", "Vanilla Cupcakes"],
    customerAvoid: "Soy",
    crossContact: ["Spatulas are shared with peanut-containing bakes"],
    missing: ["Supplier statement does not explain the peanut precaution"],
    evidence: [
      { source: "SunSpread package label", excerpt: "Contains soy. May contain peanuts." },
      { source: "Highland Dairy saved label", excerpt: "Ingredients: cream, salt. Contains milk." },
    ],
  },
  recipe: {
    type: "recipe",
    title: "Check a New Recipe",
    short: "Review a new recipe before adding it",
    instruction: "Enter a recipe name and the main packaged ingredient you want to verify.",
    original: "",
    originalBrand: "",
    candidate: "Roasted Cashew Paste",
    candidateBrand: "Island Pantry",
    originalStatement: "Not applicable — new recipe",
    candidateStatement: "Contains cashews. May contain peanuts and almonds.",
    confirmed: ["Cashews"],
    introduced: ["Cashews"],
    precautionary: ["Peanuts", "Almonds"],
    affected: ["Cashew Celebration Cake"],
    customerAvoid: "Cashews",
    crossContact: ["Food processor is shared with almond products"],
    missing: ["Cleaning steps for the food processor are incomplete"],
    evidence: [
      {
        source: "Island Pantry package label",
        excerpt: "100% roasted cashews. May contain peanuts and almonds.",
      },
      {
        source: "New recipe entry",
        excerpt: "Cashew Celebration Cake — 180g roasted cashew paste.",
      },
    ],
  },
};

function Dashboard({
  assessments,
  startFlow,
  navigate,
  openAssessment,
  recipeCount,
  ingredientCount,
  customerCount,
  equipmentCount,
  onResetDemoData,
}: {
  assessments: Assessment[];
  startFlow: (t: FlowType) => void;
  navigate: (p: string, item?: string) => void;
  openAssessment: (a: Assessment) => void;
  recipeCount: number;
  ingredientCount: number;
  customerCount: number;
  equipmentCount: number;
  onResetDemoData: () => void;
}) {
  const [resetNotice, setResetNotice] = useState(false);
  const recent = assessments.slice(0, 3);
  const unresolved = assessments.filter(
    (a) => a.status !== "Review completed" && a.status !== "Change rejected",
  );
  return (
    <main className="page dashboard">
      <div className="topbar">
        <span />
        <button className="help-link" onClick={() => navigate("Help & Support")}>
          <Icon name="help" size={18} /> Need help?
        </button>
      </div>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">GOOD MORNING, NIMALI</div>
          <h1>Welcome to HoneyHive</h1>
          <p>Understand ingredient changes and allergen risks before you bake.</p>
          <button className="button primary" onClick={() => startFlow("brand")}>
            <Icon name="check" /> Check Allergen Risks
          </button>
        </div>
        <div className="hero-honeycomb" aria-hidden="true">
          <span className="hex one" />
          <span className="hex two" />
          <span className="hex three" />
          <div className="bee">
            <span className="wing left" />
            <span className="wing right" />
            <span className="bee-body" />
          </div>
        </div>
      </section>
      {unresolved.length > 0 && (
        <section className="finding-card compact-finding">
          <div className="finding-icon">
            <Icon name="alert" />
          </div>
          <div className="finding-content">
            <div className="finding-title-row">
              <div>
                <span>NEEDS YOUR REVIEW</span>
                <h2>
                  {unresolved[0].confirmed.length
                    ? `Allergens to review: ${unresolved[0].confirmed.join(", ")}`
                    : "More information required"}
                </h2>
              </div>
              <Status>{unresolved[0].status}</Status>
            </div>
            <p>
              {unresolved[0].trigger} · {unresolved[0].affected.join(", ")}
            </p>
            <button className="button danger" onClick={() => openAssessment(unresolved[0])}>
              Review assessment
            </button>
          </div>
        </section>
      )}
      <section className="section">
        <div className="section-heading">
          <h2>What would you like to check?</h2>
          <p>Choose the situation that matches the change you are making.</p>
        </div>
        <div className="action-grid">
          {(Object.values(scenarios) as Scenario[]).map((s, i) => (
            <button className="action-card" key={s.type} onClick={() => startFlow(s.type)}>
              <span className="action-icon">
                <Icon name={i === 0 ? "swap" : i === 1 ? "replace" : "recipe"} />
              </span>
              <span>
                <strong>{s.title}</strong>
                <small>{s.short}.</small>
              </span>
              <span className="circle-arrow">
                <Icon name="arrow" size={18} />
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="section-heading inline">
          <div>
            <h2>My Baking Workspace</h2>
            <p>Saved information and assessments.</p>
          </div>
        </div>

        <div className="stat-grid">
          {[
            [String(recipeCount), "Saved Recipes", "book", "My Recipes"],
            [String(ingredientCount), "Saved Ingredients", "ingredient", "Ingredients"],
            [String(customerCount), "Saved Customers", "profile", "My Customers"],
            [String(equipmentCount), "Kitchen Equipment", "equipment", "Kitchen Equipment"],
            [String(unresolved.length), "Findings to Review", "alert", "History"],
            [String(assessments.length), "Saved Assessments", "check", "History"],
          ].map(([v, l, i, p]) => (
            <button
              className={`stat-card ${l === "Findings to Review" ? "needs-review" : ""}`}
              key={l}
              onClick={() => navigate(p)}
            >
              <span className="stat-icon">
                <Icon name={i as IconName} />
              </span>

              <span>
                <strong>{v}</strong>
                <small>{l}</small>
              </span>

              <Icon name="chevron" size={18} />
            </button>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="section-heading inline">
          <div>
            <h2>Recent assessments</h2>
            <p>Open a saved assessment to review its evidence and decision.</p>
          </div>
          <button className="text-button" onClick={() => navigate("History")}>
            View history <Icon name="arrow" size={17} />
          </button>
        </div>
        <div className="check-list">
          {recent.length ? (
            recent.map((a) => (
              <button className="check-row" key={a.id} onClick={() => openAssessment(a)}>
                <span className="check-type">
                  <Icon name="history" />
                </span>
                <span className="check-main">
                  <strong>{a.trigger}</strong>
                  <small>
                    {a.affected.join(", ")} · {new Date(a.timestamp).toLocaleString()}
                  </small>
                </span>
                <Status type={a.status === "Review completed" ? "success" : "warning"}>
                  {a.status}
                </Status>
                <Icon name="chevron" size={18} />
              </button>
            ))
          ) : (
            <div className="empty-state">No saved assessments yet. Start a check above.</div>
          )}
        </div>
      </section>

      <SafetyNotice />
      <div className="demo-reset-bar">
        <span>
          {resetNotice
            ? "Demo data restored to original sample ingredients, recipes, customers, and equipment."
            : "Your ingredients, recipes, customers, equipment, and history are saved in this browser."}
        </span>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            if (
              window.confirm(
                "Reset all saved ingredients, recipes, customers, equipment, and assessment history back to the original demo samples?",
              )
            ) {
              onResetDemoData();
              setResetNotice(true);
            }
          }}
        >
          Reset Demo Data
        </button>
      </div>
    </main>
  );
}

const ALLERGEN_CODE_NAMES: Record<string, string> = {
  "ALG-001": "Wheat/Gluten",
  "ALG-002": "Milk",
  "ALG-003": "Egg",
  "ALG-004": "Soy",
  "ALG-005": "Peanut",
  "ALG-006": "Tree Nuts",
  "ALG-007": "Sesame",
  "ALG-008": "Sulphites",
};

function cleanTraceSummaryForBaker(
  raw: string,
  recipeName: string,
  equipmentLabel: string,
): string {
  let text = raw.trim();
  if (!text) return "";

  const recipe = recipeName.trim() || "your recipe";
  const equip = equipmentLabel.trim() || "shared kitchen equipment";

  text = text
    .replace(/\bLBL-HB-PRD-[A-Z0-9]+-DRAFT\b/gi, "your recipe allergen notice")
    .replace(/\bHB-PRD-[A-Z0-9]+\b/gi, recipe)
    .replace(/\bCLN-HB-[A-Z0-9]+\b/gi, "your cleaning note")
    .replace(/\bUPLOAD-\d{3}-[^\s,.;)]+/gi, "the ingredient package label")
    .replace(/\b(?:shared[- ]line|production line(?:s)?)\s+LINE-00[12]\b/gi, equip)
    .replace(/\bLINE-00[12]\s+(?:shared[- ]line|production line(?:s)?)\b/gi, equip)
    .replace(/\bLINE-00[12]\b/gi, equip)
    .replace(/\bshared[- ]line\b/gi, equip)
    .replace(/\bproduction line(?:s)?\b/gi, equip)
    .replace(/\bPRD-00[1-5]\b/gi, "other recipes")
    .replace(/\b(?:ING|SUP|CLN)-\d{3}\b/gi, "saved records")
    .replace(/\bsupplier specification(?: document)?s?\b/gi, "ingredient package label")
    .replace(/\b(?:proposed )?draft label\b/gi, "recipe allergen notice")
    .replace(/\b(?:mandatory )?human QA review\b/gi, "your review")
    .replace(/\bQA review\b/gi, "your review")
    .replace(/\bproduction release\b/gi, "baking this order");

  for (const [code, name] of Object.entries(ALLERGEN_CODE_NAMES)) {
    text = text.replace(new RegExp(`\\(\\s*${code}\\s*\\)`, "gi"), "");
    text = text.replace(new RegExp(`\\b${code}\\b`, "gi"), name);
  }

  text = text
    .replace(/\bsharing\s+shared\b/gi, "sharing")
    .replace(/\bshared\s+shared\b/gi, "shared")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:])/g, "$1")
    .replace(/\(\s*\)/g, "")
    .trim();

  const sentences = text.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 2) {
    text = sentences.slice(0, 2).join(" ").trim();
  }
  if (text.length > 260) {
    text = `${text.slice(0, 257).trimEnd()}…`;
  }
  return text;
}

const flowSteps = [
  "Ingredient label",
  "Recipe & customer",
  "Equipment & cross-contact",
  "Assessment & decision",
];

function Choice({
  name,
  value,
  checked,
  title,
  detail,
  onChange,
}: {
  name: string;
  value: string;
  checked: boolean;
  title: string;
  detail: string;
  onChange: () => void;
}) {
  return (
    <label className={`choice-card ${checked ? "selected" : ""}`}>
      <input
        className="sr-only"
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
      />
      <span className="radio" aria-hidden="true">
        <span />
      </span>
      <span>
        <strong>{title}</strong>
        {detail && <small>{detail}</small>}
      </span>
    </label>
  );
}

function AssessmentFlow({
  type,
  onCancel,
  onSave,
  ingredientLibrary,
  recipeLibrary,
  customers,
  equipmentLibrary,
}: {
  type: FlowType;
  onCancel: () => void;
  onSave: (a: Assessment) => void;
  ingredientLibrary: IngredientRecord[];
  recipeLibrary: RecipeRecord[];
  customers: CustomerRecord[];
  equipmentLibrary: EquipmentRecord[];
}) {
  const s = scenarios[type];
  const [step, setStep] = useState(0);
  const [original, setOriginal] = useState(s.original);
  const [originalBrand, setOriginalBrand] = useState(s.originalBrand);
  const [recipeName, setRecipeName] = useState(s.affected[0]);
  const [candidate, setCandidate] = useState("");
  const [candidateBrand, setCandidateBrand] = useState("");
  const [ingredientStatement, setIngredientStatement] = useState("");
  const [allergenStatement, setAllergenStatement] = useState("");
  const [confirmedInput, setConfirmedInput] = useState("");
  const [precautionInput, setPrecautionInput] = useState("");
  const [evidenceMode, setEvidenceMode] = useState<
    "sample" | "saved" | "uploaded" | "manual" | ""
  >("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [savedCandidateId, setSavedCandidateId] = useState("");
  const [inputMethod, setInputMethod] = useState<"camera" | "upload" | "manual" | "">("");
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");
  const [extractionWarnings, setExtractionWarnings] = useState<string[]>([]);
  const [extractionStatus, setExtractionStatus] = useState<"EXTRACTED" | "PARTIAL_OR_UNREADABLE" | "">("");
  const [extractionModel, setExtractionModel] = useState("");
  const extractAbortRef = useRef<AbortController | null>(null);

  const [hasAllergies, setHasAllergies] = useState<"yes" | "no" | "not-sure" | "">("");
  const [allergyText, setAllergyText] = useState(s.customerAvoid);
  const [customerSelection, setCustomerSelection] = useState("one-time");
  const [savedRequirementsCurrent, setSavedRequirementsCurrent] = useState(false);
  const [selectedRecipeId, setSelectedRecipeId] = useState(
    recipeLibrary.find((recipe) => recipe.name === s.affected[0])?.id || "",
  );
  const [equipmentReviewed, setEquipmentReviewed] = useState(false);
  const [sharedEquipment, setSharedEquipment] = useState<string[]>([]);
  const [cleaningPractice, setCleaningPractice] = useState<"washed" | "wiped" | "not-sure" | "">(
    "",
  );
  const [assessLoading, setAssessLoading] = useState(false);
  const [assessLoadingStage, setAssessLoadingStage] = useState<0 | 1 | 2>(0);
  const [assessResult, setAssessResult] = useState<AssessResponse | null>(null);
  const [assessError, setAssessError] = useState("");
  const [assessErrorTrace, setAssessErrorTrace] = useState<AgentTrace | null>(null);
  const assessAbortRef = useRef<AbortController | null>(null);

  const [decision, setDecision] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [savedConfirmError, setSavedConfirmError] = useState(false);
  const [finalConfirmError, setFinalConfirmError] = useState(false);
  const savedConfirmRef = useRef<HTMLDivElement | null>(null);
  const finalConfirmRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState("");
  const [discardOpen, setDiscardOpen] = useState(false);

  useEffect(() => {
    return () => {
      extractAbortRef.current?.abort();
      assessAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!assessLoading) return;
    setAssessLoadingStage(0);
    const t1 = window.setTimeout(() => setAssessLoadingStage(1), 2200);
    const t2 = window.setTimeout(() => setAssessLoadingStage(2), 5000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [assessLoading]);

  const confirmedAllergens = confirmedInput
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  const precautionary = precautionInput
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  // Conservative category matching for inline Step 2 & Step 3 warnings; not a clinical assessment.
  const normalize = (value: string) => value.toLowerCase().replace(/[-_]/g, " ");
  const categories = (value: string) => {
    const text = normalize(value);
    const matches: string[] = [];
    const patterns: [string, RegExp][] = [
      ["milk", /\b(milk|dairy)\b/], ["egg", /\beggs?\b/],
      ["wheat", /\bwheat\b/], ["soy", /\b(soy|soya|soybean)s?\b/],
      ["peanut", /\bpeanuts?\b/], ["tree nut", /\btree nuts?\b/],
      ["hazelnut", /\bhazelnuts?\b/], ["cashew", /\bcashews?\b/],
      ["almond", /\balmonds?\b/], ["walnut", /\bwalnuts?\b/],
      ["pecan", /\bpecans?\b/], ["pistachio", /\bpistachios?\b/],
      ["sesame", /\bsesame\b/], ["fish", /\bfish\b/], ["shellfish", /\bshellfish\b/],
    ];
    for (const [name, pattern] of patterns) if (pattern.test(text)) matches.push(name);
    return matches;
  };
  const treeNuts = ["hazelnut", "cashew", "almond", "walnut", "pecan", "pistachio"];
  const matchesRequirement = (allergen: string) => {
    if (hasAllergies !== "yes") return false;
    const required = categories(allergyText);
    return categories(allergen).some(a => required.includes(a) ||
      (a === "tree nut" && required.some(r => treeNuts.includes(r))) ||
      (treeNuts.includes(a) && required.includes("tree nut"))) ||
      allergyText.split(/[,;]+/).some(r => normalize(r.trim()) === normalize(allergen.trim()));
  };
  const conflictingAllergens = confirmedAllergens.filter(matchesRequirement);
  const conflict = conflictingAllergens.length > 0;
  const precautionMatches = precautionary.filter(matchesRequirement);
  const selectedEquipment = equipmentLibrary.filter(item => sharedEquipment.includes(item.id));
  const equipmentFindings = selectedEquipment.map(item => {
    const relevant = item.allergens.filter(matchesRequirement);
    return `${item.name} (${item.usage}): ${!item.exposureKnown ? "previous exposure unknown" : item.allergens.length ? "recorded exposure: " + item.allergens.join(", ") : "no known exposure reported"}.${relevant.length ? " Potential customer cross-contact: " + relevant.join(", ") + "." : ""}`;
  });
  if (sharedEquipment.includes("__other__")) equipmentFindings.push("Other equipment: exposure not recorded.");
  const possibleCrossContact = !equipmentReviewed && step === 3
    ? "Equipment check not performed."
    : equipmentFindings.length
      ? equipmentFindings.join(" ") + " Review current exposure and cleaning; saved records do not establish safety."
      : "No equipment selected; exposure has not been assessed.";
  const selectedRecipe = recipeLibrary.find((recipe) => recipe.id === selectedRecipeId);
  const selectedRecipeIngredients =
    selectedRecipe?.ingredientSnapshots.map(
      (snapshot) => ingredientLibrary.find((item) => item.id === snapshot.id) || snapshot,
    ) || [];
  const selectedRecipeAllergens = [
    ...new Set(selectedRecipeIngredients.flatMap((item) => item.confirmedAllergens)),
  ];
  const selectedRecipePrecautions = [
    ...new Set(selectedRecipeIngredients.flatMap((item) => item.precautionaryStatements)),
  ];
  const savedCustomer = customers.find((customer) => customer.id === customerSelection);

  const useSample = () => {
    extractAbortRef.current?.abort();
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview("");
    setSavedCandidateId("");
    setInputMethod("");
    setExtracting(false);
    setExtractError("");
    setExtractionWarnings([]);
    setExtractionStatus("");
    setExtractionModel("");
    setEvidenceMode("sample");
    setCandidate(s.candidate);
    setCandidateBrand(s.candidateBrand);
    setIngredientStatement(s.candidateStatement);
    setAllergenStatement(s.candidateStatement);
    setConfirmedInput(s.confirmed.join(", "));
    setPrecautionInput(s.precautionary.join(", "));
    setError("");
  };
  const useImage = async (selected: File | undefined, method: "camera" | "upload") => {
    if (!selected) return;
    extractAbortRef.current?.abort();
    const controller = new AbortController();
    extractAbortRef.current = controller;

    if (preview) URL.revokeObjectURL(preview);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setSavedCandidateId("");
    setInputMethod(method);
    setEvidenceMode("uploaded");
    setCandidate("");
    setCandidateBrand("");
    setIngredientStatement("");
    setAllergenStatement("");
    setConfirmedInput("");
    setPrecautionInput("");
    setExtractError("");
    setExtractionWarnings([]);
    setExtractionStatus("");
    setExtractionModel("");
    setError("");
    setExtracting(true);

    try {
      const extracted = await extractLabel(selected, controller.signal);
      if (controller.signal.aborted) return;

      setCandidate(extracted.ingredient_name || "");
      setCandidateBrand(extracted.brand_name || "");
      setIngredientStatement(extracted.ingredients_text || "");
      setConfirmedInput((extracted.confirmed_allergens || []).join(", "));
      setPrecautionInput((extracted.precautionary_statements || []).join(", "));
      const statementParts = [
        extracted.confirmed_allergens?.length
          ? `Contains ${extracted.confirmed_allergens.join(", ")}.`
          : "",
        extracted.precautionary_statements?.length
          ? `May contain ${extracted.precautionary_statements.join(", ")}.`
          : "",
      ].filter(Boolean);
      setAllergenStatement(statementParts.join(" ") || extracted.ingredients_text || "");
      setExtractionWarnings(extracted.missing_evidence || []);
      setExtractionStatus(extracted.extraction_status);
      setExtractionModel(extracted.model_used || "");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      const message =
        err instanceof Error
          ? err.message
          : "Could not extract label details from the image. Please enter them manually.";
      setExtractError(message);
    } finally {
      if (!controller.signal.aborted) {
        setExtracting(false);
      }
    }
  };
  const useSavedIngredient = (id: string) => {
    const saved = ingredientLibrary.find((item) => item.id === id);
    if (!saved) return;
    extractAbortRef.current?.abort();
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(saved.imageData || "");
    setSavedCandidateId(saved.id);
    setInputMethod("");
    setExtracting(false);
    setExtractError("");
    setExtractionWarnings([]);
    setExtractionStatus("");
    setExtractionModel("");
    setEvidenceMode("saved");
    setCandidate(saved.name);
    setCandidateBrand(saved.brand);
    setIngredientStatement(saved.ingredientStatement);
    setAllergenStatement(
      [
        saved.confirmedAllergens.length ? `Contains ${saved.confirmedAllergens.join(", ")}.` : "",
        saved.precautionaryStatements.length
          ? `May contain ${saved.precautionaryStatements.join(", ")}.`
          : "",
      ]
        .filter(Boolean)
        .join(" "),
    );
    setConfirmedInput(saved.confirmedAllergens.join(", "));
    setPrecautionInput(saved.precautionaryStatements.join(", "));
    setError("");
  };
  const removeImage = () => {
    extractAbortRef.current?.abort();
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview("");
    setSavedCandidateId("");
    setInputMethod("");
    setExtracting(false);
    setExtractError("");
    setExtractionWarnings([]);
    setExtractionStatus("");
    setExtractionModel("");
    setEvidenceMode("");
    setCandidate("");
    setCandidateBrand("");
    setIngredientStatement("");
    setAllergenStatement("");
    setConfirmedInput("");
    setPrecautionInput("");
  };
  const startManual = () => {
    removeImage();
    setEvidenceMode("manual");
    setInputMethod("manual");
  };
  const selectOriginal = (name: string) => {
    setOriginal(name);
    const saved = ingredientLibrary.find((i) => i.name === name);
    if (saved) setOriginalBrand(saved.brand);
  };
  const selectCustomer = (value: string) => {
    setCustomerSelection(value);
    setSavedRequirementsCurrent(false);
    setSavedConfirmError(false);
    if (value === "one-time") {
      setHasAllergies("");
      setAllergyText("");
      return;
    }
    if (value === "none") {
      setHasAllergies("no");
      setAllergyText("");
      return;
    }
    const saved = customers.find((customer) => customer.id === value);
    if (!saved) return;
    setHasAllergies(saved.allergyInfoUnknown ? "not-sure" : saved.allergens.length ? "yes" : "no");
    setAllergyText([...saved.allergens, saved.customRequirements].filter(Boolean).join(", "));
  };
  const missingInformation = [
    ...extractionWarnings,
    hasAllergies === "not-sure" ? "Customer allergy requirements are unknown." : "",
    precautionMatches.length ? "Relevant precautionary statements: " + precautionMatches.join(", ") : "",
    !equipmentReviewed ? "Equipment check not performed." : "",
    equipmentReviewed && selectedEquipment.some(item => !item.exposureKnown || item.usage === "Unknown") ? "Some equipment exposure or usage is unknown." : "",
    equipmentReviewed && sharedEquipment.includes("__other__") ? "Other equipment exposure is not recorded." : "",
    equipmentReviewed && cleaningPractice !== "washed" ? "Cleaning requires further review." : "",
  ].filter(Boolean);

  const buildAssessPayload = (overrides?: {
    sharedEquipmentIds?: string[];
    cleaningStatus?: string;
  }): AssessRequestPayload => {
    const activeEquipmentIds = overrides?.sharedEquipmentIds ?? sharedEquipment;
    const activeCleaning = overrides?.cleaningStatus ?? cleaningPractice;
    const equipPayload: EquipmentPayload[] = equipmentLibrary
      .filter((item) => activeEquipmentIds.includes(item.id))
      .map((item) => ({
        name: item.name,
        usage: item.usage,
        allergens: item.allergens,
        exposureKnown: item.exposureKnown,
        lastCleaned: item.lastCleaned,
        notes: item.notes,
      }));
    if (activeEquipmentIds.includes("__other__")) {
      equipPayload.push({
        name: "Other equipment",
        usage: "Unknown",
        allergens: [],
        exposureKnown: false,
        lastCleaned: "",
        notes: "Exposure not recorded",
      });
    }

    const customerAvoidList =
      hasAllergies === "yes"
        ? savedCustomer
          ? savedCustomer.allergens
          : allergyText
            .split(/[,;]+/)
            .map((item) => item.trim())
            .filter(Boolean)
        : [];

    const customerPrecautionaryRule = savedCustomer?.customRequirements
      ? savedCustomer.customRequirements
      : hasAllergies === "not-sure"
        ? "unknown"
        : null;

    return {
      ingredient_name: candidate.trim(),
      brand_name: candidateBrand.trim(),
      ingredients_text: ingredientStatement.trim() || allergenStatement.trim(),
      confirmed_allergens: confirmedAllergens,
      precautionary_statements: precautionary,
      recipe_name:
        type === "recipe"
          ? recipeName.trim()
          : selectedRecipe?.name || recipeName.trim() || "Affected recipe",
      existing_recipe_allergens: type === "recipe" ? [] : selectedRecipeAllergens,
      customer_name:
        savedCustomer?.name ?? (customerSelection === "one-time" ? "One-time customer" : null),
      customer_allergens_to_avoid: customerAvoidList,
      customer_precautionary_rule: customerPrecautionaryRule,
      selected_equipment: equipPayload,
      cleaning_status: activeCleaning || "",
    };
  };

  const executeBackendAssessment = async (overrides?: {
    sharedEquipmentIds?: string[];
    cleaningStatus?: string;
  }) => {
    assessAbortRef.current?.abort();
    const controller = new AbortController();
    assessAbortRef.current = controller;

    setAssessLoading(true);
    setAssessResult(null);
    setAssessError("");
    setAssessErrorTrace(null);

    try {
      const payload = buildAssessPayload(overrides);
      const result = await runAssessment(payload, controller.signal);
      if (controller.signal.aborted) return;
      setAssessResult(result);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (err instanceof ApiError) {
        setAssessError(err.message);
        if (err.responseBody?.agent_trace) {
          setAssessErrorTrace(err.responseBody.agent_trace);
        }
      } else {
        setAssessError(
          err instanceof Error
            ? err.message
            : "Live allergen verification failed. Do not treat this check as safe.",
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setAssessLoading(false);
      }
    }
  };

  const changeStep = (next: number) => {
    setSavedConfirmError(false);
    setFinalConfirmError(false);
    if (next < 3) {
      assessAbortRef.current?.abort();
      setAssessLoading(false);
      setAssessResult(null);
      setAssessError("");
      setAssessErrorTrace(null);
      setEquipmentReviewed(false);
      setConfirmed(false);
    }
    setStep(next);
    requestAnimationFrame(() => {
      if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
      window.scrollTo({ top: 0, behavior: "auto" });
    });
  };
  const goNext = () => {
    setError("");
    if (step === 0 && extracting)
      return setError("Please wait until label extraction finishes, or remove the image to enter manually.");
    if (step === 0 && !evidenceMode)
      return setError(
        "Choose Take a photo, Upload an image, Enter manually, or use the sample label.",
      );
    if (
      step === 0 &&
      (!candidate.trim() ||
        !candidateBrand.trim() ||
        (!ingredientStatement.trim() && !allergenStatement.trim()) ||
        (type === "recipe" && !recipeName.trim()))
    )
      return setError("Check the ingredient name, brand and ingredient or allergen statement before continuing.");
    if (step === 1 && !hasAllergies)
      return setError(
        "Tell us whether anyone eating the food has allergies. Choose Yes, No or Not sure.",
      );
    if (
      step === 1 &&
      customerSelection !== "one-time" &&
      customerSelection !== "none" &&
      !savedRequirementsCurrent
    ) {
      setSavedConfirmError(true);
      savedConfirmRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (step === 1 && hasAllergies === "yes" && !allergyText.trim())
      return setError("Enter the allergies you were asked to avoid, or choose Not sure.");
    if (step === 2 && !sharedEquipment.length)
      return setError("Select the equipment you plan to use, or Other equipment.");
    if (step === 2 && !cleaningPractice)
      return setError("Choose the cleaning answer that best matches your kitchen.");
    if (step === 2) {
      setEquipmentReviewed(true);
      changeStep(3);
      void executeBackendAssessment();
      return;
    }
    if (step === 3 && assessLoading)
      return setError("Please wait for the multi-agent verification to finish.");
    if (step === 3 && !decision) return setError("Choose what you want to do next.");
    if (step === 3 && !confirmed) {
      setFinalConfirmError(true);
      finalConfirmRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (step === 3) {
      const summary = assessResult?.baker_summary;
      const status: RiskStatus =
        decision === "Choose another ingredient"
          ? "Change rejected"
          : assessError || !summary || summary.risk_level === "INSUFFICIENT_EVIDENCE"
            ? "On hold — evidence missing"
            : summary.risk_level === "NO_CONFLICTS_DETECTED" && decision === "Save for later review"
              ? "Review completed"
              : "Review required";

      onSave({
        id: assessResult?.case_id || `HH-${Date.now().toString().slice(-6)}`,
        type,
        trigger: s.title,
        original: type === "recipe" ? "Not applicable" : `${originalBrand} ${original}`,
        candidate: summary?.ingredient || `${candidateBrand} ${candidate}`,
        affected: [
          summary?.recipe_name ||
          (type === "recipe"
            ? recipeName
            : selectedRecipe?.name || "Affected recipe needs manual review"),
        ],
        confirmed: summary?.confirmed_allergens ?? confirmedAllergens,
        precautionary: summary?.precautionary_statements ?? precautionary,
        crossContact: summary
          ? [summary.cross_contact_summary.explanation]
          : equipmentReviewed
            ? [...equipmentFindings, `Cleaning answer: ${cleaningPractice}. Cleaning does not guarantee allergen removal.`]
            : ["Equipment check not performed."],
        missing: summary
          ? summary.missing_evidence
          : assessError
            ? [`Verification error: ${assessError}`, ...missingInformation]
            : missingInformation,
        conflict: summary
          ? summary.customer_conflicts.summary
          : assessError
            ? `Unverified due to backend error: ${assessError}`
            : conflict
              ? `${conflictingAllergens.join(", ")} conflicts with the recorded allergy requirement.`
              : "None identified from the information entered",
        decision,
        notes,
        status,
        timestamp: new Date().toISOString(),
      });
      return;
    }
    changeStep(step + 1);
  };

  const headings = [
    s.title,
    "Recipe and customer",
    "Equipment and cross-contact",
    "Final assessment and decision",
  ];
  const instructions = [
    type === "recipe"
      ? "Add the new recipe and scan the main packaged ingredient."
      : "Choose the saved ingredient, then scan or add the new label.",
    "Choose the recipe and add an optional saved or one-time customer.",
    "Answer only the kitchen questions that are relevant to this check.",
    "Review the concise assessment, then record your own decision.",
  ];

  return (
    <main className="flow-page">
      <div className="flow-top">
        <Logo />
        <button className="close-flow" onClick={() => setDiscardOpen(true)}>
          <Icon name="close" /> Cancel
        </button>
      </div>
      <div className="flow-shell">
        <button
          className="back-button"
          onClick={() => (step ? changeStep(step - 1) : setDiscardOpen(true))}
        >
          <Icon name="back" /> {step ? "Back" : "Back to dashboard"}
        </button>
        <div className="flow-progress">
          <div className="progress-label">
            <span>{s.title}</span>
            <strong>Step {step + 1} of 4</strong>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={4}
            aria-valuenow={step + 1}
          >
            <span style={{ width: `${(step + 1) * 25}%` }} />
          </div>
          <div className="step-labels">
            {flowSteps.map((x, i) => (
              <span className={i <= step ? "done" : ""} key={x}>
                {x}
              </span>
            ))}
          </div>
        </div>
        <section className="flow-card">
          <div className="flow-heading">
            <span className="step-number">{step + 1}</span>
            <div>
              <h1>{headings[step]}</h1>
              <p>{instructions[step]}</p>
            </div>
          </div>
          {error && (
            <div className="error-message" role="alert">
              <Icon name="alert" />
              <div>
                <strong>We need one more detail</strong>
                <p>{error}</p>
              </div>
            </div>
          )}

          {step === 0 && (
            <div className="form-stack scan-step">
              <div className="saved-context">
                {type === "recipe" ? (
                  <>
                    <label htmlFor="recipeName">New recipe name</label>
                    <input
                      id="recipeName"
                      className="field"
                      value={recipeName}
                      onChange={(e) => setRecipeName(e.target.value)}
                    />
                  </>
                ) : (
                  <>
                    <SearchableDropdown
                      id="savedIngredient"
                      label="Saved ingredient"
                      value={original}
                      onChange={selectOriginal}
                      items={ingredientLibrary.map(i => ({ id: i.name, name: i.name }))}
                      searchPlaceholder="Search ingredients..."
                      groupLabel="Saved ingredients"
                    />
                    <p>
                      <Icon name="check" size={16} /> Using saved brand:{" "}
                      <strong>{originalBrand}</strong>
                    </p>
                  </>
                )}
              </div>
              <div className="scan-intro">
                <span className="scan-icon">
                  <Icon name="search" size={27} />
                </span>
                <div>
                  <h2>Scan the new ingredient label</h2>
                  <p>
                    Choose the easiest option. You can check and correct everything before
                    continuing.
                  </p>
                </div>
              </div>
              <div className="reuse-saved">
                <SearchableDropdown
                  id="savedReplacement"
                  label="Reuse a saved ingredient label"
                  value={savedCandidateId}
                  onChange={useSavedIngredient}
                  items={ingredientLibrary.map(i => ({ id: i.id, name: `${i.brand} ${i.name}` }))}
                  placeholder="Choose a saved ingredient"
                  searchPlaceholder="Search ingredients..."
                  groupLabel="Saved ingredients"
                />
              </div>
              <div className="scan-options">
                <label
                  className={`scan-option ${inputMethod === "camera" ? "selected" : ""}`}
                  htmlFor="cameraInput"
                >
                  <input
                    id="cameraInput"
                    className="sr-only"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => useImage(e.target.files?.[0], "camera")}
                  />
                  <span>
                    <Icon name="search" />
                  </span>
                  <strong>Take photo</strong>
                </label>
                <label
                  className={`scan-option ${inputMethod === "upload" ? "selected" : ""}`}
                  htmlFor="uploadInput"
                >
                  <input
                    id="uploadInput"
                    className="sr-only"
                    type="file"
                    accept="image/*"
                    onChange={(e) => useImage(e.target.files?.[0], "upload")}
                  />
                  <span>
                    <Icon name="upload" />
                  </span>
                  <strong>Upload</strong>
                </label>
                <button
                  className={`scan-option ${inputMethod === "manual" ? "selected" : ""}`}
                  onClick={startManual}
                >
                  <span>
                    <Icon name="ingredient" />
                  </span>
                  <strong>Manual</strong>
                </button>
              </div>
              {!evidenceMode && (
                <div className="sample-label-card">
                  <div className="sample-package">
                    <span>{s.candidateBrand.slice(0, 2).toUpperCase()}</span>
                  </div>
                  <div>
                    <span className="eyebrow">SUPPORTED SAMPLE LABEL</span>
                    <strong>
                      {s.candidateBrand} {s.candidate}
                    </strong>
                    <small>Use this sample to demonstrate simulated label extraction.</small>
                  </div>
                  <button className="button secondary" onClick={useSample}>
                    Scan sample
                  </button>
                </div>
              )}
              {evidenceMode && (
                <>
                  <div className="extraction-status">
                    <Icon
                      name={
                        extracting
                          ? "clock"
                          : extractError
                            ? "alert"
                            : evidenceMode === "uploaded" && extractionStatus === "EXTRACTED"
                              ? "check"
                              : evidenceMode === "sample" || evidenceMode === "saved"
                                ? "check"
                                : "alert"
                      }
                    />
                    <div>
                      <strong>
                        {extracting
                          ? "Reading package label with Gemini…"
                          : extractError
                            ? "Label extraction failed — enter details manually"
                            : evidenceMode === "uploaded"
                              ? extractionStatus === "EXTRACTED"
                                ? `Label extracted${extractionModel ? ` (${extractionModel})` : ""}`
                                : "Label partially read — review missing details below"
                              : evidenceMode === "saved"
                                ? "Saved label information reused"
                                : evidenceMode === "sample"
                                  ? "Sample label loaded"
                                  : "Manual label entry"}
                      </strong>
                      <p>
                        {extracting
                          ? "Extracting ingredient name, brand, ingredients list, and allergen declarations. You can edit every field once finished."
                          : extractError
                            ? extractError
                            : evidenceMode === "uploaded"
                              ? "Check each auto-filled field against the physical package and correct anything that looks incomplete."
                              : evidenceMode === "saved"
                                ? "Saved fields are filled in below. Check that the current package still matches."
                                : evidenceMode === "sample"
                                  ? "Sample fields are filled in below. You can edit any field before running the live check."
                                  : "Enter the exact label details below before continuing."}
                      </p>
                    </div>
                  </div>
                  {extractionWarnings.length > 0 && (
                    <div className="missing-note extraction-warnings" role="status">
                      <Icon name="alert" />
                      <div>
                        <strong>Missing or unreadable label details</strong>
                        <ul>
                          {extractionWarnings.map((warning) => (
                            <li key={warning}>{warning}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                  {(file || evidenceMode === "sample" || evidenceMode === "saved") && (
                    <div className="file-preview">
                      {preview ? (
                        <img src={preview} alt="Preview of selected ingredient label" />
                      ) : (
                        <div className="sample-preview" aria-hidden="true">
                          <span>{(candidateBrand || s.candidateBrand).slice(0, 2).toUpperCase()}</span>
                        </div>
                      )}
                      <div>
                        <strong>
                          {file
                            ? file.name
                            : evidenceMode === "saved"
                              ? ingredientLibrary.find((item) => item.id === savedCandidateId)
                                ?.imageName || `${candidateBrand}-${candidate}-saved-label`
                              : `${s.candidateBrand.toLowerCase()}-sample-label.jpg`}
                        </strong>
                        <small>
                          {file
                            ? `${Math.ceil(file.size / 1024)} KB · Uploaded image`
                            : evidenceMode === "saved"
                              ? "Saved ingredient information"
                              : "Sample ingredient label"}
                        </small>
                        <div>
                          {file && (
                            <>
                              <label className="text-button" htmlFor="uploadInput">
                                Replace
                              </label>
                              <button className="text-button danger-text" onClick={removeImage}>
                                Remove
                              </button>
                            </>
                          )}
                          {(evidenceMode === "sample" || evidenceMode === "saved") && (
                            <button className="text-button danger-text" onClick={removeImage}>
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="extracted-grid">
                    <label htmlFor="candidateName">Ingredient name</label>
                    <input
                      id="candidateName"
                      className="field"
                      value={candidate}
                      onChange={(e) => setCandidate(e.target.value)}
                    />
                    <label htmlFor="candidateBrand">Brand</label>
                    <input
                      id="candidateBrand"
                      className="field"
                      value={candidateBrand}
                      onChange={(e) => setCandidateBrand(e.target.value)}
                    />
                    <label htmlFor="ingredientStatement">Ingredient statement</label>
                    <textarea
                      id="ingredientStatement"
                      value={ingredientStatement}
                      onChange={(e) => setIngredientStatement(e.target.value)}
                      placeholder="Copy the ingredients from the package"
                    />
                    <label htmlFor="allergenStatement">Allergen statement</label>
                    <textarea
                      id="allergenStatement"
                      className="short"
                      value={allergenStatement}
                      onChange={(e) => setAllergenStatement(e.target.value)}
                      placeholder="Example: Contains soy. May contain peanuts."
                    />
                    <label htmlFor="confirmedAllergens">Confirmed allergens</label>
                    <input
                      id="confirmedAllergens"
                      className="field"
                      value={confirmedInput}
                      onChange={(e) => setConfirmedInput(e.target.value)}
                      placeholder="Separate with commas"
                    />
                    <label htmlFor="precautionary">Precautionary statement</label>
                    <input
                      id="precautionary"
                      className="field"
                      value={precautionInput}
                      onChange={(e) => setPrecautionInput(e.target.value)}
                      placeholder="Example: May contain peanuts"
                    />
                  </div>
                  <div className="tip">
                    <Icon name="help" />
                    <p>
                      <strong>Always check the physical package yourself.</strong> AI label
                      extraction helps pre-fill fields, but blurry text or cropped edges can hide
                      allergens.
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="form-stack baking-step">
              {type !== "recipe" && (
                <div className="question-block">
                  <SearchableDropdown
                    id="affectedRecipe"
                    label="Which recipe are you checking?"
                    value={selectedRecipeId}
                    onChange={setSelectedRecipeId}
                    items={recipeLibrary.map(r => ({ id: r.id, name: r.name }))}
                    placeholder="Choose a saved recipe"
                    searchPlaceholder="Search recipes..."
                    groupLabel="Saved recipes"
                  />
                  {selectedRecipe && (
                    <div className="saved-recipe-summary">
                      <strong>Existing recipe allergens</strong>
                      <div className="allergen-list neutral-chips">
                        {selectedRecipeAllergens.length ? (
                          selectedRecipeAllergens.map((item) => <span key={item}>{item}</span>)
                        ) : (
                          <span>None recorded</span>
                        )}
                      </div>
                      <small>PRECAUTIONARY STATEMENTS</small>
                      <div className="allergen-list precautionary-chips">
                        {selectedRecipePrecautions.length ? (
                          selectedRecipePrecautions.map((item) => <span key={item}>{item}</span>)
                        ) : (
                          <span>None recorded</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
              <div className="question-block">


                <CustomerPicker
                  customers={customers}
                  value={customerSelection}
                  onChange={selectCustomer}
                />

                {customerSelection === "one-time" && (
                  <fieldset className="one-time-allergies">
                    <legend>Does anyone eating this food have allergies?</legend>
                    {[
                      ["yes", "Yes", "I have an allergy requirement to check"],
                      ["no", "No", "No allergy requirement was given"],
                      ["not-sure", "Not sure", "I need to ask before baking"],
                    ].map(([v, t, d]) => (
                      <Choice
                        key={v}
                        name="allergies"
                        value={v}
                        checked={hasAllergies === v}
                        title={t}
                        detail={d}
                        onChange={() => setHasAllergies(v as typeof hasAllergies)}
                      />
                    ))}
                  </fieldset>
                )}
                {savedCustomer && (
                  <div className="saved-customer-summary customer-restriction-summary">
                    <span className="eyebrow">CUSTOMER ALLERGY RESTRICTIONS</span>
                    <p>
                      {savedCustomer.allergyInfoUnknown ? "Allergy information is unknown." : ""}
                    </p>
                    {!savedCustomer.allergyInfoUnknown && (
                      <>
                        <div className="allergen-list restriction-chips">
                          {savedCustomer.allergens.length ? (
                            savedCustomer.allergens.map((item) => <span key={item}>{item}</span>)
                          ) : (
                            <span>None recorded</span>
                          )}
                        </div>
                        {savedCustomer.customRequirements && (
                          <p className="precautionary-restriction">
                            <strong>Precautionary:</strong> {savedCustomer.customRequirements}
                          </p>
                        )}
                      </>
                    )}
                    <div ref={savedConfirmRef} className="confirmation-wrap">
                      <label
                        className={`confirmation compact-confirmation${savedConfirmError ? " confirmation-error" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={savedRequirementsCurrent}
                          aria-invalid={savedConfirmError}
                          onChange={(event) => {
                            const checked = event.target.checked;
                            setSavedRequirementsCurrent(checked);
                            if (checked) setSavedConfirmError(false);
                          }}
                        />
                        <span>Allergy requirements confirmed</span>
                      </label>
                      {savedConfirmError && (
                        <p className="confirmation-inline-error" role="alert">
                          Please tick this box to confirm you reviewed the saved customer allergy
                          requirements before continuing.
                        </p>
                      )}
                    </div>
                    {conflict && (
                      <div className="conflict-card" role="alert">
                        <Icon name="alert" />
                        <div>
                          <strong>Saved allergy requirement conflict</strong>
                          <p>
                            {conflictingAllergens.join(", ")} conflicts with the recorded allergy
                            requirement.
                          </p>
                          <div className="button-row inline-conflict-actions">
                            <button className="button secondary" onClick={() => changeStep(0)}>
                              Change ingredient
                            </button>
                            <button
                              className="button danger"
                              onClick={() => {
                                setEquipmentReviewed(false);
                                setSharedEquipment([]);
                                setCleaningPractice("");
                                setDecision("Put the order on hold");
                                changeStep(3);
                                void executeBackendAssessment({
                                  sharedEquipmentIds: [],
                                  cleaningStatus: "",
                                });
                              }}
                            >
                              Put order on hold
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {hasAllergies === "yes" && customerSelection === "one-time" && (
                  <div className="conditional-field">
                    <label htmlFor="allergyText">Which allergies should you avoid?</label>
                    <input
                      id="allergyText"
                      className="field"
                      value={allergyText}
                      onChange={(e) => setAllergyText(e.target.value)}
                      placeholder="Example: soy, hazelnuts"
                    />
                    {conflict && (
                      <div className="conflict-card" role="alert">
                        <Icon name="alert" />
                        <div>
                          <strong>Allergy requirement conflict</strong>
                          <p>
                            {conflictingAllergens.join(", ")} conflicts with the recorded allergy
                            requirement. Do not use this ingredient for them.
                          </p>
                          <div className="button-row inline-conflict-actions">
                            <button className="button secondary" onClick={() => changeStep(0)}>
                              Change ingredient
                            </button>
                            <button
                              className="button danger"
                              onClick={() => {
                                setEquipmentReviewed(false);
                                setSharedEquipment([]);
                                setCleaningPractice("");
                                setDecision("Put the order on hold");
                                changeStep(3);
                                void executeBackendAssessment({
                                  sharedEquipmentIds: [],
                                  cleaningStatus: "",
                                });
                              }}
                            >
                              Put order on hold
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="form-stack equipment-step">
              <fieldset className="equipment-picker">
                <legend>Which equipment will you use for this bake?</legend>
                {equipmentLibrary.map(item => (
                  <label key={item.id}>
                    <input type="checkbox" checked={sharedEquipment.includes(item.id)}
                      onChange={() => setSharedEquipment(previous => previous.includes(item.id) ? previous.filter(id => id !== item.id) : [...previous, item.id])} />
                    <div className="assessment-equipment-icon"><Icon name="equipment" size={24} /></div>
                    <span><strong>{item.name}</strong><small>{item.usage} equipment</small>
                      <small>{!item.exposureKnown ? "Previous exposure unknown" : item.allergens.length ? "Previous exposure: " + item.allergens.join(", ") : "No known exposure reported"}</small>
                      {item.exposureKnown && item.allergens.some(matchesRequirement) && <small style={{ color: "#92570d" }}>Potential customer cross-contact risk</small>}
                    </span>
                  </label>
                ))}
                <label><input type="checkbox" checked={sharedEquipment.includes("__other__")} onChange={() => setSharedEquipment(previous => previous.includes("__other__") ? previous.filter(id => id !== "__other__") : [...previous, "__other__"])} />
                  <div className="assessment-equipment-icon"><Icon name="equipment" size={24} /></div><span><strong>Other equipment</strong><small>Exposure not recorded</small></span>
                </label>
              </fieldset>
              {sharedEquipment.length > 0 && <>
                <div className="cross-contact-inline warning" role="status"><Icon name="alert" /><div><strong>Equipment exposure review</strong><p>{possibleCrossContact}</p></div></div>
                <fieldset><legend>How was the selected equipment cleaned before this bake?</legend>
                  <div className="compact-choice-grid">
                    {[["washed", "Washed", "All selected items washed"], ["wiped", "Wiped only", "One or more items only wiped"], ["not-sure", "Not sure", "Cleaning is uncertain"]].map(([v, t, d]) => <Choice key={v} name="cleaning" value={v} checked={cleaningPractice === v} title={t} detail={d} onChange={() => setCleaningPractice(v as typeof cleaningPractice)} />)}
                  </div>
                </fieldset>
              </>}
              <p className="plain-note safety-plain-note"><Icon name="shield" /> Cleaning and dedicated equipment do not guarantee allergen removal or absence.</p>
            </div>
          )}

          {step === 3 && (
            <div className="form-stack concise-risk-review">
              {assessLoading && (
                <section className="assess-loading-card" aria-live="polite" aria-busy="true">
                  <div className="assess-loading-head">
                    <span className="assess-spinner" aria-hidden="true" />
                    <div>
                      <span className="eyebrow">MULTI-AGENT VERIFICATION IN PROGRESS</span>
                      <h2>Checking allergen risks before you decide</h2>
                    </div>
                  </div>
                  <ol className="loading-steps">
                    {[
                      {
                        label: "Checking recipe",
                        detail: "Comparing ingredient statement and recipe allergens",
                      },
                      {
                        label: "Checking kitchen equipment",
                        detail: "Reviewing shared equipment exposure and cleaning status",
                      },
                      {
                        label: "Independent verification",
                        detail: "Cross-checking findings against original label and evidence citations",
                      },
                    ].map((stage, index) => {
                      const stateClass =
                        index < assessLoadingStage
                          ? "done"
                          : index === assessLoadingStage
                            ? "active"
                            : "pending";
                      return (
                        <li key={stage.label} className={`loading-step ${stateClass}`}>
                          <span className="loading-dot" aria-hidden="true">
                            {index < assessLoadingStage ? <Icon name="check" size={14} /> : index + 1}
                          </span>
                          <div>
                            <strong>{stage.label}</strong>
                            <small>{stage.detail}</small>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              )}

              {!assessLoading && assessError && (
                <section className="primary-risk-summary blocking" role="alert">
                  <div className="primary-risk-heading">
                    <span className="risk-symbol">
                      <Icon name="alert" />
                    </span>
                    <div>
                      <span className="eyebrow">VERIFICATION FAILED — DO NOT ASSUME SAFE</span>
                      <h2>Could not complete the allergen check</h2>
                    </div>
                  </div>
                  <div className="action-guidance">
                    <strong>What happened</strong>
                    <p>{assessError}</p>
                    <p style={{ marginTop: 6 }}>
                      HoneyHive will not show a no-conflict result when verification fails. Check
                      that the backend server is running and retry, or put the order on hold.
                    </p>
                  </div>
                  <div className="button-row">
                    <button
                      className="button primary"
                      type="button"
                      onClick={() => void executeBackendAssessment()}
                    >
                      Retry verification
                    </button>
                    <button
                      className="button secondary"
                      type="button"
                      onClick={() => changeStep(2)}
                    >
                      Back to equipment
                    </button>
                  </div>
                </section>
              )}

              {!assessLoading && assessResult && (() => {
                const summary = assessResult.baker_summary;
                const bannerTone =
                  summary.risk_level === "HIGH_CONCERN"
                    ? "blocking"
                    : summary.risk_level === "NO_CONFLICTS_DETECTED"
                      ? "review"
                      : "caution";
                const riskLabelMap: Record<typeof summary.risk_level, string> = {
                  HIGH_CONCERN: "HIGH CONCERN — STOP AND REVIEW",
                  REVIEW_REQUIRED: "REVIEW REQUIRED",
                  INSUFFICIENT_EVIDENCE: "INSUFFICIENT EVIDENCE",
                  NO_CONFLICTS_DETECTED: "NO CONFLICTS DETECTED — CONFIRM BEFORE BAKING",
                };
                return (
                  <section
                    className={`primary-risk-summary ${bannerTone}`}
                    aria-labelledby="risk-summary-title"
                  >
                    <div className="primary-risk-heading">
                      <span className="risk-symbol">
                        <Icon name={summary.risk_level === "NO_CONFLICTS_DETECTED" ? "check" : "alert"} />
                      </span>
                      <div>
                        <span className="eyebrow">{riskLabelMap[summary.risk_level]}</span>
                        <h2 id="risk-summary-title">{summary.headline}</h2>
                      </div>
                    </div>
                    <p className="baker-plain-summary">{summary.plain_language_summary}</p>
                    <div className="risk-facts">
                      <div>
                        <small>SELECTED INGREDIENT</small>
                        <strong>{summary.ingredient}</strong>
                      </div>
                      <div>
                        <small>TARGET RECIPE</small>
                        <strong>{summary.recipe_name}</strong>
                      </div>
                      <div>
                        <small>CUSTOMER CHECK</small>
                        <strong>{summary.customer_conflicts.summary}</strong>
                      </div>
                    </div>
                    {summary.recommended_next_steps.length > 0 && (
                      <div className="action-guidance">
                        <strong>Recommended next steps</strong>
                        <ul className="next-steps-list">
                          {summary.recommended_next_steps.map((stepText) => (
                            <li key={stepText}>{stepText}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="risk-chip-groups">
                      <div>
                        <span>Confirmed allergens</span>
                        <div className="allergen-list neutral-chips">
                          {summary.confirmed_allergens.length ? (
                            summary.confirmed_allergens.map((item) => <span key={item}>{item}</span>)
                          ) : (
                            <span>None declared</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <span>Newly introduced to recipe</span>
                        <div className="allergen-list">
                          {summary.newly_introduced_allergens.length ? (
                            summary.newly_introduced_allergens.map((item) => (
                              <span key={item}>{item}</span>
                            ))
                          ) : (
                            <span>None newly introduced</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <span>Precautionary statements</span>
                        <div className="allergen-list precautionary-chips">
                          {summary.precautionary_statements.length ? (
                            summary.precautionary_statements.map((item) => (
                              <span key={item}>{item}</span>
                            ))
                          ) : (
                            <span>None listed</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <span>Cross-contact ({summary.cross_contact_summary.risk_level})</span>
                        <div className="allergen-list">
                          <span>{summary.cross_contact_summary.explanation}</span>
                        </div>
                      </div>
                      <div>
                        <span>Missing evidence</span>
                        <div className="allergen-list">
                          {summary.missing_evidence.length ? (
                            summary.missing_evidence.map((item) => <span key={item}>{item}</span>)
                          ) : (
                            <span>No missing evidence flagged</span>
                          )}
                        </div>
                      </div>
                      {summary.uncertainties.length > 0 && (
                        <div>
                          <span>Uncertainties</span>
                          <div className="allergen-list">
                            {summary.uncertainties.map((item) => (
                              <span key={item}>{item}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <p className="plain-note safety-plain-note">
                      <Icon name="shield" /> {summary.safety_notice}
                    </p>
                  </section>
                );
              })()}

              {!assessLoading && (assessResult?.agent_trace || assessErrorTrace) && (() => {
                const trace = assessResult?.agent_trace ?? assessErrorTrace!;
                const activeRecipeName =
                  assessResult?.baker_summary.recipe_name ||
                  (type === "recipe" ? recipeName : selectedRecipe?.name || "your recipe");
                const activeEquipNames =
                  assessResult?.baker_summary.cross_contact_summary.selected_equipment ||
                  selectedEquipment.map((item) => item.name);
                const activeEquipLabel = activeEquipNames.length
                  ? `shared ${activeEquipNames.join(" and ")}`
                  : "shared kitchen equipment";

                const agentEntries = [
                  {
                    key: "AGENT_1",
                    title: "1. Ingredient & Recipe Check",
                    rawTitle: "Agent 1 — Ingredient & Recipe Intelligence",
                    fallback: "Compared the ingredient label against your recipe allergens.",
                    output: trace.agent1_output,
                  },
                  {
                    key: "AGENT_2",
                    title: "2. Kitchen Equipment Check",
                    rawTitle: "Agent 2 — Production Risk Intelligence",
                    fallback: "Reviewed shared kitchen equipment exposure and cleaning status.",
                    output: trace.agent2_output,
                  },
                  {
                    key: "AGENT_3",
                    title: "3. Independent Double-Check",
                    rawTitle: "Agent 3 — Independent Compliance Verifier",
                    fallback: "Independently checked all findings against your label and recipe details.",
                    output: trace.agent3_output,
                  },
                ];

                return (
                  <details className="evidence technical-evidence">
                    <summary>
                      How HoneyHive checked this (technical details) <Icon name="chevron" />
                    </summary>
                    <div>
                      <div className="trace-steps-stack">
                        {agentEntries.map(({ key, title, fallback, output }) => {
                          const execStatus = output?.execution_status || "NOT_RUN";
                          const valStatus = trace.validation_reports?.[key]?.status || "NOT_VALIDATED";
                          const resultObj = output?.result as Record<string, unknown> | undefined;
                          const rawSummary =
                            typeof resultObj?.summary === "string"
                              ? resultObj.summary
                              : output?.error || "";
                          const cleanSummary =
                            cleanTraceSummaryForBaker(
                              rawSummary,
                              activeRecipeName,
                              activeEquipLabel,
                            ) || fallback;
                          const ok = execStatus === "SUCCESS" && valStatus === "CHECKS_PASSED";
                          return (
                            <div key={key} className={`trace-step-card ${ok ? "done" : "attention"}`}>
                              <span className="trace-step-icon">
                                <Icon name={ok ? "check" : "alert"} size={18} />
                              </span>
                              <div className="trace-step-body">
                                <div className="trace-step-head">
                                  <strong>{title}</strong>
                                  <Status type={ok ? "success" : "warning"}>
                                    {ok ? "Passed" : "Issue found"}
                                  </Status>
                                </div>
                                <p>{cleanSummary}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <details className="trace-raw-details">
                        <summary>Show raw technical trace (for developers)</summary>
                        <div className="trace-raw-body">
                          <div className="trace-meta-grid">
                            <div>
                              <small>CASE ID</small>
                              <strong>{assessResult?.case_id || "FAILED_RUN"}</strong>
                            </div>
                            <div>
                              <small>WORKFLOW STATUS</small>
                              <strong>{assessResult?.workflow_status || "FAILED"}</strong>
                            </div>
                            <div>
                              <small>VALIDATION STATUS</small>
                              <strong>{trace.evidence_validation_status || "UNKNOWN"}</strong>
                            </div>
                            <div>
                              <small>RECHECK COUNT</small>
                              <strong>{trace.recheck_count ?? 0}</strong>
                            </div>
                          </div>

                          <div className="evidence-excerpts">
                            {agentEntries.map(({ key, rawTitle, output }) => {
                              const execStatus = output?.execution_status || "NOT_RUN";
                              const valStatus =
                                trace.validation_reports?.[key]?.status || "NOT_VALIDATED";
                              const resultObj = output?.result as
                                | Record<string, unknown>
                                | undefined;
                              const rawSummary =
                                typeof resultObj?.summary === "string"
                                  ? resultObj.summary
                                  : output?.error || "No summary returned.";
                              return (
                                <p key={key}>
                                  <b>
                                    {rawTitle} ({execStatus} · Validation: {valStatus}):
                                  </b>{" "}
                                  {rawSummary}
                                </p>
                              );
                            })}
                            {trace.execution_log?.length > 0 && (
                              <p>
                                <b>Execution log:</b>{" "}
                                {trace.execution_log
                                  .map(
                                    (entry) =>
                                      `${entry.node ?? "node"}: ${entry.status ?? "?"}` +
                                      (typeof entry.duration_seconds === "number"
                                        ? ` (${entry.duration_seconds}s)`
                                        : ""),
                                  )
                                  .join(" → ")}
                              </p>
                            )}
                            {trace.errors?.length > 0 && (
                              <p>
                                <b>Errors:</b> {trace.errors.join("; ")}
                              </p>
                            )}
                            {trace.unresolved_validation_issues?.length > 0 && (
                              <p>
                                <b>Unresolved validation issues:</b>{" "}
                                {trace.unresolved_validation_issues.length}
                              </p>
                            )}
                          </div>

                          <pre className="trace-json">{JSON.stringify(trace, null, 2)}</pre>
                        </div>
                      </details>

                      <p className="source-note">
                        This check supports your review; final allergen decisions remain with you as
                        the baker.
                      </p>
                    </div>
                  </details>
                );
              })()}
            </div>
          )}

          {step === 3 && (
            <div className="form-stack decision-step compact-decision">
              <fieldset>
                <legend>
                  What would you like to do next? <span className="required">Required</span>
                </legend>
                <Choice
                  name="decision"
                  value="Choose another ingredient"
                  checked={decision === "Choose another ingredient"}
                  title="Choose another ingredient"
                  detail="Go back and compare a different label"
                  onChange={() => setDecision("Choose another ingredient")}
                />
                <Choice
                  name="decision"
                  value="Put the order on hold"
                  checked={decision === "Put the order on hold"}
                  title="Put the order on hold"
                  detail="Pause until you have clearer information"
                  onChange={() => setDecision("Put the order on hold")}
                />
                <Choice
                  name="decision"
                  value="Save for later review"
                  checked={decision === "Save for later review"}
                  title="Save for later review"
                  detail="Keep this assessment in History without approving safety"
                  onChange={() => setDecision("Save for later review")}
                />
              </fieldset>
              <label htmlFor="reviewNotes">Optional notes</label>
              <textarea
                id="reviewNotes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add anything you want to remember"
              />
              <div ref={finalConfirmRef} className="confirmation-wrap">
                <label className={`confirmation${finalConfirmError ? " confirmation-error" : ""}`}>
                  <input
                    type="checkbox"
                    checked={confirmed}
                    aria-invalid={finalConfirmError}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setConfirmed(checked);
                      if (checked) setFinalConfirmError(false);
                    }}
                  />
                  <span>
                    I reviewed the original label, allergy requirements, shared-utensil information
                    and unresolved warnings. I understand HoneyHive does not certify product safety.
                  </span>
                </label>
                {finalConfirmError && (
                  <p className="confirmation-inline-error" role="alert">
                    Please tick this box to confirm you reviewed the label and warnings before
                    continuing.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flow-actions">
            <button
              className="button secondary"
              onClick={() => (step ? changeStep(step - 1) : setDiscardOpen(true))}
            >
              Back
            </button>
            <button
              className="button primary"
              onClick={goNext}
              disabled={(step === 0 && extracting) || (step === 3 && assessLoading)}
            >
              {step === 3 ? "Save assessment" : "Continue"}
              <Icon name="arrow" />
            </button>
          </div>
        </section>
      </div>
      {discardOpen && (
        <div className="dialog-backdrop">
          <div
            className="discard-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="discard-title"
            aria-describedby="discard-copy"
          >
            <span className="dialog-icon">
              <Icon name="alert" />
            </span>
            <h2 id="discard-title">Discard this assessment?</h2>
            <p id="discard-copy">Your answers and label information will not be saved.</p>
            <div className="button-row">
              <button className="button secondary" autoFocus onClick={() => setDiscardOpen(false)}>
                Keep editing
              </button>
              <button className="button danger" onClick={onCancel}>
                Discard assessment
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function ListingPage({
  page,
  navigate,
  assessments,
  openAssessment,
  customers,
  ingredients,
  recipes,
  onSaveCustomer,
  onDeleteCustomer,
  onSaveIngredient,
  onDeleteIngredient,
  onSaveRecipe,
  onDeleteRecipe,
}: {
  page: string;
  navigate: (p: string, item?: string) => void;
  assessments: Assessment[];
  openAssessment: (a: Assessment) => void;
  customers: CustomerRecord[];
  ingredients: IngredientRecord[];
  recipes: RecipeRecord[];
  onSaveCustomer: (record: CustomerRecord) => void;
  onDeleteCustomer: (id: string) => void;
  onSaveIngredient: (record: IngredientRecord) => boolean;
  onDeleteIngredient: (id: string) => boolean;
  onSaveRecipe: (record: RecipeRecord) => boolean;
  onDeleteRecipe: (id: string) => boolean;
}) {
  if (page === "History")
    return (
      <Page
        title="Assessment History"
        intro="Saved assessments are stored in this browser."
      >
        <div className="check-list">
          {assessments.length ? (
            assessments.map((a) => (
              <button className="check-row" key={a.id} onClick={() => openAssessment(a)}>
                <span className="check-type">
                  <Icon name="history" />
                </span>
                <span className="check-main">
                  <strong>{a.trigger}</strong>
                  <small>
                    {a.id} · {new Date(a.timestamp).toLocaleString()}
                  </small>
                </span>
                <Status type={a.status === "Review completed" ? "success" : "warning"}>
                  {a.status}
                </Status>
                <Icon name="chevron" />
              </button>
            ))
          ) : (
            <div className="empty-state">No saved assessments yet.</div>
          )}
        </div>
      </Page>
    );
  if (page === "My Recipes")
    return (
      <Page
        title="My Recipes"
        intro="Reuse saved ingredients while keeping each recipe under your control."
      >
        <RecipesLibrary
          records={recipes}
          ingredients={ingredients}
          onSave={onSaveRecipe}
          onDelete={onDeleteRecipe}
          onView={(id) => navigate("Recipe Details", id)}
        />
      </Page>
    );
  if (page === "Ingredients")
    return (
      <Page
        title="My Ingredients"
        intro="Save package information for reuse. Missing information never means allergen-free."
      >
        <IngredientsLibrary
          records={ingredients}
          onSave={onSaveIngredient}
          onDelete={onDeleteIngredient}
          onView={(id) => navigate("Ingredient Details", id)}
        />
      </Page>
    );
  if (page === "My Customers")
    return (
      <Page
        title="My Customers"
        intro="Save only fictional names and allergy requirements needed for prototype checks."
      >
        <CustomersLibrary records={customers} onSave={onSaveCustomer} onDelete={onDeleteCustomer} />
      </Page>
    );
  if (page === "Kitchen Equipment")
    return (
      <Page
        title="Kitchen Equipment"
        intro="Shared-equipment records are supporting information, not proof of allergen-free equipment."
      >
        <div className="detail-panel">
          <h2>Home kitchen</h2>
          {[
            "Stand mixer — shared with tree nuts",
            "Mixing bowls — shared with nut products",
            "Baking trays — dedicated trays recorded",
          ].map((x) => (
            <div className="detail-row" key={x}>
              <div className="equipment-icon">
                <Icon name="equipment" size={28} />
              </div>
              <span>{x}</span>
              <Status>Review exposure</Status>
            </div>
          ))}
          <button className="button primary" onClick={() => navigate("Check Allergens")}>
            Review during an assessment
          </button>
        </div>
      </Page>
    );
  return (
    <Page
      title="Help & Support"
      intro="Plain-language guidance for using HoneyHive."
    >
      <div className="detail-panel help-panel">
        <h2>How HoneyHive helps</h2>
        <p>
          Choose the workflow that matches your change, copy label information exactly, review
          customer and kitchen details, then record your own decision.
        </p>
        <h3>What HoneyHive cannot do</h3>
        <p>
          It cannot certify food safety, guarantee that equipment is allergen-free, or replace the
          original package label and your kitchen procedures.
        </p>
        <h3>Need to recover?</h3>
        <p>
          Use Back to correct an entry. Cancel asks before discarding. Assessments marked on hold
          can be reviewed from History.
        </p>
      </div>
    </Page>
  );
}
function Page({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <main className="page content-page">
      <header className="content-heading">
        <span className="eyebrow">HONEYHIVE WORKSPACE</span>
        <h1>{title}</h1>
        <p>{intro}</p>
      </header>
      {children}
      <SafetyNotice />
    </main>
  );
}
function DetailPage({
  kind,
  item,
  assessment,
  back,
  ingredients,
  recipes,
}: {
  kind: string;
  item: string;
  assessment?: Assessment;
  back: () => void;
  ingredients: IngredientRecord[];
  recipes: RecipeRecord[];
}) {
  const r = recipes.find((x) => x.id === item);
  const i = ingredients.find((x) => x.id === item);
  const recipeIngredients =
    r?.ingredientSnapshots.map(
      (snapshot) => ingredients.find((ingredient) => ingredient.id === snapshot.id) || snapshot,
    ) || [];
  const recipeAllergens = [
    ...new Set(recipeIngredients.flatMap((ingredient) => ingredient.confirmedAllergens)),
  ];
  const recipePrecautions = [
    ...new Set(recipeIngredients.flatMap((ingredient) => ingredient.precautionaryStatements)),
  ];
  const removedIngredients =
    r?.ingredientSnapshots.filter(
      (snapshot) => !ingredients.some((ingredient) => ingredient.id === snapshot.id),
    ) || [];
  return (
    <main className="page content-page">
      <button className="back-button" onClick={back}>
        <Icon name="back" /> Back
      </button>
      <div className="detail-panel assessment-detail">
        <span className="eyebrow">{kind.toUpperCase()}</span>
        <h1>{assessment?.trigger || r?.name || i?.name}</h1>
        {assessment ? (
          <>
            <div className="summary-meta">
              <Status type={assessment.status === "Review completed" ? "success" : "warning"}>
                {assessment.status}
              </Status>
              <span>
                {assessment.id} · {new Date(assessment.timestamp).toLocaleString()}
              </span>
            </div>
            <dl>
              {[
                ["Operational trigger", assessment.trigger],
                ["Original ingredient", assessment.original],
                ["New ingredient / recipe", assessment.candidate],
                ["Affected recipes", assessment.affected.join(", ")],
                ["Confirmed allergens", assessment.confirmed.join(", ") || "None verified"],
                [
                  "Precautionary statements",
                  assessment.precautionary.join(", ") || "None verified",
                ],
                ["Potential cross-contact", assessment.crossContact.join("; ") || "None recorded"],
                ["Customer conflict", assessment.conflict],
                [
                  "Missing evidence",
                  assessment.missing.join("; ") || "No unresolved evidence recorded",
                ],
                ["Human decision", assessment.decision],
                ["Review notes", assessment.notes || "No notes entered"],
                ["Assessment status", assessment.status],
              ].map(([a, b]) => (
                <div key={a}>
                  <dt>{a}</dt>
                  <dd>{b}</dd>
                </div>
              ))}
            </dl>
            <SafetyNotice />
            <div className="print-disclaimer">
              HoneyHive is decision support, not food safety certification. Always verify original
              package labels and kitchen practices.
            </div>
            <div className="button-row assessment-actions">
              <button className="button primary" onClick={back}>
                View History
              </button>
              <button className="button secondary" onClick={() => window.print()}>
                Print summary
              </button>
            </div>
          </>
        ) : r ? (
          <>
            <p>Saved recipe with declared allergens:</p>
            <div className="allergen-list">
              {recipeAllergens.map((a) => (
                <span key={a}>{a}</span>
              ))}
            </div>
            <p>
              <strong>Precautionary statements:</strong>{" "}
              {recipePrecautions.join(", ") || "None recorded"}
            </p>
            <p>
              <strong>Saved ingredients:</strong>{" "}
              {recipeIngredients.map((ingredient) => ingredient.name).join(", ")}
            </p>
            {removedIngredients.length > 0 && (
              <p className="record-warning">
                {removedIngredients.map((ingredient) => ingredient.name).join(", ")} was removed
                from the ingredient library. Its saved allergen snapshot is still shown here.
              </p>
            )}
            <p className="detail-copy">
              Missing label information is never treated as an allergen-free claim.
            </p>
          </>
        ) : i ? (
          <>
            <p>
              <strong>Brand:</strong> {i.brand}
            </p>
            <p>
              <strong>Saved statement:</strong> {i.ingredientStatement}
            </p>
            <p>
              <strong>Confirmed allergens:</strong>{" "}
              {i.confirmedAllergens.join(", ") || "None recorded"}
            </p>
            <p>
              <strong>Precautionary statements:</strong>{" "}
              {i.precautionaryStatements.join(", ") || "None recorded"}
            </p>
            <p>
              <strong>Information source:</strong>{" "}
              {i.source === "simulated" ? "Simulated extraction" : "Manually confirmed"}
            </p>
            <p className="detail-copy">
              Always compare this saved statement with the current package.
            </p>
          </>
        ) : null}
      </div>
    </main>
  );
}

function persistLibrary<T>(key: string, records: T[], setRecords: (records: T[]) => void) {
    if (!saveListToStorage(key, records)) {
      return false;
    }
    setRecords(records);
    return true;
  }

  function upsertRecord<T extends { id: string }>(items: T[], record: T) {
    return items.some((item) => item.id === record.id)
      ? items.map((item) => (item.id === record.id ? record : item))
      : [record, ...items];
  }

  export default function App() {
    const [equipmentLibrary, setEquipmentLibrary] = useState<EquipmentRecord[]>(() =>
      loadListFromStorage(STORAGE_KEYS.equipment, defaultEquipment),
    );
    const [active, setActive] = useState("Home");
    const [flow, setFlow] = useState<FlowType | null>(null);
    const [menu, setMenu] = useState(false);
    const [detail, setDetail] = useState<{
      kind: string;
      item: string;
      assessment?: Assessment;
    } | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>(() =>
        loadListFromStorage<Assessment>(STORAGE_KEYS.history, []),
      );
  const [customers, setCustomers] = useState<CustomerRecord[]>(() =>
        loadListFromStorage(STORAGE_KEYS.customers, defaultCustomers),
      );
    const [ingredientLibrary, setIngredientLibrary] = useState<IngredientRecord[]>(() =>
      loadListFromStorage(STORAGE_KEYS.ingredients, defaultIngredients),
    );
    const [recipeLibrary, setRecipeLibrary] = useState<RecipeRecord[]>(() =>
      loadListFromStorage(STORAGE_KEYS.recipes, defaultRecipes),
    );

    useEffect(() => {
      saveListToStorage(STORAGE_KEYS.equipment, equipmentLibrary);
    }, [equipmentLibrary]);
    useEffect(() => {
      saveListToStorage(STORAGE_KEYS.history, assessments);
    }, [assessments]);
    useEffect(() => {
      saveListToStorage(STORAGE_KEYS.customers, customers);
    }, [customers]);
    useEffect(() => {
      saveListToStorage(STORAGE_KEYS.ingredients, ingredientLibrary);
    }, [ingredientLibrary]);
    useEffect(() => {
      saveListToStorage(STORAGE_KEYS.recipes, recipeLibrary);
    }, [recipeLibrary]);

    const resetDemoData = () => {
      clearAllDemoStorage();
      setIngredientLibrary(defaultIngredients);
      setRecipeLibrary(defaultRecipes);
      setCustomers(defaultCustomers);
      setEquipmentLibrary(defaultEquipment);
      setAssessments([]);
      setDetail(null);
    };
    useEffect(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      const mainEl = document.querySelector<HTMLElement>("main.page, main.flow-page");
      if (mainEl) mainEl.scrollTop = 0;
    }, [active, flow, detail]);
    useEffect(() => {
      if (!menu) return;
      const closeOnEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") setMenu(false);
      };
      window.addEventListener("keydown", closeOnEscape);
      return () => window.removeEventListener("keydown", closeOnEscape);
    }, [menu]);
    const navigate = (p: string, item?: string) => {
      setMenu(false);
      setDetail(null);
      if (p === "Check Allergens") {
        setFlow("brand");
        return;
      }
      if (p === "Recipe Details" || p === "Ingredient Details")
        setDetail({ kind: p, item: item || "" });
      else setActive(p);
    };
    const openAssessment = (a: Assessment) => {
      setDetail({ kind: "Assessment Details", item: a.id, assessment: a });
      setActive("History");
    };
    const save = (a: Assessment) => {
      setAssessments((prev) => {
        const next = [a, ...prev];
        saveListToStorage(STORAGE_KEYS.history, next);
        return next;
      });
      setFlow(null);
      openAssessment(a);
    };
    const saveCustomer = (record: CustomerRecord) =>
      setCustomers((items) =>
        items.some((item) => item.id === record.id)
          ? items.map((item) => (item.id === record.id ? record : item))
          : [record, ...items],
      );
    const saveIngredient = (record: IngredientRecord) =>
      persistLibrary(
        STORAGE_KEYS.ingredients,
        upsertRecord(ingredientLibrary, record),
        setIngredientLibrary,
      );
    const saveRecipe = (record: RecipeRecord) =>
    persistLibrary(STORAGE_KEYS.recipes, upsertRecord(recipeLibrary, record), setRecipeLibrary);
    if (flow)
      return (
        <AssessmentFlow
          type={flow}
          onCancel={() => setFlow(null)}
          onSave={save}
          ingredientLibrary={ingredientLibrary}
          recipeLibrary={recipeLibrary}
          customers={customers}
          equipmentLibrary={equipmentLibrary}
        />
      );
    return (
      <div className="app-shell">
        <Sidebar active={active} onNavigate={navigate} />
        <MobileHeader onMenu={() => setMenu(true)} />
        {menu && (
          <div className="mobile-drawer-backdrop" onClick={() => setMenu(false)}>
            <aside
              className="mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="drawer-head">
                <Logo />
                <button
                  className="icon-button"
                  onClick={() => setMenu(false)}
                  aria-label="Close menu"
                >
                  <Icon name="close" />
                </button>
              </div>
              {[
                ...navItems,
                { label: "My Customers", icon: "profile" as IconName },
                { label: "Kitchen Equipment", icon: "equipment" as IconName },
                { label: "Help & Support", icon: "help" as IconName },
              ].map((x) => (
                <button key={x.label} onClick={() => navigate(x.label)}>
                  <Icon name={x.icon} />
                  {x.label}
                </button>
              ))}
            </aside>
          </div>
        )}
        {detail ? (
          <DetailPage
            {...detail}
            ingredients={ingredientLibrary}
            recipes={recipeLibrary}
            back={() => {
              setDetail(null);
              setActive(
                detail.kind.includes("Recipe")
                  ? "My Recipes"
                  : detail.kind.includes("Ingredient")
                    ? "Ingredients"
                    : "History",
              );
            }}
          />
        ) : active === "Home" ? (
          <Dashboard
            assessments={assessments}
            startFlow={setFlow}
            navigate={navigate}
            openAssessment={openAssessment}
            recipeCount={recipeLibrary.length}
            ingredientCount={ingredientLibrary.length}
            customerCount={customers.length}
            equipmentCount={equipmentLibrary.length}
            onResetDemoData={resetDemoData}
          />
        ) : active === "Kitchen Equipment" ? (
          <Page
            title="Kitchen Equipment"
            intro="Manage your saved equipment and previous allergen exposure."
          >
            <EquipmentLibrary equipment={equipmentLibrary} onChange={setEquipmentLibrary} />
          </Page>
        ) : (
          <ListingPage
            page={active}
            navigate={navigate}
            assessments={assessments}
            openAssessment={openAssessment}
            customers={customers}
            ingredients={ingredientLibrary}
            recipes={recipeLibrary}
            onSaveCustomer={saveCustomer}
            onDeleteCustomer={(id) => setCustomers((items) => items.filter((item) => item.id !== id))}
            onSaveIngredient={saveIngredient}
            onDeleteIngredient={(id) =>
              persistLibrary(
                STORAGE_KEYS.ingredients,
                ingredientLibrary.filter((item) => item.id !== id),
                setIngredientLibrary,
              )
            }
            onSaveRecipe={saveRecipe}
            onDeleteRecipe={(id) =>
              persistLibrary(
                STORAGE_KEYS.recipes,
                recipeLibrary.filter((item) => item.id !== id),
                setRecipeLibrary,
              )
            }
          />
        )}
        <MobileNav active={active} onNavigate={navigate} />
      </div>
    );
  }
