// "Magic wand" click effect: a short arc of glitter appears from the cursor
// one sparkle after another, like the trail left by a wand's swish. Each
// sparkle twinkles, then slowly drifts down and fades. White, silver and gold.
// Skipped on touch-only devices and for visitors who prefer reduced motion.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!Element.prototype.animate) return;

  var colors = ['#ffffff', '#fff8e6', '#e6e8ee', '#cfd3db', '#ffe9a8', '#f5d27a', '#e8bd5a'];
  var GLOW = 'rgba(240, 200, 110, 0.9)';
  var STAR = 'M5 0C5.4 3.2 6.8 4.6 10 5 6.8 5.4 5.4 6.8 5 10 4.6 6.8 3.2 5.4 0 5 3.2 4.6 4.6 3.2 5 0z';
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick() { return colors[Math.floor(Math.random() * colors.length)]; }

  function glint(x, y, delay, big) {
    var size = big ? rand(9, 14) : rand(4, 8);
    var c = pick();
    var el;
    if (big) {
      el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('viewBox', '0 0 10 10');
      el.setAttribute('width', size);
      el.setAttribute('height', size);
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', STAR);
      p.setAttribute('fill', c);
      el.appendChild(p);
      el.setAttribute('class', 'sparkle');
      el.style.filter = 'drop-shadow(0 0 2px ' + GLOW + ') drop-shadow(0 0 5px rgba(255, 236, 190, 0.7))';
    } else {
      el = document.createElement('span');
      el.className = 'wand-dot';
      el.style.width = el.style.height = size + 'px';
      el.style.background = 'radial-gradient(circle, #fff 0%, ' + c + ' 45%, rgba(255,255,255,0) 72%)';
      el.style.boxShadow = '0 0 ' + size + 'px ' + (size / 3) + 'px rgba(245, 215, 140, 0.55)';
    }
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);

    var x0 = x - size / 2, y0 = y - size / 2;
    var fall = rand(28, 60), drift = rand(-10, 10), spin = big ? rand(-40, 40) : 0;
    var dur = rand(1200, 1800);
    el.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(0) rotate(0deg)', opacity: 0 },
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(1.15) rotate(' + spin * 0.2 + 'deg)', opacity: 1, offset: 0.12 },
      { transform: 'translate(' + (x0 + drift * 0.3) + 'px,' + (y0 + fall * 0.25) + 'px) scale(0.75) rotate(' + spin * 0.45 + 'deg)', opacity: 0.8, offset: 0.35 },
      { transform: 'translate(' + (x0 + drift * 0.6) + 'px,' + (y0 + fall * 0.55) + 'px) scale(1) rotate(' + spin * 0.7 + 'deg)', opacity: 0.95, offset: 0.6 },
      { transform: 'translate(' + (x0 + drift) + 'px,' + (y0 + fall) + 'px) scale(0.2) rotate(' + spin + 'deg)', opacity: 0 }
    ], { duration: dur, delay: delay, easing: 'cubic-bezier(.25,.6,.35,1)', fill: 'backwards' }).onfinish = function () { el.remove(); };
  }

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    var x = e.clientX, y = e.clientY;
    // a gentle arc trailing away from the cursor, like the end of a swish
    var dir = Math.random() < 0.5 ? -1 : 1;
    var len = rand(70, 105), lift = rand(18, 32);
    var steps = 14;
    for (var i = 0; i < steps; i++) {
      var t = i / (steps - 1);
      var px = x + dir * len * t;
      var py = y - Math.sin(t * Math.PI) * lift + t * 12;
      var spread = 4 + t * 10;
      glint(px + rand(-spread, spread), py + rand(-spread, spread), t * 220, i % 3 === 0);
      if (i % 2 === 0) glint(px + rand(-spread, spread), py + rand(-spread, spread), t * 220 + 60, false);
    }
    glint(x, y, 0, true);
  });
})();
