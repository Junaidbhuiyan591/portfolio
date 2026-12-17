/* Live homepage hero: text types and erases while the equipment picture moves to match.
   The original text stays in the page for screen readers and for the profile editor. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const figure = document.querySelector('.hero-image');
  if (reduce.matches || !figure) return;

  const headline = $('profile-headline'), summary = $('profile-summary');
  const caption = figure.querySelector('figcaption span'), photo = figure.querySelector('img');
  const intro = route => profiles[routes.indexOf(route)].intro;
  /* view: centre x, centre y and zoom, in the pixels of the 1500 x 1000 photo. */
  const scenes = [
    { caption: caption.textContent, view: [750, 500, 1] },
    { caption: 'Routing and switching', head: 'Many sites, one connected network.', text: intro('routing'), view: [700, 440, 1.5] },
    { caption: 'Network security', head: 'Clear rules for every connection.', text: intro('security'), view: [780, 340, 1.6] },
    { caption: 'Intelligent surveillance', head: 'Cameras that detect, record and alert.', text: intro('surveillance'), view: [780, 500, 1.35] },
    { caption: 'Network automation', head: 'Python for the repeated checks.', text: intro('automation'), view: [930, 620, 1.55] },
  ];
  const headOf = s => s.head || headline.textContent, textOf = s => s.text || summary.textContent;

  /* ---- text: hidden copies of every sentence keep the layout from jumping ---- */
  function liveText(source, key) {
    const box = mk('div', 'live-text ' + key), live = mk('p', source.className + ' live-now');
    source.replaceWith(box);
    box.append(source);
    scenes.forEach(s => { if (s[key]) { const ghost = mk('p', source.className + ' live-ghost', s[key]); ghost.setAttribute('aria-hidden', 'true'); box.append(ghost); } });
    live.setAttribute('aria-hidden', 'true');
    box.append(live);
    return live;
  }
  const liveHead = liveText(headline, 'head'), liveSummary = liveText(summary, 'text');
  const typed = mk('span'), caret = mk('span', 'live-caret');
  liveHead.append(typed, caret);

  /* ---- picture ---- */
  const svg = (tag, attrs) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
  const stage = svg('svg', { class: 'live-photo', viewBox: '0 0 1500 1000', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' });
  const camera = svg('g', { class: 'live-camera' });
  camera.append(svg('image', { href: photo.src, width: 1500, height: 1000 }));
  const row = (y, xs) => xs.map(x => [x, y]);
  const lights = [
    ...row(383, [548, 583, 620, 656, 691, 727]), ...row(388, [803, 831, 859, 888, 916, 944, 973]), ...row(500, [549, 584, 621, 655, 691]),
    ...row(578, [549, 584, 621, 656, 692, 726]), ...row(575, [793, 828, 860, 890, 916]), [575, 204], [575, 222], [575, 241], [905, 210], [935, 215], [965, 221],
  ];
  lights.forEach(([cx, cy], i) => {
    const light = svg('circle', { class: 'live-light', cx, cy, r: 7 });
    light.style.animationDuration = (0.9 + (i * 7 % 11) / 6) + 's';
    light.style.animationDelay = -(i * 5 % 13) / 4 + 's';
    camera.append(light);
  });
  ['M850 425C960 430 1030 480 1070 580', 'M890 462C980 490 1020 530 1048 590', 'M850 620C960 640 1060 700 1085 800', 'M650 675C740 690 790 760 795 860', 'M740 665C820 690 845 760 850 850']
    .forEach((d, i) => { const pulse = svg('path', { class: 'live-pulse', d, pathLength: 100 }); pulse.style.animationDelay = -i * 0.7 + 's'; camera.append(pulse); });
  stage.append(camera);
  photo.after(stage);
  const button = mk('button', 'live-toggle', 'Pause motion');
  button.type = 'button';
  figure.append(button);

  /* ---- sequence ---- */
  let index = 0, phase = 'hold', letters = 0, paused = false;
  const halted = () => paused || document.hidden || home.hidden;
  function showScene() {
    const s = scenes[index], [x, y, zoom] = s.view;
    camera.style.transform = `translate(${750 - x * zoom}px, ${500 - y * zoom}px) scale(${zoom})`;
    caption.textContent = s.caption;
    liveSummary.textContent = textOf(s);
    liveSummary.classList.remove('is-out');
  }
  function step() {
    const full = headOf(scenes[index]);
    let delay = 300;
    if (!halted()) {
      if (phase === 'type') {
        letters += 1;
        delay = 42;
        if (letters >= full.length) { phase = 'hold'; delay = 4200; }
      } else if (phase === 'hold') {
        phase = 'erase';
        letters = full.length;
        liveSummary.classList.add('is-out');
        delay = 20;
      } else {
        letters -= 1;
        delay = 20;
        if (letters <= 0) { letters = 0; index = (index + 1) % scenes.length; phase = 'type'; showScene(); delay = 380; }
      }
      typed.textContent = headOf(scenes[index]).slice(0, letters);
    }
    setTimeout(step, delay);
  }
  function setPaused(value) {
    paused = value;
    button.textContent = paused ? 'Play motion' : 'Pause motion';
    figure.classList.toggle('is-paused', paused);
    liveHead.classList.toggle('is-paused', paused);
    if (paused) { phase = 'hold'; showScene(); typed.textContent = headOf(scenes[index]); }
  }
  /* Saved profile text arrives after loading, so refresh the first scene when it changes. */
  const profileChanged = new MutationObserver(() => { if (index === 0 && phase === 'hold') { typed.textContent = headline.textContent; liveSummary.textContent = summary.textContent; } });
  [headline, summary].forEach(source => profileChanged.observe(source, { childList: true }));
  button.addEventListener('click', () => setPaused(!paused));
  reduce.addEventListener('change', e => setPaused(e.matches));
  showScene();
  typed.textContent = headOf(scenes[0]);
  document.body.classList.add('hero-live');
  setTimeout(step, 3500);
})();
