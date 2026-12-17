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
    tile.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next(); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        visible ? play() : pause();
      }, { threshold: 0.1 }).observe(tile);
    } else { play(); }
  });
})();

// Gap-free photo grid. Tiles are packed into columns (4 on desktop, 3 on
// tablets, 2 on phones); landscape tiles span two columns. For each column
// count we try many orders (tiles marked data-pin keep their place at the top) and keep the one that
// needs the least adjustment; then the remaining small holes and the uneven
// bottom are closed by making the tile above slightly taller (its photo is
// cropped a little with object-fit: cover). Result: no empty spots and a flat
// bottom edge on every screen. Without JavaScript the CSS column layout is used.
(function () {
  var grid = document.querySelector('.mosaic');
  if (!grid) return;
  var tiles = [].slice.call(grid.querySelectorAll('.tile'));
  var cache = {};

  function ratio(t) {
    if (t.dataset.ratio) return +t.dataset.ratio;
    var img = t.querySelector('img');
    return (+img.getAttribute('height')) / (+img.getAttribute('width'));
  }
  function colsFor(w) { return w >= 1000 ? 4 : w >= 640 ? 3 : 2; }

  // deterministic pseudo-random numbers so the layout is stable for a width
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

  function pack(order, cols, colW, gap) {
    var h = [], last = [], i, k, placed = [], holes = 0;
    for (k = 0; k < cols; k++) { h[k] = 0; last[k] = -1; }
    for (i = 0; i < order.length; i++) {
      var t = order[i], span = t.wide ? Math.min(2, cols) : 1;
      var best = 0, bestTop = Infinity;
      for (var c = 0; c + span <= cols; c++) {
        var top = 0; for (k = c; k < c + span; k++) top = Math.max(top, h[k]);
        if (top < bestTop - 0.5) { bestTop = top; best = c; }
      }
      var w = colW * span + gap * (span - 1);
      var item = { t: t, col: best, span: span, top: bestTop, w: w, hNat: w * t.r * (t.f || 1), ext: 0, below: [] };
      for (k = best; k < best + span; k++) {
        if (last[k] >= 0) placed[last[k]].below.push({ k: k, gapPx: bestTop - h[k] });
        else if (bestTop > 0.5) holes += 1000 + bestTop;   // empty space at the top of a column
        last[k] = i;
      }
      placed.push(item);
      for (k = best; k < best + span; k++) h[k] = bestTop + item.hNat + gap;
    }
    var H = Math.max.apply(null, h);
    for (k = 0; k < cols; k++) if (last[k] >= 0) placed[last[k]].below.push({ k: k, gapPx: H - h[k] });
    // each tile grows by the hole beneath it; a wide tile needs the same hole in both columns
    var cost = holes;
    order.forEach(function (t) { if (t.f && t.f < 1) cost += (1 - t.f) * 0.4; });  // cropping the flexible tile from the top is cheap
    placed.forEach(function (it) {
      var need = {};
      it.below.forEach(function (b) { need[b.k] = Math.max(need[b.k] || 0, b.gapPx); });
      var vals = Object.keys(need).map(function (k) { return need[k]; });
      for (var c = it.col; c < it.col + it.span; c++) if (!(c in need)) vals.push(0);
      var mx = Math.max.apply(null, vals.concat([0])), mn = Math.min.apply(null, vals.concat([mx]));
      if (it.span > 1 && mx - mn > 1) cost += 1000 + (mx - mn);   // cannot close unequal holes under a wide tile
      it.ext = it.span > 1 ? mn : mx;
      var f = it.ext / it.hNat;
      cost += f + (f > 0.18 ? (f - 0.18) * 20 : 0);
    });
    return { placed: placed, H: H, cost: cost };
  }

  function layout() {
    var cs = getComputedStyle(grid);
    var gap = window.innerWidth < 900 ? 10 : 16;
    var width = grid.clientWidth;
    var cols = colsFor(width);
    var colW = (width - gap * (cols - 1)) / cols;
    var items = tiles.map(function (t) { return { el: t, r: ratio(t), wide: t.classList.contains('wide') }; });
    var key = cols;
    var order = cache[key];
    var flexItem = items.filter(function (x) { return x.el.dataset.flex; })[0];
    if (order && flexItem) flexItem.f = cache['f' + key];
    if (!order) {
      var pinned = items.filter(function (x) { return x.el.hasAttribute('data-pin'); }).sort(function (a, b) { return a.el.dataset.pin - b.el.dataset.pin; });
      var rand = rng(cols * 7919), bestRes = null, base = items.filter(function (x) { return !x.el.hasAttribute('data-pin'); });
      for (var n = 0; n < 4000; n++) {
        var cand = base.slice();
        if (n > 0) for (var i = cand.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), tmp = cand[i]; cand[i] = cand[j]; cand[j] = tmp; }
        var res = pack(pinned.concat(cand), cols, colW, gap);
        if (!bestRes || res.cost < bestRes.cost) { bestRes = res; order = pinned.concat(cand).map(function (x) { return x.el; }); }
      }
      // swap tiles marked with the same data-swap value, then re-balance the
      // other free tiles (and the top crop of the data-flex tile) around them
      var pairs = {};
      order.forEach(function (el, i) { var g = el.dataset.swap; if (g) (pairs[g] = pairs[g] || []).push(i); });
      Object.keys(pairs).forEach(function (g) { var ix = pairs[g]; if (ix.length === 2) { var t = order[ix[0]]; order[ix[0]] = order[ix[1]]; order[ix[1]] = t; } });
      var byEl0 = new Map(items.map(function (x) { return [x.el, x]; }));
      var flex = items.filter(function (x) { return x.el.dataset.flex; })[0];
      var free = []; order.forEach(function (el, i) { if (!el.hasAttribute('data-pin') && !el.dataset.swap) free.push(i); });
      var fs = [1, 0.92, 0.85, 0.78, 0.7, 0.62];
      var curF = 1;
      function costOf(ord, f) { if (flex) flex.f = f; return pack(ord.map(function (el) { return byEl0.get(el); }), cols, colW, gap).cost; }
      var cur = costOf(order, curF);
      for (var it2 = 0; it2 < 3000; it2++) {
        var trial = order.slice(), tf = curF;
        if (rand() < 0.2 || free.length < 2) tf = fs[Math.floor(rand() * fs.length)];
        else { var a = free[Math.floor(rand() * free.length)], b2 = free[Math.floor(rand() * free.length)], tt = trial[a]; trial[a] = trial[b2]; trial[b2] = tt; }
        var c2 = costOf(trial, tf);
        if (c2 < cur) { cur = c2; order = trial; curF = tf; }
      }
      if (flex) flex.f = curF;
      cache['f' + key] = curF;
      cache[key] = order;
    }
    var byEl = new Map(items.map(function (x) { return [x.el, x]; }));
    var res = pack(order.map(function (el) { return byEl.get(el); }), cols, colW, gap);
    // data-stack-swap: two tiles stacked right on top of each other in one
    // column trade places; their heights stay, so the column keeps its length
    var stacks = {};
    res.placed.forEach(function (it) { var g = it.t.el.dataset.stackSwap; if (g) (stacks[g] = stacks[g] || []).push(it); });
    Object.keys(stacks).forEach(function (g) {
      var pr = stacks[g];
      if (pr.length !== 2 || pr[0].col !== pr[1].col || pr[0].w !== pr[1].w) return;
      pr.sort(function (a, b) { return a.top - b.top; });
      var up = pr[0], low = pr[1], upH = up.hNat + up.ext;
      if (Math.abs(up.top + upH + gap - low.top) > 1) return;   // only direct neighbours
      var top = up.top;
      low.top = top;
      up.top = top + low.hNat + low.ext + gap;
    });
    grid.classList.add('js-packed');
    res.placed.forEach(function (it) {
      var s = it.t.el.style;
      s.left = (it.col * (colW + gap)) + 'px';
      s.top = it.top + 'px';
      s.width = it.w + 'px';
      s.height = (it.hNat + it.ext) + 'px';
    });
    grid.style.height = (res.H - gap) + 'px';
    // collapsed preview: the first row of photos plus a peek at the second
    var firstBottom = 0;
    res.placed.forEach(function (it) { if (it.top < 1) firstBottom = Math.max(firstBottom, it.top + it.hNat + it.ext); });
    if (grid.parentElement) grid.parentElement.style.setProperty('--collapsed-h', Math.round(firstBottom + gap + colW * 0.42) + 'px');
  }

  layout();
  var raf, lastW = grid.clientWidth;
  window.addEventListener('resize', function () {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () { if (grid.clientWidth !== lastW) { lastW = grid.clientWidth; layout(); } });
  });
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

// Badge keychains: jiggle on tap (touch screens have no hover)
(function () {
  var badge = document.querySelector('.badge');
  if (!badge) return;
  badge.addEventListener('click', function () {
    badge.classList.remove('jiggle');
    void badge.offsetWidth;
    badge.classList.add('jiggle');
  });
  badge.addEventListener('animationend', function (e) {
    if (e.target.classList.contains('badge-flower')) badge.classList.remove('jiggle');
  });
})();

// "See more" for the hobby photos: the first row and a peek at the second,
// the rest opens on click
(function () {
  var wrap = document.querySelector('.mosaic-wrap');
  if (!wrap) return;
  var btn = wrap.parentElement.querySelector('.mosaic-more');
  var label = btn.querySelector('.mosaic-more-label');
  btn.addEventListener('click', function () {
    var opening = !wrap.classList.contains('is-open');
    if (opening) {
      wrap.style.maxHeight = wrap.scrollHeight + 'px';
      wrap.addEventListener('transitionend', function done(e) { if (e.propertyName === 'max-height') { wrap.style.maxHeight = 'none'; wrap.removeEventListener('transitionend', done); } });
    } else {
      wrap.style.maxHeight = wrap.scrollHeight + 'px';
      void wrap.offsetHeight;
      wrap.style.maxHeight = '';
    }
    var open = wrap.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    label.textContent = open ? 'Show less' : 'See more';
    if (!open) {
      var top = wrap.getBoundingClientRect().top + window.scrollY - 120;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
    }
  });
})();

// Header: highlight the section you are looking at (Work, About, Contact)
(function () {
  var links = [].slice.call(document.querySelectorAll('.site-header .nav a'));
  if (!links.length) return;
  var map = links.map(function (a) {
    var h = a.getAttribute('href'), id = h.indexOf('#') > -1 ? h.split('#')[1] : '';
    return { a: a, el: id ? document.getElementById(id) : null };
  });
  function update() {
    var line = window.innerHeight * 0.35, current = map[0];
    map.forEach(function (m) { if (m.el && m.el.getBoundingClientRect().top <= line) current = m; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = map[map.length - 1];
    map.forEach(function (m) { if (m === current) m.a.setAttribute('aria-current', m.el ? 'true' : 'page'); else m.a.removeAttribute('aria-current'); });
  }
  links.forEach(function (a) { a.addEventListener('click', function () { setTimeout(update, 0); }); });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
