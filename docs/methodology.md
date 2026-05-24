# Africa PPRI — Methodology

This document explains how mechanisms are identified, structured, and verified in the Africa Public Participation Rights Index.

---

## What PPRI indexes

PPRI indexes **constitutional rights enforcement mechanisms** — the specific legal processes through which a citizen can exercise or defend a constitutional right.

A mechanism is not a right itself. It is the procedure, institution, or legal process that gives the right practical effect. For example:

- The right to housing (Section 26, South Africa) is not a mechanism
- The PIE Act eviction defence process — the specific court procedure a citizen uses to resist an unlawful eviction — is a mechanism

PPRI is not a dataset about whether participation is working well in practice. It documents the formal legal framework: what citizens are entitled to, and what processes exist in law.

---

## Sources and verification standards

Every mechanism must be traceable to at least one primary source. We distinguish:

| Source type | Examples | Acceptable for |
|---|---|---|
| Constitutional text | Constitute Project, AfricanLII | Constitutional section references |
| Enabling legislation | AfricanLII, national parliament sites, government gazettes | Act names, numbers, sections |
| Court judgments | AfricanLII, SAFLII | Mechanism interpretations, case citations |
| Government portals | Official ministry or agency websites | Contact details, procedural steps |
| Secondary sources | News articles, NGO reports, academic papers | Context only — not for legal facts |

Secondary sources may inform the structure of a mechanism entry but may never be the sole source for a legal fact (Act number, section reference, court name, etc.).

---

## Review status

Every mechanism has a `review_status` field with one of two values:

| Status | Meaning |
|---|---|
| `draft` | The mechanism has been documented but not verified against primary sources. Use with caution. |
| `reviewed` | The mechanism has been verified against at least one primary source for each legal claim. |

The South Africa dataset (v3, 75 mechanisms) is currently `draft`. Verification is ongoing.

A mechanism moves from `draft` to `reviewed` when:
- Every constitutional section reference has been checked against the current constitutional text
- Every Act name and number has been verified against AfricanLII or an official government source
- Every court name and jurisdiction has been confirmed
- Every phone number and URL in `help_sources` has been tested and confirmed working

---

## Urgency classification

Every mechanism has an urgency level reflecting how quickly a citizen must act to preserve their rights:

| Level | Definition |
|---|---|
| `IMMEDIATE` | The citizen must act today or within 24 hours. Rights may be permanently lost without action. |
| `DAYS` | The citizen should act within a few days. There is a short time window but not a same-day emergency. |
| `WEEKS` | Time-sensitive but not an emergency. The citizen has weeks to act. |
| `ONGOING` | No hard deadline. The mechanism is available at any time. |

IMMEDIATE mechanisms include protection orders, arrest rights, urgent interdicts, and child abuse reports. These are flagged separately via the `/urgent` API endpoint.

---

## Mechanism types

The `mechanism_type` field uses a controlled vocabulary:

| Type | Description |
|---|---|
| `court_constitutional_challenge` | Challenging a law or action in a constitutional court |
| `rights_claim` | Asserting a constitutional right before a court or tribunal |
| `enforcement_application` | Applying to court to enforce an existing right or order |
| `dispute_resolution` | Using a formal dispute resolution body (e.g. CCMA, ombudsman) |
| `appeal` | Appealing a decision to a higher body |
| `complaint` | Filing a complaint with a constitutional institution or regulatory body |
| `information_access` | Requesting access to information under PAIA or equivalent |
| `consultation` | Participating in a formal public consultation or hearing |
| `advisory_body` | Submitting to or engaging with an advisory body |
| `petition` | Formal petition to parliament or a legislature |
| `environmental_assessment` | Participating in an EIA or environmental authorisation process |
| `planning_application` | Engaging in a land use or planning process |
| `public_hearing` | Participating in a legislated public hearing |

---

## What we do not include

- Policy documents that are not legally binding
- Mechanisms that exist only in practice without a statutory basis
- Mechanisms from draft legislation not yet enacted
- Mechanisms that have been repealed or declared unconstitutional (these may be noted in the `notes` field if historically significant)

---

## Limitations

PPRI describes the formal legal framework. It does not capture:

- Whether mechanisms are accessible in practice (cost, distance, language, literacy)
- How effectively institutions enforce rights
- How long processes actually take versus their legal timeframes
- Customary or traditional law mechanisms (these may be noted but are not the primary focus)

These are real limitations. A mechanism that exists in law but is practically inaccessible to most citizens is still indexed — but the gap between formal and substantive access is a known limitation of the dataset.

---

## Maintained by

PulsivaHub (pulsivahub.org)
African Centre for Cities, University of Cape Town (research affiliation)

Errors, corrections, and contributions: pulsivahub@gmail.com or open a GitHub issue.
