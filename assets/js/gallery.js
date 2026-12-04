// Education galleries: a full-screen mosaic that slowly swaps photos in and out.
(() => {
  const data = document.getElementById('gallery-photos');
  if (!data) return;
  const photos = JSON.parse(data.textContent);
  if (!photos.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SWAP_EVERY = 6000;   // ms between swaps
  const FADE = 1800;         // must match the CSS opacity transition

  // ---------- Mosaic ----------
  const allTiles = [...document.querySelectorAll('.mosaic .tile')];
  const visibleTiles = () => allTiles.filter((t) => t.offsetParent !== null);
  const shown = new Map();   // tile -> photo index
  const shape = (tile) => {
    const r = tile.getBoundingClientRect();
    return r.height > r.width * 1.15 ? 'tall' : r.width > r.height * 1.15 ? 'wide' : 'square';
  };
  const fits = (p, s) => (s === 'tall' ? p.h > p.w : s === 'wide' ? p.w >= p.h : true);
  const big = (tile) => tile.getBoundingClientRect().width > 420;

  const pick = (tile, exclude = null) => {
    const inUse = new Set(shown.values());
    if (exclude !== null) inUse.add(exclude);
    const free = photos.map((_, i) => i).filter((i) => !inUse.has(i));
    if (!free.length) return null;
    const s = shape(tile);
    const good = free.filter((i) => fits(photos[i], s));
    const pool = good.length ? good : free;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const place = (tile, index, instant) => {
    const [a, b] = tile.querySelectorAll('img');
    const front = a.classList.contains('on') ? a : b.classList.contains('on') ? b : null;
    const back = front === a ? b : a;
    const p = photos[index];
    shown.set(tile, index);
    back.onload = () => {
      back.classList.toggle('instant', !!instant);
      back.classList.add('on');
      if (front) front.classList.remove('on');
    };
    back.removeAttribute('src');   // guarantees onload fires even for a repeat photo
    back.src = big(tile) ? p.src : p.thumb;
  };

  const fill = () => {
    shown.clear();
    allTiles.forEach((t) => t.querySelectorAll('img').forEach((i) => { i.classList.remove('on'); i.removeAttribute('src'); }));
    visibleTiles().forEach((t) => { const i = pick(t); if (i !== null) place(t, i, true); });
  };
  fill();

  let lastTile = null;
  const swap = () => {
    if (document.hidden) return;
    const tiles = visibleTiles().filter((t) => t !== lastTile);
    const tile = tiles[Math.floor(Math.random() * tiles.length)];
    if (!tile) return;
    const i = pick(tile, shown.get(tile));   // never re-pick the photo it already shows
    if (i === null) return;
    place(tile, i, false);
    lastTile = tile;
  };
  if (!reduced && photos.length > visibleTiles().length) setInterval(swap, SWAP_EVERY);

  // Clicking a tile swaps it for a photo that isn't on screen yet.
  allTiles.forEach((tile) => tile.addEventListener('click', () => {
    const i = pick(tile, shown.get(tile));
    if (i === null) return;
    place(tile, i, false);
    lastTile = tile;   // keep the timer from immediately swapping it again
  }));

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
