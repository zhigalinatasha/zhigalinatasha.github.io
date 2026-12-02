// Click effect: sparks burst from the cursor towards the edges (like the
// earlier sparkler), but slower; then they drift down as if falling under
// their own weight, twinkling on and off before they go out.
// White, silver, pale yellow and gold. Skipped on touch-only devices and for
// visitors who prefer reduced motion.
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!Element.prototype.animate) return;

  var colors = ['#ffffff', '#fff8dc', '#c9ccd3', '#b4b8c0', '#fff0a8', '#ffdc6a', '#f2c44c', '#e0a93a'];
  // Warm halo keeps white and silver sparks visible on the light page
  var GLOW = 'rgba(226, 170, 50, 0.85)';
  function pick() { return colors[Math.floor(Math.random() * colors.length)]; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function t(x, y, extra) { return 'translate(' + x + 'px,' + y + 'px)' + (extra || ''); }

  // Glowing streak flying outward, slower, bending down at the end
  function streak(x, y) {
    var c = pick(), len = rand(14, 28), angle = rand(0, Math.PI * 2), dist = rand(40, 90);
    var el = document.createElement('span');
    el.className = 'spark';
    el.setAttribute('aria-hidden', 'true');
    el.style.width = len + 'px';
    el.style.background = 'linear-gradient(90deg, rgba(255,255,255,0), ' + c + ')';
    el.style.boxShadow = '0 0 3px ' + GLOW;
    document.body.appendChild(el);
    var deg = angle * 180 / Math.PI, dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist;
    var down = deg + (Math.cos(angle) >= 0 ? 25 : -25); // tip curves downward
    el.animate([
      { transform: t(x, y, ' rotate(' + deg + 'deg) scaleX(0.2)'), opacity: 1 },
      { transform: t(x + dx * 0.6, y + dy * 0.6, ' rotate(' + deg + 'deg) scaleX(1)'), opacity: 1, offset: 0.4 },
      { transform: t(x + dx * 0.9, y + dy * 0.9 + 14, ' rotate(' + down + 'deg) scaleX(0.6)'), opacity: 0.7, offset: 0.75 },
      { transform: t(x + dx, y + dy + 34, ' rotate(' + down + 'deg) scaleX(0.2)'), opacity: 0 }
    ], { duration: rand(900, 1300), easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = function () { el.remove(); };
  }

  // Ember / tiny star: bursts out, then falls slowly and flickers
  function ember(x, y, asStar) {
    var c = pick(), size = asStar ? rand(8, 12) : rand(4, 7);
    var el;
    if (asStar) {
      el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('viewBox', '0 0 10 10');
      el.setAttribute('width', size);
      el.setAttribute('height', size);
      el.setAttribute('class', 'sparkle');
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', 'M5 0l1 4 4 1-4 1-1 4-1-4-4-1 4-1z');
      p.setAttribute('fill', c);
      el.appendChild(p);
      el.style.filter = 'drop-shadow(0 0 2px ' + GLOW + ') drop-shadow(0 0 5px rgba(255, 214, 110, 0.6))';
    } else {
      el = document.createElement('span');
      el.className = 'ember';
      el.style.width = el.style.height = size + 'px';
      el.style.background = c;
      el.style.boxShadow = '0 0 5px 2px ' + GLOW;
    }
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);

    var angle = rand(0, Math.PI * 2), dist = rand(25, 80);
    var x0 = x - size / 2, y0 = y - size / 2;
    var bx = x0 + Math.cos(angle) * dist, by = y0 + Math.sin(angle) * dist * 0.85;
    var fall = rand(60, 130), sway = rand(-14, 14);
    el.animate([
      { transform: t(x0, y0, ' scale(0.3)'), opacity: 1 },
      { transform: t(bx, by, ' scale(1)'), opacity: 1, offset: 0.22 },
      { transform: t(bx + sway * 0.4, by + fall * 0.2, ' scale(0.8)'), opacity: 0.5, offset: 0.34 },
      { transform: t(bx + sway * 0.7, by + fall * 0.4, ' scale(1)'), opacity: 1, offset: 0.46 },
      { transform: t(bx + sway * 0.9, by + fall * 0.58, ' scale(0.7)'), opacity: 0.5, offset: 0.6 },
      { transform: t(bx + sway, by + fall * 0.75, ' scale(0.9)'), opacity: 0.9, offset: 0.74 },
      { transform: t(bx + sway * 0.8, by + fall * 0.9, ' scale(0.5)'), opacity: 0.55, offset: 0.88 },
      { transform: t(bx + sway * 0.6, by + fall, ' scale(0.2)'), opacity: 0 }
    ], { duration: rand(1800, 2600), easing: 'cubic-bezier(.25,.5,.4,1)' }).onfinish = function () { el.remove(); };
  }

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    var x = e.clientX, y = e.clientY;
    for (var i = 0; i < 14; i++) streak(x, y);
    for (var j = 0; j < 14; j++) ember(x, y, false);
    for (var k = 0; k < 8; k++) ember(x, y, true);
  });
})();
