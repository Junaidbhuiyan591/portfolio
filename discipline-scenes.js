/* Illustrated labs for the routing and surveillance pages. Everything runs in the browser: no device is contacted.
   A lab is { title, text, app, build(root, calm) } and build returns { draw(dt), destroy() }, both optional. */
const disciplineLabs = {};
const labColor = { gold: '#f0cf94', red: '#ff9f87', blue: '#b9d4ea', green: '#a9d3ae', grey: '#6b6759' };
/* Small element builder: part('div', 'class', child or text, ...). */
function part(tag, cls, ...children) { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...children); return n; }
function labButton(text, onClick, cls = 'dl-button') { const b = part('button', cls, text); b.type = 'button'; b.addEventListener('click', onClick); return b; }
function labLog(max = 6) {
  const list = part('ol', 'dl-log');
  return { list, add(text, tone = '') { const row = part('li', '', part('time', '', new Date().toLocaleTimeString([], { hour12: false })), part('span', '', text)); row.dataset.tone = tone; list.prepend(row); while (list.children.length > max) list.lastChild.remove(); }, clear() { list.replaceChildren(); } };
}

/* ---- Routing: shortest path over links the visitor can cut ---- */
disciplineLabs.routing = {
  title: 'Cut a link. Watch the route change.', app: 'Network map',
  text: 'Turn links off and see which path the traffic takes next. This is a simulation.',
  build(root, calm) {
    const { at, xy, floor, faceY, faceX, block, shade, glow } = isoKit(440, 62);
    const LIGHT = ['#d8d2c2', '#b1ab9b', '#837e71'], STEEL = ['#68727a', '#4b545b', '#363d42'], DARK = ['#55524a', '#3d3b35', '#2c2b27'];
    const NAMES = { hq: 'Head office', isp1: 'ISP 1', isp2: 'ISP 2', net: 'Internet', b1: 'Branch 1', b2: 'Branch 2' };
    const SPOT = { net: [1.5, 1.5], isp1: [8, .2], isp2: [.2, 8], hq: [8, 8], b1: [17, 8], b2: [8, 17] };
    const LINKS = [
      { id: 'isp1', name: 'ISP 1', ends: ['isp1', 'hq'], cost: 1 }, { id: 'isp2', name: 'ISP 2', ends: ['isp2', 'hq'], cost: 5 },
      { id: 'b1', name: 'Fiber to Branch 1', ends: ['hq', 'b1'], cost: 10 }, { id: 'b2', name: 'Fiber to Branch 2', ends: ['hq', 'b2'], cost: 10 },
      { id: 'cross', name: 'Branch to branch', ends: ['b1', 'b2'], cost: 10 },
      { id: 'up1', ends: ['net', 'isp1'], cost: 1, fixed: true }, { id: 'up2', ends: ['net', 'isp2'], cost: 1, fixed: true },
    ];
    LINKS.forEach(l => { l.up = true; });
    const FLOWS = [['net', '0.0.0.0/0', 'gold'], ['b1', '192.168.50.0/24', 'blue'], ['b2', '192.168.60.0/24', 'green']];
    const wire = { up1: [[1.5, .2], [8, .2]], up2: [[.2, 1.5], [.2, 8]] };
    const ends = l => wire[l.id] || l.ends.map(k => SPOT[k]);
    const plate = (x, y, w, h) => faceY(x, y + h, -.4, w, .4, '#24231f') + faceX(x + w, y, -.4, h, .4, '#1a1a17') + floor(x, y, w, h, '#33322d');
    const ports = (x, y, n) => Array.from({ length: n }, (_, i) => faceY(x + i * .27, y, .18, .19, .17, '#151514')).join('');
    const pc = (x, y) => shade(x, y, 1.5, .5, .4) + block(x + .55, y + .1, 0, .4, .3, .25, DARK) + block(x, y + .2, .25, 1.5, .12, .95, DARK) + faceY(x + .08, y + .33, .33, 1.34, .78, '#c9dbe2') + faceY(x + .18, y + .34, .8, .9, .08, '#5d7078') + faceY(x + .18, y + .34, .56, .7, .06, '#8ba0a8');
    const router = (x, y, colors) => shade(x, y, 2.4, 1.6, .5) + block(x, y, 0, 2.4, 1.6, .6, colors) + ports(x + .2, y + 1.6, 7);
    const tower = (x, y) => shade(x, y, 1.6, 1.6, .7) + block(x, y, 0, 1.6, 1.6, 2, DARK) + [0, 1, 2, 3].map(i => faceY(x + .15, y + 1.6, .25 + i * .43, 1.3, .28, '#23221f') + faceY(x + .25, y + 1.6, .34 + i * .43, .12, .08, '#a9d3ae')).join('');
    const [gx, gy] = at(1.5, 1.5, 1.1);
    const globe = `<ellipse cx="${gx + 8}" cy="${gy + 46}" rx="40" ry="15" opacity=".3"/><circle cx="${gx}" cy="${gy}" r="38" fill="#46565e"/><g fill="none" stroke="#e7dcc0" stroke-opacity=".6" stroke-width="1.4"><circle cx="${gx}" cy="${gy}" r="38"/><ellipse cx="${gx}" cy="${gy}" rx="16" ry="38"/><ellipse cx="${gx}" cy="${gy}" rx="38" ry="13"/></g>`;
    const label = (x, y, z, text) => { const [cx, cy] = at(x, y, z); return `<text class="net-label" x="${cx}" y="${cy}">${text}</text>`; };
    const map = part('div', 'dl-map');
    map.innerHTML = `<svg viewBox="10 -14 860 644" role="img" aria-label="Head office connected to two internet providers and two branches"><defs><radialGradient id="routeGlow"><stop stop-color="#ffd58d" stop-opacity=".4"/><stop offset="1" stop-color="#ffd58d" stop-opacity="0"/></radialGradient></defs>
      ${plate(5.4, 5.4, 5.4, 5.4)}${plate(15, 6, 4.4, 4.8)}${plate(6, 15, 4.8, 4.4)}${glow(8, 8, 150, 'routeGlow')}
      ${LINKS.map(l => { const d = 'M' + ends(l).map(p => xy(at(...p))).join('L'); return `<g data-wire="${l.id}"><path class="dl-wire" d="${d}"/>${l.fixed ? '' : `<path class="dl-hit" d="${d}"/>`}</g>`; }).join('')}
      <g data-dots="1"></g>${globe}${tower(7.2, -.6)}${tower(-.6, 7.2)}
      ${router(6.8, 7.2, LIGHT)}${pc(6, 9.6)}${pc(8.4, 9.6)}${router(15.8, 7.2, STEEL)}${pc(16.2, 9.6)}${router(6.8, 16.2, STEEL)}${pc(7.2, 18.4)}
      <g data-cuts="1"></g>
      ${label(1.5, 1.5, 2.6, 'Internet')}${label(8, .2, 2.9, 'ISP 1')}${label(.2, 8, 2.9, 'ISP 2')}${label(8, 8, 1.7, 'Head office')}${label(17, 8, 1.7, 'Branch 1')}${label(8, 17, 1.7, 'Branch 2')}</svg>`;
    const q = s => map.querySelector(s), dotLayer = q('[data-dots]'), cuts = q('[data-cuts]');
    const switches = LINKS.filter(l => !l.fixed).map(l => {
      const b = labButton('', () => flip(l), 'dl-switch');
      b.append(part('span', '', l.name), part('i', ''), part('b', ''));
      q(`[data-wire="${l.id}"] .dl-hit`).addEventListener('click', () => flip(l));
      return { l, b };
    });
    const table = part('div', 'dl-routes'), note = part('p', 'dl-message'), log = labLog(4);
    note.setAttribute('role', 'status');
    const tools = part('div', 'dl-row', labButton('Restore all links', () => { LINKS.forEach(l => { l.up = true; }); update('All links are up.', 'good'); }));
    let paused = calm, clock = 0, paths = {};
    const pause = labButton(paused ? 'Play' : 'Pause', () => { paused = !paused; pause.textContent = paused ? 'Play' : 'Pause'; });
    tools.append(pause);
    const side = part('div', 'dl-side', part('h3', '', 'Links'), part('div', 'dl-switches', ...switches.map(s => s.b)), tools, part('h3', '', 'What happened'), log.list);
    root.append(part('div', 'dl-split', part('div', '', map, note, table), side));

    /* Dijkstra from the head office over the links that are up. */
    function solve() {
      const cost = { hq: 0 }, from = {}, open = new Set(Object.keys(NAMES));
      while (open.size) {
        const here = [...open].filter(k => k in cost).sort((a, b) => cost[a] - cost[b])[0];
        if (!here) break;
        open.delete(here);
        LINKS.filter(l => l.up && l.ends.includes(here)).forEach(l => {
          const next = l.ends[0] === here ? l.ends[1] : l.ends[0], total = cost[here] + l.cost;
          if (!(next in cost) || total < cost[next]) { cost[next] = total; from[next] = here; }
        });
      }
      return Object.fromEntries(FLOWS.map(([key]) => { if (!(key in cost)) return [key, null]; const path = [key]; while (path[0] !== 'hq') path.unshift(from[path[0]]); return [key, path]; }));
    }
    const main = { net: 'isp1', b1: 'b1', b2: 'b2' };
    const state = key => !paths[key] ? ['No route', 'bad'] : paths[key][1] === main[key] ? ['Main path', 'good'] : ['Backup path', 'warn'];
    function update(text, tone) {
      paths = solve();
      switches.forEach(({ l, b }) => { b.setAttribute('aria-pressed', String(l.up)); b.lastChild.textContent = l.up ? 'Up' : 'Down'; });
      const used = new Set(FLOWS.flatMap(([key]) => (paths[key] || []).slice(1).map((n, i) => [paths[key][i], n].sort().join())));
      cuts.replaceChildren();
      LINKS.forEach(l => {
        q(`[data-wire="${l.id}"]`).setAttribute('class', l.up ? (used.has([...l.ends].sort().join()) ? 'is-used' : '') : 'is-down');
        if (!l.up) { const [a, b] = ends(l).map(p => at(...p)), x = a[0] + (b[0] - a[0]) * .5, y = a[1] + (b[1] - a[1]) * .5; cuts.insertAdjacentHTML('beforeend', `<g class="dl-cut" transform="translate(${x} ${y})"><circle r="13"/><path d="M-5-5L5 5M5-5L-5 5"/></g>`); }
      });
      table.replaceChildren(part('div', 'is-head', part('span', '', 'Destination'), part('span', '', 'Path from head office'), part('span', '', 'Status')), ...FLOWS.map(([key, net, color]) => {
        const [word, kind] = state(key), badge = part('b', 'lab-badge', word), dot = part('i', '');
        badge.dataset.tone = kind; dot.style.background = labColor[color];
        return part('div', '', part('span', '', dot, NAMES[key], part('small', '', net)), part('span', '', paths[key] ? paths[key].slice(1).map(k => NAMES[k]).join(' → ') : 'None'), part('span', '', badge));
      }));
      dotLayer.replaceChildren();
      if (text) { note.textContent = text; if (tone) log.add(text, tone); }
    }
    function flip(l) {
      const before = paths; l.up = !l.up;
      const after = solve(), moved = FLOWS.map(([k]) => k).filter(k => String(before[k]) !== String(after[k]));
      const lost = moved.filter(k => !after[k]), list = keys => keys.map(k => NAMES[k]).join(' and ');
      let text = `${l.name} is ${l.up ? 'up' : 'down'}.`;
      if (lost.length) text += ` ${list(lost)} cannot be reached.`;
      const rest = moved.filter(k => after[k]);
      if (rest.length) text += ` Traffic to ${rest.map(k => `${NAMES[k]} now uses ${after[k].length > 2 ? NAMES[after[k][1]] : 'the direct link'}`).join(', and ')}.`;
      if (!moved.length) text += ' No traffic had to move.';
      update(text, lost.length ? 'bad' : l.up ? 'good' : 'warn');
    }
    const between = (a, b) => { const l = LINKS.find(x => x.ends.includes(a) && x.ends.includes(b)), p = ends(l); return l.ends[0] === a ? p : [...p].reverse(); };
    function drawDots() {
      let count = 0;
      FLOWS.forEach(([key, , color], f) => {
        const path = paths[key]; if (!path) return;
        const points = path.slice(1).flatMap((n, i) => between(path[i], n)).map(p => at(...p)), sizes = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1])), total = sizes.reduce((a, b) => a + b, 0);
        for (let i = 0, n = Math.max(2, Math.round(total / 120)); i < n; i++) {
          let d = (clock * 95 + (i + f * .3) * total / n) % total, s = 0;
          while (s < sizes.length - 1 && d > sizes[s]) d -= sizes[s++];
          const v = sizes[s] ? d / sizes[s] : 0, dot = dotLayer.children[count++] || dotLayer.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'circle'));
          dot.setAttribute('cx', points[s][0] + (points[s + 1][0] - points[s][0]) * v); dot.setAttribute('cy', points[s][1] + (points[s + 1][1] - points[s][1]) * v); dot.setAttribute('r', 6); dot.setAttribute('fill', labColor[color]);
        }
      });
    }
    update('Select a cable or a switch to cut a link.', '');
    return { draw(dt) { if (!paused) clock += dt; drawDots(); } };
  },
};

/* ---- Surveillance: a four-channel recorder that replays the homepage scene ---- */
disciplineLabs.surveillance = {
  title: 'Find the event. Play the footage.', app: 'Network video recorder',
  text: 'Choose an event to replay it on its camera. The cameras and events are illustrated samples.',
  build(root, calm) {
    const scene = window.siteScene, { CAMS, EVENTS, DURATION, HOLD } = scene;
    /* [time, index into EVENTS] */
    const RECORDS = [['17:52', 0], ['16:20', 3], ['14:06', 1], ['12:31', 4], ['11:47', 2], ['09:15', 1], ['08:42', 0]];
    const NS = 'http://www.w3.org/2000/svg';
    const store = document.createElementNS(NS, 'svg');
    store.setAttribute('class', 'dl-store'); store.setAttribute('aria-hidden', 'true'); scene.borrow(store);
    const tiles = CAMS.map((cam, i) => {
      const tile = part('button', 'dl-cam'); tile.type = 'button';
      const [x, y] = scene.center(cam);
      tile.innerHTML = `<svg viewBox="${x - 125} ${y - 78} 250 156" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#site-scene"/><g class="dl-box"><path class="feed-corners"/><rect class="feed-tag" height="14"/><text></text></g></svg><span class="dl-lost">No signal</span>`;
      const status = part('i', '', 'Recording');
      tile.append(part('span', 'dl-cam-bar', part('b', '', cam.name), part('span', '', cam.place), status));
      tile.addEventListener('click', () => { const one = wall.dataset.solo === String(i); if (one) delete wall.dataset.solo; else wall.dataset.solo = i; tiles.forEach((t, k) => { t.tile.hidden = !one && k !== i; }); hint(); });
      return { tile, status, box: tile.querySelector('.dl-box') };
    });
    const wall = part('div', 'dl-wall', ...tiles.map(t => t.tile));
    const zoomNote = part('p', 'dl-hint');
    function hint() { zoomNote.textContent = wall.dataset.solo ? 'Select the picture to see all four cameras.' : 'Select a camera to enlarge it.'; }
    const kinds = ['All', ...EVENTS.map(e => e.tab)];
    const chips = kinds.map(k => labButton(k, () => filter(k), 'dl-chip'));
    const rows = RECORDS.map(([time, e], i) => {
      const b = labButton('', () => play(i), 'dl-event'), ev = EVENTS[e];
      b.dataset.tone = ev.tone;
      b.append(part('time', '', time), part('span', '', part('b', '', ev.tab), part('small', '', `${CAMS[ev.cam].name}, ${CAMS[ev.cam].place}`)), part('i', '', 'Play'));
      return b;
    });
    const percent = time => { const [h, m] = time.split(':').map(Number); return (h * 60 + m) / 14.4; };
    const marks = [];
    const lanes = CAMS.map((cam, i) => {
      const lane = part('div', 'dl-lane');
      RECORDS.forEach(([time, e], r) => { if (EVENTS[e].cam !== i) return; const m = labButton('', () => play(r), 'dl-mark'); m.style.left = `${percent(time)}%`; m.dataset.tone = EVENTS[e].tone; m.setAttribute('aria-label', `Play ${EVENTS[e].tab} at ${time}`); m.title = `${EVENTS[e].tab}, ${time}`; marks[r] = m; lane.append(m); });
      return part('div', 'dl-track', part('span', '', cam.name), lane);
    });
    const hours = part('div', 'dl-hours', ...['00:00', '06:00', '12:00', '18:00', '24:00'].map(t => part('span', '', t)));
    const note = part('p', 'dl-message'); note.setAttribute('role', 'status');
    const side = part('div', 'dl-side', part('h3', '', 'Event search'), part('div', 'dl-chips', ...chips), part('div', 'dl-events', ...rows));
    root.append(store, part('div', 'dl-split', part('div', '', wall, zoomNote, part('div', 'dl-timeline', ...lanes, hours), note), side));
    let current = null, time = 0;
    function filter(kind) {
      chips.forEach((c, i) => c.setAttribute('aria-pressed', String(kinds[i] === kind)));
      RECORDS.forEach(([, e], i) => { const hide = kind !== 'All' && EVENTS[e].tab !== kind; rows[i].hidden = hide; marks[i].hidden = hide; });
    }
    function play(i) {
      current = i; time = calm ? HOLD : 0;
      const cam = EVENTS[RECORDS[i][1]].cam;
      if (wall.dataset.solo && Number(wall.dataset.solo) !== cam) { wall.dataset.solo = cam; tiles.forEach((t, k) => { t.tile.hidden = k !== cam; }); }
      rows.forEach((r, k) => r.setAttribute('aria-pressed', String(k === i)));
      marks.forEach((m, k) => m.classList.toggle('is-on', k === i));
      note.textContent = `${RECORDS[i][0]}. ${EVENTS[RECORDS[i][1]].title}. ${EVENTS[RECORDS[i][1]].text}`;
      frame();
    }
    function frame() {
      const on = current !== null, event = on ? RECORDS[current][1] : 0, e = EVENTS[event], { target, found, color } = scene.draw(event, on ? time : 0);
      tiles.forEach((t, i) => {
        const here = on && i === e.cam, lost = here && e.offline && time > .6, text = lost ? 'No signal' : here ? `Playback ${RECORDS[current][0]}` : 'Recording';
        t.tile.classList.toggle('is-lost', Boolean(lost)); t.tile.classList.toggle('is-playing', here);
        if (t.status.textContent !== text) t.status.textContent = text;
        t.tile.style.setProperty('--tone', color);
        t.box.style.opacity = here && target ? found : 0;
        if (!here || !target) return;
        const [x, y, w, h] = target, k = 9;
        t.box.children[0].setAttribute('d', `M${x} ${y + k}V${y}H${x + k}M${x + w - k} ${y}H${x + w}V${y + k}M${x + w} ${y + h - k}V${y + h}H${x + w - k}M${x + k} ${y + h}H${x}V${y + h - k}`);
        t.box.children[1].setAttribute('x', x); t.box.children[1].setAttribute('y', y - 17); t.box.children[1].setAttribute('width', e.label.length * 5.2 + 9);
        t.box.children[2].setAttribute('x', x + 4.5); t.box.children[2].setAttribute('y', y - 7); t.box.children[2].textContent = e.label;
      });
    }
    filter('All'); hint(); play(0);
    return {
      draw(dt) {
        if (current === null || calm) return;
        time += dt;
        if (time >= DURATION) { rows[current].setAttribute('aria-pressed', 'false'); marks[current].classList.remove('is-on'); current = null; note.textContent = 'Playback finished. Choose another event.'; }
        frame();
      },
      destroy() { scene.restore(); },
    };
  },
};
