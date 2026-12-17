/* Homepage surveillance scene: an illustrated site drawn in isometric SVG.
   Every frame is a pure function of (event, seconds), so pausing and reduced motion just hold one frame.
   No camera is contacted, and the markup below contains no user or device data. */
(() => {
  const map = $('site-map'), feed = $('site-feed');
  if (!map || !feed) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const DURATION = 7.5, HOLD = 3.6;

  const { at, xy, poly, floor, faceY, faceX, block, shade, glow, line } = isoKit(518, 190);
  const tree = (x, y, h) => {
    const [cx, cy] = at(x, y), r = h * 11, top = cy - h * 36;
    return `<ellipse cx="${cx + 7}" cy="${cy + 3}" rx="${r}" ry="${r * .5}" opacity=".25"/><path d="M${cx} ${cy}V${cy - 14}" stroke="#4a4133" stroke-width="4"/>`
      + `<path d="M${cx} ${top}L${cx - r} ${cy - 12}Q${cx} ${cy} ${cx} ${cy - 7}Z" fill="#4d5544"/><path d="M${cx} ${top}L${cx + r} ${cy - 12}Q${cx} ${cy} ${cx} ${cy - 7}Z" fill="#363d31"/>`;
  };
  const lamp = (x, y) => glow(x, y, 88, 'lampGlow') + line([x, y], [x, y, 2.5], '#807a6b', 2.5) + `<circle cx="${at(x, y, 2.55)[0]}" cy="${at(x, y, 2.55)[1]}" r="4.5" fill="#ffe7b5"/>`;
  const car = (x, y, colors) => shade(x, y, 3.1, 1.5, .5)
    + block(x, y, .22, 3.1, 1.5, .5, colors) + block(x + .55, y + .14, .72, 1.75, 1.22, .46, [colors[0], '#202422', '#171a19'])
    + [.65, 2.45].map(o => { const [cx, cy] = at(x + o, y + 1.5, .22); return `<ellipse cx="${cx}" cy="${cy}" rx="8" ry="10" fill="#111110"/><ellipse cx="${cx - .5}" cy="${cy}" rx="3.5" ry="4.6" fill="#77746b"/>`; }).join('')
    + faceX(x + 3.1, y + .12, .44, .34, .16, '#ffefc4') + faceX(x + 3.1, y + 1.04, .44, .34, .16, '#ffefc4');

  const WALL = ['#5d5a50', '#47453d', '#35342e'], DARK = ['#4a4840', '#3a3832', '#2b2a26'], WOOD = ['#a08a63', '#7d6b4b', '#5f5139'];
  const lit = (i, j) => (i * 5 + j * 3) % 7 < 3 ? '#f5cf8c' : '#25261f';
  let windows = '';
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 6; i++) if (j || i < 2 || i > 3) windows += faceY(.5 + i * 1.05, 5, .75 + j * 1.2, .72, .68, lit(i, j));
    for (let i = 0; i < 4; i++) windows += faceX(7, .5 + i * 1.1, .75 + j * 1.2, .72, .68, lit(i + 2, j + 1));
  }
  const office = shade(0.2, .2, 6.8, 4.8, 1.4) + block(.2, .2, 0, 6.8, 4.8, 4.2, WALL) + windows
    + poly([[.5, .5, 4.2], [6.7, .5, 4.2], [6.7, 4.7, 4.2], [.5, 4.7, 4.2]], '#4c4a41') + block(1.2, 1.2, 4.2, 1.6, 1.2, .5, DARK) + block(4.2, 1.6, 4.2, 1.1, 1.1, .4, DARK)
    + faceY(2.75, 5, 0, 1.5, 1.5, '#ffdf9f') + line([3.5, 5, 0], [3.5, 5, 1.5], '#7d6b4b', 2) + block(2.5, 5, 1.55, 2, .7, .12, WALL);
  let doors = '';
  for (let i = 0; i < 3; i++) {
    const x = 11 + i * 2.8;
    doors += faceY(x, 6, 0, 1.9, 2, '#2b2a26');
    for (let k = 1; k < 6; k++) doors += line([x, 6, k * .33], [x + 1.9, 6, k * .33], '#45433b', 1.2);
    doors += faceY(x + .75, 6, 2.35, .4, .14, '#f5cf8c');
  }
  let roof = '';
  for (let i = 1; i < 9; i++) roof += line([10 + i, .2, 3.4], [10 + i, 6, 3.4], '#504e45', 1.2);
  const warehouse = shade(10, .2, 9, 5.8, 1.2) + block(10, .2, 0, 9, 5.8, 3.4, WALL) + roof + doors + block(12, 1.6, 3.4, 1, 1, .4, DARK) + block(15.6, 1.6, 3.4, 1, 1, .4, DARK);
  let marks = '';
  for (let x = .6; x < 20; x += 2) marks += floor(x, 13.1, 1.05, .12, '#8f8a78', 'opacity=".7"');
  let bays = '';
  for (let i = 0; i < 5; i++) bays += line([11 + i * 2, 6.5], [11 + i * 2, 7.9], '#6f6b5d', 1.5, 'opacity=".6"');
  const pallets = shade(14.4, 9, 2.2, 1.2, .5) + block(14.4, 9, 0, 1, 1.2, .8, WOOD) + block(15.6, 9, 0, 1, 1.2, .55, WOOD);
  const person = '<ellipse cx="3" cy="1" rx="11" ry="5" opacity=".35"/><path data-leg="1" stroke="#b9b3a3" stroke-width="5" stroke-linecap="round"/><path data-leg="2" stroke="#948f81" stroke-width="5" stroke-linecap="round"/><path d="M-8-18L-7-36Q0-41 7-36L8-18Q0-14-8-18Z" fill="#d7c6a1"/><circle cy="-45" r="6.5" fill="#e9dcc0"/>';

  /* ---- cameras and events ---- */
  const CAMS = [
    { name: 'CAM 01', place: 'Main gate', at: [12.2, 11.2, 3.1], zone: [[6.4, 11.7], [11.4, 11.7], [11.4, 14.6], [6.4, 14.6]], view: [8.9, 13, .5] },
    { name: 'CAM 02', place: 'Office entrance', at: [7, 5, 3.6], zone: [[1.8, 5.5], [5.8, 5.5], [6.6, 10.4], [2.6, 10.4]], view: [3.6, 7.7, .6] },
    { name: 'CAM 03', place: 'Storage yard', at: [13.35, 6, 2.9], zone: [[12.8, 8], [17.6, 8], [17.6, 10.9], [12.8, 10.9]], view: [14.9, 9.6, 1.35] },
    { name: 'CAM 04', place: 'Walkway', at: [10.1, 8.2, 2.8], zone: [[6.9, 6.2], [9.6, 6.2], [9.6, 9.3], [6.9, 9.3]], view: [7.9, 8, .5] },
  ];
  const EVENTS = [
    { cam: 0, tab: 'Vehicle', label: 'Vehicle', title: 'Vehicle at the gate', text: 'The camera recognizes a vehicle as it enters the gate zone.', steps: ['Vehicle recognized', 'Clip saved on the NVR', 'Gate event logged'], tone: 'normal' },
    { cam: 1, tab: 'Person', label: 'Person', title: 'Person at the entrance', text: 'A person is followed through the zone and the footage becomes searchable.', steps: ['Person recognized', 'Clip saved on the NVR', 'Event ready for search'], tone: 'normal' },
    { cam: 2, tab: 'Fire', label: 'Fire', title: 'Fire in the storage yard', text: 'Flame and smoke are treated as a priority event.', steps: ['Fire recognized', 'Clip saved on the NVR', 'Priority alert sent'], tone: 'alarm' },
    { cam: 3, tab: 'Object', label: 'Object left', title: 'Object left on the walkway', text: 'A bag stays behind after its owner has walked away.', steps: ['Unattended object found', 'Clip saved on the NVR', 'Operator review requested'], tone: 'notice' },
    { cam: 1, tab: 'Camera health', title: 'Camera 02 is offline', text: 'The system also watches the cameras themselves.', steps: ['Video signal lost', 'Health event logged', 'PoE and link check requested'], tone: 'alarm', offline: true },
  ];
  const TONE = { normal: '#f0cf94', alarm: '#ff9f87', notice: '#b9d4ea' };
  const coverage = CAMS.map((c, i) => {
    const eye = at(...c.at), base = c.zone.map(p => at(...p));
    return `<g data-cone="${i}"><path d="M${base.map(xy).join('L')}Z" class="cone-floor"/><path d="M${xy(eye)}L${xy(base[3])}L${xy(base[2])}ZM${xy(eye)}L${xy(base[2])}L${xy(base[1])}Z" class="cone-beam"/></g>`;
  }).join('');
  const heads = CAMS.map((c, i) => {
    const [x, y, z] = c.at, [cx, cy] = at(x, y, z);
    return (i === 0 || i === 3 ? line([x, y], [x, y, z], '#8c8675', 3) : '') + `<g data-head="${i}"><circle cx="${cx}" cy="${cy}" r="13" class="cam-halo"/><circle cx="${cx}" cy="${cy}" r="6.5" fill="#f3efe4"/><circle cx="${cx}" cy="${cy}" r="3" class="cam-lens"/></g>`;
  }).join('');

  map.innerHTML = `<defs>
    <radialGradient id="lampGlow"><stop stop-color="#ffd58d" stop-opacity=".34"/><stop offset="1" stop-color="#ffd58d" stop-opacity="0"/></radialGradient>
    <radialGradient id="fireGlow"><stop stop-color="#ff8a4a" stop-opacity=".75"/><stop offset="1" stop-color="#ff8a4a" stop-opacity="0"/></radialGradient></defs>
    <g id="site-scene">
      ${faceY(0, 15, -.5, 20, .5, '#23221f')}${faceX(20, 0, -.5, 15, .5, '#1a1a17')}${floor(0, 0, 20, 15, '#33322d')}
      ${floor(0, 11.6, 20, 3.1, '#242421')}${floor(0, 11.45, 20, .15, '#6d685a')}${floor(0, 14.7, 20, .15, '#6d685a')}${marks}
      ${floor(10, 6, 9.4, 4.9, '#2d2c28')}${bays}${floor(2.6, 5, 1.8, 6.4, '#4b483f')}${floor(4.4, 7.2, 5.4, 1.3, '#4b483f')}
      ${glow(3.5, 6, 105, 'lampGlow')}${office}${warehouse}${lamp(8.6, 4.6)}${tree(8, 1.4, 1.9)}${tree(8.8, 2.8, 1.5)}${tree(.9, 6.8, 1.6)}${tree(1.1, 9.2, 1.9)}
      ${coverage}
      ${car(17, 6.4, ['#77736a', '#59564e', '#403e38'])}${pallets}
      <g id="act-fire">${glow(15.2, 9.7, 150, 'fireGlow', 'data-glow="1"')}<g data-smoke="1"></g><g transform="translate(${at(14.9, 9.6, .8).join(' ')})"><path data-flame="1" d="M-19 4Q-29-17-10-32Q-10-19-2-23Q-5-45 11-56Q9-34 22-27Q33-13 20 4Q0 12-19 4Z" fill="#f08243"/><path data-flame="2" d="M-9 4Q-14-9-2-18Q0-10 6-14Q16-4 9 4Q0 8-9 4Z" fill="#ffdc92"/></g></g>
      ${block(8.9, 6.7, 0, .5, 1.5, .4, WOOD)}
      <g id="act-bag" transform="translate(${at(7.9, 8).join(' ')})"><ellipse cx="3" cy="1" rx="13" ry="6" opacity=".35"/><path d="M-10-15L0-10V2L-10-4Z" fill="#93764a"/><path d="M0-10L10-15V-4L0 2Z" fill="#6f5836"/><path d="M-10-15L0-20L10-15L0-10Z" fill="#b8955f"/><path d="M-5-16Q0-27 5-16" stroke="#d9b87f" stroke-width="2.4" fill="none"/></g>
      <g id="act-person">${person}</g>
      ${tree(6.2, 10.6, 1.3)}${lamp(5.3, 10.9)}${lamp(18.6, 11)}
      ${shade(12.6, 9.9, 1.5, 1.2, .5)}${block(12.6, 9.9, 0, 1.5, 1.2, 1.5, WALL)}${faceY(12.8, 11.1, .65, 1.1, .55, '#f5cf8c')}${faceX(14.1, 10.1, .65, .8, .55, '#f5cf8c')}
      ${block(12.5, 11.35, 0, .3, .3, .9, WOOD)}<path id="act-barrier" stroke="#f3e3bf" stroke-width="5" stroke-linecap="round"/>
      <g id="act-car"><path d="M${[[3.1, .2, .4], [7.4, -.6], [7.4, 2.1], [3.1, 1.3, .4]].map(p => xy(at(p[0], p[1] + 12.3, p[2] || 0))).join('L')}Z" fill="#ffe9b4" opacity=".16"/>${car(0, 12.3, ['#d8d2c2', '#aaa494', '#7c776a'])}</g>
      ${heads}
    </g>
    <g id="site-pin"><path stroke-width="2"/><rect height="26" rx="3"/><text></text></g>`;
  feed.innerHTML = '<use href="#site-scene"/><g id="feed-box"><path class="feed-corners"/><rect class="feed-tag" height="14"/><text></text></g>';

  /* ---- one frame ---- */
  const part = id => document.getElementById(id), one = (root, q) => root.querySelector(q);
  const actors = { car: part('act-car'), person: part('act-person'), fire: part('act-fire'), bag: part('act-bag'), barrier: part('act-barrier') };
  const pin = part('site-pin'), tag = part('feed-box'), smoke = one(map, '[data-smoke]'), scene = part('site-scene'), defs = one(map, 'defs');
  for (let i = 0; i < 6; i++) smoke.append(document.createElementNS('http://www.w3.org/2000/svg', 'circle'));
  const clamp = v => Math.max(0, Math.min(1, v)), span = (t, a, b) => clamp((t - a) / (b - a)), ease = v => v * v * (3 - 2 * v), mix = (a, b, v) => a + (b - a) * v;
  const fade = (node, v) => { node.style.opacity = v; node.style.display = v > 0 ? '' : 'none'; };
  function placePerson(x, y, t, visible, moving) {
    const [cx, cy] = at(x, y), swing = moving ? Math.sin(t * 9) * 6 : 2;
    actors.person.setAttribute('transform', `translate(${cx} ${cy})`);
    one(actors.person, '[data-leg="1"]').setAttribute('d', `M-3-18L${-3 + swing} 0`);
    one(actors.person, '[data-leg="2"]').setAttribute('d', `M3-18L${3 - swing} -1`);
    fade(actors.person, visible);
    return [cx - 17, cy - 56, 34, 62];
  }
  /* Draws the shared site only. The homepage and the recorder page add their own labels. */
  function drawScene(event, t) {
    const e = EVENTS[event];
    let target = null, lift = 0;
    Object.entries(actors).forEach(([key, node]) => { if (key !== 'barrier') fade(node, 0); });
    if (event === 0) {
      const x = mix(.2, 7.4, ease(span(t, 0, 2.4))) + 9 * ease(span(t, 4.9, 7.4));
      const dx = x * 31.18, dy = x * 18;
      lift = ease(span(t, 3.7, 4.7)) * (1 - ease(span(t, 7, 7.5)));
      actors.car.setAttribute('transform', `translate(${dx} ${dy})`);
      fade(actors.car, Math.min(span(t, 0, .5), 1 - span(t, 6.9, 7.4)));
      const left = at(x, 13.8), right = at(x + 3.1, 12.3), low = at(x + 3.1, 13.8), high = at(x + .5, 12.4, 1.2);
      target = [left[0] - 5, high[1] - 5, right[0] - left[0] + 10, low[1] - high[1] + 10];
    } else if (event === 1) {
      const v = span(t, 0, 5.6);
      target = placePerson(3.5, mix(11, 5.3, v), t, Math.min(span(t, 0, .4), 1 - span(t, 5.5, 6)), v < 1);
    } else if (event === 2) {
      const [fx, fy] = at(14.9, 9.6, .8), grow = ease(span(t, 0, 1.6));
      fade(actors.fire, Math.min(span(t, 0, .3), 1 - span(t, 7.1, 7.5)));
      one(scene, '[data-glow]').style.opacity = grow * (.82 + Math.sin(t * 11) * .1 + Math.sin(t * 17) * .08);
      one(scene, '[data-flame="1"]').setAttribute('transform', `scale(${grow * (1 + Math.sin(t * 9) * .05)} ${grow * (1 + Math.sin(t * 13) * .09)}) skewX(${Math.sin(t * 5) * 4})`);
      one(scene, '[data-flame="2"]').setAttribute('transform', `scale(${grow} ${grow * (1 + Math.sin(t * 15 + 1) * .14)})`);
      [...smoke.children].forEach((puff, i) => {
        const life = (t * .32 + i / 6) % 1;
        puff.setAttribute('cx', fx + Math.sin(i * 2 + life * 4) * 9 + life * 16); puff.setAttribute('cy', fy - 42 - life * 100);
        puff.setAttribute('r', 7 + life * 20); puff.setAttribute('fill', '#a9a499'); puff.setAttribute('opacity', grow * .3 * Math.sin(life * Math.PI));
      });
      target = [fx - 36, fy - 64, 72, 98];
    } else if (event === 3) {
      const away = ease(span(t, .8, 3.6)), [bx, by] = at(7.9, 8);
      placePerson(mix(7.5, 4.2, away), mix(8, 9.4, away), t, Math.min(span(t, 0, .4), 1 - span(t, 3.4, 4)), t > .8);
      fade(actors.bag, Math.min(span(t, .5, .8), 1 - span(t, 7.1, 7.5)));
      target = [bx - 17, by - 32, 34, 42];
    }
    const a = [12.65, 11.5, .9], angle = lift * 1.35, b = [12.65, 11.5 + 2.9 * Math.cos(angle), .9 + 2.9 * Math.sin(angle)];
    actors.barrier.setAttribute('d', `M${xy(at(...a))}L${xy(at(...b))}`);

    const found = t > 1.5 && !e.offline && target ? Math.min(span(t, 1.5, 1.8), 1 - span(t, event === 1 ? 5.3 : 6.8, event === 1 ? 5.7 : 7.2)) : 0, color = TONE[e.tone];
    scene.style.setProperty('--tone', color);
    scene.querySelectorAll('[data-cone]').forEach((c, i) => { c.setAttribute('class', i === e.cam ? (e.offline ? 'is-off' : 'is-on') : ''); });
    scene.querySelectorAll('[data-head]').forEach((c, i) => { c.setAttribute('class', i === e.cam ? (e.offline ? 'is-off' : 'is-on') : ''); });
    return { target, found, color };
  }
  function drawFrame(event, t) {
    const e = EVENTS[event], cam = CAMS[e.cam], { target, found, color } = drawScene(event, t);
    map.style.setProperty('--tone', color); feed.style.setProperty('--tone', color);
    const label = e.offline ? 'No signal' : e.label, spot = e.offline ? (([x, y]) => [x, y - 10, 0, 0])(at(...cam.at)) : target;
    fade(pin, e.offline ? span(t, .6, 1) : found);
    if (spot) {
      const cx = spot[0] + spot[2] / 2, y = spot[1] - 6, w = label.length * 8.4 + 20;
      one(pin, 'path').setAttribute('d', `M${cx} ${y}V${y - 26}`);
      one(pin, 'rect').setAttribute('x', cx - w / 2); one(pin, 'rect').setAttribute('y', y - 50); one(pin, 'rect').setAttribute('width', w);
      one(pin, 'text').setAttribute('x', cx); one(pin, 'text').setAttribute('y', y - 32); one(pin, 'text').textContent = label;
    }
    const [vx, vy] = at(...cam.view);
    feed.setAttribute('viewBox', `${vx - 125} ${vy - 78} 250 156`);
    fade(tag, e.offline ? 0 : found);
    if (target) {
      const [x, y, w, h] = target, k = 9;
      one(tag, 'path').setAttribute('d', `M${x} ${y + k}V${y}H${x + k}M${x + w - k} ${y}H${x + w}V${y + k}M${x + w} ${y + h - k}V${y + h}H${x + w - k}M${x + k} ${y + h}H${x}V${y + h - k}`);
      one(tag, 'rect').setAttribute('x', x); one(tag, 'rect').setAttribute('y', y - 17); one(tag, 'rect').setAttribute('width', label.length * 5.2 + 9);
      one(tag, 'text').setAttribute('x', x + 4.5); one(tag, 'text').setAttribute('y', y - 7); one(tag, 'text').textContent = label;
    }
    steps.forEach((s, i) => s.classList.toggle('is-done', t > [1.5, 2.6, 3.5][i]));
    tabs[event].style.setProperty('--progress', t / DURATION);
    drawMonitor(event, t);
  }

  /* ---- monitoring bar: activity is simulated from the same event timeline ---- */
  const cells = CAMS.map(cam => {
    const cell = mk('div', 'live-cam'), status = mk('span', 'live-state'), name = mk('b', '', cam.name);
    cell.innerHTML = '<svg viewBox="0 0 92 24" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke"/></svg>';
    cell.prepend(name, status);
    $('live-cams').append(cell);
    return { cell, status, path: one(cell, 'path') };
  });
  function activity(camera, when) {
    const cycle = DURATION * EVENTS.length, w = ((when % cycle) + cycle) % cycle, event = Math.floor(w / DURATION), t = w % DURATION, e = EVENTS[event];
    if (e.cam === camera && e.offline && t > .6) return 0;
    const idle = .2 + .07 * Math.sin(w * 5 + camera * 2) + .06 * Math.sin(w * 11.3 + camera);
    return idle + (e.cam === camera && !e.offline ? .55 * span(t, .4, 1.6) * (1 - span(t, 5.6, 7)) * (.85 + .15 * Math.sin(w * 8)) : 0);
  }
  function drawMonitor(event, t) {
    const e = EVENTS[event], now = event * DURATION + t, clock = new Date().toLocaleTimeString([], { hour12: false });
    if ($('live-clock').textContent !== clock) $('live-clock').textContent = clock;
    cells.forEach((c, i) => {
      const busy = i === e.cam && t > 1.5 && (e.offline || t < 6.8), text = !busy ? 'Recording' : e.offline ? 'No signal' : e.label;
      if (c.status.textContent !== text) { c.status.textContent = text; c.cell.dataset.tone = busy ? e.tone : ''; }
      let d = '';
      for (let k = 0; k <= 46; k++) d += `${k ? 'L' : 'M'}${k * 2} ${(22 - activity(i, now - (46 - k) * .11) * 21).toFixed(1)}`;
      c.path.setAttribute('d', d);
    });
    if (t > 2.6 && !counted) { counted = true; total += 1; $('live-count').textContent = total; }
  }

  /* ---- controls ---- */
  const steps = [...document.querySelectorAll('#site-steps li')], toggle = $('site-toggle'), side = $('site-side');
  const tabs = EVENTS.map((e, i) => {
    const b = mk('button', 'site-tab');
    b.type = 'button';
    b.append(mk('b', '', e.tab), mk('span', '', CAMS[e.cam].place));
    b.addEventListener('click', () => { select(i); if (paused) { time = HOLD; drawFrame(current, time); } });
    $('site-tabs').append(b);
    return b;
  });
  let total = 0, counted = false, current = 0, time = 0, last = 0, frame = 0, paused = reduce.matches, visible = false;
  function select(index) {
    const e = EVENTS[index], cam = CAMS[e.cam];
    current = index; time = 0; counted = false;
    tabs.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === index)); b.style.setProperty('--progress', 0); });
    $('site-cam').textContent = cam.name; $('site-place').textContent = cam.place;
    $('site-title').textContent = e.title; $('site-text').textContent = e.text;
    steps.forEach((s, i) => { s.textContent = e.steps[i]; });
    side.dataset.tone = e.tone; side.classList.toggle('is-offline', Boolean(e.offline));
    drawFrame(index, 0);
  }
  const running = () => !paused && visible && !home.hidden && !document.hidden;
  function loop(now) {
    frame = 0;
    if (!running()) return;
    time += Math.min((now - last) / 1000, .1);
    last = now;
    if (time >= DURATION) select((current + 1) % EVENTS.length);
    drawFrame(current, time);
    frame = requestAnimationFrame(loop);
  }
  function wake() { if (!frame && running()) { last = performance.now(); frame = requestAnimationFrame(loop); } }
  function setPaused(value) { paused = value; side.classList.toggle('is-paused', paused); toggle.textContent = paused ? 'Play' : 'Pause'; wake(); }
  toggle.addEventListener('click', () => setPaused(!paused));
  reduce.addEventListener('change', e => setPaused(e.matches));
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(entries => { visible = entries.at(-1).isIntersecting; wake(); }, { threshold: .05 }).observe($('site-monitor'));
  window.siteScene = {
    CAMS, EVENTS, DURATION, HOLD, draw: drawScene, center: cam => at(...cam.view),
    borrow: svg => svg.append(defs, scene), restore: () => { map.prepend(defs, scene); drawFrame(current, time); },
  };
  select(0);
  if (paused) { time = HOLD; drawFrame(0, time); }
  setPaused(paused);
})();
