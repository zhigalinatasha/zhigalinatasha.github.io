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
