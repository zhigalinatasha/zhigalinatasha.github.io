// Gentle "magic dust" on click: a soft ring of light blooms from the cursor
// while blurred glowing motes and a few tiny stars float upward, sway and
// melt away. Skipped on touch-only devices and for reduced motion.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!Element.prototype.animate) return;

  // warm pastel palette: cream, honey, blush, lilac, pearl
  var colors = ['255, 247, 224', '255, 226, 160', '255, 205, 222', '226, 212, 255', '255, 255, 255', '246, 230, 180'];
  function pick() { return colors[Math.floor(Math.random() * colors.length)]; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function add(el) { el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); return el; }
  var SOFT = 'cubic-bezier(.22,.61,.36,1)';

  function ring(x, y) {
    var el = add(document.createElement('span'));
    el.className = 'magic-ring';
    el.animate([
      { transform: 'translate(' + (x - 40) + 'px,' + (y - 40) + 'px) scale(0.15)', opacity: 0.7 },
      { transform: 'translate(' + (x - 40) + 'px,' + (y - 40) + 'px) scale(1.3)', opacity: 0 }
    ], { duration: 900, easing: SOFT }).onfinish = function () { el.remove(); };
  }

  function mote(x, y) {
    var c = pick(), size = rand(5, 11);
    var el = add(document.createElement('span'));
    el.className = 'magic-mote';
    el.style.width = el.style.height = size + 'px';
    el.style.background = 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(' + c + ',0.9) 45%, rgba(' + c + ',0) 72%)';
    el.style.boxShadow = '0 0 ' + (size * 1.6) + 'px ' + (size * 0.4) + 'px rgba(' + c + ',0.75)';
    var a = rand(0, Math.PI * 2), r = rand(6, 26);
    var x0 = x - size / 2, y0 = y - size / 2;
    var x1 = x0 + Math.cos(a) * r, y1 = y0 + Math.sin(a) * r * 0.6;
    var rise = rand(45, 95), sway = rand(-18, 18);
    el.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(0.3)', opacity: 0 },
      { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(1)', opacity: 1, offset: 0.18 },
      { transform: 'translate(' + (x1 + sway) + 'px,' + (y1 - rise * 0.55) + 'px) scale(0.9)', opacity: 0.85, offset: 0.55 },
      { transform: 'translate(' + (x1 - sway * 0.5) + 'px,' + (y1 - rise) + 'px) scale(0.5)', opacity: 0 }
    ], { duration: rand(1300, 2000), easing: SOFT }).onfinish = function () { el.remove(); };
  }

  function star(x, y) {
    var c = pick(), size = rand(8, 12);
    var el = add(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
    el.setAttribute('viewBox', '0 0 10 10');
    el.setAttribute('width', size);
    el.setAttribute('height', size);
    el.setAttribute('class', 'sparkle');
    el.style.filter = 'drop-shadow(0 0 3px rgba(' + c + ',0.9))';
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'M5 0C5.4 3.2 6.8 4.6 10 5 6.8 5.4 5.4 6.8 5 10 4.6 6.8 3.2 5.4 0 5 3.2 4.6 4.6 3.2 5 0z');
    p.setAttribute('fill', 'rgb(' + c + ')');
    el.appendChild(p);
    var a = rand(0, Math.PI * 2), r = rand(14, 34);
    var x0 = x - size / 2 + Math.cos(a) * r, y0 = y - size / 2 + Math.sin(a) * r * 0.7;
    var rise = rand(25, 55), spin = rand(-50, 50);
    el.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(0) rotate(0deg)', opacity: 0 },
      { transform: 'translate(' + x0 + 'px,' + (y0 - rise * 0.3) + 'px) scale(1) rotate(' + spin / 2 + 'deg)', opacity: 1, offset: 0.3 },
      { transform: 'translate(' + x0 + 'px,' + (y0 - rise * 0.6) + 'px) scale(0.7) rotate(' + spin * 0.7 + 'deg)', opacity: 0.6, offset: 0.6 },
      { transform: 'translate(' + x0 + 'px,' + (y0 - rise) + 'px) scale(0) rotate(' + spin + 'deg)', opacity: 0 }
    ], { duration: rand(1200, 1700), easing: SOFT }).onfinish = function () { el.remove(); };
  }

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    var x = e.clientX, y = e.clientY;
    ring(x, y);
    for (var i = 0; i < 12; i++) mote(x, y);
    for (var j = 0; j < 4; j++) star(x, y);
  });
})();
