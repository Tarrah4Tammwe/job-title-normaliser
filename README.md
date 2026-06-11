# Job Title Normaliser API

Converts raw, inconsistent job titles into structured data. Zero external dependencies.

## Endpoints

### POST /api/normalise
**Request:** `{ "title": "Sr. VP of Eng" }`

**Response:**
```json
{
  "input": "Sr. VP of Eng",
  "normalised_title": "VP of Engineering",
  "department": "Engineering",
  "seniority": "VP / Senior Leadership",
  "seniority_band": 5,
  "function_area": "Engineering",
  "is_management": true,
  "is_individual_contributor": false,
  "confidence": 0.9,
  "processed_at": "2026-06-11T12:00:00.000Z"
}
```

### POST /api/batch
Normalise up to 100 titles in one request.
`{ "titles": ["CEO", "junior dev", "Head of People"] }`

### GET /api/health
Service status and endpoint list.

## Seniority Bands
| Band | Label |
|------|-------|
| 6 | C-Suite / Executive |
| 5 | VP / Senior Leadership |
| 4 | Director / Head |
| 3 | Manager / Lead or Senior IC |
| 2 | Mid-Level / Individual Contributor |
| 1 | Junior / Entry Level |
