/* CV preview: clicking a CV link opens its pages in a viewer with Download and Open buttons.
   Pages are pre-rendered images in cv-preview/ (works on every phone); without JavaScript the link opens the PDF. */
(function () {
  'use strict';
  var CVS = {
    'Khaleduzzaman_CV.pdf': { title: 'Master CV', pages: 3 },
    'Khaleduzzaman_CV_Technology_Software.pdf': { title: 'Technology & Software CV', pages: 3 },
    'Khaleduzzaman_CV_Business_Product.pdf': { title: 'Business & Product CV', pages: 3 },
    'Khaleduzzaman_CV_BD_Growth.pdf': { title: 'Business Development & Growth CV', pages: 2 }
  };
  var ICON_DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0 5-5m-5 5-5-5M4 19h16"/></svg>';
  var ICON_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  var box, titleEl, pagesEl, dlBtn, openBtn, lastFocus, lockY = 0;

  function build() {
    box = document.createElement('div'); box.className = 'cvv'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'cvv-title'); box.hidden = true;
    box.innerHTML = '<div class="cvv-bar"><b id="cvv-title"></b><div class="cvv-act">' +
      '<a class="cvv-btn cvv-dl" download>' + ICON_DL + '<span>Download<i class="cvv-pdf"> PDF</i></span></a>' +
      '<a class="cvv-btn cvv-ghost cvv-open" target="_blank" rel="noopener" aria-label="Open PDF in a new tab">' + ICON_OPEN + '<span>Open</span></a>' +
      '<button type="button" class="cvv-btn cvv-ghost cvv-x" aria-label="Close preview">' + ICON_X + '</button></div></div>' +
      '<div class="cvv-pages" tabindex="-1"></div>';
    document.body.appendChild(box);
    titleEl = box.querySelector('#cvv-title'); pagesEl = box.querySelector('.cvv-pages');
    dlBtn = box.querySelector('.cvv-dl'); openBtn = box.querySelector('.cvv-open');
    box.querySelector('.cvv-x').addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box || e.target === pagesEl) close(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { // keep focus inside the viewer
        var f = box.querySelectorAll('a,button'), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  function open(file, cv) {
    if (!box) build();
    lastFocus = document.activeElement;
    titleEl.textContent = cv.title;
    dlBtn.href = file; dlBtn.setAttribute('download', file); openBtn.href = file;
    pagesEl.innerHTML = '';
    var base = file.replace(/\.pdf$/, '');
    for (var i = 1; i <= cv.pages; i++) {
      var img = new Image(); img.src = 'cv-preview/' + base + '-' + i + '.webp'; img.alt = cv.title + ', page ' + i + ' of ' + cv.pages;
      img.width = 1075; img.height = 1521; img.decoding = 'async'; if (i > 1) img.loading = 'lazy';
      pagesEl.appendChild(img);
    }
    lockY = window.scrollY; document.documentElement.classList.add('cvv-lock'); document.body.style.top = -lockY + 'px';
    box.hidden = false; requestAnimationFrame(function () { box.classList.add('on'); });
    pagesEl.scrollTop = 0; dlBtn.focus({ preventScroll: true });
  }

  function close() {
    box.classList.remove('on'); box.hidden = true;
    var html = document.documentElement, sb = html.style.scrollBehavior;
    html.classList.remove('cvv-lock'); document.body.style.top = '';
    html.style.scrollBehavior = 'auto'; window.scrollTo(0, lockY); html.style.scrollBehavior = sb;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href$=".pdf"]');
    if (!a || a.classList.contains('cvv-btn')) return;
    var file = a.getAttribute('href').split('/').pop(), cv = CVS[file];
    if (!cv) return;
    e.preventDefault(); open(file, cv);
  });
})();
