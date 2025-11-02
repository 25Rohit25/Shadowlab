
const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend static files
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use('/', express.static(frontendPath));

// Sample data
const incidents = [
  { id: 'inc1', title: 'Server Disk Full', desc: 'Disk usage > 95% on /var', tags:['disk','storage'] },
  { id: 'inc2', title: 'Web Service Crash', desc: 'Frontend service crashed with OOM', tags:['service','oom'] },
  { id: 'inc3', title: 'CPU Spike', desc: 'Sustained CPU > 90% for 5 mins', tags:['cpu'] }
];

const runbooks = [
  { id: 'rb1', title: 'Clear Disk Cache', steps: ['identify large files','clear /var/cache','verify disk usage'], verified: false },
  { id: 'rb2', title: 'Restart Web Service', steps: ['check logs','restart service','verify response'], verified: false },
  { id: 'rb3', title: 'Scale Up CPU', steps: ['check instance type','increase CPU','verify performance'], verified: false }
];

app.get('/api/incidents', (req,res) => {
  res.json(incidents);
});

app.get('/api/runbooks', (req,res) => {
  res.json(runbooks);
});

// Simulate sandbox run - deterministic simple logic for demo
app.post('/api/sandbox/run', (req,res) => {
  const { incidentId, runbookId } = req.body || {};
  const incident = incidents.find(i=>i.id===incidentId);
  const runbook = runbooks.find(r=>r.id===runbookId);
  if (!incident || !runbook) {
    return res.status(400).json({ error: 'Invalid incidentId or runbookId' });
  }

  // Simulate logs and decision: simple keyword match -> pass, else fail
  const match = incident.tags.some(t => runbook.title.toLowerCase().includes(t) || runbook.steps.join(' ').toLowerCase().includes(t));
  const passed = match || Math.random() < 0.6; // bias to pass for demo
  const logs = [
    'Starting sandbox environment...',
    `Simulating incident: ${incident.title}`,
    'Applying runbook steps:',
    ...runbook.steps.map((s,i)=>`Step ${i+1}: ${s}`),
    passed ? 'Validation: PASSED' : 'Validation: FAILED'
  ];
  const risk = passed ? Math.floor(Math.random()*20)+5 : Math.floor(Math.random()*60)+30;
  // Mark runbook verified if passed
  if (passed) runbook.verified = true;
  // short delay simulation not necessary for API response; frontend will fake streaming
  res.json({ status: 'done', logs, result: passed ? 'pass' : 'fail', risk, runbook });
});

const port = process.env.PORT || 3000;
app.listen(port, ()=>console.log(`ShadowLab backend listening on http://localhost:${port}`));
