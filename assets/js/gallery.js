// Lightbox for the education photo galleries.
(() => {
  const links = [...document.querySelectorAll('.photo-grid .photo')];
  const box = document.querySelector('.lightbox');
  if (!links.length || !box || typeof box.showModal !== 'function') return;

  const img = box.querySelector('img');
  const count = box.querySelector('.lb-count');
  let current = 0;

  const show = (i) => {
    current = (i + links.length) % links.length;
    img.src = links[current].href;
    count.textContent = `${current + 1} / ${links.length}`;
    // Warm the next image so arrowing through feels instant.
    new Image().src = links[(current + 1) % links.length].href;
  };

  links.forEach((a, i) => a.addEventListener('click', (e) => {
    e.preventDefault();
    show(i);
    box.showModal();
  }));

  box.querySelector('.lb-close').addEventListener('click', () => box.close());
  box.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => img.removeAttribute('src'));

  document.addEventListener('keydown', (e) => {
    if (!box.open) return;
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });

  let startX = null;
  box.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();
