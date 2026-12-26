/* Runs on every page: the phone menu, and the year in the footer. */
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

  document.querySelector('[data-year]').textContent = new Date().getFullYear();
})();
