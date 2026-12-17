/* Shows the pictures in web/assets/photos in the hero, in file-name order.
   With no pictures there, the equipment illustration stays. */
(async () => {
  const figure = document.querySelector('.hero-image');
  if (!figure) return;
  /* Optional caption and focus point (x y) per file. Other pictures use the defaults. */
  const DETAILS = {
    '1-office.webp': ['At the office', '76% 25%'],
    '2-award-presentation.webp': ['Award presentation', '46% 50%'],
    '3-award-ceremony.webp': ['Award ceremony', '20% 33%'],
  };
  let files = [];
  try {
    if (window.PORTFOLIO_DEMO) files = window.PORTFOLIO_DEMO.photos || [];
    else { const r = await fetch('/api/photos', { cache: 'no-store' }); if (r.ok) files = (await r.json()).photos; }
  } catch { return; }
  const load = file => new Promise(done => {
    const image = new Image();
    image.onload = () => done(image);
    image.dataset.caption = DETAILS[file]?.[0] || '';
    if (DETAILS[file]) image.style.objectPosition = DETAILS[file][1];
    image.onerror = () => done(null);
    image.src = base + '/assets/photos/' + encodeURIComponent(file);
  });
  const photos = (await Promise.all(files.map(load))).filter(Boolean);
  if (!photos.length) return;

  const name = 'Junaid Bhuiyan', box = mk('div', 'hero-photos'), bar = figure.querySelector('figcaption'), text = mk('div', 'photo-text'), note = mk('span', ''), pause = figure.querySelector('.live-toggle');
  photos.forEach(image => { image.alt = [name, image.dataset.caption].filter(Boolean).join(', '); box.append(image); });
  text.append(mk('b', '', name), note);
  const thumbs = photos.map((image, i) => {
    const b = mk('button', 'photo-thumb'), small = new Image(), time = mk('i', '');
    b.type = 'button'; b.setAttribute('aria-label', `Show photo ${i + 1}: ${image.dataset.caption || name}`);
    small.src = image.src; small.alt = ''; small.style.objectPosition = image.style.objectPosition;
    /* The bar under the open photo is the timer, so pausing it also holds the photo. */
    time.addEventListener('animationend', () => show((i + 1) % photos.length));
    b.append(small, time); b.addEventListener('click', () => show(i));
    return b;
  });
  const controls = mk('div', 'photo-controls');
  if (photos.length > 1) controls.append(...thumbs);
  if (pause) controls.append(pause);
  bar.replaceChildren(text, controls);
  figure.insertBefore(box, bar);
  figure.classList.add('has-photos');
  function show(i) {
    photos.forEach((p, k) => { p.classList.toggle('is-shown', k === i); p.setAttribute('aria-hidden', String(k !== i)); });
    thumbs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    note.textContent = photos[i].dataset.caption;
  }
  show(0);
})();
