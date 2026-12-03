// Hobby photo carousels: photos cross-fade on their own from page load.
// Each carousel starts at a different moment so they never change together
// and pauses while off screen; a tap/click/Enter shows the next photo.
// Visitors who prefer reduced motion get no autoplay, only tap/click.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INTERVAL = 3500;
  document.querySelectorAll('.tile-carousel').forEach(function (tile, idx) {
    var imgs = tile.querySelectorAll('.carousel-frame img');
    var dots = tile.querySelectorAll('.carousel-dots li');
    var i = 0, timer = null, startTimer = null, visible = true;
    function show(n) {
      i = (n + imgs.length) % imgs.length;
      imgs.forEach(function (im, k) { im.classList.toggle('is-active', k === i); });
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
    }
    function play() {
      if (reduce || timer || startTimer) return;
      startTimer = setTimeout(function () {
        startTimer = null;
        show(i + 1);
        timer = setInterval(function () { show(i + 1); }, INTERVAL);
      }, 1200 + idx * 1100);
    }
    function pause() { clearTimeout(startTimer); startTimer = null; clearInterval(timer); timer = null; }
    function next() { pause(); show(i + 1); if (visible) play(); }
    tile.addEventListener('click', next);
    tile.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        visible ? play() : pause();
      }, { threshold: 0.1 }).observe(tile);
    } else { play(); }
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
    if (tile.dataset.ratio) return +tile.dataset.ratio;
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
