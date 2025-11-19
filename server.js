const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Mock "MCP-backed" endpoints ---
// In the future, replace the internals of these handlers with real MCP calls.

app.post('/api/create_job', (req, res) => {
  const { title, location, company, description } = req.body || {};

  if (!title || !location || !company || !description) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Mock job id (could be MCP job_id later)
  const job_id = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

  res.json({
    job_id,
    normalized: {
      title,
      location,
      company,
    },
  });
});

app.post('/api/source_candidates', (req, res) => {
  const { job_id } = req.body || {};

  if (!job_id) {
    return res.status(400).json({ error: 'job_id is required' });
  }

  const titles = [
    'Senior Backend Engineer',
    'Staff Data Engineer',
    'Principal Software Engineer',
    'Data Infrastructure Engineer',
  ];
  const companies = [
    'Acme Systems',
    'DataWorks.io',
    'Nimbus Analytics',
    'CloudScale Labs',
  ];
  const locations = [
    'Mountain View, CA, US',
    'San Francisco, CA, US',
    'Seattle, WA, US',
    'Berlin, DE',
  ];
  const reasons = [
    'Experience with distributed data systems',
    'Worked on nearline pipelines and streaming',
    'Strong background in JVM + Kafka',
    'Previously at a top-tier tech company',
    'Experience building ranking or matching systems',
  ];

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const candidates = Array.from({ length: 8 }).map((_, idx) => ({
    id: `cand_${idx + 1}_${job_id.slice(0, 8)}`,
    name: `candidate_${idx + 1}`,
    title: pick(titles),
    company: pick(companies),
    location: pick(locations),
    qualifications: [
      pick(reasons),
      pick(reasons),
      pick(reasons),
    ].filter((v, i, a) => a.indexOf(v) === i),
  }));

  res.json({ job_id, candidates });
});

// Fallback: serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check
app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Candidate sourcing widget server running on http://localhost:${PORT}`);
});
