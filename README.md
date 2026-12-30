# HoneyHive — Multi-Agent Ingredient-to-Label Allergen Verification System

**Team Paper Planes | SLIIT | SparkX '26**

*Every ingredient matters.*

---

## 1. Project Overview

HoneyHive is an AI-powered, multi-agent decision-support application designed to help baking businesses identify potential allergen risks caused by ingredient, supplier, and recipe changes.

The system connects ingredient label declarations, recipes, shared kitchen equipment records, and customer-specific allergen requirements to identify potential discrepancies before products are prepared or released.

The initial target audience is home-based baking businesses, with potential expansion into commercial bakeries, biscuit manufacturers, and confectionery manufacturers.

## 2. Live Application

| Component | Link |
|---|---|
| Web Application | [Launch HoneyHive](https://paper-planes-spark-x26.vercel.app) |
| Backend API | [Backend URL](https://paperplanes-sparkx26.onrender.com) |
| API Documentation | [Swagger Documentation](https://paperplanes-sparkx26.onrender.com/docs) |

## 3. Core User Journey

HoneyHive focuses on a change-triggered allergen verification workflow.

1. **Provide Ingredient Information:** Upload an ingredient label or provide ingredient information.
2. **Identify Changes:** Compare ingredient compositions, brands, supplier specifications, or recipe changes.
3. **Analyze Affected Recipes:** Identify products and recipes that may be affected by the change.
4. **Assess Production Risks:** Examine shared equipment and cleaning records for potential cross-contact risks.
5. **Verify Findings:** An independent AI agent examines the original evidence and cross-checks the findings.
6. **Review Risk Report:** Generate an evidence-backed report highlighting potential allergen risks, discrepancies, and missing information.
7. **Human Decision:** A human reviews the findings before making production or customer-related decisions.

## 4. Multi-Agent Architecture

HoneyHive uses three specialized AI agents orchestrated through LangGraph.

### Agent 1 — Ingredient & Recipe Intelligence

- Compares ingredient compositions and allergen declarations.
- Identifies newly introduced allergens.
- Determines potentially affected recipes and products.

### Agent 2 — Kitchen & Production Risk Intelligence

- Reviews shared equipment and cleaning records.
- Identifies potential allergen cross-contact risks.
- Highlights missing or insufficient evidence.

### Agent 3 — Independent Allergen Verifier

- Independently examines original source evidence.
- Cross-checks findings from upstream agents.
- Identifies inconsistencies in allergen declarations.
- Requests a maximum of one targeted recheck when necessary.

### Workflow

```mermaid
flowchart TD
    A[Ingredient or Recipe Change] --> B[Evidence Collection and Label Extraction]
    B --> C[Ingredient and Recipe Intelligence]
    C --> D[Kitchen and Production Risk Intelligence]
    D --> E[Independent Allergen Verifier]
    E --> F{Recheck Required?}
    F -->|Yes - Maximum Once| G[Targeted Recheck]
    G --> E
    F -->|No or Limit Reached| H[Evidence-Backed Risk Report]
    H --> I[Mandatory Human Review]
```

## 5. Key Features

- Change-triggered allergen verification.
- AI-assisted ingredient label reading from uploaded photographs.
- Ingredient brand and specification comparison.
- Affected recipe identification.
- Shared kitchen equipment and cross-contact risk assessment.
- Customer-specific allergen profiles.
- Independent evidence verification.
- Maximum one targeted recheck.
- Plain-English, source-linked risk reports.
- Mandatory human review.
- Automatic API retries and fallback Gemini model switching.

## 6. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn |
| Agent Orchestration | LangGraph, LangChain |
| Generative AI | Google Gemini |
| Primary Model | `gemini-3.5-flash-lite` |
| Fallback Model | `gemini-2.5-flash-lite` |
| Data Storage | JSON, CSV, Browser Storage |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | GitHub |

## 7. Running Locally

### Prerequisites

- Python 3.11 or later
- Node.js 18 or later
- npm
- Git
- Google Gemini API key

### Step 1 — Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd YOUR_REPOSITORY_NAME
```

### Step 2 — Configure the Backend

Navigate to the backend directory:

```bash
cd Backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it.

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file using `.env.example` as a reference.

Configure the following variables:

```env
GOOGLE_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODEL=gemini-2.5-flash-lite
```

Start the backend:

```bash
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### Step 3 — Configure the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

### Step 4 — Start Using HoneyHive

Once both services are running:

1. Open the frontend in your browser.
2. Navigate through the available application features.
3. Provide ingredient and recipe information.
4. Initiate the allergen verification workflow.
5. Review the generated findings and supporting evidence.

**Note:** The Google Gemini API key is required for Gemini-powered functionality. Any features using mock or preloaded data are identified in the application and the limitations documentation.

## 8. Environment Configuration

The repository includes an `.env.example` file containing the required environment variable names.

Example:

```env
GOOGLE_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODEL=gemini-2.5-flash-lite
```

Copy this file to `Backend/.env` and provide the required credentials.

Never commit actual API keys, passwords, or personal information to the repository.

## 9. Data and Storage

The prototype uses JSON, CSV, and browser storage to manage structured information relating to:

- Ingredients and allergen declarations.
- Recipes and product compositions.
- Shared kitchen equipment.
- Cleaning records.
- Customer allergen requirements.

Refer to `docs/submission-4/LIMITATIONS.md` for the distinction between implemented functionality, mock data, and simulated integrations.

## 10. Safety and Responsible AI

HoneyHive is a decision-support application, not a food safety certification or approval system.

The system follows these principles:

- Missing information does not imply allergen-free status.
- AI-generated findings require mandatory human review.
- Potential cross-contact risks are not confirmed contamination.
- The system does not validate cleaning effectiveness.
- The system does not guarantee product safety.
- The system does not certify regulatory compliance.
- The system does not autonomously approve production.

## 11. Known Limitations

Current prototype limitations, mock data, simulated integrations, and data-handling boundaries are documented separately.

See [Round 04 Limitations](docs/submission-4/LIMITATIONS.md).

## 12. Repository Structure

```text
HoneyHive/
├── Backend/
│   ├── agents/
│   │   ├── ingredient_recipe_agent.py
│   │   ├── production_risk_agent.py
│   │   └── compliance_verifier_agent.py
│   ├── data/
│   ├── evaluation/
│   ├── tests/
│   ├── tools/
│   ├── workflow/
│   │   └── graph.py
│   ├── .env.example
│   ├── main.py
│   ├── requirements.txt
│   └── server.py
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── api.ts
│   │   ├── App.tsx
│   │   ├── CustomerPicker.tsx
│   │   ├── EquipmentLibrary.tsx
│   │   ├── LibraryPages.tsx
│   │   ├── storage.ts
│   │   └── ...
│   └── package.json
│
├── docs/
│   ├── submission_1/
│   ├── submission_2/
│   ├── submission_3/
│   └── submission-4/
│       ├── LIMITATIONS.md
│       └── demo-video.txt
│
└── README.md

```
*The structure above represents the main project components. Refer to the repository for the complete file structure.*

## 13. AI Use Disclosure

Generative AI tools were used to assist with research synthesis, idea refinement, survey design, proposal drafting, code scaffolding, and language editing.

The team takes full responsibility for the final submission, technical decisions, accuracy of information, and originality of the solution.

Primary survey responses were collected from real participants and were not AI-generated.

## 14. Team

**Paper Planes**

Sri Lanka Institute of Information Technology (SLIIT)

---
