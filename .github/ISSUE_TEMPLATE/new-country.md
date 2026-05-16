---
name: Add a new country
about: Claim a country and describe your sources before starting work
title: "Add [Country Name] ([ISO Code])"
labels: new-country
assignees: ""
---

## Country details

**Country name (English):**
**ISO 3166-1 alpha-2 code:**
**Proposed data quality rating:** `draft` / `partial` / `verified`

---

## Constitutional basis

**Constitution year:**
**Constitution URL (Constitute Project or AfricanLII preferred):**
**Is public participation explicitly mentioned?** Yes / No / Implied
**Key section(s):**

---

## Enabling legislation (list what you have found)

| Act name | Act number | Source URL |
|---|---|---|
| | | |
| | | |

---

## Participation mechanisms (list what you plan to include)

*Just the names at this stage — full details go in the JSON file*

- [ ]
- [ ]
- [ ]

---

## Primary sources used

List every primary source you will use to verify this record. Secondary sources (academic papers, news articles) may be listed separately.

**Primary sources (AfricanLII, parliament websites, official gazettes):**

1.
2.
3.

**Secondary sources (for context only):**

1.
2.

---

## Your background with this country

*Optional — helps us understand the context of your contribution*

Are you a researcher, practitioner, or civic tech developer working in this country? Any relevant expertise in the legal system or participation landscape?

---

## Checklist before submitting PR

- [ ] I have read [CONTRIBUTING.md](../../CONTRIBUTING.md)
- [ ] I have read [docs/methodology.md](../../docs/methodology.md)
- [ ] All legislation is verified against a primary source listed above
- [ ] Section numbers have been checked against the actual Act text
- [ ] I have set `data_quality` accurately (`draft` if any field is from secondary sources only)
- [ ] All `_hint` fields have been removed from the JSON file
- [ ] The mechanism `id` fields follow the format `{cc}-{mechanism-slug}`
- [ ] At least one `oversight_bodies` entry is included
