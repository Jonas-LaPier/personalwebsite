// Education galleries: a full-screen mosaic of two-sided photo cards.
// Inlined into the page right after the tiles so photos start downloading
// while the HTML is still parsing, not after an extra script request.
// Clicking a tile swings it around its vertical center line to reveal a new
// photo on the back; after 5 seconds without a flip, a random tile flips itself.
(() => {
  const data = document.getElementById('gallery-photos');
  if (!data) return;
  const photos = JSON.parse(data.textContent);
  if (!photos.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IDLE = 5000;   // ms with no flips before an automatic flip
  const FLIP = 950;    // flip duration; matches the .card transition in gallery.css

  const allTiles = [...document.querySelectorAll('.mosaic .tile')];
  const visibleTiles = () => allTiles.filter((t) => t.offsetParent !== null);
  const state = new Map();   // tile -> { index, deg, face, busy }
  allTiles.forEach((t) => state.set(t, { index: null, deg: 0, face: 0, busy: false }));
  const faces = (t) => [...t.querySelectorAll('.face')];
  const baseImg = (face) => face.querySelector('img');
  const loaded = new Set();  // image URLs the browser already has

  const shape = (tile) => {
    const r = tile.getBoundingClientRect();
    return r.height > r.width * 1.15 ? 'tall' : r.width > r.height * 1.15 ? 'wide' : 'square';
  };
  const fits = (p, s) => (s === 'tall' ? p.h > p.w : s === 'wide' ? p.w >= p.h : true);
  const big = (tile) => { const r = tile.getBoundingClientRect(); return Math.max(r.width, r.height) > 300; };
  const urlFor = (tile, i) => (big(tile) ? photos[i].src : photos[i].thumb);

  const pick = (tile) => {
    const own = state.get(tile).index;
    const inUse = new Set([...state.values()].map((s) => s.index));
    if (own !== null) inUse.add(own);
    const free = photos.map((_, i) => i).filter((i) => !inUse.has(i));
    if (!free.length) return null;
    const s = shape(tile);
    const good = free.filter((i) => fits(photos[i], s));
    const pool = good.length ? good : free;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  // Show photo i on a card face: its tiny blurred placeholder appears at once,
  // then the real image fades in. Large tiles show the small version first
  // if it's already downloaded, then sharpen.
  const show = (face, tile, i, priority) => {
    const p = photos[i];
    const img = baseImg(face);
    const want = urlFor(tile, i);
    const first = want !== p.thumb && loaded.has(p.thumb) ? p.thumb : want;
    face.style.backgroundImage = `url("${p.blur}")`;
    img.dataset.index = i;
    img.className = loaded.has(first) ? '' : 'loading';
    if (priority) img.fetchPriority = priority;
    img.onload = () => {
      const now = new URL(img.src).pathname;
      loaded.add(now);
      img.classList.remove('loading');
      if (now !== want && img.dataset.index === String(i)) {
        const hi = new Image();
        hi.onload = () => { loaded.add(want); if (img.dataset.index === String(i)) img.src = want; };
        hi.src = want;
      }
    };
    img.src = first;
  };

  // ---------- Initial fill ----------
  const fill = () => {
    allTiles.forEach((t) => {
      Object.assign(state.get(t), { index: null, deg: 0, face: 0, busy: false });
      const card = t.querySelector('.card');
      card.style.transition = 'none';
      card.style.transform = '';
      card.offsetWidth;   // apply the reset before re-enabling the transition
      card.style.transition = '';
    });
    visibleTiles().forEach((t) => {
      const i = pick(t);
      if (i === null) return;
      state.get(t).index = i;
      show(faces(t)[0], t, i, 'high');
    });
  };
  fill();

  // Once the visible photos are in, quietly fetch the rest (small versions),
  // one at a time, so later flips are instant.
  const preload = () => {
    const queue = photos.map((p) => p.thumb).filter((u) => !loaded.has(u));
    const next = () => {
      const u = queue.shift();
      if (!u) return;
      if (loaded.has(u)) { next(); return; }
      const im = new Image();
      im.fetchPriority = 'low';
      im.onload = im.onerror = () => { loaded.add(u); setTimeout(next, 30); };
      im.src = u;
    };
    next();
  };
  if (document.readyState === 'complete') preload();
  else window.addEventListener('load', preload, { once: true });

  // ---------- Card flips (clicks and automatic) ----------
  // A flip swings the tile around its vertical center line to reveal a new
  // photo on the back. An automatic flip happens only once no tile has
  // flipped for IDLE ms; every flip, clicked or automatic, restarts that wait.
  let lastTile = null;
  let idleTimer = null;
  const scheduleAuto = () => {
    clearTimeout(idleTimer);
    if (reduced || photos.length <= visibleTiles().length) return;
    idleTimer = setTimeout(autoFlip, IDLE);
  };

  const flip = (tile, clickX) => {
    const s = state.get(tile);
    if (s.busy) return;
    const i = pick(tile);
    if (i === null) return;
    s.busy = true;
    s.index = i;
    lastTile = tile;
    clearTimeout(idleTimer);
    show(faces(tile)[1 - s.face], tile, i, 'high');
    // Press the right half and that side swings away; the left half, the other way.
    const r = tile.getBoundingClientRect();
    s.deg += clickX >= r.left + r.width / 2 ? 180 : -180;
    s.face = 1 - s.face;
    tile.classList.add('flipping');
    tile.querySelector('.card').style.transform = `rotateY(${s.deg}deg)`;
    setTimeout(() => {
      s.busy = false;
      tile.classList.remove('flipping');
      scheduleAuto();
    }, reduced ? 0 : FLIP);
  };

  function autoFlip() {
    if (document.hidden) { scheduleAuto(); return; }
    const tiles = visibleTiles().filter((t) => t !== lastTile && !state.get(t).busy);
    const tile = tiles[Math.floor(Math.random() * tiles.length)];
    if (!tile) { scheduleAuto(); return; }
    const r = tile.getBoundingClientRect();
    flip(tile, r.left + Math.random() * r.width);   // random swing direction
  }

  allTiles.forEach((tile) => tile.addEventListener('click', (e) => flip(tile, e.clientX)));
  scheduleAuto();

  // ---------- Re-lay out when the tile count changes (phone <-> desktop) ----------
  let resizeTimer;
  let lastCount = visibleTiles().length;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const n = visibleTiles().length;
      if (n !== lastCount) { lastCount = n; fill(); }
    }, 250);
  });
})();
