# Africa PPRI — African Public Participation Rights Index

**Structured open data on public participation rights, enabling legislation, and civic access mechanisms across Africa.**

Maintained by [PulsivaHub](https://pulsivahub.org) / [African Centre for Cities](https://africancentreforcities.net), University of Cape Town.

---

## What this is

Most African constitutions guarantee the right to participate in governance. Most countries have legislation that creates specific mechanisms through which citizens can exercise that right — ward committee meetings, public hearings on budgets, comment periods on planning applications, environmental impact assessments, petitions to parliament.

This dataset indexes those rights and mechanisms in a consistent, machine-readable structure across African countries. It answers the questions:

- What does this country's constitution say about participation?
- Which Acts of Parliament operationalise that right?
- What specific processes can a citizen use to participate in decisions?
- Who do they contact if those processes are denied?
- What have courts or civic movements shown about how these rights work in practice?

This is not a dataset about whether participation is working well in practice. It documents the formal legal framework — what citizens are entitled to, and what processes exist in law.

---

## Why this gap exists

Constitutional text is increasingly available through tools like [Constitute Project](https://constituteproject.org). Case law is available through [AfricanLII](https://africanlii.org). But the layer between them — the enabling legislation, the specific mechanisms, the procedural requirements — is scattered across government gazettes, municipal websites, and legal databases that are rarely machine-readable or continent-wide.

Civic tech developers building for African contexts need to answer questions like "what is a ward committee and how does it work in Nigeria?" or "what is the statutory notice period for environmental impact assessment public participation in Kenya?" Currently there is no structured API for this.

---

## Data structure

Each country is a single JSON file in `/data/`. The schema is defined in `/data/_schema.json`.

Every country record contains:

| Field | Description |
|---|---|
| `constitution` | Constitutional mandate, relevant sections, justiciability |
| `enabling_legislation` | Acts that operationalise participation rights, with section references and source URLs |
| `participation_mechanisms` | Specific formal mechanisms citizens can use, with legal basis, access route, notice periods, and citizen rights |
| `oversight_bodies` | Institutions citizens can approach if rights are violated |
| `research_cases` | Court cases and civic innovation cases showing rights in practice |

### Data quality ratings

Each record carries a `data_quality` field:

- **`verified`** — All legislation confirmed against primary sources (AfricanLII, official government text). Mechanism details cross-checked against government publications.
- **`partial`** — Core constitutional mandate verified. Some enabling legislation or mechanism details not yet confirmed against primary sources.
- **`draft`** — Initial entry based on secondary sources. Needs primary source verification before use.

---

## Available countries

| Country | Code | Quality | Last updated |
|---|---|---|---|
| South Africa | ZA | verified | 2026-05-16 |

*More countries are being added. See [CONTRIBUTING.md](CONTRIBUTING.md) to add yours.*

---

## API

The dataset is served as a REST API via Cloudflare Workers.

**Base URL:** `https://ppri.pulsivahub.workers.dev`

### Endpoints

#### `GET /`
API info and available countries.

#### `GET /v1/countries`
List all available country codes and names.

```json
{
  "count": 1,
  "countries": [
    { "code": "za", "name": "South Africa", "url": "/v1/ppri/za" }
  ]
}
```

#### `GET /v1/ppri/{code}`
Full record for a country.

```
GET /v1/ppri/za
```

#### `GET /v1/ppri/{code}/mechanisms`
Participation mechanisms only — the most commonly needed endpoint.

```
GET /v1/ppri/za/mechanisms
```

```json
{
  "country": "South Africa",
  "country_code": "ZA",
  "count": 11,
  "mechanisms": [
    {
      "id": "za-ward-committee",
      "name": "Ward Committee",
      "type": "advisory_body",
      "level": "local",
      "legal_basis": "Municipal Structures Act 117 of 1998, ss 73-79",
      "mandatory": true,
      ...
    }
  ]
}
```

#### `GET /v1/ppri/{code}/legislation`
Enabling legislation and constitutional mandate only.

#### `GET /v1/ppri/{code}/oversight`
Oversight bodies only.

### Response format

All responses are JSON. CORS is open (`*`) — this is intentional. The data is public and reuse is encouraged without barriers.

Responses are cached at the Cloudflare edge for one hour. The underlying data changes infrequently.

### Error responses

```json
{
  "error": "No record found for country code 'XX'. See /v1/countries for available countries.",
  "status": 404
}
```

---

## Using the data directly

If you prefer to use the JSON files directly rather than the API:

```
https://raw.githubusercontent.com/pulsivahub/africa-ppri/main/data/south-africa.json
```

All files follow the schema defined in:
```
https://raw.githubusercontent.com/pulsivahub/africa-ppri/main/data/_schema.json
```

---

## Licence

**CC BY 4.0** — Free to use, share, and adapt with attribution.

### How to cite

> Mshelia, S. (2026). *African Public Participation Rights Index* [Dataset]. PulsivaHub / African Centre for Cities, University of Cape Town. https://github.com/pulsivahub/africa-ppri

For a specific country record, add the country and last_updated date:

> Mshelia, S. (2026). *African Public Participation Rights Index: South Africa* [Dataset, verified 2026-05-16]. PulsivaHub / African Centre for Cities, University of Cape Town. https://github.com/pulsivahub/africa-ppri

---

## Contributing

Community contributions are welcome and essential for scaling this dataset across 54 African countries.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to:
- Add a new country record
- Correct or update an existing record
- Report an error in a record
- Contribute a research case

See [docs/methodology.md](docs/methodology.md) for verification standards and how data quality ratings are assigned.

---

## Related projects

This dataset is designed to work alongside:

- [Constitute Project](https://constituteproject.org) — constitutional text for 200+ countries
- [AfricanLII](https://africanlii.org) — African case law and legislation
- [Participedia](https://participedia.net) — participatory governance cases globally
- [PulsivaHub](https://pulsivahub.org) — African civic AI companion that uses this data

---

## Institutional acknowledgement

This dataset is produced from research conducted at the [African Centre for Cities](https://africancentreforcities.net), University of Cape Town, including doctoral research on housing occupations as sites of democratic innovation (Mshelia, ongoing) and the PAR-CITY project on Community Action Networks.
