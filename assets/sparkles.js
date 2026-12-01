// Sparkler-style burst from the cursor on click: thin glowing streaks and tiny
// stars in white, silver, pale yellow and gold. Skipped on touch-only devices
// and for visitors who prefer reduced motion.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!Element.prototype.animate) return;

  var colors = ['#ffffff', '#fff8dc', '#c9ccd3', '#b4b8c0', '#fff0a8', '#ffdc6a', '#f2c44c', '#e0a93a'];
  // Warm halo keeps white and silver sparks visible on the light page
  var GLOW = 'rgba(226, 170, 50, 0.85)';
  function pick() { return colors[Math.floor(Math.random() * colors.length)]; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  // A short glowing streak flying outward, like a sparkler spark
  function streak(x, y) {
    var c = pick(), len = rand(16, 32), angle = rand(0, Math.PI * 2), dist = rand(40, 95);
    var el = document.createElement('span');
    el.className = 'spark';
    el.setAttribute('aria-hidden', 'true');
    el.style.width = len + 'px';
    el.style.background = 'linear-gradient(90deg, rgba(255,255,255,0), ' + c + ')';
    el.style.boxShadow = '0 0 3px ' + GLOW;
    document.body.appendChild(el);
    var deg = angle * 180 / Math.PI, dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist;
    el.animate([
      { transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + deg + 'deg) scaleX(0.2)', opacity: 1 },
      { transform: 'translate(' + (x + dx * 0.6) + 'px,' + (y + dy * 0.6) + 'px) rotate(' + deg + 'deg) scaleX(1)', opacity: 1, offset: 0.45 },
      { transform: 'translate(' + (x + dx) + 'px,' + (y + dy + 10) + 'px) rotate(' + deg + 'deg) scaleX(0.3)', opacity: 0 }
    ], { duration: rand(450, 750), easing: 'cubic-bezier(.15,.8,.35,1)' }).onfinish = function () { el.remove(); };
  }

  // A tiny twinkling 4-point star that drifts and flickers out
  function twinkle(x, y) {
    var c = pick(), size = rand(5, 10), angle = rand(0, Math.PI * 2), dist = rand(14, 55);
    var el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox', '0 0 10 10');
    el.setAttribute('width', size);
    el.setAttribute('height', size);
    el.setAttribute('class', 'sparkle');
    el.setAttribute('aria-hidden', 'true');
    el.style.filter = 'drop-shadow(0 0 2px ' + GLOW + ') drop-shadow(0 0 5px rgba(255, 214, 110, 0.6))';
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'M5 0l1 4 4 1-4 1-1 4-1-4-4-1 4-1z');
    p.setAttribute('fill', c);
    el.appendChild(p);
    document.body.appendChild(el);
    var x0 = x - size / 2, y0 = y - size / 2, dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist;
    el.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(0.3)', opacity: 1 },
      { transform: 'translate(' + (x0 + dx * 0.5) + 'px,' + (y0 + dy * 0.5) + 'px) scale(1.1)', opacity: 1, offset: 0.3 },
      { transform: 'translate(' + (x0 + dx * 0.7) + 'px,' + (y0 + dy * 0.7) + 'px) scale(0.6)', opacity: 0.3, offset: 0.55 },
      { transform: 'translate(' + (x0 + dx * 0.85) + 'px,' + (y0 + dy * 0.85 + 8) + 'px) scale(0.9)', opacity: 0.9, offset: 0.75 },
      { transform: 'translate(' + (x0 + dx) + 'px,' + (y0 + dy + 16) + 'px) scale(0.2)', opacity: 0 }
    ], { duration: rand(600, 950), easing: 'ease-out' }).onfinish = function () { el.remove(); };
  }

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    for (var i = 0; i < 20; i++) streak(e.clientX, e.clientY);
    for (var j = 0; j < 10; j++) twinkle(e.clientX, e.clientY);
  });
})();
