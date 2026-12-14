// Case-study image viewer: click (or Enter on a focused figure) any image in
// the case body to see it at its original size in an overlay. Large images
// are scaled down to fit the window; click the image to toggle full size
// (then scroll to pan). Close with the × button, a click on the backdrop or Esc.
(function () {
  var body = document.querySelector('.case-body');
  var mosaic = document.querySelector('.mosaic');
  if ((!body && !mosaic) || typeof HTMLDialogElement !== 'function') return;

  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', 'Image viewer');
  dlg.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close">×</button>' +
    '<div class="lightbox-stage"><img alt=""></div><p class="lightbox-caption"></p>';
  document.body.appendChild(dlg);
  var img = dlg.querySelector('img');
  var cap = dlg.querySelector('.lightbox-caption');
  var stage = dlg.querySelector('.lightbox-stage');

  function open(src, alt, caption) {
    img.src = src;
    img.alt = alt || '';
    cap.textContent = caption || '';
    cap.hidden = !caption;
    stage.classList.remove('is-full');
    dlg.showModal();
  }

  // Homepage photo grid: clicking a tile opens the photo currently shown in it
  if (mosaic) {
    mosaic.querySelectorAll('.tile').forEach(function (tile) {
      tile.classList.add('zoomable');
      function current() { return tile.querySelector('.carousel-frame img.is-active') || tile.querySelector('img'); }
      function show() {
        var el = current(), fc = tile.querySelector('figcaption');
        open(el.currentSrc || el.src, el.alt, fc ? fc.textContent.trim() : '');
      }
      tile.addEventListener('click', show);
      tile.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); show(); } });
    });
  }

  if (body) body.querySelectorAll('img').forEach(function (el) {
    if (el.closest('[data-feed-demo], [data-flow]')) return; // frames of an animation, not a picture
    el.classList.add('zoomable');
    var fig = el.closest('figure');
    var caption = fig && fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent.trim() : '';
    el.addEventListener('click', function () { open(el.currentSrc || el.src, el.alt, caption); });
    if (fig && fig.hasAttribute('tabindex')) {
      fig.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); open(el.currentSrc || el.src, el.alt, caption); }
      });
    } else if (!fig || !fig.hasAttribute('tabindex')) {
      el.tabIndex = 0;
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); open(el.currentSrc || el.src, el.alt, caption); }
      });
    }
  });

  img.addEventListener('click', function () {
    if (img.naturalWidth > img.clientWidth + 1 || img.naturalHeight > img.clientHeight + 1 || stage.classList.contains('is-full')) {
      stage.classList.toggle('is-full');
    }
  });
  dlg.querySelector('.lightbox-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target === stage) dlg.close(); });
})();
