# Methodology

**Africa PPRI — African Public Participation Rights Index**
Version 1.0 | May 2026

---

## What this dataset documents

Africa PPRI indexes the formal legal framework for public participation rights in African countries. It documents three layers:

1. **Constitutional mandate** — what the constitution says about participation, and whether those provisions are justiciable
2. **Enabling legislation** — Acts of Parliament that create specific participation obligations, with section-level references
3. **Participation mechanisms** — the specific formal processes citizens can use to participate, with procedural requirements and citizen rights

This dataset does not assess the effectiveness of participation in practice, the political will of governments to implement it, or the experience of citizens who use these mechanisms. The gap between formal rights and lived reality is significant and well-documented in the literature. This dataset documents what the law provides. Whether it is implemented is a different question.

---

## Scope decisions

### Why formal mechanisms only

Informal participation — community meetings without a legal basis, traditional consultation practices, digital petitions — is important but not the focus of this dataset. Including informal mechanisms would require country-specific ethnographic knowledge that cannot be systematically verified across 54 countries.

The formal mechanisms documented here are verifiable from publicly available primary sources. They are also the mechanisms that are legally enforceable — if a government fails to provide them, citizens have legal recourse.

### Why enabling legislation matters

Constitutional provisions alone are insufficient to understand participation rights in practice. A constitution that says "citizens have the right to participate in governance" without enabling legislation is aspirational. The Municipal Systems Act in South Africa creates specific, enforceable obligations — municipalities must establish procedures for receiving petitions, must consult communities before adopting IDPs, must allow comment on by-laws before adoption. These are different in kind from constitutional aspiration.

PPRI documents the enabling legislation because that is where the actionable rights live.

### Why research cases

The `research_cases` field was included to link legal doctrine to practice. A ward committee that exists in law but never meets is not a participation right in any meaningful sense. Cases — court judgments that enforced participation rights, civic campaigns that used formal mechanisms to change decisions — show the mechanisms functioning. They also show the conditions under which the formal framework fails and what remedies exist.

---

## Verification standards

### Constitutional sections

**Primary source required:** Constitute Project (constituteproject.org) or AfricanLII for countries not in Constitute Project.

**What we verify:**
- Section number matches the text in the primary source
- Section title (where one exists) matches
- Summary accurately reflects the constitutional text without overclaiming or underclaiming
- Year reflects the current constitution, noting any relevant amendments
- `justiciable: true` is only used where courts have the jurisdiction to enforce the right (all bills of rights provisions are justiciable unless explicitly excluded)

**What we do not do:**
- We do not reproduce constitutional text verbatim — we summarise in plain language
- We do not interpret ambiguous provisions — we describe what the text says and note ambiguity in `notes`

### Enabling legislation

**Primary source required:** AfricanLII (africanlii.org), the national parliament website, or the official government gazette.

**What we verify:**
- Act name and number are correct
- Section numbers cited exist in the Act
- The plain language summary accurately reflects what the cited sections require
- The Act is currently in force (not repealed or wholly replaced)
- Amendments are noted where they affect participation provisions

**Secondary sources** (law review articles, NGO reports, government guidance documents) are used to identify relevant Acts but are not accepted as verification of section numbers or legal requirements.

**Wikipedia is not a primary source** and is never cited.

### Participation mechanisms

**Sources used:**
- The enabling legislation itself
- Government guidance documents (COGTA, relevant ministries, provincial governments)
- Official practice notes and frameworks from government bodies
- Court judgments interpreting the mechanism

**What we verify:**
- Legal basis section number exists and requires the mechanism described
- Mandatory field is accurate — does the law require government to provide this, or is it discretionary?
- Notice period, where specified, matches the statutory requirement
- Access route is accurate to current practice
- Citizen rights listed are supported by the legal basis cited

**What we do not verify from mechanism to mechanism:**
- Whether specific municipality/agency websites are up to date (URLs may go stale)
- Whether the mechanism is functioning in a specific locality (that is a different question)

---

## Data quality ratings

### `verified`

All three layers meet the following standards:
- Constitutional sections confirmed against Constitute Project or AfricanLII
- All enabling legislation confirmed against AfricanLII or official government text, with section references checked
- Mechanism details cross-checked against at least one government publication (guidance document, practice note, or departmental framework)
- URLs are to primary sources and were active at time of entry

Verified records may still contain gaps — for example, a mechanism where the notice period is not specified in statute will have `notice_period_days: null`. This is accurate; it does not prevent `verified` status.

### `partial`

- Constitutional mandate verified against primary source
- At least two enabling legislation entries verified against primary source
- At least two participation mechanisms with verified legal basis
- One or more fields are based on secondary sources or have not been confirmed against primary sources — noted in the record

`partial` records are usable but should be treated with caution. The specific field(s) that are not yet verified should be noted in the `notes` field or flagged in the PR that introduced the record.

### `draft`

- Initial entry based on secondary sources (academic literature, news reports, NGO publications, government policy papers)
- Has not been confirmed against primary legislative text
- May contain errors in section numbers, Act names, or procedural details

`draft` records are included to make the dataset more useful even before full verification, but **should not be used as a source of legal advice or cited as authoritative**. They are a starting point for contributors who want to upgrade the record.

---

## What changes data quality

Upgrading a record from `draft` to `partial` or from `partial` to `verified` requires:

1. A pull request showing what was verified and against which primary source
2. URLs to the primary sources used for verification
3. Any corrections made during verification (wrong section number, act that was amended, etc.)

Data quality can also be **downgraded** — if a verified Act is amended or repealed and the record is not updated within a reasonable time, the record should be moved to `partial` until the update is made.

---

## Theoretical framing

This dataset was developed from research on public participation rights in the context of housing and urban governance in Africa, grounded in theories of participatory and insurgent democracy. The `research_cases` field reflects a specific theoretical commitment: that formal participation rights only make sense when understood alongside the civic practices through which they are exercised, contested, and transformed.

The selection of mechanisms for inclusion follows the framework developed in Mshelia (ongoing) on housing occupations as sites of democratic innovation — mechanisms are documented where they represent formal channels through which citizens can exercise democratic agency from below, not merely formal processes designed to legitimate pre-made decisions.

---

## Citing this methodology

> Mshelia, S. (2026). *Africa PPRI Methodology* (Version 1.0). PulsivaHub / African Centre for Cities, University of Cape Town. https://github.com/pulsivahub/africa-ppri/blob/main/docs/methodology.md
