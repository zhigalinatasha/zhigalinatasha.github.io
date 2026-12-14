// "Stardust" cursor effect.
// Trail: while the mouse moves, tiny four-point stars appear behind the cursor
// and twinkle in place before fading. Click: a few stars flare up and drift
// outward from the click point, twinkling as they go. White, silver and pale
// gold with a soft golden halo. Mouse/pen only; off for reduced motion.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!Element.prototype.animate) return;

  var colors = ['#ffffff', '#fffaf0', '#e9ecf2', '#d6dae2', '#f8e7b4', '#f1d68e', '#e8c672'];
  var HALO = 'drop-shadow(0 0 1px rgba(190, 150, 70, 0.75)) drop-shadow(0 0 4px rgba(230, 195, 110, 0.6))';
  var STAR = 'M5 0C5.3 3.4 6.6 4.7 10 5 6.6 5.3 5.3 6.6 5 10 4.7 6.6 3.4 5.3 0 5 3.4 4.7 4.7 3.4 5 0z';
  var TRAIL_STEP = 14;   // px of mouse travel per trail star
  var MAX_LIVE = 120;    // cap on simultaneous stars
  var live = 0;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick() { return colors[Math.floor(Math.random() * colors.length)]; }
  function tr(x, y, s, r) { return 'translate(' + x + 'px,' + y + 'px) scale(' + s + ') rotate(' + r + 'deg)'; }

  function makeStar(size) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox', '0 0 10 10');
    el.setAttribute('width', size);
    el.setAttribute('height', size);
    el.setAttribute('class', 'stardust');
    el.setAttribute('aria-hidden', 'true');
    el.style.filter = HALO;
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', STAR);
    p.setAttribute('fill', pick());
    el.appendChild(p);
    return el;
  }

  // Twinkle: alternate flare / dim while moving by (dx, dy)
  function twinkle(x, y, dx, dy, flicks, rot) {
    var f = [{ transform: tr(x, y, 0, 0), opacity: 0 }];
    for (var i = 1; i <= flicks; i++) {
      var t = i / (flicks + 1), on = i % 2 === 1;
      f.push({ transform: tr(x + dx * t, y + dy * t, on ? 1 : 0.45, rot * t), opacity: on ? 1 : 0.3, offset: t });
    }
    f.push({ transform: tr(x + dx, y + dy, 0.1, rot), opacity: 0 });
    return f;
  }

  // Page-sized layer: stars are placed in page coordinates so they scroll
  // together with the content; overflow is clipped so they never extend the page.
  var layer = document.createElement('div');
  layer.className = 'stardust-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  function sizeLayer() { layer.style.height = document.documentElement.scrollHeight + 'px'; }
  sizeLayer();
  window.addEventListener('load', sizeLayer);
  window.addEventListener('resize', sizeLayer);
  if ('ResizeObserver' in window) new ResizeObserver(sizeLayer).observe(document.body);

  function play(el, frames, opts) {
    live++;
    layer.appendChild(el);
    var a = el.animate(frames, opts);
    a.onfinish = a.oncancel = function () { el.remove(); live--; };
  }

  function trailStar(x, y) {
    var s = rand(4, 7), el = makeStar(s);
    play(el, twinkle(x - s / 2 + rand(-6, 6), y - s / 2 + rand(-6, 6), rand(-3, 3), rand(-2, 4), 3, rand(-40, 40)),
      { duration: rand(900, 1500), easing: 'ease-in-out' });
  }

  function clickStars(x, y) {
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2 + rand(-0.2, 0.2), s = rand(6, 10), el = makeStar(s);
      play(el, twinkle(x - s / 2 + Math.cos(a) * 10, y - s / 2 + Math.sin(a) * 10,
        Math.cos(a) * rand(38, 56), Math.sin(a) * rand(38, 56), 4, rand(-30, 30)),
        { duration: rand(1400, 1900), delay: rand(80, 260), easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' });
    }
  }

  // Last known cursor position in viewport coordinates
  var cx = null, cy = null, px = null, py = null, acc = 0, lastScroll = window.scrollY;

  function spawnAlong(dist, x, y) {
    acc += dist;
    while (acc >= TRAIL_STEP && live < MAX_LIVE) { trailStar(x, y); acc -= TRAIL_STEP; }
    if (acc > TRAIL_STEP * 4) acc = 0;
  }

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    cx = e.clientX; cy = e.clientY;
    var x = e.pageX, y = e.pageY;
    if (px === null) { px = x; py = y; return; }
    spawnAlong(Math.hypot(x - px, y - py), x, y);
    px = x; py = y;
  });
  document.documentElement.addEventListener('pointerleave', function () { cx = cy = px = py = null; });

  // Scrolling moves the page under a still cursor: leave stars along that path too
  window.addEventListener('scroll', function () {
    var sy = window.scrollY, d = Math.abs(sy - lastScroll);
    lastScroll = sy;
    if (cx === null) return;
    var x = cx + window.scrollX, y = cy + sy;
    spawnAlong(d, x, y);
    px = x; py = y;
  }, { passive: true });

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    clickStars(e.pageX, e.pageY);
  });
})();
