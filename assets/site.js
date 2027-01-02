/* Runs on every page: the phone menu, the X-ray on the home page, and the year in the footer. */
(() => {
  const header = document.querySelector('.top');
  const button = header.querySelector('.menu-button');
  const setMenu = open => {
    header.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'Close' : 'Menu';
  };
  button.addEventListener('click', () => setMenu(!header.classList.contains('open')));
  header.querySelectorAll('.tabs a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', event => { if (!header.contains(event.target)) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('open')) { setMenu(false); button.focus(); }
  });

  // Light the X-ray from one side to the other once a good part of it is on screen
  const film = document.querySelector('.film');
  if (film) {
    film.classList.add('wait');
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      film.classList.add('scan');
      seen.disconnect();
    }, { threshold: .4 });
    seen.observe(film);
  }

  document.querySelector('[data-year]').textContent = new Date().getFullYear();
})();
