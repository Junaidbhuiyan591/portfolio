/* Homepage network scene. Each topic draws one frame from its own clock, so pausing holds a frame.
   Nothing is contacted. Addresses come from private and documentation ranges. */
(() => {
  const map = $('net-map');
  if (!map) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 860px)');
  const { at, xy, floor, faceY, faceX, block, shade, glow, line } = isoKit(414, 120);
  const DURATION = 7, HOLD = 4.6;
  const GOLD = '#f0cf94', RED = '#ff9f87', BLUE = '#b9d4ea', GREEN = '#a9d3ae', GREY = '#c9c4b6';

  /* ---- cables: every route is a list of floor points ---- */
  const LINKS = {
    isp1: [[2.3, 2.4], [6.2, 2.4]], isp2: [[2.3, 3.4], [6.2, 3.4]], core: [[7.4, 3.8], [7.4, 5.6]],
    sw1: [[9.4, 6], [11.6, 6]], sw2: [[9.4, 6.8], [11.6, 6.8]],
    server: [[12.8, 5.6], [12.8, 3]], nas: [[13.8, 5.6], [13.8, 4.9], [15, 4.9], [15, 3]],
    pc1: [[6.2, 7.2], [6.2, 8.2], [2.4, 8.2], [2.4, 9.5]], pc2: [[7, 7.2], [7, 8.8], [4.9, 8.8], [4.9, 9.5]],
    phone1: [[8, 7.2], [8, 9.7]], phone2: [[8.8, 7.2], [8.8, 8.5], [10.5, 8.5], [10.5, 9.7]],
    ap: [[12.5, 7.2], [12.5, 9.5]], cam: [[13.6, 7.2], [13.6, 8.3], [15, 8.3], [15, 9.5]],
    tunnel: [[8.6, 3], [10.4, 3], [10.4, 4.4], [18.2, 4.4]], branch: [[19.4, 5.1], [19.4, 6.2]],
    tunnel2: [[8.6, 2.4], [9.4, 2.4], [9.4, -2.8], [18.2, -2.8]], tunnel3: [[8.6, 3.6], [11.3, 3.6], [11.3, 12.8], [18.2, 12.8]],
    branch2: [[19.4, -2.1], [19.4, -1]], branch3: [[19.4, 13.5], [19.4, 14.6]],
  };
  const EXTRA = ['tunnel2', 'tunnel3', 'branch2', 'branch3'];
  const back = path => [...path].reverse(), join = (...paths) => paths.flat();
  const toRouter = path => join(back(path), back(LINKS.core)), toServers = path => join(back(path), LINKS.sw1);
  const d = path => 'M' + path.map(p => xy(at(...p))).join('L');

  /* ---- equipment ---- */
  const LIGHT = ['#d8d2c2', '#b1ab9b', '#837e71'], STEEL = ['#68727a', '#4b545b', '#363d42'], DARK = ['#55524a', '#3d3b35', '#2c2b27'];
  const ports = (x, y, z, n, kinds = []) => Array.from({ length: n }, (_, i) =>
    faceY(x + i * .27, y, z, .19, .17, '#151514') + faceY(x + i * .27 + .04, y, z + .22, .1, .06, '#d9b46f', `class="led ${kinds[i] || ''}"`)).join('');
  const label = (x, y, z, text) => { const [cx, cy] = at(x, y, z); return `<text class="net-label" x="${cx}" y="${cy}">${text}</text>`; };
  const pc = (x, y) => shade(x, y, 1.5, .5, .4) + block(x + .55, y + .1, 0, .4, .3, .25, DARK) + block(x, y + .2, .25, 1.5, .12, .95, DARK)
    + faceY(x + .08, y + .33, .33, 1.34, .78, '#c9dbe2') + faceY(x + .18, y + .34, .86, .7, .08, '#5d7078') + faceY(x + .18, y + .34, .68, 1, .06, '#8ba0a8') + faceY(x + .18, y + .34, .52, .85, .06, '#8ba0a8')
    + block(x + .15, y + .75, 0, 1.1, .4, .07, DARK);
  const phone = (x, y, key) => shade(x, y, 1, .8, .3) + block(x, y, 0, 1, .8, .2, DARK) + floorAt(x + .42, y + .12, .2, .46, .26, '#c9dbe2')
    + `<g data-ring="${key}">${block(x + .06, y + .06, .2, .24, .68, .16, LIGHT)}</g>`;
  function floorAt(x, y, z, w, h, fill) { return `<path d="M${[[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]].map(p => xy(at(...p))).join('L')}Z" fill="${fill}"/>`; }
  const [gx, gy] = at(1.4, 2.9, 1.15);
  const globe = `<ellipse cx="${gx + 8}" cy="${gy + 48}" rx="40" ry="15" opacity=".3"/><circle cx="${gx}" cy="${gy}" r="40" fill="url(#netGlobe)"/><g fill="none" stroke="#e7dcc0" stroke-opacity=".55" stroke-width="1.4"><circle cx="${gx}" cy="${gy}" r="40"/><ellipse cx="${gx}" cy="${gy}" rx="17" ry="40"/><ellipse cx="${gx}" cy="${gy}" rx="40" ry="14"/><path d="M${gx - 34} ${gy - 21}Q${gx} ${gy - 9} ${gx + 34} ${gy - 21}M${gx - 34} ${gy + 21}Q${gx} ${gy + 33} ${gx + 34} ${gy + 21}"/></g>`;
  let rack = shade(12, 1.2, 1.7, 1.8, 1) + block(12, 1.2, 0, 1.7, 1.8, 3.1, DARK);
  for (let i = 0; i < 7; i++) rack += faceY(12.12, 3, .2 + i * .4, 1.46, .3, i % 3 ? '#23221f' : '#4b545b') + faceY(12.2, 3, .31 + i * .4, .1, .08, '#a9d3ae') + faceY(12.38, 3, .31 + i * .4, .1, .08, '#f0cf94') + faceY(12.75, 3, .3 + i * .4, .7, .09, '#15151480');
  let nas = shade(14.4, 1.6, 1.2, 1.4, .6) + block(14.4, 1.6, 0, 1.2, 1.4, 1.35, STEEL);
  for (let i = 0; i < 4; i++) nas += faceY(14.5 + i * .26, 3, .22, .2, .9, '#1c2023') + faceY(14.55 + i * .26, 3, .98, .1, .07, '#a9d3ae');
  const [ax, ay] = at(12.9, 10, 1.3), [cx, cy] = at(15, 10, 2.3);
  const ap = shade(12.6, 9.7, .6, .6, .3) + block(12.6, 9.7, 0, .6, .6, .12, DARK) + line([12.9, 10, .1], [12.9, 10, 1.3], '#8c8675', 4)
    + `<g data-wave="1" fill="none" stroke="#f0cf94" stroke-width="2"><ellipse cx="${ax}" cy="${ay - 8}"/><ellipse cx="${ax}" cy="${ay - 8}"/></g><ellipse cx="${ax}" cy="${ay + 5}" rx="25" ry="13" fill="#837e71"/><ellipse cx="${ax}" cy="${ay}" rx="25" ry="13" fill="#e2dccd"/><ellipse cx="${ax}" cy="${ay}" rx="5" ry="2.6" fill="#a9d3ae"/>`;
  const camera = shade(14.7, 9.7, .6, .6, .3) + block(14.7, 9.7, 0, .6, .6, .12, DARK) + line([15, 10, .1], [15, 10, 2.2], '#8c8675', 4)
    + block(14.35, 9.8, 2.1, 1.2, .45, .42, LIGHT) + `<circle cx="${at(14.95, 10.26, 2.3)[0]}" cy="${at(14.95, 10.26, 2.3)[1]}" r="7" fill="#1b1b19"/><circle data-eye="1" cx="${at(14.95, 10.26, 2.3)[0]}" cy="${at(14.95, 10.26, 2.3)[1]}" r="3" fill="#ff9f87"/>`;
  const plate = (x, y, w, h) => faceY(x, y + h, -.4, w, .4, '#24231f') + faceX(x + w, y, -.4, h, .4, '#1a1a17') + floor(x, y, w, h, '#33322d');
  let grid = '';
  for (let i = 2; i < 16; i += 2) grid += line([i, 0], [i, 12], '#3e3c35', 1);
  for (let i = 2; i < 12; i += 2) grid += line([0, i], [16, i], '#3e3c35', 1);
  const LIT = { internet: [1.6, 2.9, 90], mikrotik: [7.4, 2.9, 125], cisco: [19.4, 4.4, 105], core: [7.6, 6.4, 150], access: [12.9, 6.4, 125], rack: [12.9, 2.4, 110], nas: [15, 2.4, 80], pcs: [3.9, 10, 130], phones: [9.6, 10.2, 105], edge: [14, 10, 110], branch2: [19.4, -2.8, 105], branch3: [19.4, 12.8, 105] };
  /* Branches 2 and 3 appear only in the multi-branch topic. */
  const site = (y, colors) => shade(18.2, y + 1.4, 2.4, 1.5, .5) + block(18.2, y + 1.4, 0, 2.4, 1.5, .65, colors) + ports(18.4, y + 2.9, .18, 7) + pc(18.6, y + 4.2);

  map.innerHTML = `<defs><radialGradient id="netGlow"><stop stop-color="#ffd58d" stop-opacity=".5"/><stop offset="1" stop-color="#ffd58d" stop-opacity="0"/></radialGradient>
    <radialGradient id="netGlobe" cx=".35" cy=".3" r=".8"><stop stop-color="#7d8f97"/><stop offset="1" stop-color="#2b343a"/></radialGradient></defs>
    ${plate(0, 0, 16, 12)}${grid}${plate(17.4, 2.2, 4.4, 6)}<g class="extra">${plate(17.4, -5, 4.4, 6)}${plate(17.4, 10.6, 4.4, 6)}</g>
    ${floor(.8, 8.9, 5.7, 2.6, GOLD, 'class="zone"')}${floor(7.2, 8.9, 4.5, 2.6, BLUE, 'class="zone"')}${floor(12.1, 8.9, 3.6, 2.6, GREEN, 'class="zone"')}
    ${Object.entries(LIT).map(([key, [x, y, r]]) => glow(x, y, r, 'netGlow', `data-lit="${key}" class="net-lit"`)).join('')}
    <path data-tube="1" d="${d(LINKS.tunnel)}"/><g class="extra"><path data-tube="2" d="${d(LINKS.tunnel2)}"/><path data-tube="3" d="${d(LINKS.tunnel3)}"/></g>
    ${Object.entries(LINKS).map(([key, path]) => `<path data-link="${key}" class="net-link${EXTRA.includes(key) ? ' extra' : ''}" d="${d(path)}"/>`).join('')}
    <g id="net-dots"></g>
    ${globe}${rack}${nas}
    ${shade(6.2, 2, 2.4, 1.8, .5)}${block(6.2, 2, 0, 2.4, 1.8, .55, LIGHT)}${ports(6.4, 3.8, .14, 7)}<g data-shield="1">${faceX(5.8, 1.7, 0, 2.4, 1.9, RED, 'opacity=".3"')}${[0, 1, 2, 3].map(i => line([5.8, 1.7 + i * .8, 0], [5.8, 1.7 + i * .8, 1.9], RED, 1.5)).join('')}${[.63, 1.26, 1.9].map(z => line([5.8, 1.7, z], [5.8, 4.1, z], RED, 1.5)).join('')}</g>
    ${site(2.2, STEEL)}<g class="extra">${site(-5, LIGHT)}${site(10.6, STEEL)}${label(19.4, -2.9, 1.85, 'MikroTik router')}${label(19.4, 12.7, 1.85, 'Cisco router')}${label(23.6, -1.4, 0, 'Branch 2')}${label(19.6, 17.8, 0, 'Branch 3')}</g>
    ${shade(5.8, 5.6, 3.6, 1.6, .5)}${block(5.8, 5.6, 0, 3.6, 1.6, .55, STEEL)}${ports(5.98, 7.2, .14, 12, ['v10', 'v10', 'v10', 'v10', 'v10', 'v20', 'v20', 'v20', 'v20', 'v20', '', ''])}
    ${shade(11.6, 5.6, 2.6, 1.6, .5)}${block(11.6, 5.6, 0, 2.6, 1.6, .55, STEEL)}${ports(11.78, 7.2, .14, 9, ['v30', 'v30', 'v30', 'v30', 'v30', 'v30', 'v30', '', ''])}
    ${pc(1.6, 9.6)}${pc(4.2, 9.6)}${phone(7.6, 9.8, 'a')}${phone(10.1, 9.8, 'b')}${ap}${camera}
    ${label(1.4, 2.9, 2.5, 'Internet')}${label(7.4, 2.9, 1.8, 'MikroTik router')}${label(19.4, 4.3, 1.85, 'Cisco router')}${label(7.6, 6.4, 2, 'Core switch')}${label(12.9, 6.4, 1.8, 'PoE switch')}${label(12.85, 2.1, 3.95, 'Servers')}${label(15.1, 2.3, 2.2, 'NAS')}
    ${label(8, 13.7, 0, 'Head office')}${label(23.6, 5.8, 0, 'Branch 1')}
    <g class="net-pin"><rect height="27" rx="3"/><text></text></g><g class="net-pin"><rect height="27" rx="3"/><text></text></g>`;

  /* ---- frame tools ---- */
  const one = q => map.querySelector(q), dotBox = $('net-dots'), dots = Array.from({ length: 34 }, () => dotBox.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'circle')));
  const linkNodes = Object.fromEntries([...map.querySelectorAll('[data-link]')].map(n => [n.dataset.link, n]));
  const pins = [...map.querySelectorAll('.net-pin')], tubes = [...map.querySelectorAll('[data-tube]')], shield = one('[data-shield]'), waves = [...one('[data-wave]').children], eye = one('[data-eye]');
  const rings = [...map.querySelectorAll('[data-ring]')];
  const span = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  let usedDots = 0, usedPins = 0;
  function along(path, v) {
    const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    let left = Math.max(0, Math.min(1, v)) * lengths.reduce((a, b) => a + b, 0), i = 0;
    while (i < lengths.length - 1 && left > lengths[i]) left -= lengths[i++];
    const f = lengths[i] ? left / lengths[i] : 0;
    return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f];
  }
  function dot(path, v, color = GOLD, r = 6) {
    if (usedDots >= dots.length || v < 0 || v > 1) return;
    const [x, y] = at(...along(path, v), .12), n = dots[usedDots++];
    n.setAttribute('cx', x); n.setAttribute('cy', y); n.setAttribute('r', r); n.setAttribute('fill', color); n.style.display = '';
  }
  /* A steady stream. "from" and "to" are the seconds in which packets leave the start. */
  function stream(path, t, { color, r, every = .5, travel = 1.6, from = 0, to = 99 } = {}) {
    for (let k = Math.max(0, Math.floor((t - travel - from) / every)); from + k * every <= Math.min(t, to); k++) dot(path, (t - from - k * every) / travel, color, r);
  }
  function link(key, color, dashed = false) { const n = linkNodes[key]; n.style.stroke = color; n.style.strokeWidth = 3.5; n.style.strokeDasharray = dashed ? '3 8' : ''; }
  function pin(x, y, z, text, color = GOLD) {
    const g = pins[usedPins++], [px, py] = at(x, y, z), w = text.length * 8.3 + 20;
    if (!g) return;
    g.style.display = ''; g.setAttribute('transform', `translate(${px} ${py}) scale(${TOPICS[current].wide ? (narrow.matches ? 1.45 : 1.25) : 1})`);
    const [box, words] = g.children;
    box.setAttribute('x', -w / 2); box.setAttribute('y', -27); box.setAttribute('width', w); box.setAttribute('fill', color);
    words.setAttribute('y', -8.5); if (words.textContent !== text) words.textContent = text;
  }
  function pinDot(path, v, text, color) { dot(path, v, color, 8); pin(...along(path, v), .75, text, color); }
  const CALL = { out: join(toServers(LINKS.phone1), LINKS.server), ring: join(back(LINKS.server), back(LINKS.sw1), LINKS.phone2) };

  /* ---- topics ---- */
  const TOPICS = [
    { key: 'routing', tab: 'Routing', tag: 'Dual-WAN failover', title: 'Backup when a line fails', text: 'Two ISPs feed one router. When the first stops replying, the second takes over.', lit: ['internet', 'mikrotik'], focus: [5.2, 4],
      device: 'MikroTik RouterOS', code: '/ip route\nadd dst-address=0.0.0.0/0 gateway=192.0.2.1 distance=1 check-gateway=ping\nadd dst-address=0.0.0.0/0 gateway=198.51.100.1 distance=2', steps: ['ISP 1 carries the traffic', 'ISP 1 stops replying', 'ISP 2 takes over'], times: [.6, 2.2, 3.4],
      draw(t) { const down = t > 2.2, up = t > 3.4; link('core', GOLD); link('isp1', down ? RED : GOLD, down); if (up) link('isp2', GOLD);
        stream(back(LINKS.isp1), t, { to: 1.2, travel: 1 }); stream(back(LINKS.isp2), t, { from: 3.4, travel: 1 }); stream(back(LINKS.core), t, { travel: .8 });
        if (down) pin(4.2, 2.4, .5, 'ISP 1 down', RED); else pin(4.2, 2.4, .5, 'ISP 1 active'); if (up) pin(4.2, 3.4, -.75, 'ISP 2 active'); } },
    { key: 'firewall', tab: 'Firewall', tag: 'Filter rules', title: 'Every packet gets checked', text: 'Known connections continue. Uninvited traffic from the internet is dropped.', lit: ['mikrotik'], focus: [5.2, 4],
      device: 'MikroTik RouterOS', code: '/ip firewall filter\nadd chain=input connection-state=established,related action=accept\nadd chain=input in-interface-list=WAN action=drop', steps: ['Packets reach the router', 'Rules check each one', 'Unwanted traffic is dropped'], times: [.6, 1.6, 2.6],
      draw(t) { link('isp1', GOLD); link('isp2', RED); link('core', GOLD); shield.style.opacity = span(t, .2, .8);
        stream(LINKS.isp1, t, { travel: 1.3, every: .7 }); stream(LINKS.core, t, { from: 1.3, every: .7, travel: .7 });
        stream([[2.3, 3.4], [5.6, 3.4]], t, { color: RED, travel: 1.3, every: .45 }); if (t > 1.6) pin(5.2, 3.9, -.6, 'Dropped', RED); if (t > 1.6) pin(8.4, 4.8, .3, 'Allowed'); } },
    { key: 'nat', tab: 'NAT', tag: 'Private to public', title: 'One public address for all', text: 'A private address is replaced at the router before the packet leaves.', lit: ['pcs', 'mikrotik'], focus: [5.2, 6],
      device: 'MikroTik RouterOS', code: '/ip firewall nat\nadd chain=srcnat out-interface-list=WAN action=masquerade', steps: ['PC sends a packet', 'Router changes the source', 'Packet leaves with the public address'], times: [.6, 2.9, 3.9],
      draw(t) { ['pc2', 'core', 'isp1'].forEach(k => link(k, GOLD)); if (t < 3) pinDot(toRouter(LINKS.pc2), span(t, .2, 2.8), '192.168.10.25'); else pinDot(back(LINKS.isp1), span(t, 3.2, 6.2), '203.0.113.10', BLUE); } },
    { key: 'queue', tab: 'Queue', tag: 'Bandwidth control', title: 'Queues keep calls clear', text: 'Voice goes first. Large downloads wait their turn inside a set limit.', lit: ['mikrotik', 'phones', 'pcs'], focus: [6.6, 6.8],
      device: 'MikroTik RouterOS', code: '/queue simple\nadd name=wan target="" max-limit=100M/100M\nadd name=voice parent=wan target=192.168.20.0/24 priority=1/1 max-limit=100M/100M\nadd name=bulk parent=wan target=192.168.10.0/24 priority=8/8 max-limit=20M/20M', steps: ['Traffic is sorted', 'Voice gets priority', 'Downloads stay under 20M'], times: [.8, 2, 3],
      draw(t) { link('phone1', BLUE); link('pc1', GREY); link('core', BLUE); link('isp1', BLUE);
        stream(toRouter(LINKS.phone1), t, { color: BLUE, every: .4, travel: 1.2 }); stream(back(LINKS.isp1), t, { color: BLUE, from: 1.2, every: .4, travel: .8 });
        stream(back(LINKS.pc1), t, { color: GREY, r: 8, every: .75, travel: 4.4 }); stream(back(LINKS.isp2), t, { color: GREY, r: 8, from: 2.4, every: 1.6, travel: 1.4 });
        pin(8.9, 8.9, .3, 'Voice first', BLUE); if (t > 1) pin(3.6, 8.2, .4, 'Downloads limited', GREY); } },
    { key: 'dhcp', tab: 'DHCP', tag: 'Address pool', title: 'Automatic addresses', text: 'A new PC asks, and the router answers with its address, gateway and DNS.', lit: ['pcs', 'mikrotik'], focus: [5.2, 6.8],
      device: 'MikroTik RouterOS', code: '/ip pool add name=office ranges=192.168.10.20-192.168.10.200\n/ip dhcp-server add name=office interface=vlan10 address-pool=office\n/ip dhcp-server network add address=192.168.10.0/24 gateway=192.168.10.1 dns-server=192.168.10.1', steps: ['PC asks for an address', 'Router offers one', 'PC joins the network'], times: [.6, 2.4, 4.2],
      draw(t) { link('pc2', GOLD); link('core', GOLD); const path = toRouter(LINKS.pc2); if (t < 2.4) pinDot(path, span(t, .3, 2.1), 'Discover'); else if (t < 4.3) pinDot(back(path), span(t, 2.5, 4.2), 'Offer', GREEN); else pin(4.9, 9.8, 1.5, '192.168.10.25', GREEN); } },
    { key: 'dns', tab: 'DNS', tag: 'Names to addresses', title: 'From a name to an address', text: 'The router answers the office and refuses DNS requests from outside.', lit: ['pcs', 'mikrotik'], focus: [5.2, 6.8],
      device: 'MikroTik RouterOS', code: '/ip dns set servers=1.1.1.1 allow-remote-requests=yes\n/ip firewall filter\nadd chain=input in-interface-list=WAN protocol=udp dst-port=53 action=drop\nadd chain=input in-interface-list=WAN protocol=tcp dst-port=53 action=drop', steps: ['PC asks for a name', 'Router finds the address', 'The website opens'], times: [.6, 2.6, 4.6],
      draw(t) { link('pc1', GOLD); link('core', GOLD); const path = toRouter(LINKS.pc1); if (t < 2.6) pinDot(path, span(t, .3, 2.4), 'example.com ?'); else if (t < 4.7) pinDot(back(path), span(t, 2.7, 4.6), '203.0.113.80', GREEN); else pin(2.4, 9.8, 1.5, 'Page open', GREEN); } },
    { key: 'ipsec', tab: 'IPsec tunnel', tag: 'Encrypted link', title: 'Encrypted between offices', text: 'MikroTik and Cisco routers protect traffic with IPsec while it crosses the internet.', lit: ['mikrotik', 'cisco'], focus: [14, 4.4],
      device: 'MikroTik RouterOS', code: '/ip ipsec peer add name=branch address=198.51.100.20 exchange-mode=ike2\n/ip ipsec identity add peer=branch auth-method=digital-signature certificate=hq\n/ip ipsec policy add peer=branch tunnel=yes src-address=192.168.10.0/24 dst-address=192.168.50.0/24', steps: ['Routers verify each other', 'The tunnel comes up', 'Data crosses encrypted'], times: [.8, 2, 3],
      draw(t) { const up = span(t, 1.8, 2.4); tubes[0].style.opacity = .16 + up * .42; link('core', GOLD); link('branch', t > 3.6 ? GOLD : '#6f6a5c'); if (!up) link('tunnel', GOLD, true); else link('tunnel', BLUE);
        if (t < 1.9) { dot(LINKS.tunnel, span(t, .2, 1), GOLD, 6); dot(back(LINKS.tunnel), span(t, .9, 1.8), GOLD, 6); }
        stream(back(LINKS.core), t, { from: 2, travel: .7 }); stream(LINKS.tunnel, t, { color: BLUE, r: 7, from: 2.4, travel: 1.9, every: .45 }); stream(LINKS.branch, t, { from: 4.3, travel: .6 });
        pin(15.2, 4.4, .55, t < 2 ? 'IKEv2 handshake' : 'Encrypted', t < 2 ? GOLD : BLUE); } },
    { key: 'branches', tab: 'Multi-branch', tag: 'Every branch linked to head office', title: 'Branches to head office', text: 'Each branch has an encrypted tunnel. OSPF shares the routes between sites.', lit: ['mikrotik', 'cisco', 'branch2', 'branch3'], focus: [14, 4.4], wide: true,
      device: 'MikroTik RouterOS, for each branch', code: '/interface gre add name=gre-b1 remote-address=198.51.100.20 ipsec-secret=<secret> allow-fast-path=no\n/ip address add address=10.255.1.1/30 interface=gre-b1\n/routing ospf interface-template add area=backbone interfaces=gre-b1 type=ptp', steps: ['Each branch opens a tunnel', 'OSPF shares the routes', 'Branches reach every site'], times: [.8, 2.4, 4],
      draw(t) { const sites = [['tunnel2', 'branch2', BLUE], ['tunnel', 'branch', GOLD], ['tunnel3', 'branch3', GREEN]];
        sites.forEach(([tunnel, inside, color], i) => { const start = .4 + i * .6, up = t > start + .6, tube = tubes[[1, 0, 2][i]]; link(tunnel, color, !up); tube.style.opacity = .16 + .34 * span(t, start, start + .6); if (up) link(inside, color);
          if (t < 4) { stream(back(LINKS[tunnel]), t, { color, r: 7, from: start + .6, to: 3.4, travel: 1.5, every: .6 }); stream(LINKS[tunnel], t, { color, r: 7, from: start + .9, to: 3.4, travel: 1.5, every: .6 }); } });
        link('core', GOLD); stream(LINKS.core, t, { from: 2.2, to: 3.6, travel: .7 });
        if (t < 2.4) pin(13, -6, 0, 'Connecting branches'); else if (t < 4) pin(13, -6, 0, 'Routes shared', GREEN);
        else if (t < 5.4) pinDot(back(LINKS.tunnel2), span(t, 4, 5.3), 'Branch 2 to 3', BLUE); else pinDot(LINKS.tunnel3, span(t, 5.4, 6.8), 'Branch 2 to 3', BLUE); } },
    { key: 'vlan', tab: 'VLAN', tag: 'Separate networks', title: 'VLANs keep groups apart', text: 'Office, voice and security devices share switches but stay on separate networks.', lit: ['core', 'access'], focus: [8.4, 8],
      device: 'Cisco IOS', code: 'interface range gi1/0/1 - 5\n switchport mode access\n switchport access vlan 10\ninterface gi1/0/24\n switchport mode trunk\n switchport trunk allowed vlan 10,20,30', steps: ['Ports join their VLAN', 'The trunk carries all three', 'Groups stay separate'], times: [.8, 2, 3.2],
      draw(t) { ['pc1', 'pc2'].forEach(k => link(k, GOLD)); ['phone1', 'phone2'].forEach(k => link(k, BLUE)); ['ap', 'cam'].forEach(k => link(k, GREEN)); link('sw1', GREY); link('core', GREY);
        stream(back(LINKS.pc1), t, { every: .9 }); stream(back(LINKS.pc2), t, { every: .9, travel: 1.2 }); stream(back(LINKS.phone1), t, { color: BLUE, every: .8, travel: 1 }); stream(back(LINKS.phone2), t, { color: BLUE, every: .8, travel: 1.3 });
        stream(back(LINKS.ap), t, { color: GREEN, every: .8, travel: 1 }); stream(back(LINKS.cam), t, { color: GREEN, every: .8, travel: 1.3 }); stream(back(LINKS.sw1), t, { color: GREEN, from: 1.2, every: .7, travel: .9 });
        [GOLD, BLUE, GREEN].forEach((color, i) => stream(back(LINKS.core), t, { color, from: 1.4 + i * .3, every: .9, travel: .8 })); pin(10.5, 6, .45, 'Trunk', GREY); } },
    { key: 'loop', tab: 'Loop protection', tag: 'Spanning tree', title: 'Spanning tree stops a loop', text: 'A second cable adds backup. Rapid STP blocks it until it is needed.', lit: ['core', 'access'], focus: [10.4, 6.8],
      device: 'Cisco IOS', code: 'spanning-tree mode rapid-pvst\nspanning-tree vlan 10,20,30 priority 4096\ninterface range gi1/0/1 - 10\n spanning-tree portfast\n spanning-tree bpduguard enable', steps: ['Two links form a loop', 'One port is blocked', 'Traffic uses one clean path'], times: [.8, 3, 3.8],
      draw(t) { const ring = join(LINKS.sw1, [[12.6, 6], [12.6, 6.8]], back(LINKS.sw2), [[8.6, 6.8], [8.6, 6]], [LINKS.sw1[0]]);
        if (t < 3) { link('sw1', RED); link('sw2', RED); const n = Math.min(14, 2 + Math.floor(t * 4)); for (let i = 0; i < n; i++) dot(ring, (t * .75 + i / n) % 1, RED); pin(10.5, 6, .5, 'Loop', RED); }
        else { link('sw1', GOLD); link('sw2', '#8d877a', true); stream(LINKS.sw1, t, { from: 3.2, travel: .9 }); pin(10.5, 6, .5, 'Forwarding'); pin(10.5, 6.8, -.95, 'Blocked', GREY); } } },
    { key: 'poe', tab: 'PoE', tag: 'Power management', title: 'One cable for power and data', text: 'The switch powers the access point and the camera, and can restart them remotely.', lit: ['access', 'edge'], focus: [12.8, 8.6],
      device: 'Cisco IOS', code: 'interface range gi1/0/11 - 12\n power inline auto max 30000\nend\nshow power inline', steps: ['Switch detects the device', 'Power level is agreed', 'Camera and Wi-Fi start'], times: [.8, 2, 3],
      draw(t) { const on = t > 3, color = on ? GREEN : GOLD; link('ap', color); link('cam', color); stream(LINKS.ap, t, { from: .5, every: .35, travel: 1 }); stream(LINKS.cam, t, { from: .5, every: .35, travel: 1.4 });
        eye.style.fill = on ? GREEN : '#57534a'; if (on) waves.forEach((w, i) => { const v = (t * .6 + i * .5) % 1; w.setAttribute('rx', 24 + v * 46); w.setAttribute('ry', 12 + v * 24); w.style.opacity = 1 - v; });
        pin(14, 11.7, -.2, on ? 'PoE on' : 'Negotiating', color); } },
    { key: 'voip', tab: 'VoIP', tag: 'Asterisk and FreePBX', title: 'Office calls through the PBX', text: 'Extension 101 dials 102. The PBX finds it, rings it and connects the call.', lit: ['phones', 'rack'], focus: [10.6, 6.8],
      device: 'Asterisk dial plan', code: '[internal]\nexten => 102,1,Dial(PJSIP/102,20)\n same => n,VoiceMail(102@default,u)\n same => n,Hangup()', steps: ['101 dials 102', 'The PBX rings 102', 'The call connects'], times: [.6, 2.2, 4],
      draw(t) { ['phone1', 'phone2', 'sw1', 'server'].forEach(k => link(k, BLUE)); if (t < 2.2) pinDot(CALL.out, span(t, .3, 2.1), 'Call 102', BLUE); else if (t < 4) pinDot(CALL.ring, span(t, 2.2, 3.5), 'Ringing', GOLD);
        else { const talk = join(back(LINKS.phone1), LINKS.phone2); stream(talk, t, { color: BLUE, from: 3.9, every: .3, travel: 1.2 }); stream(back(talk), t, { color: GREEN, from: 4, every: .3, travel: 1.2 }); pin(9.4, 9.2, .5, 'Connected', GREEN); }
        rings[1].setAttribute('transform', t > 2.8 && t < 4 ? `translate(0 ${-Math.abs(Math.sin(t * 22)) * 6})` : t >= 4 ? 'translate(0 -12)' : ''); rings[0].setAttribute('transform', 'translate(0 -12)'); } },
    { key: 'servers', tab: 'Servers and NAS', tag: 'Files and backup', title: 'Files served, then backed up', text: 'PCs work from the server, and the server copies its data to the NAS.', lit: ['rack', 'nas', 'pcs'], focus: [11.6, 5],
      device: 'Windows Server', code: 'robocopy D:\\Data \\\\nas01\\backup\\data /E /Z /R:3 /W:5 /LOG:C:\\Logs\\backup.log', steps: ['PCs open shared files', 'Scheduled backup starts', 'Copy stored on the NAS'], times: [.6, 2.4, 4.6],
      draw(t) { ['pc1', 'pc2', 'sw1', 'server'].forEach(k => link(k, GOLD)); const down = join(back(LINKS.server), back(LINKS.sw1)); stream(join(down, LINKS.pc1), t, { every: .6, travel: 2.6 }); stream(join(down, LINKS.pc2), t, { from: .3, every: .6, travel: 2.2 });
        if (t > 2.4) { link('nas', GREEN); stream(join(back(LINKS.server), LINKS.nas), t, { color: GREEN, r: 7, from: 2.4, every: .3, travel: 1.3 }); pin(15, 4.3, .4, t < 4.6 ? 'Backup running' : 'Backup complete', GREEN); } } },
  ];

  /* ---- player ---- */
  const toggle = $('net-toggle'), steps = [...document.querySelectorAll('#net-steps li')], lits = [...map.querySelectorAll('[data-lit]')];
  const tabs = TOPICS.map((topicItem, i) => {
    const b = mk('button', 'site-tab');
    b.type = 'button';
    if (topicItem.wide) b.classList.add('is-wide');
    b.append(mk('b', '', topicItem.tab), mk('span', '', topicItem.tag));
    b.addEventListener('click', () => { select(i); if (paused) { time = HOLD; view = null; draw(); } });
    $('net-tabs').append(b);
    return b;
  });
  let current = 0, time = 0, last = 0, frame = 0, view = null, paused = reduce.matches, visible = false;
  function draw() {
    const item = TOPICS[current];
    usedDots = usedPins = 0;
    Object.values(linkNodes).forEach(n => n.removeAttribute('style'));
    tubes.forEach(n => { n.style.opacity = .16; }); shield.style.opacity = 0; eye.style.fill = RED;
    waves.forEach(w => { w.style.opacity = 0; }); rings.forEach(r => r.removeAttribute('transform'));
    item.draw(time);
    dots.slice(usedDots).forEach(n => { n.style.display = 'none'; });
    pins.slice(usedPins).forEach(n => { n.style.display = 'none'; });
    steps.forEach((s, i) => s.classList.toggle('is-done', time > item.times[i]));
    tabs[current].style.setProperty('--progress', time / DURATION);
    /* Small screens follow the action. Wide screens show the whole network. */
    const [fx, fy] = at(...item.focus), goal = item.wide ? (narrow.matches ? [262, 18, 1008, 866] : [0, 22, 1270, 800]) : narrow.matches ? [Math.max(20, Math.min(580, fx - 250)), fy - 215, 500, 430] : [20, 22, 1060, 668];
    view = view ? view.map((v, i) => v + (goal[i] - v) * .09) : goal;
    map.setAttribute('viewBox', view.map(v => v.toFixed(1)).join(' '));
  }
  function select(index) {
    const item = TOPICS[index];
    current = index; time = 0;
    map.dataset.topic = item.key;
    tabs.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === index)); b.style.setProperty('--progress', 0); });
    lits.forEach(n => n.classList.toggle('is-on', item.lit.includes(n.dataset.lit)));
    $('net-title').textContent = item.title; $('net-text').textContent = item.text;
    $('net-device').textContent = item.device; $('net-code').textContent = item.code;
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
  narrow.addEventListener('change', () => { view = null; draw(); });
  document.addEventListener('visibilitychange', wake);
  new MutationObserver(wake).observe(home, { attributes: true, attributeFilter: ['hidden'] });
  new IntersectionObserver(entries => { visible = entries.at(-1).isIntersecting; wake(); }, { threshold: .05 }).observe($('net-monitor'));
  select(0);
  if (paused) { time = HOLD; draw(); }
  setPaused(paused);
})();
