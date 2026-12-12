{
  const nav = document.querySelector('.nav');
  const menu = document.getElementById('menu');
  const burger = document.getElementById('burger');

  // Border under the nav once the page scrolls
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  menu.addEventListener('click', e => {
    if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  });

  // Highlight the section in view
  const links = [...menu.querySelectorAll('a')];
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

  // Scroll progress bar
  const bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);
  const prog = () => { const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')'; };
  window.addEventListener('scroll', prog, { passive: true }); prog();

  // Stagger sibling cards as they reveal
  document.querySelectorAll('.reveal').forEach(el => { const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal')); const i = sibs.indexOf(el); if (i > 0) el.style.setProperty('--d', Math.min(i, 6) * 80 + 'ms'); });

  // Reveal on scroll
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); reveal.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));

  // Copy email
  const copy = document.getElementById('copy');
  copy.addEventListener('click', async () => {
    const text = document.getElementById('email').textContent;
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; }
    catch (e) { copy.textContent = 'Press Ctrl+C'; const r = document.createRange(); r.selectNodeContents(document.getElementById('email')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    setTimeout(() => { copy.textContent = 'Copy'; }, 2200);
  });

  // Theme switch (dark by default, choice remembered)
  const root = document.documentElement, tb = document.getElementById('theme'), meta = document.querySelector('meta[name=theme-color]');
  const paint = () => { const dark = root.getAttribute('data-theme') === 'dark'; tb.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); meta.setAttribute('content', dark ? '#0d1015' : '#ffffff'); };
  tb.addEventListener('click', () => { root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); try { localStorage.setItem('theme', root.getAttribute('data-theme')); } catch (e) {} paint(); });
  paint();

  document.getElementById('yr').textContent = new Date().getFullYear();
}
