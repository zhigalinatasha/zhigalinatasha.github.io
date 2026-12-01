// Sparkles that burst from the cursor on click. Skipped on touch-only devices
// and for visitors who prefer reduced motion.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!Element.prototype.animate) return;

  var colors = ['#f2c94c', '#e0a92e', '#77609b', '#6fa566', '#55618c'];
  var STAR = 'M5 0l1.2 3.4L10 5 6.2 6.6 5 10 3.8 6.6 0 5l3.8-1.6z';

  function spark(x, y) {
    var size = 9 + Math.random() * 9;
    var el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox', '0 0 10 10');
    el.setAttribute('width', size);
    el.setAttribute('height', size);
    el.setAttribute('class', 'sparkle');
    el.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', STAR);
    p.setAttribute('fill', colors[Math.floor(Math.random() * colors.length)]);
    el.appendChild(p);
    document.body.appendChild(el);

    var angle = Math.random() * Math.PI * 2;
    var dist = 30 + Math.random() * 50;
    var dx = Math.cos(angle) * dist;
    var dy = Math.sin(angle) * dist;
    var spin = (Math.random() - 0.5) * 360;
    var x0 = x - size / 2, y0 = y - size / 2;

    el.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(0.4) rotate(0deg)', opacity: 1 },
      { transform: 'translate(' + (x0 + dx * 0.7) + 'px,' + (y0 + dy * 0.7) + 'px) scale(1) rotate(' + spin / 2 + 'deg)', opacity: 1, offset: 0.5 },
      { transform: 'translate(' + (x0 + dx) + 'px,' + (y0 + dy + 25) + 'px) scale(0.6) rotate(' + spin + 'deg)', opacity: 0 }
    ], { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = function () { el.remove(); };
  }

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    for (var i = 0; i < 12; i++) spark(e.clientX, e.clientY);
  });
})();
