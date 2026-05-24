# Contributing to Africa PPRI

Thank you for contributing to the African Public Participation Rights Index. This guide explains how to add a new country, correct an existing record, or report an error.

All contributions are reviewed before merging. You retain credit for your work in the commit history.

---

## Licence note

By contributing to this repository, you agree that your contribution is licensed under the same terms as the project: [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) for data and documentation. This means your contribution may be freely used for non-commercial purposes with attribution.

---

## Before you start

Read the [methodology document](docs/methodology.md). It explains the verification standards we apply and what each data quality rating means. We would rather have an honest `draft` record than a confident but unverified one.

Every field in every record maps back to the schema defined in [data/_schema_v2.json](data/_schema_v2.json). The schema is the authority — if you are unsure about a field, read the schema definition first.

---

## How contributions work on GitHub

If you are new to GitHub contributions, the process is:

1. **Open an issue** — describe what you want to add or fix before doing the work
2. **Fork the repo** — click Fork (top right of the repo page) to copy it to your account
3. **Make your changes** on your fork
4. **Submit a pull request** — a request for us to review and merge your changes
5. **We review** — we may ask for corrections before merging

You do not need to ask permission to open an issue. Issues are how we coordinate work and avoid duplication.

---

## Adding a new country

### Step 1: Check the issue tracker

Before starting, search the [issues](https://github.com/pulsivahub/africa-ppri/issues) to see if someone is already working on that country. If yes, offer to collaborate. If no, open a **New Country** issue to claim the country and describe your sources.

### Step 2: Copy the template

```bash
cp data/_template_v2.json data/your-country-name.json
```

Use lowercase and hyphens for the filename — for example `kenya.json`, `democratic-republic-of-congo.json`.

### Step 3: Fill in the record

Work through each field in the template. The template contains `_hint` fields to guide you — remove these before submitting.

**Start with what you can verify from primary sources.** If you cannot confirm a piece of legislation against AfricanLII or an official government source, do not include it. Leave the field empty or note it in the `notes` field as unverified.

Set `review_status` to `draft` when you begin. See [methodology.md](docs/methodology.md) for when to upgrade to `reviewed`.

### Step 4: Verify against primary sources

For each piece of legislation you include:

1. Find the Act on [AfricanLII](https://africanlii.org), the national parliament website, or the official government gazette
2. Check that the Act number, year, and section numbers are correct
3. Use the URL to the primary source in the `url` field — not Wikipedia, not a news article

For constitutional sections:

1. Verify against [Constitute Project](https://constituteproject.org) or AfricanLII
2. Check that the section number and title match the current constitutional text

### Step 5: Submit a pull request

Open a pull request with:
- A title like `Add Kenya (draft)` or `Add Kenya (reviewed)`
- A brief description of which fields are verified and which are draft
- A list of primary sources you used
- A note on anything you were unable to verify

---

## Correcting an existing record

If you find an error — a wrong section number, an Act that has been amended, a URL that no longer works:

1. Open a **Data Correction** issue describing the error and citing the correct primary source
2. If you can fix it yourself, submit a pull request with the correction and a source URL in the PR description

We do not merge corrections without a cited primary source. "I think this is wrong" is a start — "this is wrong because the Act was amended in 2023 and the current text is at [URL]" is a mergeable correction.

---

## Naming and formatting conventions

| Convention | Rule |
|---|---|
| Filenames | Lowercase, hyphens, `.json` — `south-africa.json` not `SouthAfrica.json` |
| Country codes | ISO 3166-1 alpha-2, uppercase in data, lowercase in mechanism IDs |
| Mechanism IDs | `{country_code_lowercase}-s{section}-{mechanism-slug}` — `za-s26-pie-act-eviction-defence` |
| Act references | `Act Name, Act Number of Year, section N` — `Municipal Systems Act 32 of 2000, s17` |
| URLs | Always prefer AfricanLII or official government source over secondary sources |
| Dates | ISO 8601 — `2026-05-16` |
| Booleans | `true` / `false` — not `"yes"` / `"no"` |

---

## What we do not include

- Policy documents, strategy papers, or guidelines that are not legally binding
- Participation mechanisms that exist only in practice without a legal basis
- Mechanisms that have been repealed or declared unconstitutional
- Mechanisms from draft legislation that has not yet been enacted

---

## Questions

Open an issue or email pulsivahub@gmail.com.
