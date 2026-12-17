/* Automation console. Uses $, mk, topic, active and routes from script.js and data.js. */
const DEMO = window.PORTFOLIO_DEMO || null;
const TOOLS = {
  audit: ['Analyze', 'Config audit', 'Check a MikroTik or Cisco configuration against common hardening rules. The score is a guide, not a certified audit.', '/api/config-audit', 'Run audit'],
  diff: ['Analyze', 'Config diff', 'Compare two versions of a configuration. Passwords and keys are masked in the result.', '/api/config-diff', 'Compare'],
  logs: ['Analyze', 'Log analyzer', 'Sort log lines by severity using keyword rules.', '/api/log-analysis', 'Analyze logs'],
  generate: ['Build', 'Config generator', 'Create RouterOS or Cisco IOS commands from validated values. Nothing is sent to a device.', '/api/config-generate', 'Generate config'],
  subnets: ['Build', 'Subnet planner', 'Calculate networks, masks and host ranges for IPv4 and IPv6.', '/api/subnets', 'Calculate'],
  backup: ['Build', 'Config backup', 'Package a sanitized configuration with a timestamp and SHA-256 checksum.', '/api/config-backup', 'Create archive'],
  ssh: ['Manage', 'Device SSH', 'Run one read-only status command on an allowlisted device.', '/api/device-status', 'Run command'],
  profile: ['Manage', 'Portfolio profile', 'Edit the text on the homepage. It is saved on this computer.', '/api/profile', 'Save profile'],
};
const VENDORS = [['mikrotik', 'MikroTik RouterOS'], ['cisco', 'Cisco IOS / IOS XE']];
const lab = { tool: 'audit', mode: 'wait', busy: false, runs: 0, samples: DEMO ? DEMO.samples : {}, profile: {} };
const fields = $('py-fields'), result = $('py-result'), statusLine = $('py-status'), actions = $('py-actions');
const runButton = $('py-run'), sampleSelect = $('con-sample-select');
const formValues = () => Object.fromEntries(new FormData($('py-form')));

/* ---- form ---- */
function addField(label, name, { type = 'text', value = '', options, wide, rows = 9 } = {}) {
  const wrap = mk('label', wide ? 'wide' : '', label);
  const input = mk(options ? 'select' : type === 'textarea' ? 'textarea' : 'input');
  input.name = name;
  input.id = 'py-' + name;
  wrap.htmlFor = input.id;
  if (options) options.forEach(([v, text]) => { const o = mk('option', '', text); o.value = v; input.append(o); });
  else if (type === 'textarea') { input.rows = rows; input.spellcheck = false; }
  else { input.type = type; input.autocomplete = 'off'; }
  if (type === 'checkbox') { input.value = 'yes'; wrap.className = 'wide con-check'; wrap.prepend(input); }
  else { if (value || !options) input.value = value; wrap.append(input); }
  if (lab.mode === 'demo') { if (options) input.disabled = true; else input.readOnly = true; }
  fields.append(wrap);
  return input;
}
function generatorFields(values) {
  const vendor = values.vendor || 'mikrotik', template = values.template || 'vlan', cisco = vendor === 'cisco';
  const redraw = e => {
    const next = { ...values, ...formValues() };
    fields.replaceChildren();
    generatorFields(next);
    idleStatus();
    $(e.target.id).focus();
  };
  addField('Vendor', 'vendor', { options: VENDORS, value: vendor }).addEventListener('change', redraw);
  addField('Template', 'template', { options: [['vlan', 'VLAN + DHCP'], ['nat', 'Source NAT'], ['failover', 'Dual-WAN failover']], value: template }).addEventListener('change', redraw);
  const list = {
    vlan: [['VLAN ID', 'vlan_id'], ['VLAN name', 'vlan_name'], ['Parent interface', 'parent'], ['Gateway with prefix', 'gateway'], ['DHCP start', 'pool_start'], ['DHCP end', 'pool_end'], ['DNS server', 'dns']],
    nat: [['LAN subnet', 'lan'], ['WAN interface', 'wan'], ...(cisco ? [['LAN interface', 'lan_interface']] : [])],
    failover: [['Primary gateway', 'gateway1'], ['Backup gateway', 'gateway2'], ...(cisco ? [['Primary WAN interface', 'wan']] : [])],
  }[template];
  list.forEach(([label, name]) => addField(label, name, { value: values[name] || '' }));
}
const FORMS = {
  audit: v => { addField('Vendor', 'vendor', { options: VENDORS, value: v.vendor }); addField('Configuration', 'input', { type: 'textarea', value: v.input, wide: true, rows: 11 }); },
  diff: v => { addField('Old configuration', 'before', { type: 'textarea', value: v.before, rows: 12 }); addField('New configuration', 'after', { type: 'textarea', value: v.after, rows: 12 }); },
  logs: v => addField('Log lines', 'input', { type: 'textarea', value: v.input, wide: true }),
  generate: generatorFields,
  subnets: v => addField('CIDR ranges, one per line', 'input', { type: 'textarea', value: v.input, wide: true, rows: 6 }),
  backup: v => { addField('Device label', 'name', { value: v.name }); addField('Sanitized configuration', 'input', { type: 'textarea', value: v.input, wide: true }); },
  ssh: () => {
    addField('Vendor', 'vendor', { options: VENDORS });
    addField('Command', 'job', { options: [['system', 'System information'], ['interfaces', 'Interface status'], ['routes', 'Routing table']] });
    addField('Allowlisted LAN IPv4 address', 'host');
    addField('SSH username', 'username');
    addField('I am authorized to manage this device', 'authorized', { type: 'checkbox' });
  },
  profile: () => [['name', 'Name'], ['designation', 'Designation'], ['headline', 'Headline'], ['summary', 'Summary'], ['experience', 'Experience']]
    .forEach(([id, label], i) => addField(label, id, { value: lab.profile[id] || '', wide: i > 1, rows: 3, type: i > 2 ? 'textarea' : 'text' })),
};

function setStatus(text, state = '') { statusLine.textContent = text; statusLine.dataset.state = state; }
function clearResult() { result.replaceChildren(); actions.replaceChildren(); }
function idleStatus() {
  clearResult();
  setStatus({
    demo: 'Choose a sample, then run it to see the saved result.',
    ready: 'Ready. Results will appear here.',
    wait: 'Connecting to the Python engine.',
    offline: 'Python engine not found. Start app.py and reload this page.',
  }[lab.mode]);
}
function fillForm(values) { fields.replaceChildren(); FORMS[lab.tool](values); idleStatus(); }
function selectTool(key) {
  if (lab.busy) return;
  lab.tool = key;
  document.querySelectorAll('.con-tool').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === key)));
  const [, title, description, , runLabel] = TOOLS[key], samples = lab.samples[key] || [];
  $('py-title').textContent = title;
  $('py-description').textContent = description;
  runButton.textContent = runLabel;
  runButton.disabled = !['ready', 'demo'].includes(lab.mode);
  $('con-sample').hidden = !samples.length;
  sampleSelect.replaceChildren(...samples.map((s, i) => { const o = mk('option', '', s.label); o.value = i; return o; }));
  fillForm(samples.length ? samples[0].input : {});
}
function drawTools() {
  const list = $('con-tools');
  let group = '';
  list.replaceChildren();
  Object.entries(TOOLS).forEach(([key, [name, title]]) => {
    if (lab.mode === 'demo' && name === 'Manage') return;
    if (name !== group) { list.append(mk('p', 'con-group', name)); group = name; }
    const b = mk('button', 'con-tool', title);
    b.type = 'button';
    b.dataset.tool = key;
    b.addEventListener('click', () => selectTool(key));
    list.append(b);
  });
}

/* ---- results ---- */
const capital = s => s[0].toUpperCase() + s.slice(1);
const badge = s => mk('span', 'badge ' + s, capital(s));
function cards(list) {
  const box = mk('div', 'con-cards');
  list.forEach(([label, value]) => { const c = mk('div', 'con-card'); c.append(mk('b', '', String(value)), mk('span', '', label)); box.append(c); });
  result.append(box);
}
function table(headers, rows) {
  const t = mk('table'), head = t.createTHead().insertRow(), body = t.createTBody(), box = mk('div', 'con-table');
  headers.forEach(h => { const th = mk('th', '', h); th.scope = 'col'; head.append(th); });
  rows.forEach(r => { const tr = body.insertRow(); r.forEach(v => tr.insertCell().append(v instanceof Node ? v : String(v))); });
  box.append(t);
  result.append(box);
}
function action(label, run) {
  const b = mk('button', 'con-action', label);
  b.type = 'button';
  b.addEventListener('click', () => run(b));
  actions.append(b);
}
function download(name, data, type = 'text/plain') {
  const href = URL.createObjectURL(new Blob([data], { type })), a = mk('a');
  a.href = href;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 30000);
}
async function copyText(text, button) {
  const label = button.dataset.label || (button.dataset.label = button.textContent);
  try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; } catch { button.textContent = 'Copy failed'; }
  setTimeout(() => { button.textContent = label; }, 1600);
}
/* A leading = + - @ would run as a formula when the CSV is opened in a spreadsheet. */
const csv = rows => rows.map(r => r.map(v => {
  const text = String(v);
  return '"' + (/^[=+\-@\t]/.test(text) ? "'" + text : text).replace(/"/g, '""') + '"';
}).join(',')).join('\r\n');
function finding(f) {
  const row = mk('div', 'finding'), body = mk('div');
  body.append(mk('h4', '', f.title), mk('p', '', f.why));
  if (f.evidence) body.append(mk('code', '', 'Line ' + f.line + ': ' + f.evidence));
  if (f.fix) body.append(mk('code', 'fix', 'Suggested:\n' + f.fix));
  row.append(badge(f.severity), body);
  return row;
}
/* Each renderer draws one result kind and returns the status sentence. */
const RENDER = {
  audit(d) {
    const c = d.counts, open = d.findings.filter(f => f.severity !== 'pass'), passed = d.findings.filter(f => f.severity === 'pass');
    cards([['Score out of 100', d.score], ['High', c.high], ['Medium', c.medium], ['Review', c.review], ['Passed', c.pass]]);
    result.append(...open.map(finding));
    if (passed.length) {
      const box = mk('details', 'con-passed');
      box.append(mk('summary', '', 'Passed checks (' + passed.length + ')'), ...passed.map(finding));
      box.open = !open.length;
      result.append(box);
    }
    const report = ['# Configuration audit', '', 'Vendor: ' + d.vendor, 'Score: ' + d.score + '/100 (heuristic guide)', '',
      ...d.findings.flatMap(f => ['## [' + f.severity.toUpperCase() + '] ' + f.title, f.why,
        ...(f.evidence ? ['Line ' + f.line + ': `' + f.evidence + '`'] : []),
        ...(f.fix ? ['Suggested:', '```', f.fix, '```'] : []), ''])].join('\n');
    action('Copy report', b => copyText(report, b));
    action('Download report', () => download('config-audit.md', report));
    return open.length ? open.length + (open.length === 1 ? ' item needs' : ' items need') + ' attention.' : 'All checks passed.';
  },
  diff(d) {
    if (d.identical) return 'The two configurations are identical.';
    const box = mk('div', 'diff'), sign = { add: '+', del: '-', same: ' ', gap: ' ' };
    cards([['Lines added', d.added], ['Lines removed', d.removed]]);
    d.rows.forEach(r => { const row = mk('div', 'diff-row ' + r.type); row.append(mk('span', '', r.old), mk('span', '', r.new), mk('span', '', sign[r.type]), mk('span', '', r.text)); box.append(row); });
    result.append(box);
    if (d.truncated) result.append(mk('p', 'con-small', 'Only the first ' + d.rows.length + ' rows are shown.'));
    const text = d.rows.map(r => sign[r.type] + ' ' + r.text).join('\n');
    action('Copy diff', b => copyText(text, b));
    action('Download diff', () => download('config-changes.diff', text));
    return 'Comparison complete. Credentials are masked.';
  },
  logs(d) {
    cards([['Lines', d.total], ...Object.entries(d.counts).map(([k, v]) => [capital(k), v])]);
    if (!d.matches.length) return 'No warnings or errors matched.';
    table(['Line', 'Severity', 'Message'], d.matches.map(m => [m.line, badge(m.severity), m.message]));
    action('Download CSV', () => download('log-findings.csv', csv([['Line', 'Severity', 'Message'], ...d.matches.map(m => [m.line, m.severity, m.message])]), 'text/csv'));
    return 'Showing ' + d.matches.length + ' lines to review.';
  },
  config(d) {
    const notes = mk('ul', 'con-notes');
    cards([['Template', d.template], ['Platform', d.platform], ['Commands', d.commands]]);
    notes.append(...d.notes.map(n => mk('li', '', n)));
    result.append(mk('pre', 'con-code', d.config), notes);
    action('Copy config', b => copyText(d.config, b));
    action('Download config', () => download(d.filename, d.config));
    return 'Configuration generated. Test it in a lab before use.';
  },
  subnets(d) {
    const head = ['Input', 'Network', 'Mask', 'First host', 'Last host', 'Hosts'];
    const rows = d.rows.map(r => r.error ? [r.input, r.error, '', '', '', ''] : [r.input, r.network, r.mask, r.first, r.last, r.usable]);
    cards([['Valid', d.valid], ['Invalid', d.rows.length - d.valid]]);
    table(head, rows);
    action('Download CSV', () => download('subnet-plan.csv', csv([head, ...rows]), 'text/csv'));
    return 'Subnet plan ready.';
  },
  backup(d) {
    cards([['Bytes', d.bytes], ['Files in archive', 2]]);
    result.append(mk('p', 'con-small', 'SHA-256'), mk('pre', 'con-code', d.sha256));
    action('Copy checksum', b => copyText(d.sha256, b));
    action('Download archive', () => download(d.filename, Uint8Array.from(atob(d.zip_base64), c => c.charCodeAt(0)), 'application/zip'));
    return 'Archive ready: ' + d.filename;
  },
  ssh(d) {
    result.append(mk('p', 'con-small', d.command), mk('pre', 'con-code', d.output));
    action('Copy output', b => copyText(d.output, b));
    return d.success ? 'Command completed.' : 'The SSH command returned an error.';
  },
  profile(d) { applyProfile(d.profile); return 'Profile saved. The homepage is updated.'; },
};

/* ---- running ---- */
function addHistory(title, time, ok) {
  const list = $('con-history'), li = mk('li');
  if (!lab.runs) list.replaceChildren();
  lab.runs += 1;
  $('con-runs').textContent = lab.runs;
  const clock = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  [clock, title, time, ok ? 'Completed' : 'Failed'].forEach(text => li.append(mk('span', '', text)));
  list.prepend(li);
  while (list.children.length > 20) list.lastChild.remove();
}
async function runTool(e) {
  e.preventDefault();
  if (lab.busy || runButton.disabled) return;
  const key = lab.tool, [, title, , path, runLabel] = TOOLS[key], values = formValues(), start = performance.now();
  let ok = true;
  if (key === 'ssh') values.authorized = values.authorized === 'yes';
  lab.busy = true;
  runButton.disabled = true;
  runButton.textContent = 'Running';
  clearResult();
  setStatus('Running.');
  try {
    let data;
    if (lab.mode === 'demo') data = DEMO.results[key][Number(sampleSelect.value)];
    else {
      const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) })
        .catch(() => { throw Error('Could not reach the Python engine. Check that app.py is running.'); });
      data = await r.json();
      if (!r.ok) throw Error(data.error || 'The task failed.');
    }
    ok = data.success !== false;
    setStatus(RENDER[data.kind](data), ok ? '' : 'error');
  } catch (err) {
    ok = false;
    clearResult();
    setStatus(err.message, 'error');
  }
  addHistory(title, lab.mode === 'demo' ? 'Saved result' : Math.round(performance.now() - start) + ' ms', ok);
  lab.busy = false;
  runButton.disabled = false;
  runButton.textContent = runLabel;
}

/* ---- startup ---- */
function applyProfile(p) {
  lab.profile = p;
  const parts = p.name.trim().split(/\s+/);
  $('profile-name').replaceChildren(parts.shift() || '', mk('br'), mk('span', '', parts.join(' ')));
  for (const key of ['designation', 'headline', 'summary', 'experience']) $('profile-' + key).textContent = p[key];
}
function setMode(mode, text) {
  lab.mode = mode;
  $('con-engine').dataset.state = mode;
  $('con-engine').textContent = text;
  drawTools();
  selectTool(lab.tool);
}
function monitorLab() { $('python-lab').hidden = topic.hidden || active !== routes.indexOf('automation'); }
async function initConsole() {
  if (DEMO) {
    applyProfile(DEMO.profile);
    setMode('demo', 'Demo, sample data');
    $('py-note').textContent = 'This online demo shows saved output from the Python tools. The full version runs on a local computer.';
    return;
  }
  const get = async path => { const r = await fetch(path, { cache: 'no-store' }); if (!r.ok) throw Error(path); return r.json(); };
  try {
    const [health, profile, samples] = await Promise.all([get('/api/health'), get('/api/profile'), get('/api/samples')]);
    lab.samples = samples;
    applyProfile(profile.profile);
    $('con-ssh').textContent = 'SSH ' + (health.ssh_enabled ? 'on, allowlist only' : 'off');
    setMode('ready', 'Python engine ready, local');
  } catch { setMode('offline', 'Python engine offline'); }
}
sampleSelect.addEventListener('change', () => { if (!lab.busy) fillForm(lab.samples[lab.tool][Number(sampleSelect.value)].input); });
$('py-form').addEventListener('submit', runTool);
const labObserver = new MutationObserver(monitorLab);
labObserver.observe(topic, { attributes: true, attributeFilter: ['hidden'] });
labObserver.observe($('detail-title'), { childList: true, subtree: true });
drawTools();
selectTool('audit');
monitorLab();
initConsole();
