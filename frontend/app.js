
const content = document.getElementById('content');
const pageTitle = document.getElementById('page-title');

const navDashboard = document.getElementById('nav-dashboard');
const navIncidents = document.getElementById('nav-incidents');
const navRunbooks = document.getElementById('nav-runbooks');
const navSandbox = document.getElementById('nav-sandbox');

navDashboard.addEventListener('click', ()=>{ setActive(navDashboard); showDashboard(); });
navIncidents.addEventListener('click', ()=>{ setActive(navIncidents); showIncidents(); });
navRunbooks.addEventListener('click', ()=>{ setActive(navRunbooks); showRunbooks(); });
navSandbox.addEventListener('click', ()=>{ setActive(navSandbox); showSandbox(); });

function setActive(el){
  document.querySelectorAll('.sidebar nav button').forEach(b=>b.classList.remove('active'));
  el.classList.add('active');
}

async function fetchJSON(path){
  const res = await fetch(path);
  return res.json();
}

async function showDashboard(){
  pageTitle.innerText = 'Dashboard';
  const incidents = await fetchJSON('/api/incidents');
  const runbooks = await fetchJSON('/api/runbooks');
  content.innerHTML = `
    <div class="card">
      <div class="metrics">
        <div class="metric"><div style="font-size:12px;color:var(--muted)">MTTR (sim)</div><div style="font-weight:700;font-size:20px">54 mins</div></div>
        <div class="metric"><div style="font-size:12px;color:var(--muted)">Runbooks Tested</div><div style="font-weight:700;font-size:20px">${runbooks.filter(r=>r.verified).length}/${runbooks.length}</div></div>
        <div class="metric"><div style="font-size:12px;color:var(--muted)">Confidence</div><div style="font-weight:700;font-size:20px">88%</div></div>
      </div>
      <h3 style="margin-top:18px;">Recent Incidents</h3>
      <div class="incident-list" id="incident-list"></div>
    </div>
    <div>
      <div class="card">
        <h3>Verified Runbooks</h3>
        <div id="verified-list"></div>
      </div>
      <div style="height:18px"></div>
      <div class="card">
        <h3>Quick Actions</h3>
        <button class="btn" onclick="showSandbox()">Run Sandbox Test</button>
      </div>
    </div>
  `;
  const il = document.getElementById('incident-list');
  incidents.forEach(i=>{
    const d = document.createElement('div');
    d.className='incident';
    d.innerHTML = `<strong>${i.title}</strong><div style="font-size:13px;color:var(--muted)">${i.desc}</div>`;
    d.addEventListener('click', ()=> showIncidentDetail(i.id));
    il.appendChild(d);
  });
  const vl = document.getElementById('verified-list');
  runbooks.forEach(r=>{
    const el = document.createElement('div');
    el.className='runbook';
    el.innerHTML = `<div><strong>${r.title}</strong><div style="font-size:13px;color:var(--muted)">${r.steps.slice(0,2).join(' · ')}${r.steps.length>2?' · ...':''}</div></div><div>${r.verified?'<span class="verified">Verified</span>':'<span class="badge">Unverified</span>'}</div>`;
    vl.appendChild(el);
  });
}

async function showIncidents(){
  pageTitle.innerText = 'Incidents';
  const incidents = await fetchJSON('/api/incidents');
  content.innerHTML = `<div class="card"><h3>Incidents</h3><div id="incident-list"></div></div><div class="card"><h3>Related Actions</h3><div>Use the Sandbox to validate runbooks safely.</div></div>`;
  const il = document.getElementById('incident-list');
  incidents.forEach(i=>{
    const d = document.createElement('div');
    d.className='incident';
    d.innerHTML = `<strong>${i.title}</strong><div style="font-size:13px;color:var(--muted)">${i.desc}</div><div style="margin-top:8px"><button class="btn secondary" onclick="showIncidentDetail('${i.id}')">Open</button></div>`;
    il.appendChild(d);
  });
}

async function showRunbooks(){
  pageTitle.innerText = 'Runbooks';
  const runbooks = await fetchJSON('/api/runbooks');
  content.innerHTML = `<div class="card"><h3>Runbook Library</h3><div id="runbook-list"></div></div><div class="card"><h3>Upload / Import</h3><div>Upload runbook YAML / scripts (future)</div></div>`;
  const rl = document.getElementById('runbook-list');
  runbooks.forEach(r=>{
    const el = document.createElement('div');
    el.className='runbook';
    el.innerHTML = `<div><strong>${r.title}</strong><div style="font-size:13px;color:var(--muted)">${r.steps.slice(0,2).join(' · ')}${r.steps.length>2?' · ...':''}</div></div><div><button class="btn" onclick="startSandboxTest('${r.id}')">Run in Sandbox</button><div style="height:6px"></div>${r.verified?'<span class="verified">Verified</span>':'<span class="badge">Unverified</span>'}</div>`;
    rl.appendChild(el);
  });
}

async function showSandbox(){
  pageTitle.innerText = 'Sandbox';
  content.innerHTML = `<div class="card"><h3>Sandbox Execution</h3><div id="sandbox-area"></div></div><div class="card"><h3>Recent Results</h3><div id="results-list"></div></div>`;
  const sa = document.getElementById('sandbox-area');
  sa.innerHTML = `<div style="margin-bottom:12px">Select an incident and a runbook to start a sandbox test.</div><div style="display:flex;gap:8px"><select id="sel-incident"></select><select id="sel-runbook"></select><button class="btn" id="run-btn">Run in Sandbox</button></div><div style="height:12px"></div><div class="logs" id="sandbox-logs">Logs will appear here when you run a test.</div>`;
  const incidents = await fetchJSON('/api/incidents');
  const runbooks = await fetchJSON('/api/runbooks');
  const si = document.getElementById('sel-incident');
  const sr = document.getElementById('sel-runbook');
  incidents.forEach(i=>{ const o = document.createElement('option'); o.value=i.id; o.innerText=i.title; si.appendChild(o);});
  runbooks.forEach(r=>{ const o = document.createElement('option'); o.value=r.id; o.innerText=r.title; sr.appendChild(o);});
  document.getElementById('run-btn').addEventListener('click', async ()=>{
    const inc = si.value, rb = sr.value;
    startSandboxTest(rb, inc);
  });
}

async function showIncidentDetail(id){
  const incidents = await fetchJSON('/api/incidents');
  const incident = incidents.find(i=>i.id===id);
  pageTitle.innerText = incident.title;
  content.innerHTML = `<div class="card"><h3>${incident.title}</h3><p style="color:var(--muted)">${incident.desc}</p><div style="height:12px"></div><h4>Related Runbooks</h4><div id="related-list"></div></div><div class="card"><h3>Quick Actions</h3><div><button class="btn" onclick="showSandbox()">Run in Sandbox</button></div></div>`;
  const rl = document.getElementById('related-list');
  const runbooks = await fetchJSON('/api/runbooks');
  runbooks.forEach(r=>{
    const el = document.createElement('div');
    el.className='runbook';
    el.innerHTML = `<div><strong>${r.title}</strong></div><div><button class="btn" onclick="startSandboxTest('${r.id}','${incident.id}')">Run</button></div>`;
    rl.appendChild(el);
  });
}

async function startSandboxTest(runbookId, incidentId){
  // if incident not provided, choose first
  const incidents = await fetchJSON('/api/incidents');
  const incId = incidentId || incidents[0].id;
  const logsEl = document.getElementById('sandbox-logs') || document.querySelector('.logs');
  if(logsEl) logsEl.innerHTML = 'Starting sandbox...\n';
  // fake streaming logs
  const fakeSteps = [
    'Setting up isolated environment...',
    'Replaying incident telemetry...',
    'Applying runbook steps...',
    'Collecting test outputs...'
  ];
  for(const s of fakeSteps){
    await new Promise(r=>setTimeout(r,550));
    if(logsEl) logsEl.innerHTML += s + '\n';
    if(logsEl) logsEl.scrollTop = logsEl.scrollHeight;
  }
  // call backend to get final result
  const resp = await fetch('/api/sandbox/run', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ incidentId: incId, runbookId })});
  const data = await resp.json();
  if(logsEl){
    data.logs.forEach(l=>{ logsEl.innerHTML += l + '\n'; });
    logsEl.innerHTML += '\nResult: ' + data.result.toUpperCase() + ' (Risk: ' + data.risk + '%)\n';
  }
  // refresh dashboard
  if(document.querySelector('[id="page-title"]').innerText === 'Dashboard') showDashboard();
  // append to results list
  const resultsList = document.getElementById('results-list');
  if(resultsList){
    const d = document.createElement('div');
    d.className='runbook';
    d.innerHTML = `<div><strong>${data.runbook.title}</strong> - ${data.result.toUpperCase()}</div><div>${data.runbook.verified?'<span class="verified">Verified</span>':'<span class="badge">Unverified</span>'}</div>`;
    resultsList.prepend(d);
  }
  // update runbook page
  if(document.getElementById('runbook-list')) showRunbooks();
}

// initial load
showDashboard();
