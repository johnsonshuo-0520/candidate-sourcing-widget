# Candidate Sourcing Widget (Mock MCP-backed)

This project is a **drop-in widget** that simulates LinkedIn-style candidate sourcing.  
It is built as a simple Node.js + Express server that serves:

- A standalone **widget UI** (HTML/CSS/JS) at `/`
- Mock **"MCP-backed"** endpoints:
  - `POST /api/create_job`
  - `POST /api/source_candidates`

Later, you can replace the internals of those endpoints with calls to a real MCP server.

---

## 1. Getting started

### Prerequisites

- Node.js 18+ installed
- `npm` available

### Install dependencies

From the project root:

```bash
npm install
```

### Run the server

```bash
npm start
```

This starts the server on [http://localhost:3001](http://localhost:3001).

Open that URL in your browser to see the widget.

---

## 2. Embedding the widget

You can embed this widget into any page via an `<iframe>`:

```html
<iframe
  src="http://localhost:3001/?company=LinkedIn&title=Senior%20Backend%20Engineer&location=Sunnyvale%2C%20CA"
  style="border:0;width:100%;height:600px;border-radius:8px"
  loading="lazy"
></iframe>
```

You can pre-fill fields via query parameters:

- `title`
- `location`
- `company`
- `description`

---

## 3. API (mock MCP surface)

The widget calls these endpoints:

### `POST /api/create_job`

**Request body:**

```json
{
  "title": "Senior Backend Engineer",
  "location": "Sunnyvale, CA, US",
  "company": "Acme",
  "description": "Full job description..."
}
```

**Response:**

```json
{
  "job_id": "1700000000000-12345",
  "normalized": {
    "title": "Senior Backend Engineer",
    "location": "Sunnyvale, CA, US",
    "company": "Acme"
  }
}
```

### `POST /api/source_candidates`

**Request body:**

```json
{
  "job_id": "1700000000000-12345"
}
```

**Response:**

```json
{
  "job_id": "1700000000000-12345",
  "candidates": [
    {
      "id": "cand_1_17000000",
      "name": "candidate_1",
      "title": "Senior Backend Engineer",
      "company": "Acme Systems",
      "location": "Mountain View, CA, US",
      "qualifications": [
        "Experience with distributed data systems",
        "Strong background in JVM + Kafka"
      ]
    }
  ]
}
```

---

## 4. Swapping in a real MCP server

Today, the `/api/create_job` and `/api/source_candidates` handlers generate mock data.

To integrate with a real MCP server later:

1. Replace the mock job ID and candidate generation in `server.js` with an MCP client:
   - Call the MCP `create_job` tool
   - Use its `job_id` in the response
2. For `/api/source_candidates`, call the MCP `source_candidates` tool using that `job_id`, and map the MCP response to this widget-friendly JSON shape.

The widget UI will keep working without any changes.

---

## 5. Production deployment

You can deploy this as a normal Node.js app (Render, Vercel serverless, Fly, etc.).

For example, once deployed at `https://widget.example.com`, partners can embed:

```html
<iframe
  src="https://widget.example.com/?company=LinkedIn&title=Senior%20Backend%20Engineer&location=Sunnyvale%2C%20CA"
  style="border:0;width:100%;height:600px;border-radius:8px"
  loading="lazy"
></iframe>
```

The widget will call:

- `POST https://widget.example.com/api/create_job`
- `POST https://widget.example.com/api/source_candidates`

behind the scenes.
