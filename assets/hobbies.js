// Hover carousel for hobby tiles: cycles photos while the pointer is over the
// tile (or it has keyboard focus) and returns to the cover photo afterwards.
// On touch screens a tap shows the next photo.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.tile-carousel').forEach(function (tile) {
    var imgs = tile.querySelectorAll('.carousel-frame img');
    var dots = tile.querySelectorAll('.carousel-dots li');
    var i = 0, timer = null;
    function show(n) {
      i = (n + imgs.length) % imgs.length;
      imgs.forEach(function (im, k) { im.classList.toggle('is-active', k === i); });
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
    }
    function start() {
      if (timer) return;
      show(i + 1);
      timer = setInterval(function () { show(i + 1); }, reduce ? 2200 : 1300);
    }
    function stop() { clearInterval(timer); timer = null; show(0); }
    tile.addEventListener('mouseenter', start);
    tile.addEventListener('mouseleave', stop);
    tile.addEventListener('focus', start);
    tile.addEventListener('blur', stop);
    tile.addEventListener('click', function (e) {
      if (e.pointerType === 'touch' || !window.matchMedia('(hover: hover)').matches) show(i + 1);
    });
  });
})();

// Masonry grid: landscape tiles span two columns; each tile's row span is
// computed from its photo's proportions so nothing is cropped and gaps are
// filled densely. Without this script the CSS column layout is used.
(function () {
  var grid = document.querySelector('.mosaic');
  if (!grid) return;
  var ROW = 4;
  function ratio(tile) {
    if (tile.classList.contains('tile-carousel')) return 2 / 3;
    var img = tile.querySelector('img');
    return (+img.getAttribute('height')) / (+img.getAttribute('width'));
  }
  function layout() {
    grid.classList.add('js-masonry');
    var cs = getComputedStyle(grid);
    var cols = cs.gridTemplateColumns.split(' ').length;
    var gap = parseFloat(cs.columnGap) || 16;
    var colW = (grid.clientWidth - gap * (cols - 1)) / cols;
    grid.querySelectorAll('.tile').forEach(function (t) {
      var span = t.classList.contains('wide') ? Math.min(2, cols) : 1;
      var w = colW * span + gap * (span - 1);
      t.style.gridColumn = 'span ' + span;
      t.style.gridRowEnd = 'span ' + Math.round((w * ratio(t) + gap) / ROW);
    });
  }
  layout();
  var raf;
  window.addEventListener('resize', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); });
})();

// Scale Selected Work cards so two of them (plus a 40px gap) fill the row.
(function () {
  var cards = document.querySelector('.cards');
  if (!cards) return;
  var DESIGN = 550, GAP = 40;
  function fit() {
    if (!window.matchMedia('(min-width: 1141px)').matches) { cards.style.removeProperty('--card-zoom'); return; }
    var z = ((cards.clientWidth - GAP) / 2) / DESIGN;
    cards.style.setProperty('--card-zoom', Math.max(1, Math.min(1.2, z)).toFixed(4));
  }
  fit();
  var raf;
  window.addEventListener('resize', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });
})();
