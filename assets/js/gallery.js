// Education galleries: a full-screen mosaic of two-sided photo cards.
// Every few seconds one tile crossfades to a new photo; clicking a tile
// swings it around its vertical center line to reveal a new photo on the back.
(() => {
  const data = document.getElementById('gallery-photos');
  if (!data) return;
  const photos = JSON.parse(data.textContent);
  if (!photos.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SWAP_EVERY = 6000;   // ms between automatic swaps
  const FADE = 1800;         // must match .fade-in transition in gallery.css

  // Small versions load fast, so tiles can respond instantly; large tiles
  // upgrade to the full-size photo once it has downloaded.
  photos.forEach((p) => { new Image().src = p.thumb; });

  const allTiles = [...document.querySelectorAll('.mosaic .tile')];
  const visibleTiles = () => allTiles.filter((t) => t.offsetParent !== null);
  const state = new Map();   // tile -> { index, deg, face, busy }
  allTiles.forEach((t) => state.set(t, { index: null, deg: 0, face: 0, busy: false }));
  const faces = (t) => [...t.querySelectorAll('.face')];
  const baseImg = (face) => face.querySelector('img:not(.fade-in)');

  const shape = (tile) => {
    const r = tile.getBoundingClientRect();
    return r.height > r.width * 1.15 ? 'tall' : r.width > r.height * 1.15 ? 'wide' : 'square';
  };
  const fits = (p, s) => (s === 'tall' ? p.h > p.w : s === 'wide' ? p.w >= p.h : true);
  const big = (tile) => tile.getBoundingClientRect().width > 420;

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

  // Put photo i into an <img>, small version first, then the sharp one if needed.
  const load = (img, tile, i) => {
    const p = photos[i];
    img.dataset.index = i;
    img.src = p.thumb;
    if (big(tile)) {
      const hi = new Image();
      hi.onload = () => { if (img.dataset.index === String(i)) img.src = p.src; };
      hi.src = p.src;
    }
    return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  };

  // ---------- Initial fill ----------
  const fill = () => {
    allTiles.forEach((t) => {
      const s = state.get(t);
      Object.assign(s, { index: null, deg: 0, face: 0, busy: false });
      const card = t.querySelector('.card');
      card.style.transition = 'none';
      card.style.transform = '';
      card.offsetWidth;   // apply the reset before re-enabling the transition
      card.style.transition = '';
      t.querySelectorAll('.fade-in').forEach((n) => n.remove());
      t.querySelectorAll('img').forEach((img) => { img.className = ''; img.removeAttribute('src'); });
    });
    visibleTiles().forEach((t) => {
      const i = pick(t);
      if (i === null) return;
      state.get(t).index = i;
      const img = baseImg(faces(t)[0]);
      img.className = 'first';
      load(img, t, i).then(() => img.classList.add('on'));
    });
  };
  fill();

  // ---------- Automatic crossfade ----------
  let lastTile = null;
  const fade = (tile) => {
    const s = state.get(tile);
    if (s.busy) return;
    const i = pick(tile);
    if (i === null) return;
    s.index = i;
    const face = faces(tile)[s.face];
    const over = document.createElement('img');
    over.alt = '';
    over.className = 'fade-in';
    face.appendChild(over);
    load(over, tile, i).then(() => {
      requestAnimationFrame(() => over.classList.add('on'));
      setTimeout(() => {
        if (!over.isConnected) return;
        const base = baseImg(face);
        base.className = '';
        base.dataset.index = over.dataset.index;
        base.src = over.src;
        over.remove();
      }, FADE + 100);
    });
  };
  const autoSwap = () => {
    if (document.hidden) return;
    const tiles = visibleTiles().filter((t) => t !== lastTile && !state.get(t).busy);
    const tile = tiles[Math.floor(Math.random() * tiles.length)];
    if (!tile) return;
    fade(tile);
    lastTile = tile;
  };
  if (!reduced && photos.length > visibleTiles().length) setInterval(autoSwap, SWAP_EVERY);

  // ---------- Click to flip ----------
  const flip = (tile, clickX) => {
    const s = state.get(tile);
    if (s.busy) return;
    const i = pick(tile);
    if (i === null) return;
    s.busy = true;
    s.index = i;
    lastTile = tile;   // keep the timer from swapping it right after
    const hidden = faces(tile)[1 - s.face];
    hidden.querySelectorAll('.fade-in').forEach((n) => n.remove());
    const img = baseImg(hidden);
    img.className = '';
    load(img, tile, i).then(() => {
      // Press the right half and that side swings away; the left half, the other way.
      const r = tile.getBoundingClientRect();
      s.deg += clickX >= r.left + r.width / 2 ? 180 : -180;
      s.face = 1 - s.face;
      tile.classList.add('flipping');
      tile.querySelector('.card').style.transform = `rotateY(${s.deg}deg)`;
      setTimeout(() => { s.busy = false; tile.classList.remove('flipping'); }, reduced ? 0 : 950);
    });
  };
  allTiles.forEach((tile) => tile.addEventListener('click', (e) => flip(tile, e.clientX)));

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
