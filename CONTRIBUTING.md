# Contributing to Africa PPRI

Thank you for contributing to the African Public Participation Rights Index. This guide explains how to add a new country, correct an existing record, or contribute a research case.

---

## Before you start

Read the [methodology document](docs/methodology.md). It explains the verification standards we apply and what each data quality rating means. We would rather have an honest `draft` record than a confident but unverified one.

Every field in every record maps back to the schema defined in [data/_schema.json](data/_schema.json). The schema is the authority — if you are unsure about a field, read the schema definition first.

---

## Adding a new country

### Step 1: Check the issue tracker

Before starting, search the [issues](https://github.com/pulsivahub/africa-ppri/issues) to see if someone is already working on that country. If yes, offer to collaborate. If no, open an issue using the [New Country template](.github/ISSUE_TEMPLATE/new-country.md) to claim the country and describe your sources.

### Step 2: Copy the template

```bash
cp data/_template.json data/your-country-name.json
```

Use lowercase and hyphens for the filename — for example `kenya.json`, `democratic-republic-of-congo.json`, `republic-of-congo.json`.

### Step 3: Fill in the record

Work through each field in the template. The template contains `_hint` fields to guide you — remove these before submitting.

**Start with what you can verify from primary sources.** If you cannot confirm a piece of legislation against AfricanLII or an official government source, do not include it. Leave the field empty or note it in the `notes` field as unverified.

Set `data_quality` to `draft` when you begin. See [methodology.md](docs/methodology.md) for when to upgrade to `partial` or `verified`.

### Step 4: Verify against primary sources

For each piece of legislation you include:

1. Find the Act on [AfricanLII](https://africanlii.org), the national parliament website, or the official government gazette
2. Check that the Act number, year, and section numbers are correct
3. Use the URL to the primary source in the `url` field — not Wikipedia, not a news article, not a blog post

For constitutional sections:

1. Verify against [Constitute Project](https://constituteproject.org) or AfricanLII
2. Check that the section number and title match the current constitutional text
3. Note the year of any relevant amendments

### Step 5: Submit a pull request

Open a pull request with:
- A title like `Add Kenya (partial)`
- A brief description of which fields are verified and which are draft
- A list of primary sources you used
- A note on anything you were unable to verify

We review all pull requests before merging. The review focuses on: Are the source URLs primary sources? Do the section numbers match the cited Act? Is the data_quality rating appropriate?

---

## Correcting an existing record

If you find an error in an existing record — a wrong section number, an Act that has been amended, a URL that no longer works — please:

1. Open an issue describing the error and citing the correct primary source
2. If you can fix it yourself, submit a pull request with the correction and a source URL in the PR description

We do not merge corrections without a cited primary source. "I think this is wrong" is a start — "this is wrong because the Act was amended in 2023 and the current text is at [URL]" is a mergeable correction.

---

## Contributing a research case

Research cases are what make PPRI distinctive — they connect the formal legal framework to lived practice.

A research case can be:

- **A court case** — a judgment that interpreted or enforced a participation right. Must include a proper legal citation and a URL to the judgment text (AfricanLII preferred).
- **A civic innovation case** — a documented instance of citizens using formal participation mechanisms to influence a government decision. Must be publicly documented (academic paper, news report, organisation website, NGO report).

For civic innovation cases, we ask: Which formal participation mechanism did citizens use? What was the issue? What was the outcome? Where is this documented?

Add cases to the `research_cases` array of the relevant country file. Include the `mechanism_ids` array to link the case to the specific mechanism(s) it used — this is what allows developers to query "show me cases where citizens used ward committees" or "show me cases where the EIA process was used successfully."

---

## Naming and formatting conventions

| Convention | Rule |
|---|---|
| Filenames | Lowercase, hyphens, `.json` — `south-africa.json` not `SouthAfrica.json` |
| Country codes | ISO 3166-1 alpha-2, uppercase in data, lowercase in mechanism IDs |
| Mechanism IDs | `{country_code_lowercase}-{mechanism-slug}` — `za-ward-committee` |
| Act references | `Act Name, Act Number, section N` — `Municipal Systems Act 32 of 2000, s17` |
| URLs | Always prefer AfricanLII or official government source over secondary sources |
| Dates | ISO 8601 — `2026-05-16` |
| Booleans | `true` / `false` — not `"yes"` / `"no"` |

---

## What we do not include

- Policy documents, strategy papers, or guidelines that are not legally binding
- Participation mechanisms that exist only in practice without a legal basis
- Mechanisms that have been repealed or declared unconstitutional (note these in `notes` if historically significant)
- Mechanisms from draft legislation that has not been enacted

---

## Questions

Open an issue or email pulsivahub@gmail.com. We respond to all reasonable queries.
