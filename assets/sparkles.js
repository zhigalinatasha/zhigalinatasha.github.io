// Fairy-tale shimmer on click (think animated-princess magic): tiny four-point
// glints float gently out of the cursor, then settle slowly downward while they
// keep twinkling - flaring, fading, turning - for 3-4 seconds. Soft white,
// silver and pale gold with a quiet glow. No streaks, no sudden burst.
// Skipped on touch-only devices and for visitors who prefer reduced motion.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!Element.prototype.animate) return;

  var colors = ['#ffffff', '#fffaf0', '#e9ecf2', '#d6dae2', '#f8e7b4', '#f1d68e', '#e8c672'];
  var STAR = 'M5 0C5.3 3.4 6.6 4.7 10 5 6.6 5.3 5.3 6.6 5 10 4.7 6.6 3.4 5.3 0 5 3.4 4.7 4.7 3.4 5 0z';
  function pick() { return colors[Math.floor(Math.random() * colors.length)]; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function tr(x, y, s, r) { return 'translate(' + x + 'px,' + y + 'px) scale(' + s + ') rotate(' + r + 'deg)'; }

  function glint(x, y, delay) {
    var size = rand(6, 13), c = pick();
    var el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox', '0 0 10 10');
    el.setAttribute('width', size);
    el.setAttribute('height', size);
    el.setAttribute('class', 'sparkle');
    el.setAttribute('aria-hidden', 'true');
    el.style.filter = 'drop-shadow(0 0 1px rgba(190, 150, 70, 0.75)) drop-shadow(0 0 4px rgba(230, 195, 110, 0.6))';
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', STAR);
    p.setAttribute('fill', c);
    el.appendChild(p);
    document.body.appendChild(el);

    var a = rand(0, Math.PI * 2), d = rand(8, 42);
    var x0 = x - size / 2, y0 = y - size / 2;
    var x1 = x0 + Math.cos(a) * d, y1 = y0 + Math.sin(a) * d * 0.7;
    var fall = rand(40, 95), sway = rand(-16, 16), r = rand(-25, 25);
    // twinkle: alternating flare / dim while drifting down
    var frames = [
      { transform: tr(x0, y0, 0, 0), opacity: 0 },
      { transform: tr(x1, y1, 1.15, r * 0.2), opacity: 1, offset: 0.1 },
      { transform: tr(x1 + sway * 0.15, y1 + fall * 0.12, 0.45, r * 0.35), opacity: 0.35, offset: 0.2 },
      { transform: tr(x1 + sway * 0.3, y1 + fall * 0.25, 1.1, r * 0.5), opacity: 0.95, offset: 0.32 },
      { transform: tr(x1 + sway * 0.45, y1 + fall * 0.38, 0.5, r * 0.6), opacity: 0.3, offset: 0.44 },
      { transform: tr(x1 + sway * 0.6, y1 + fall * 0.52, 1, r * 0.7), opacity: 0.9, offset: 0.56 },
      { transform: tr(x1 + sway * 0.75, y1 + fall * 0.66, 0.4, r * 0.8), opacity: 0.25, offset: 0.68 },
      { transform: tr(x1 + sway * 0.88, y1 + fall * 0.8, 0.85, r * 0.9), opacity: 0.75, offset: 0.8 },
      { transform: tr(x1 + sway, y1 + fall, 0.1, r), opacity: 0 }
    ];
    el.animate(frames, { duration: rand(3000, 4000), delay: delay, easing: 'ease-in-out', fill: 'backwards' })
      .onfinish = function () { el.remove(); };
  }

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    for (var i = 0; i < 18; i++) glint(e.clientX, e.clientY, rand(0, 450));
  });
})();
