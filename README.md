
# A multi-agent Ingredient-to-Label Allergen Verification System for Baking Businesses 

### Team Paper Planes | SLIIT | SparkX '26

## Project Overview

An AI-powered multi-agent decision-support system designed to help baking businesses identify potential allergen risks arising from ingredient, supplier and recipe changes.

The proposed system connects ingredient information, recipes, shared equipment records and customer-facing allergen information to identify potential discrepancies before products are prepared or released.

The initial pilot focuses on home-based baking businesses, with future expansion into commercial bakeries, biscuit manufacturers and confectionery manufacturers.

## Round 01 Submission

**Competition:** SparkX '26  
**Round:** Problem & Solution Proposal  
**Team:** Paper Planes  
**Institution:** SLIIT  

[View Round 01 Proposal (PDF)](docs/submission_1/PaperPlanes_Proposal.pdf)

**Submission Tag:** `submission-1`

## Problem Statement

Ingredient shortages, supplier changes and recipe modifications can introduce previously unidentified allergens into baking products.

Manual verification, fragmented ingredient records and inconsistent allergen information can lead to:

- Overlooked allergen changes
- Difficulty identifying affected recipes
- Potential cross-contact risks
- Inaccurate customer-facing allergen information
- Order delays and additional verification work

## Target Users

| Market Stage | Target Users |
|---|---|
| Initial Pilot | Home-based baking businesses |
| Commercial Expansion | Small and medium-sized bakeries |
| Industrial Expansion | Biscuit and confectionery manufacturers |

## Proposed Solution

The system uses three specialized AI agents to analyze ingredient changes and independently verify potential allergen risks.

### Agent 1 — Ingredient & Recipe Intelligence

- Compares ingredient compositions and allergen declarations.
- Identifies newly introduced allergens.
- Determines affected recipes and products.

### Agent 2 — Kitchen & Production Risk Intelligence

- Reviews shared equipment and cleaning records.
- Identifies potential allergen cross-contact risks.
- Highlights missing or insufficient evidence.

### Agent 3 — Independent Allergen Verifier

- Independently examines original source evidence.
- Cross-checks findings from upstream agents.
- Identifies inconsistencies in allergen declarations.
- Requests a maximum of one targeted recheck when necessary.

## Proposed System Workflow

```mermaid
flowchart TD
    A[Ingredient or Recipe Change] --> B[Evidence Collection]
    B --> C[Ingredient and Recipe Intelligence]
    C --> D[Kitchen and Production Risk Intelligence]
    D --> E[Independent Allergen Verifier]
    E --> F{Recheck Required?}
    F -->|Yes - Maximum Once| G[Targeted Recheck]
    G --> E
    F -->|No or Limit Reached| H[Evidence-Backed Risk Report]
    H --> I[Mandatory Human Review]
```

## Key Features

- Change-triggered allergen verification
- Ingredient brand and specification comparison
- Affected recipe identification
- Potential cross-contact risk assessment
- Independent evidence verification
- Source-linked findings
- Maximum of one targeted recheck
- Mandatory human review

## Proposed Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend logic and evidence processing |
| LangGraph | Multi-agent workflow orchestration |
| Large Language Models | Structured evidence analysis |
| Streamlit | User interface |
| CSV / JSON | Structured ingredient and recipe records |
| GitHub | Version control and documentation |

## Initial MVP Scope

- Five baking recipes
- Approximately 20 ingredient records
- Multiple ingredient brand alternatives
- Shared kitchen equipment records
- Three ingredient and recipe change triggers
- Multi-agent allergen verification
- Evidence-backed risk reports
- Human review workflow

## Preliminary User Validation

An exploratory survey with a home-based baking business identified challenges related to ingredient availability, replacement ingredients and allergen information.

The respondent reported spending 31–60 minutes checking ingredient suitability for customers with allergies and rated the proposed solution as very useful.

These findings represent preliminary feedback from one respondent and are not statistically representative of the baking industry.

Further user validation is planned.

## Project Status

Round 01 — Problem & Solution Proposal

The proposed small-business adaptation builds upon an existing industrial allergen verification prototype. Kitchen-specific records, customer requirement checks and the small-business interface are planned adaptations.

## Safety and Responsible AI

The system is designed to support human decision-making rather than replace qualified food safety professionals.

- Missing information does not imply allergen-free status.
- AI-generated findings require human review.
- Potential cross-contact risks are not confirmed contamination.
- The system does not validate cleaning effectiveness.
- The system does not guarantee product safety.
- The system does not certify regulatory compliance or autonomously approve production.

## Repository Structure

```text
.
├── docs/
│   └── submission_1/
│       └── PaperPlanes_Proposal.pdf
└── README.md
```

## AI Disclosure

Generative AI tools, including ChatGPT, were used to assist with research synthesis, idea refinement, survey design, proposal drafting and language editing.

The team takes full responsibility for the final proposal, technical decisions, accuracy of information and originality of the proposed solution. Primary survey responses were collected from real participants and were not AI-generated.

## Team

**Paper Planes**

Sri Lanka Institute of Information Technology (SLIIT)

---

*Supporting safer baking through intelligent, evidence-backed allergen verification.*
