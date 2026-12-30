# System Limitations — HoneyHive

### Team Paper Planes | SLIIT | SparkX '26

HoneyHive is an AI-powered **decision-support prototype** designed to help home-based and small baking businesses spot potential allergen risks during ingredient, supplier, or recipe changes. Because food allergies carry serious health risks, it is important to be transparent about what the system **cannot** do and where its current prototype boundaries lie.

---

## 1. Food Safety & Regulatory Boundaries

- **Not a Safety Certification Tool:** HoneyHive does **not** certify that any ingredient, recipe, or finished baked product is allergen-free, safe for consumption, or compliant with local or international food safety regulations (e.g., SLS, FDA, EU FIC).
- **Mandatory Human Review:** All AI-generated findings, label extractions, and risk summaries must be reviewed and verified by a human baker against the original physical packaging before preparing or releasing an order.
- **Missing Information ≠ Safe:** If an ingredient record, label photo, or shared-equipment log is incomplete, unreadable, or missing, the system treats the risk as **unresolved/unknown** rather than safe.
- **Cross-Contact vs. Confirmed Contamination:** Shared-equipment flags indicate *potential* cross-contact risk only. HoneyHive does **not** test products, detect trace allergens, or validate the effectiveness of kitchen cleaning and sanitation procedures.

---

## 2. AI & Label Extraction Limitations

- **OCR / Vision Sensitivity:** The Gemini-powered label reader can misread or omit text from blurry, glare-heavy, curved, wrinkled, low-contrast, or partially cropped packaging photos. Non-English or tiny-font ingredient lists may also reduce extraction accuracy.
- **LLM Reasoning & Ambiguity:** While the three-agent LangGraph workflow cross-checks evidence and allows up to one targeted recheck, large language models can still misinterpret ambiguous ingredient names (e.g., derived emulsifiers, natural flavorings, or regional synonyms) or complex precautionary (*"may contain"*) statements.
- **External API Dependency & Latency:** Live allergen checks and label extraction rely on external Gemini API availability. During peak demand or rate limits (`429` / `503`), the backend retries automatically and falls back to `gemini-2.5-flash-lite`, which can increase response times. If both models are temporarily unavailable, no safety result is generated and the baker must review the label manually.
- **Bounded Verification Loop:** To keep response times practical and prevent infinite loops, Agent 3 (Independent Allergen Verifier) requests a **maximum of one targeted recheck** per assessment. Unresolved discrepancies after that limit are handed off for human review.

---

## 3. Data Storage, Privacy & Security (Current Prototype)

- **Browser-Local Storage (No Cloud Database):** Customer profiles, recipes, ingredients, equipment logs, and check history are stored locally in the user's browser rather than a centralized cloud database. Data does not automatically sync across devices (e.g., between a laptop and a phone) and will be lost if browser storage is cleared.
- **No Authentication / Multi-User Accounts:** To keep the competition demo accessible with minimal friction, login and role-based access control are intentionally omitted in this prototype. In a production deployment, baker accounts, encrypted server-side storage, and strict access controls would be required.
- **Minimal Personal Data Scope:** Customer profiles are restricted to practical order-safety fields (nickname, allergens to avoid, precautionary preference, and optional contact/delivery details). The system is **not** designed to store sensitive medical records, diagnoses, or payment information.

---

## 4. Scope & Validation Limitations

- **Pilot Focus:** The current prototype is tailored to small, home-based baking workflows (limited recipe/ingredient catalogs and shared domestic kitchen equipment) and has not yet been integrated with industrial ERP, batch-tracking, or barcode/GS1 systems.
- **Preliminary User Validation:** Initial discovery feedback came from a single exploratory survey response from a home-based baker (reporting 31–60 minutes spent checking ingredient suitability for allergic customers). Broader field testing with more bakeries and food-safety reviewers is needed before any commercial rollout.
- **Free-Tier Hosting Cold Starts:** Because the live demo backend is hosted on Render's free tier, the first API request after a period of inactivity may experience a short wake-up delay (typically 30–60 seconds).

---

## 5. Prototype Data & Simulated Integrations

- **Demonstration Data:** Any preloaded ingredients, recipes, customer profiles, and equipment records provided for demonstration purposes are sample data and do not represent verified commercial product information.
- **AI-Generated Results:** Allergen extraction and risk assessments are AI-generated outputs and are not independently certified or guaranteed to be accurate.
- **External Integrations:** Any functionality that uses simulated data or does not connect to a live external service is identified as a prototype feature within the application.
- **Testing Scope:** The prototype demonstrates the intended verification workflow and should not be treated as a validated production food-safety system.

*HoneyHive supports safer decision-making—it never replaces reading the original label or using human judgment.*
