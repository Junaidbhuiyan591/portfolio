/* Homepage analysis lab. Sample output only: no command runs and no host is contacted.
   Each screen is drawn from its own clock, so pausing holds a frame. */
(() => {
  const screen = $('lab-screen');
  if (!screen) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 860px)');
  const DURATION = 10, HOLD = 9.4, TYPING = 36;
  const ease = (t, a, b) => { const v = Math.max(0, Math.min(1, (t - a) / (b - a))); return v * v * (3 - 2 * v); };
  const setText = (node, value) => { if (node.textContent !== value) node.textContent = value; };

  /* ---- shared parts ---- */
  function split(left, right) { const box = mk('div', 'lab-split'); box.append(left, right); screen.append(box); }
  function panel(title) { const box = mk('div', 'lab-panel'); box.append(mk('b', 'lab-panel-title', title)); return box; }
  function terminal(prompt, lines) {
    const box = mk('div', 'lab-term');
    const rows = lines.map(([at, text, kind]) => {
      const row = mk('div', `lab-line ${kind || ''}`), body = mk('span');
      if (kind === 'cmd') row.append(mk('i', '', `${prompt} `));
      row.append(body); box.append(row);
      return { at, text, kind, row, body };
    });
    return { box, draw(t) {
      let last = null;
      rows.forEach(r => {
        const on = t >= r.at;
        r.row.hidden = !on;
        if (on && r.kind === 'cmd') last = r;
        setText(r.body, !on ? '' : r.kind === 'cmd' ? r.text.slice(0, Math.ceil((t - r.at) * TYPING)) : r.text);
      });
      rows.forEach(r => r.row.classList.toggle('is-typing', r === last));
    } };
  }
  function stateRow(name, note) {
    const row = mk('div', 'lab-state'), state = mk('span', 'lab-badge'), label = mk('div');
    label.append(mk('b', '', name), mk('small', '', note));
    row.append(label, state);
    return { row, set(text, tone) { setText(state, text); state.dataset.tone = tone; } };
  }
  function meter(name, value, share, tone = '') {
    const row = mk('div', 'lab-meter'), head = mk('div'), track = mk('div', 'lab-track'), bar = mk('span'), number = mk('b', '', value);
    head.append(mk('span', '', name), number); track.append(bar); row.append(head, track);
    row.dataset.tone = tone; row.title = `${name}: ${value}`;
    return { row, set(v) { bar.style.width = `${share * v * 100}%`; number.style.opacity = v > .02 ? 1 : 0; } };
  }

  /* ---- Wireshark ---- */
  const PC = '192.168.10.25', DNS = '192.168.10.1', WEB = '203.0.113.80';
  const PACKETS = [
    ['0.0000', PC, DNS, 'DNS', 78, 'Standard query A portal.example.com'],
    ['0.0041', DNS, PC, 'DNS', 94, `Standard query response A ${WEB}`],
    ['0.0046', PC, WEB, 'TCP', 66, '50122 → 443 [SYN] Seq=0 Len=0'],
    ['0.0229', WEB, PC, 'TCP', 66, '443 → 50122 [SYN, ACK] Seq=0 Ack=1 Len=0'],
    ['0.0230', PC, WEB, 'TCP', 54, '50122 → 443 [ACK] Seq=1 Ack=1 Len=0'],
    ['0.0236', PC, WEB, 'TLSv1.3', 571, 'Client Hello (SNI=portal.example.com)'],
    ['0.0431', WEB, PC, 'TLSv1.3', 1514, 'Server Hello, Change Cipher Spec'],
    ['0.0433', WEB, PC, 'TLSv1.3', 1514, 'Application Data'],
    ['0.0610', PC, WEB, 'TLSv1.3', 583, 'Application Data'],
    ['0.3612', PC, WEB, 'TCP', 583, '[TCP Retransmission] 50122 → 443 Seq=518 Len=529'],
    ['0.9615', PC, WEB, 'TCP', 583, '[TCP Retransmission] 50122 → 443 Seq=518 Len=529'],
    ['0.9806', WEB, PC, 'TCP', 60, '443 → 50122 [ACK] Seq=2921 Ack=1047 Len=0'],
  ];
  const HEX = ['00 00 5e 00 53 01 00 00 5e 00 53 19 08 00 45 00', '02 39 a1 f6 40 00 80 06 4f b6 c0 a8 0a 19 cb 00', '71 50 c3 ca 01 bb 5e 21 90 47 1c 88 f3 6a 50 18', '04 02 7d 11 00 00 17 03 03 02 0c 8e 41 d7 2b 90'];
  function wireshark() {
    const FILTER = 'tcp.analysis.retransmission';
    const box = mk('div', 'lab-shark'), filter = mk('div', 'lab-filter'), table = mk('div', 'lab-packets'), detail = mk('div', 'lab-detail'), foot = mk('div', 'lab-foot');
    const line = cells => { const row = mk('div', 'lab-packet'); cells.forEach(c => row.append(mk('span', '', String(c)))); table.append(row); return row; };
    line(['No.', 'Time', 'Source', 'Destination', 'Protocol', 'Length', 'Info']).classList.add('is-head');
    const rows = PACKETS.map((p, i) => { const row = line([i + 1, ...p]); row.dataset.kind = p[5].includes('Retransmission') ? 'bad' : p[3].slice(0, 3).toLowerCase(); return row; });
    const tree = mk('div', 'lab-tree'), hex = mk('pre', 'lab-hex', HEX.map((h, i) => `00${i}0  ${h}`).join('\n'));
    ['Frame 10: 583 bytes on wire', `Internet Protocol, Src: ${PC}, Dst: ${WEB}`, 'Transmission Control Protocol, Src Port: 50122, Dst Port: 443'].forEach(text => tree.append(mk('div', '', text)));
    tree.append(mk('div', 'is-note', 'No reply after 0.30 s, so the PC sent the same data again.'));
    detail.append(tree, hex); box.append(filter, table, detail, foot); screen.append(box);
    return t => {
      const typed = t > 4.2 ? FILTER.slice(0, Math.ceil((t - 4.2) * 26)) : '', filtered = t > 5.7, seen = Math.min(PACKETS.length, Math.floor(t * 3.4) + 1);
      setText(filter, typed || 'Apply a display filter'); filter.classList.toggle('is-valid', filtered); filter.classList.toggle('is-empty', !typed);
      rows.forEach((r, i) => { r.hidden = i >= seen || (filtered && r.dataset.kind !== 'bad'); r.classList.toggle('is-picked', t > 6.8 && i === 9); });
      detail.hidden = !filtered; detail.style.opacity = ease(t, 6.8, 7.3);
      setText(foot, filtered ? `Packets: ${PACKETS.length} · Displayed: 2 (16.7%)` : `Packets: ${seen}`);
    };
  }

  /* ---- bandwidth chart: one link, one axis, before and after ---- */
  const BEFORE = [12, 9, 8, 7, 7, 9, 16, 31, 58, 74, 86, 94, 91, 72, 77, 79, 69, 54, 38, 30, 26, 22, 18, 14], BACKUP = 41;
  const AFTER = BEFORE.map((v, h) => (h >= 10 && h <= 12 ? v - BACKUP : h >= 1 && h <= 3 ? v + BACKUP : v));
  function chart() {
    const W = narrow.matches ? 350 : 560, H = narrow.matches ? 262 : 416, L = 38, R = 12, T = 34, B = 30;
    const x = h => L + (W - L - R) * h / 23, y = v => T + (H - T - B) * (1 - v / 100), path = values => values.map((v, h) => `${h ? 'L' : 'M'}${x(h).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const left = mk('div', 'lab-chart'), right = panel('Use at the 11:00 peak');
    left.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><text x="0" y="14">Internet use, Mbps</text>
      ${[0, 50, 100].map(v => `<path class="grid" d="M${L} ${y(v)}H${W - R}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${[0, 6, 12, 18].map(h => `<text x="${x(h)}" y="${H - 8}" text-anchor="middle">${String(h).padStart(2, '0')}:00</text>`).join('')}
      <rect class="busy" x="${x(10) - 6}" y="${T}" width="${x(12) - x(10) + 12}" height="${H - T - B}"/>
      <path class="limit" d="M${L} ${y(80)}H${W - R}"/><text x="${W - R}" y="${y(80) - 7}" text-anchor="end">80% limit</text>
      <path class="before" d="${path(BEFORE)}"/><path class="now" pathLength="1" stroke-dasharray="1"/><circle class="peak" r="5"/><text class="peak-text" text-anchor="middle"></text>
      <g class="hover" visibility="hidden"><path d="M0 ${T}V${H - B}"/><circle r="5"/></g><rect class="hit" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></svg><div class="lab-tip" hidden></div>`;
    const q = s => left.querySelector(s), now = q('.now'), peak = q('.peak'), peakText = q('.peak-text'), tip = q('.lab-tip'), hover = q('.hover');
    const users = [['Cloud backup', 41], ['Office PCs', 33], ['Cameras', 14], ['Phones', 6]].map(([n, v], i) => meter(n, `${v} Mbps`, v / 41, i ? 'quiet' : ''));
    const note = mk('p', 'lab-note', 'Move the cloud backup to 01:00. The daily peak drops from 94 to 79 Mbps.');
    right.append(...users.map(u => u.row), note); split(left, right);
    let values = BEFORE;
    q('.hit').addEventListener('pointermove', e => {
      const r = q('.hit').getBoundingClientRect(), h = Math.max(0, Math.min(23, Math.round((e.clientX - r.left) / r.width * 23)));
      hover.setAttribute('visibility', 'visible'); hover.firstElementChild.setAttribute('transform', `translate(${x(h)} 0)`);
      hover.lastElementChild.setAttribute('cx', x(h)); hover.lastElementChild.setAttribute('cy', y(values[h]));
      tip.hidden = false; tip.textContent = `${String(h).padStart(2, '0')}:00, ${Math.round(values[h])} Mbps`; tip.style.left = `${Math.max(16, Math.min(80, x(h) / W * 100))}%`;
    });
    q('.hit').addEventListener('pointerleave', () => { tip.hidden = true; hover.setAttribute('visibility', 'hidden'); });
    return t => {
      const move = ease(t, 6.6, 7.8), top = move > .5 ? 15 : 11;
      values = BEFORE.map((v, h) => v + (AFTER[h] - v) * move);
      now.setAttribute('d', path(values)); now.style.strokeDashoffset = 1 - ease(t, .2, 2.6);
      q('.before').style.opacity = ease(t, 6.5, 6.8) * .7; q('.busy').style.opacity = ease(t, 2.8, 3.3) * (1 - move);
      peak.setAttribute('cx', x(top)); peak.setAttribute('cy', y(values[top])); peakText.setAttribute('x', x(top)); peakText.setAttribute('y', y(values[top]) - (move ? 14 : 11));
      setText(peakText, `Peak ${Math.round(values[top])}`); peak.style.opacity = peakText.style.opacity = t > 2.8 && (move === 0 || move === 1) ? 1 : 0;
      users.forEach((u, i) => u.set(ease(t, 3.6 + i * .3, 4.5 + i * .3)));
      note.style.opacity = ease(t, 6.6, 7.2);
    };
  }

  /* ---- Linux screens ---- */
  function kali() {
    const term = terminal('kali@lab:~$', [
      [.3, 'nmap -sV 192.168.50.10', 'cmd'], [1.6, 'Nmap scan report for 192.168.50.10'], [1.8, 'PORT    STATE SERVICE  VERSION'],
      [2.1, '22/tcp  open  ssh      Cisco SSH 1.25'], [2.5, '23/tcp  open  telnet   Cisco IOS telnetd', 'bad'], [2.9, '443/tcp open  ssl/http Cisco IOS http config'],
      [5.6, 'nmap -p 23 192.168.50.10', 'cmd'], [6.9, 'PORT   STATE  SERVICE'], [7.1, '23/tcp closed telnet', 'good'],
    ]);
    const right = panel('Lab switch, 192.168.50.10'), rows = [stateRow('SSH', 'Port 22, encrypted'), stateRow('Telnet', 'Port 23, plain text'), stateRow('HTTPS', 'Port 443, encrypted')];
    right.append(...rows.map(r => r.row), mk('p', 'lab-note', 'Scan only equipment you own or have written permission to test.')); split(term.box, right);
    return t => {
      term.draw(t);
      rows[0].set(t > 2.1 ? 'Expected' : 'Checking', t > 2.1 ? 'good' : ''); rows[2].set(t > 2.9 ? 'Expected' : 'Checking', t > 2.9 ? 'good' : '');
      rows[1].set(t > 7.1 ? 'Closed' : t > 4.4 ? 'Turning off' : t > 2.5 ? 'Risk' : 'Checking', t > 7.1 ? 'good' : t > 2.5 ? 'bad' : '');
    };
  }
  function ubuntu() {
    const term = terminal('admin@ubuntu:~$', [
      [.3, 'systemctl is-active nginx', 'cmd'], [1.2, 'failed', 'bad'], [2.1, 'sudo journalctl -u nginx -n 1 -o cat', 'cmd'],
      [3.4, 'bind() to 0.0.0.0:443 failed (98: Address already in use)', 'bad'], [4.4, 'sudo systemctl disable --now apache2', 'cmd'],
      [5.7, 'sudo systemctl restart nginx', 'cmd'], [6.8, 'systemctl is-active nginx', 'cmd'], [7.7, 'active', 'good'],
    ]);
    const right = panel('Server health'), web = stateRow('Nginx', 'Company portal'), ssh = stateRow('SSH', 'Key login only'), wall = stateRow('UFW firewall', 'Ports 22 and 443');
    const meters = [meter('Disk', '42%', .42, 'quiet'), meter('Memory', '38%', .38, 'quiet')];
    right.append(web.row, ssh.row, wall.row, ...meters.map(m => m.row)); split(term.box, right);
    return t => {
      term.draw(t); ssh.set('Running', 'good'); wall.set('Active', 'good');
      web.set(t > 7.7 ? 'Running' : t > 5.7 ? 'Restarting' : t > 1.2 ? 'Failed' : 'Checking', t > 7.7 ? 'good' : t > 1.2 ? 'bad' : '');
      meters.forEach((m, i) => m.set(ease(t, .4 + i * .2, 1.3 + i * .2)));
    };
  }
  function logs() {
    const term = terminal('admin@ubuntu:~$', [
      [.3, "sudo grep 'Failed password' /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn", 'cmd'],
      [3.4, '    214 203.0.113.45', 'bad'], [3.6, '     18 198.51.100.7'], [3.8, '      3 192.168.10.25'],
      [5.8, 'sudo fail2ban-client set sshd banip 203.0.113.45', 'cmd'], [7.5, '1', 'good'],
    ]);
    const right = panel('Failed logins by address'), bars = [meter('203.0.113.45', '214', 1, 'bad'), meter('198.51.100.7', '18', 18 / 214, 'quiet'), meter('192.168.10.25', '3', 3 / 214, 'quiet')];
    const ban = stateRow('203.0.113.45', 'Password guessing');
    right.append(...bars.map(b => b.row), ban.row); split(term.box, right);
    return t => { term.draw(t); bars.forEach((b, i) => b.set(ease(t, 3.5 + i * .2, 4.5 + i * .2))); ban.row.style.opacity = ease(t, 4.8, 5.2); ban.set(t > 7.5 ? 'Blocked' : 'Attack', t > 7.5 ? 'good' : 'bad'); };
  }
  function speed() {
    const term = terminal('admin@ubuntu:~$', [
      [.3, 'iperf3 -c 192.168.30.10 | grep receiver', 'cmd'], [1.9, '0.00-10.00 sec   112 MBytes  94.1 Mbits/sec  receiver', 'bad'],
      [3, 'sudo ethtool eth0 | grep Speed', 'cmd'], [4.2, 'Speed: 100Mb/s', 'bad'], [5.6, 'sudo ethtool eth0 | grep Speed', 'cmd'], [6.7, 'Speed: 1000Mb/s', 'good'],
      [7.1, 'iperf3 -c 192.168.30.10 | grep receiver', 'cmd'], [8.5, '0.00-10.00 sec  1.10 GBytes   941 Mbits/sec  receiver', 'good'],
    ]);
    const right = panel('Speed to the file server'), old = meter('Before', '94 Mbps', .094, 'bad'), fresh = meter('After', '941 Mbps', .941), cable = stateRow('Network cable', 'A damaged pair limits speed');
    right.append(old.row, fresh.row, cable.row); split(term.box, right);
    return t => { term.draw(t); old.set(ease(t, 1.9, 2.6)); fresh.set(ease(t, 8.5, 9.2)); cable.set(t > 5.4 ? 'Replaced' : t > 4.2 ? 'Faulty' : 'Checking', t > 5.4 ? 'good' : t > 4.2 ? 'bad' : ''); };
  }

  const TOPICS = [
    { tab: 'Wireshark', tag: 'Packet analysis', app: 'Wireshark', title: 'Why is this page slow?', text: 'A packet capture shows where the time goes, one packet at a time.', steps: ['Capture the traffic', 'Filter the problem', 'Find the lost packets'], times: [.2, 5.7, 7], build: wireshark },
    { tab: 'Data analysis', tag: 'Bandwidth report', app: 'Bandwidth report', title: 'Find what fills the line', text: 'A day of traffic readings shows the busy hours and what causes them.', steps: ['Collect a day of readings', 'Find the busy hours', 'Plan the fix'], times: [2.6, 3.6, 7], build: chart },
    { tab: 'Kali Linux', tag: 'Authorized checks', app: 'Kali Linux terminal', title: 'Check for open doors', text: 'A scan of a lab switch finds Telnet still open, so it is turned off.', steps: ['Scan the lab switch', 'Turn off Telnet', 'Scan again to confirm'], times: [2.9, 5.5, 7.1], build: kali },
    { tab: 'Ubuntu Server', tag: 'Services and health', app: 'Ubuntu Server terminal', title: 'Bring a service back', text: 'The web service will not start. Its log shows another program using the port.', steps: ['Check the service', 'Read the log', 'Fix and restart'], times: [1.2, 3.4, 7.7], build: ubuntu },
    { tab: 'Log analysis', tag: 'Failed logins', app: 'Ubuntu Server terminal', title: 'Logs reveal an attack', text: 'Counting failed logins by address separates an attack from a typing mistake.', steps: ['Read the login log', 'Count by address', 'Block the attacker'], times: [1.5, 4.5, 7.5], build: logs },
    { tab: 'Speed testing', tag: 'iperf3 and ethtool', app: 'Ubuntu Server terminal', title: 'Test, fix, test again', text: 'A file copy is slow. The test points to a cable running at a tenth of its speed.', steps: ['Measure the speed', 'Find the bad cable', 'Measure again'], times: [1.9, 4.2, 8.5], build: speed },
  ];

  /* ---- player ---- */
  const toggle = $('lab-toggle'), steps = [...document.querySelectorAll('#lab-steps li')];
  const tabs = TOPICS.map((item, i) => {
    const b = mk('button', 'site-tab');
    b.type = 'button';
    b.append(mk('b', '', item.tab), mk('span', '', item.tag));
    b.addEventListener('click', () => { select(i); if (paused) { time = HOLD; draw(); } });
    $('lab-tabs').append(b);
    return b;
  });
  let current = 0, time = 0, last = 0, frame = 0, render = null, paused = reduce.matches, visible = false;
  function draw() {
    render(time);
    steps.forEach((s, i) => s.classList.toggle('is-done', time > TOPICS[current].times[i]));
    tabs[current].style.setProperty('--progress', time / DURATION);
  }
  function select(index) {
    const item = TOPICS[index];
    current = index; time = 0;
    screen.replaceChildren(); render = item.build();
    tabs.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === index)); b.style.setProperty('--progress', 0); });
    $('lab-app').textContent = item.app; $('lab-title').textContent = item.title; $('lab-text').textContent = item.text;
    steps.forEach((s, i) => { s.textContent = item.steps[i]; });
    draw();
  }
  const running = () => !paused && visible && !home.hidden && !document.hidden;
  function loop(now) {
    frame = 0;
    if (!running()) return;
    time += Math.min((now - last) / 1000, .1);
    last = now;
    if (time >= DURATION) select((current + 1) % TOPICS.length); else draw();
    frame = requestAnimationFrame(loop);
  }
  function wake() { if (!frame && running()) { last = performance.now(); frame = requestAnimationFrame(loop); } }
  function setPaused(value) { paused = value; toggle.textContent = paused ? 'Play' : 'Pause'; wake(); }
  toggle.addEventListener('click', () => setPaused(!paused));
  reduce.addEventListener('change', e => setPaused(e.matches));
  narrow.addEventListener('change', () => { const keep = time; select(current); time = keep; draw(); });
  document.addEventListener('visibilitychange', wake);
  new MutationObserver(wake).observe(home, { attributes: true, attributeFilter: ['hidden'] });
  new IntersectionObserver(entries => { visible = entries.at(-1).isIntersecting; wake(); }, { threshold: .05 }).observe($('lab-monitor'));
  select(0);
  if (paused) { time = HOLD; draw(); }
  setPaused(paused);
})();
