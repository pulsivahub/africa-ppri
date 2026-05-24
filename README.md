# Africa PPRI — African Public Participation Rights Index

**Structured open data on constitutional rights enforcement mechanisms and public participation rights across Africa.**

Maintained by [PulsivaHub](https://pulsivahub.org) · Live API: [africa-ppri.pulsivahub.workers.dev](https://africa-ppri.pulsivahub.workers.dev)

---

## What this is

Most African constitutions guarantee the right to participate in governance. Most countries have legislation that creates specific mechanisms through which citizens can exercise that right — protection orders, labour dispute forums, housing courts, public hearings on budgets, complaints to constitutional commissions.

This dataset indexes those rights and mechanisms in a consistent, machine-readable structure across African countries. It answers the questions:

- What does this country's constitution say about a given right?
- Which Acts of Parliament operationalise that right?
- What specific process can a citizen use to enforce it?
- Who do they contact for free help?
- What happens if the primary mechanism fails?

This is not a dataset about whether participation is working well in practice. It documents the formal legal framework — what citizens are entitled to, and what processes exist in law.

---

## Why this gap exists

Constitutional text is increasingly available through tools like [Constitute Project](https://constituteproject.org). Case law is available through [AfricanLII](https://africanlii.org). But the layer between them — the enabling legislation, the specific mechanisms, the procedural requirements — is scattered across government gazettes, municipal websites, and legal databases that are rarely machine-readable or continent-wide.

Civic tech developers building for African contexts need to answer questions like "how does a farmworker in South Africa challenge an eviction?" or "where does a citizen report a constitutional rights violation?" Currently there is no structured API for this.

---

## Current coverage

| Country | Version | Mechanisms | Status |
|---|---|---|---|
| South Africa | v3 | 75 | Draft — under review |

More countries in development. See `CONTRIBUTING.md` to add your country.

---

## Data structure

Each country is a single JSON file in `/data/`. The schema is defined in `/data/_schema_v2.json`.

Every country record contains:

| Field | Description |
|---|---|
| `country` | Country name |
| `iso_code` | ISO 3166-1 alpha-2 |
| `constitutional_framework` | Summary of rights framework |
| `mechanisms` | Array of enforcement mechanisms (see below) |
| `citizen_situations` | Plain-language situations linking citizens to mechanisms |

### Mechanism object

Each mechanism covers one constitutional right or enforcement process:

| Field | Description |
|---|---|
| `id` | Unique mechanism ID (e.g. `za-s26-pie-act-eviction-defence`) |
| `title` | Human-readable name |
| `constitutional_section` | Relevant constitutional section |
| `plain_language_right` | One-sentence plain language statement of the right |
| `plain_summary` | Plain-language summary of the mechanism |
| `urgency` | `IMMEDIATE` / `DAYS` / `WEEKS` / `ONGOING` |
| `mechanism_type` | Controlled vocabulary (see schema) |
| `access_steps` | Ordered steps to access the mechanism |
| `help_sources` | Organisations that can help, with phone numbers and URLs |
| `legal_basis` | Constitutional sections and Acts that ground this mechanism |
| `failure_modes` | What to do if the mechanism is denied or fails |
| `access` | Object: `requires_lawyer`, `free_help_possible`, `cost_level` |

### Urgency levels

| Level | Meaning |
|---|---|
| `IMMEDIATE` | Act today — rights may be permanently lost if you wait |
| `DAYS` | Act within a few days |
| `WEEKS` | Time-sensitive but not a same-day emergency |
| `ONGOING` | No hard deadline |

---

## Live API

Base URL: `https://africa-ppri.pulsivahub.workers.dev`

| Endpoint | Description |
|---|---|
| `GET /` | API info, version, country list |
| `GET /v1/countries` | All supported countries |
| `GET /v1/ppri/{code}` | Full country record |
| `GET /v1/ppri/{code}/mechanisms` | All mechanisms (summary) |
| `GET /v1/ppri/{code}/mechanisms/{id}` | Single mechanism (full detail) |
| `GET /v1/ppri/{code}/urgent` | IMMEDIATE mechanisms only |
| `GET /v1/ppri/{code}/situations` | Citizen situations |
| `GET /v1/ppri/{code}/chapters/{n}` | Mechanisms by constitutional chapter |

### Example requests

```bash
# All IMMEDIATE mechanisms for South Africa
curl https://africa-ppri.pulsivahub.workers.dev/v1/ppri/za/urgent

# Protection order (domestic violence)
curl https://africa-ppri.pulsivahub.workers.dev/v1/ppri/za/mechanisms/za-s12-protection-order

# All Bill of Rights mechanisms
curl https://africa-ppri.pulsivahub.workers.dev/v1/ppri/za/chapters/2
```

### Response format

```json
{
  "country": "South Africa",
  "iso_code": "za",
  "total_mechanisms": 75,
  "mechanisms": [ ... ]
}
```

---

## South Africa — v3

**75 mechanisms across all 14 constitutional chapters.**

Covering: Bill of Rights (ss7–39), Parliament (Ch4), Provincial government (Ch6), Local government (Ch7), Courts (Ch8), Institutions supporting democracy (Ch9 — Public Protector, SAHRC, AGSA, IEC, ICASA, PSC), Traditional leaders, Co-operative government, Finance.

Key mechanisms include:

- **IMMEDIATE:** Protection orders, urgent interdicts, child abuse reports, Legal Aid at arrest, bail applications, human trafficking
- **Labour:** CCMA, Labour Court, BCEA enforcement
- **Housing:** PIE Act eviction defence, NHBRC complaints, ESTA farm worker protection
- **Land:** Land Claims Court, IPILRA traditional land rights
- **Environment:** NEMA EIA challenge, pollution interdicts
- **Accountability:** Public Protector complaints, SAHRC submissions, Auditor-General, JSC complaints
- **Democratic participation:** Ward committee elections, public hearings, budget participation, procurement challenges

---

## Deployment

The API runs as a Cloudflare Worker with all data embedded in the Worker script.

```bash
# Clone the repo
git clone https://github.com/pulsivahub/africa-ppri.git
cd africa-ppri

# Install wrangler
npm install -g wrangler

# Deploy (requires Cloudflare login)
wrangler login
wrangler deploy
```

### Adding or updating data

1. Edit the source Excel workbook (`ppri_{country}.xlsx` — not in this repo, maintained separately)
2. Run `scripts/export_to_json.py` to export to JSON
3. Replace the JSON in `/data/`
4. Run `wrangler deploy` to rebuild and redeploy the Worker

---

## Roadmap

- [ ] Review all 75 South Africa mechanisms (change `review_status` from `draft` to `reviewed`)
- [ ] Populate `citizen_situations` for South Africa
- [ ] Add second country (Nigeria or Kenya)
- [ ] Add `GET /v1/ppri/{code}/situations/{id}` endpoint
- [ ] Multilingual mechanism summaries (French, Swahili)

---

## Licence

[Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/)

Free for non-commercial use — research, civil society, journalism, civic tech. Commercial use requires prior written permission.

Attribution: **PulsivaHub Africa PPRI** (pulsivahub.org)

Commercial licensing enquiries: pulsivahub@gmail.com

---

## About

Africa PPRI is a research output of [PulsivaHub](https://pulsivahub.org), a civic technology platform for African citizens. It is developed in connection with doctoral research at the African Centre for Cities, University of Cape Town, on grassroots democratic innovation.
