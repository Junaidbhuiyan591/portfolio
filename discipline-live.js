/* Security, systems and telephony labs, plus the code that places a lab on its discipline page.
   Everything is simulated in the browser: no command runs and no device is contacted. */

/* ---- Security: a rule list checked from top to bottom ---- */
disciplineLabs.security = {
  title: 'Send a packet. See which rule decides.', app: 'Firewall rules',
  text: 'Rules are checked from the top, and the first match wins. Turn a rule off to see what changes. This is a simulation.',
  build(root, calm) {
    const FROM = ['Office PC', 'IT admin PC', 'Guest Wi-Fi', 'Internet'], TO = ['Internet', 'Servers', 'Router'], SERVICE = ['HTTPS, TCP 443', 'File share, TCP 445', 'SSH, TCP 22'];
    const [WEB, FILES, SSH] = SERVICE;
    /* The office network holds both the office and the IT admin PC. */
    const RULES = [
      { chain: 'forward', accept: true, from: 'Office network', to: 'Internet', service: WEB, why: 'Staff may open websites.' },
      { chain: 'forward', accept: true, from: 'Office network', to: 'Servers', service: FILES, why: 'Staff may use the file server.' },
      { chain: 'input', accept: true, from: 'IT admin PC', to: 'Router', service: SSH, why: 'Only the IT admin PC may manage the router.' },
      { chain: 'forward', accept: true, from: 'Guest Wi-Fi', to: 'Internet', service: WEB, why: 'Guests may open websites.' },
      { chain: 'forward', accept: false, from: 'Guest Wi-Fi', to: 'Servers', why: 'Guests stay away from company servers.' },
      { chain: 'input', accept: false, from: 'Internet', to: 'Router', why: 'Nobody manages the router from the internet.' },
      { chain: 'forward', accept: false, why: 'Anything not allowed above is dropped.' },
      { chain: 'input', accept: false, why: 'Anything else aimed at the router is dropped.' },
    ];
    const select = (name, values) => { const s = part('select', '', ...values.map(v => new Option(v, v))), l = part('label', '', name, s); return { s, l }; };
    const from = select('From', FROM), to = select('To', TO), service = select('Service', SERVICE);
    const send = labButton('Send packet', () => start(), 'button bronze');
    const form = part('div', 'dl-packet', from.l, to.l, service.l, send);
    const EXAMPLES = [['Office PC opens a website', 0, 0, 0], ['Guest tries the file server', 2, 1, 1], ['Internet tries SSH', 3, 2, 2], ['IT admin manages the router', 1, 2, 2]];
    const examples = part('div', 'dl-chips', ...EXAMPLES.map(([text, a, b, c]) => labButton(text, () => { from.s.value = FROM[a]; to.s.value = TO[b]; service.s.value = SERVICE[c]; start(); }, 'dl-chip')));
    const rows = RULES.map((r, i) => {
      const box = part('input'); box.type = 'checkbox'; box.checked = true; box.setAttribute('aria-label', `Rule ${i + 1} on`);
      const hits = part('span', '', '0');
      const row = part('div', 'dl-rule', box, part('span', '', String(i + 1)), part('b', r.accept ? 'is-accept' : 'is-drop', r.accept ? 'accept' : 'drop'), part('span', '', r.chain), part('span', '', r.from || 'Any'), part('span', '', r.to || 'Any'), part('span', '', r.service || 'Any'), hits);
      box.addEventListener('change', () => { row.classList.toggle('is-off', !box.checked); run = null; clearMarks(); message.textContent = `Rule ${i + 1} is ${box.checked ? 'on' : 'off'}. Send a packet to test it.`; });
      return { row, box, hits };
    });
    const head = part('div', 'dl-rule is-head', ...['On', 'No.', 'Action', 'Chain', 'From', 'To', 'Service', 'Hits'].map(t => part('span', '', t)));
    const ends = [part('span', ''), part('span', '', 'Firewall'), part('span', '')], dot = part('i', '');
    const lane = part('div', 'dl-flow', ends[0], ends[1], ends[2], dot);
    const verdict = part('div', 'dl-verdict'), message = part('p', 'dl-message', 'Choose a packet and send it.'), log = labLog(6);
    message.setAttribute('role', 'status');
    const reset = labButton('Turn all rules on', () => { rows.forEach(r => { r.box.checked = true; r.row.classList.remove('is-off'); }); run = null; clearMarks(); message.textContent = 'All rules are on.'; });
    root.append(form, examples, part('div', 'dl-split', part('div', '', part('div', 'dl-rules', head, ...rows.map(r => r.row)), part('div', 'dl-row', reset)), part('div', 'dl-side', lane, verdict, message, part('h3', '', 'Firewall log'), log.list)));
    let run = null;
    const same = (rule, value) => !rule || rule === value || (rule === 'Office network' && (value === 'Office PC' || value === 'IT admin PC'));
    function clearMarks() { rows.forEach(r => r.row.classList.remove('is-checking', 'is-passed', 'is-match', 'is-drop')); verdict.textContent = ''; delete verdict.dataset.tone; delete lane.dataset.tone; }
    function setEnds() { ends[0].textContent = from.s.value; ends[2].textContent = to.s.value; dot.style.left = '0%'; }
    [from, to, service].forEach(x => x.s.addEventListener('change', () => { run = null; clearMarks(); setEnds(); message.textContent = 'Ready to send.'; }));
    function start() {
      clearMarks(); setEnds();
      const packet = { from: from.s.value, to: to.s.value, service: service.s.value };
      if (packet.from === packet.to) { run = null; verdict.textContent = 'Not checked'; message.textContent = 'This traffic never reaches our router.'; return; }
      const chain = packet.to === 'Router' ? 'input' : 'forward';
      const match = RULES.findIndex((r, i) => rows[i].box.checked && r.chain === chain && same(r.from, packet.from) && same(r.to, packet.to) && same(r.service, packet.service));
      run = { packet, match, t: calm ? 99 : 0, done: false, order: RULES.map((r, i) => i).filter(i => rows[i].box.checked && (match < 0 || i <= match)) };
      message.textContent = 'Checking the rules.';
      draw(0);
    }
    const STEP = .26, TRAVEL = .5;
    function draw(dt) {
      if (!run) return;
      run.t += dt;
      const at = Math.floor((run.t - TRAVEL) / STEP), end = TRAVEL + run.order.length * STEP;
      run.order.forEach((i, k) => { const r = rows[i].row; r.classList.toggle('is-checking', k === at); r.classList.toggle('is-passed', k < at && i !== run.match); });
      const accept = run.match < 0 || RULES[run.match].accept;
      dot.style.left = `${run.t < TRAVEL ? run.t / TRAVEL * 50 : run.t < end ? 50 : accept ? Math.min(100, 50 + (run.t - end) / TRAVEL * 50) : 50}%`;
      if (run.t < end || run.done) { if (run.done && run.t > end + TRAVEL) run = null; return; }
      run.done = true;
      const tone = run.match < 0 ? 'bad' : accept ? 'good' : 'bad', number = run.match + 1, { packet } = run;
      verdict.textContent = run.match < 0 ? 'Allowed, no rule matched' : `${accept ? 'Allowed' : 'Dropped'} by rule ${number}`;
      verdict.dataset.tone = lane.dataset.tone = tone;
      if (run.match >= 0) { const r = rows[run.match]; r.row.classList.remove('is-checking'); r.row.classList.add('is-match'); r.hits.textContent = Number(r.hits.textContent) + 1; }
      message.textContent = run.match < 0 ? 'RouterOS accepts traffic that matches no rule. Turn the final drop rules back on.' : RULES[run.match].why;
      log.add(`${packet.from} to ${packet.to}, ${packet.service.split(',')[0]}: ${accept ? 'allowed' : 'dropped'}`, tone);
    }
    setEnds();
    return { draw };
  },
};

/* ---- Systems: cause a fault, then follow the fix ---- */
disciplineLabs.systems = {
  title: 'Cause a fault. Follow the fix.', app: 'Server room monitor',
  text: 'Pick a problem and see which services it affects, then run the repair steps. This is a simulation.',
  build(root, calm) {
    const SERVICES = [['server', 'Windows Server', 'SRV01'], ['rdp', 'Remote Desktop', 'TCP 3389'], ['files', 'File sharing', 'SMB, TCP 445'], ['nas', 'NAS storage', 'NAS01'], ['backup', 'Nightly backup', 'Runs at 01:00'], ['print', 'Print queue', 'Office printer']];
    const FAULTS = {
      nas: { button: 'Fill the NAS', hit: { nas: 'Full', files: 'Read only', backup: 'Failed' }, used: 99, title: 'NAS storage is full', steps: [['Check the free space', 'Get-PSDrive N'], ['Move the old archive', 'robocopy N:\\Archive E:\\Archive /E /MOVE'], ['Run the backup again', 'Start-ScheduledTask -TaskName "Nightly backup"']] },
      rdp: { button: 'Stop Remote Desktop', hit: { rdp: 'Stopped' }, title: 'Remote Desktop has stopped', steps: [['Check the service', 'Get-Service TermService'], ['Start it again', 'Start-Service TermService'], ['Test the port', 'Test-NetConnection SRV01 -Port 3389']] },
      print: { button: 'Block the print queue', hit: { print: 'Stuck' }, title: 'Print jobs are stuck', steps: [['Look at the queue', 'Get-PrintJob -PrinterName "Office"'], ['Restart the print service', 'Restart-Service Spooler'], ['Confirm the printer status', 'Get-Printer -Name "Office"']] },
      backup: { button: 'Fail the backup', hit: { backup: 'Failed' }, title: 'Last night\'s backup failed', steps: [['Read the backup log', 'Get-Content C:\\Logs\\backup.log -Tail 20'], ['Check the backup folder', 'Test-Path \\\\nas01\\backup'], ['Run the backup again', 'Start-ScheduledTask -TaskName "Nightly backup"']] },
    };
    const stat = name => { const value = part('b', ''); return { box: part('div', '', value, part('span', '', name)), value }; };
    const up = stat('Services running'), used = stat('NAS storage used'), alerts = stat('Open alerts'), fixed = stat('Faults fixed');
    const rows = Object.fromEntries(SERVICES.map(([key, name, info]) => { const badge = part('span', 'lab-badge'), row = part('div', 'lab-state', part('div', '', part('b', '', name), part('small', '', info)), badge); return [key, { row, badge }]; }));
    const bar = part('span', ''), track = part('div', 'lab-track dl-storage', bar);
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => { const mark = part('i', ''), box = part('div', '', mark, part('span', '', d)); return { box, mark }; });
    const buttons = Object.entries(FAULTS).map(([key, f]) => labButton(f.button, () => cause(key), 'dl-chip'));
    const title = part('h3', ''), steps = part('ol', 'dl-steps'), fix = labButton('Run the fix', () => { if (fault) { running = true; clock = calm ? 99 : 0; fix.disabled = true; draw(0); } }, 'button bronze'), log = labLog(5);
    title.setAttribute('role', 'status');
    root.append(part('div', 'dl-stats', up.box, used.box, alerts.box, fixed.box), part('div', 'dl-split',
      part('div', '', part('div', 'dl-services', ...SERVICES.map(([key]) => rows[key].row)), part('div', 'dl-backups', part('h3', '', 'NAS storage'), track, part('h3', '', 'Backups this week'), part('div', 'dl-days', ...days.map(d => d.box)))),
      part('div', 'dl-side', part('h3', '', 'Cause a fault'), part('div', 'dl-chips', ...buttons), title, steps, fix, part('h3', '', 'Activity'), log.list)));
    let fault = null, running = false, clock = 0, repaired = 0;
    function show() {
      const hit = fault ? FAULTS[fault].hit : {}, storage = fault && FAULTS[fault].used || 61;
      SERVICES.forEach(([key]) => { const b = rows[key].badge; b.textContent = hit[key] || (key === 'backup' ? 'Completed' : 'Running'); b.dataset.tone = hit[key] ? 'bad' : 'good'; });
      up.value.textContent = `${SERVICES.length - Object.keys(hit).length} of ${SERVICES.length}`; used.value.textContent = `${storage}%`; alerts.value.textContent = fault ? 1 : 0; fixed.value.textContent = repaired;
      alerts.box.dataset.tone = up.box.dataset.tone = fault ? 'bad' : ''; used.box.dataset.tone = storage > 90 ? 'bad' : '';
      bar.style.width = `${storage}%`; bar.style.background = storage > 90 ? labColor.red : labColor.gold;
      days.forEach(({ mark }, i) => { const bad = i === 6 && hit.backup; mark.dataset.tone = bad ? 'bad' : 'good'; mark.textContent = bad ? 'Failed' : 'Done'; });
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(FAULTS)[i] === fault)));
    }
    function cause(key) {
      fault = key; running = false; fix.disabled = false; fix.hidden = false;
      title.textContent = FAULTS[key].title;
      steps.replaceChildren(...FAULTS[key].steps.map(([text, command]) => part('li', '', part('span', '', text), part('code', '', command))));
      log.add(FAULTS[key].title, 'bad'); show();
    }
    function draw(dt) {
      if (!running) return;
      clock += dt;
      [...steps.children].forEach((li, i) => { li.classList.toggle('is-now', clock >= i * 1.2 && clock < (i + 1) * 1.2); li.classList.toggle('is-done', clock >= (i + 1) * 1.2); });
      if (clock < steps.children.length * 1.2) return;
      running = false; repaired += 1; log.add(`Fixed: ${FAULTS[fault].title}`, 'good'); fault = null;
      title.textContent = 'Everything is running again'; fix.hidden = true; show();
    }
    title.textContent = 'No open alerts'; fix.hidden = true; show(); cause('nas');
    return { draw };
  },
};

/* ---- Telephony: dial an extension and read the SIP messages ---- */
disciplineLabs.telephony = {
  title: 'Dial a number. Follow the call.', app: 'Office phone system',
  text: 'Call from extension 101 and watch the messages between the phones and the PBX. This is a simulation, with no sound.',
  build(root, calm) {
    const PEOPLE = { 102: 'Accounts', 103: 'Support' }, STATES = ['Available', 'Busy', 'Not answering', 'Phone offline'], state = { 102: 'Available', 103: 'Not answering' };
    const C = 'caller', D = 'dest';
    /* Each message: [seconds, side of the PBX, sent toward the PBX, text, phone display] */
    const OPEN = [[0, C, true, 'INVITE', 'Calling'], [.5, C, false, '100 Trying']];
    const RING = [[1, D, false, 'INVITE'], [1.6, D, true, '180 Ringing'], [2.1, C, false, '180 Ringing', 'Ringing']];
    const FLOW = {
      Available: [...OPEN, ...RING, [3.8, D, true, '200 OK'], [4.2, D, false, 'ACK'], [4.6, C, false, '200 OK', 'Connected'], [5, C, true, 'ACK']],
      Busy: [...OPEN, [1, D, false, 'INVITE'], [1.6, D, true, '486 Busy Here'], [2, D, false, 'ACK'], [2.6, C, false, '200 OK', 'Voicemail'], [3, C, true, 'ACK']],
      'Not answering': [...OPEN, ...RING, [4.4, D, false, 'CANCEL'], [4.8, D, true, '200 OK'], [5.2, D, true, '487 Request Terminated'], [5.6, D, false, 'ACK'], [6.1, C, false, '200 OK', 'Voicemail'], [6.5, C, true, 'ACK']],
      'Phone offline': [...OPEN, [1.2, C, false, '200 OK', 'Voicemail'], [1.6, C, true, 'ACK']],
      mailbox: [[0, C, true, 'INVITE', 'Calling'], [.5, C, false, '100 Trying'], [1, C, false, '200 OK', 'Voicemail'], [1.4, C, true, 'ACK']],
      unknown: [[0, C, true, 'INVITE', 'Calling'], [.6, C, false, '404 Not Found', 'Number not found'], [1, C, true, 'ACK']],
    };
    let number = '', call = null;
    const screenNumber = part('b', ''), screenState = part('span', '', 'Ready');
    screenState.setAttribute('role', 'status');
    const keys = part('div', 'dl-keys', ...'123456789*0#'.split('').map(k => labButton(k, () => { if (!call && number.length < 6) { number += k; showNumber(); } })));
    const callButton = labButton('Call', () => start(), 'dl-call'), endButton = labButton('Hang up', () => hangUp(), 'dl-end');
    const clear = labButton('Clear', () => { if (!call) { number = ''; showNumber(); } });
    const phone = part('div', 'dl-phone', part('div', 'dl-display', part('small', '', 'Extension 101, Reception'), screenNumber, screenState), keys, part('div', 'dl-row', callButton, endButton, clear));
    const heads = [part('b', '', '101 Reception'), part('b', '', 'PBX'), part('b', '', 'Other phone')], ladder = part('div', 'dl-ladder'), note = part('p', 'dl-message', 'Choose a number above or use the keypad.');
    const QUICK = [['102', 'Accounts'], ['103', 'Support'], ['600', 'Sales group'], ['*97', 'My voicemail'], ['555', 'Wrong number']];
    const quick = part('div', 'dl-chips', ...QUICK.map(([n, name]) => labButton(`${n} ${name}`, () => { if (call) return; number = n; showNumber(); start(); }, 'dl-chip')));
    const people = Object.entries(PEOPLE).map(([ext, name]) => {
      const s = part('select', '', ...STATES.map(v => new Option(v, v))); s.value = state[ext];
      s.addEventListener('change', () => { state[ext] = s.value; });
      return part('label', 'dl-person', part('span', '', part('b', '', `${ext} ${name}`)), s);
    });
    const log = labLog(5);
    root.append(part('div', 'dl-phones', phone, part('div', '', quick, part('div', 'dl-heads', ...heads), ladder, note), part('div', 'dl-side', part('h3', '', 'Other phones'), ...people, part('h3', '', 'Call history'), log.list)));
    function showNumber() { screenNumber.textContent = number || 'Dial a number'; buttons(); }
    function buttons() { callButton.disabled = Boolean(call) || !number; endButton.disabled = !call || call.ended; clear.disabled = Boolean(call) || !number; keys.classList.toggle('is-off', Boolean(call)); quick.classList.toggle('is-off', Boolean(call)); }
    function addMessage([, side, toward, text, display]) {
      const row = part('div', 'dl-sip', part('span', '', text));
      row.dataset.side = side; row.dataset.way = (side === C) === toward ? 'right' : 'left';
      row.dataset.tone = /^[45]/.test(text) ? 'bad' : /^200/.test(text) ? 'good' : '';
      ladder.append(row);
      if (display) { call.display = display; if (display === 'Connected' || display === 'Voicemail') call.since = call.t; screenState.textContent = display; }
    }
    function start() {
      if (!number || call) return;
      let target = number, kind, text = '';
      if (number === '600') {
        target = Object.keys(PEOPLE).find(e => state[e] === 'Available');
        kind = target ? 'Available' : 'Phone offline';
        text = target ? `The sales group rings 102 and 103. Extension ${target} answers.` : 'Nobody in the sales group is free, so the PBX opens voicemail.';
      } else if (number === '*97') { kind = 'mailbox'; text = 'The PBX opens the voicemail box of extension 101.'; }
      else if (PEOPLE[number]) {
        kind = state[number];
        text = { Available: `${PEOPLE[number]} answers and the two phones are connected.`, Busy: `${PEOPLE[number]} is on another call, so the PBX opens voicemail.`, 'Not answering': 'Nobody picks up in time, so the PBX stops ringing and opens voicemail.', 'Phone offline': `Extension ${number} is not registered, so the PBX goes straight to voicemail.` }[kind];
      } else { kind = 'unknown'; text = 'This number is not in the dial plan.'; }
      ladder.replaceChildren(); note.textContent = '';
      heads[2].textContent = PEOPLE[target] ? `${target} ${PEOPLE[target]}` : 'Other phone';
      call = { number, kind, text, messages: [...FLOW[kind]], t: 0, since: null, display: '', ended: false, answered: kind === 'Available' };
      buttons(); draw(calm ? 99 : 0);
    }
    function hangUp() {
      if (!call || call.ended) return;
      call.ended = true; const t = call.t, live = call.since !== null;
      call.seconds = live ? Math.floor(t - call.since) : 0;
      call.messages = live ? [[t, C, true, 'BYE', 'Call ended'], [t + .4, C, false, '200 OK'], ...(call.answered ? [[t + .7, D, false, 'BYE'], [t + 1.1, D, true, '200 OK']] : [])] : [[t, C, true, 'CANCEL', 'Call ended'], [t + .4, C, false, '200 OK'], [t + .8, C, false, '487 Request Terminated'], [t + 1.1, C, true, 'ACK']];
      call.result = live ? (call.answered ? 'answered' : 'voicemail') : 'cancelled';
      buttons(); draw(calm ? 99 : 0);
    }
    function finish(result) {
      log.add(`${call.number}: ${result}${call.seconds ? `, ${call.seconds} s` : ''}`, result === 'answered' ? 'good' : result === 'voicemail' ? 'warn' : 'bad');
      call = null; buttons();
    }
    function draw(dt) {
      if (!call) return;
      call.t += dt;
      while (call.messages.length && call.t >= call.messages[0][0]) addMessage(call.messages.shift());
      if (!call.messages.length && !note.textContent) note.textContent = call.text;
      if (call.ended) { if (!call.messages.length) finish(call.result); return; }
      if (call.kind === 'unknown' && !call.messages.length) { finish('not found'); return; }
      if (call.since !== null) { const s = Math.floor(call.t - call.since), text = `${call.display} 0:${String(s % 60).padStart(2, '0')}`; if (screenState.textContent !== text) screenState.textContent = text; if (s >= 20) hangUp(); }
    }
    number = '102'; showNumber();
    return { draw };
  },
};

/* ---- place the right lab on the open page ---- */
(() => {
  const section = $('discipline-lab'), root = $('dl-root'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!section) return;
  let open = '', lab = null, visible = false, frame = 0, last = 0;
  const running = () => lab && lab.draw && visible && !document.hidden;
  function loop(now) {
    frame = 0;
    if (!running()) return;
    lab.draw(Math.min((now - last) / 1000, .1));
    last = now;
    frame = requestAnimationFrame(loop);
  }
  function wake() { if (!frame && running()) { last = performance.now(); frame = requestAnimationFrame(loop); } }
  function mount() {
    const key = topic.hidden ? '' : routes[active], design = disciplineLabs[key];
    const link = $('detail-lab');
    if (key) { link.setAttribute('href', design ? '#discipline-lab' : '#python-lab'); link.textContent = design ? 'Open the lab' : 'Open the console'; }
    if (key === open) return;
    if (lab && lab.destroy) lab.destroy();
    root.replaceChildren(); lab = null; open = key; section.hidden = !design;
    if (!design) return;
    $('dl-title').textContent = design.title; $('dl-text').textContent = design.text; $('dl-app').textContent = design.app;
    root.dataset.lab = key;
    lab = design.build(root, reduce.matches);
    wake();
  }
  const watch = new MutationObserver(mount);
  watch.observe(topic, { attributes: true, attributeFilter: ['hidden'] });
  watch.observe($('detail-title'), { childList: true, subtree: true });
  reduce.addEventListener('change', () => { open = ''; mount(); });
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(entries => { visible = entries.at(-1).isIntersecting; wake(); }).observe(section);
  mount();
})();
