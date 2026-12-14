// Brainrot Police: Content Filter phone flows. Each [data-flow] phone plays a scripted
// walk through the settings screens (taps, pushes, switches) and loops while visible.
// Coordinates are in the 375x812 screenshot space.
(function () {
  var SCRIPTS = {
    'content-filter': async function (f) {
      // 1. Functionalities
      await f.wait(1000);
      await f.tap(110, 637, true); await f.push('functionalities'); await f.wait(700);
      await f.tap(334, 235); f.toggle('share'); await f.wait(650);
      await f.tap(334, 505); f.toggle('search'); await f.wait(850);
      await f.tap(190, 688, true); await f.push('number'); await f.wait(700);
      await f.tap(340, 256); f.radio(2); await f.wait(1100);
      f.el('[data-id="reels-count"]').classList.add('is-shown');
      await f.tap(35, 66); await f.pop('functionalities'); await f.wait(800);
      await f.tap(190, 647, true); await f.push('timelimit-a'); await f.wait(1900);
      await f.tap(35, 66); await f.pop('functionalities'); await f.wait(700);
      await f.tap(35, 66); await f.pop('settings'); await f.wait(900);
      // 2. Content Preferences
      var S = 272; // how far the Content Preferences list scrolls
      await f.tap(130, 683, true); await f.push('prefs'); await f.wait(600);
      await f.scroll('prefs', 150, 700); await f.wait(150);
      await f.scroll('prefs', S, 900); await f.wait(500);
      await f.tap(236, 575 - S); f.seg('political', 0); await f.wait(700);
      await f.tap(236, 683 - S); f.seg('suggestive', 0); await f.wait(1100);
      await f.tap(35, 66); await f.pop('settings'); await f.wait(700);
      // 3. Time Management
      await f.tap(116, 591, true); await f.push('time'); await f.wait(900);
      await f.tap(190, 521, true); await f.push('timelimit-b'); await f.wait(700);
      await f.tap(99, 333); f.el('[data-id="mon"]').classList.add('is-off'); await f.wait(500);
      await f.tap(143, 333); f.el('[data-id="tue"]').classList.add('is-off');
      f.el('[data-id="days"]').classList.add('is-shown'); await f.wait(1700);
      await f.tap(35, 66); await f.pop('time'); await f.wait(700);
      await f.tap(35, 66); await f.pop('settings'); await f.wait(900);
    }
  };

  var EASE = 'cubic-bezier(.2,.8,.2,1)';

  function Flow(phone) {
    this.phone = phone;
    this.screens = {};
    var self = this;
    phone.querySelectorAll('[data-screen]').forEach(function (s) { self.screens[s.dataset.screen] = s; });
    this.finger = phone.querySelector('.cf-finger');
    this.hl = phone.querySelector('.cf-hl');
    this.initial = [];
    phone.querySelectorAll('.ov, .ov span').forEach(function (el) { self.initial.push([el, el.className]); });
    this.token = 0;
    this.reset();
  }
  Flow.prototype = {
    u: function () { return this.phone.clientWidth / 375; },
    el: function (sel) { return this.phone.querySelector(sel); },
    wait: function (ms) {
      var t = this.token;
      return new Promise(function (res, rej) { setTimeout(function () { t === this.token ? res() : rej('stop'); }.bind(this), ms); }.bind(this));
    },
    show: function (id) {
      for (var k in this.screens) this.screens[k].classList.toggle('is-active', k === id);
      this.current = id;
    },
    reset: function () {
      this.initial.forEach(function (p) { p[0].className = p[1]; });
      this.phone.querySelectorAll('.cf-content, .cf-screen').forEach(function (c) {
        c.getAnimations().forEach(function (a) { a.cancel(); });
      });
      this.scrolled = {};
      this.show('settings');
    },
    tap: async function (x, y, row) {
      var u = this.u(), f = this.finger;
      f.style.left = x * u + 'px'; f.style.top = y * u + 'px';
      f.animate([
        { opacity: 0, transform: 'scale(1.5)' },
        { opacity: 1, transform: 'scale(1)', offset: .45 },
        { opacity: 1, transform: 'scale(.82)', offset: .7 },
        { opacity: 0, transform: 'scale(1)' }
      ], { duration: 560, easing: 'ease-out' });
      if (row) {
        this.hl.style.top = (y - 44 - 23) * u + 'px';
        this.hl.animate([{ opacity: 0 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: 600 });
      }
      await this.wait(300);
    },
    slide: async function (to, push) {
      var from = this.screens[this.current], next = this.screens[to];
      next.classList.add('is-active');
      next.style.zIndex = push ? 2 : 1; from.style.zIndex = push ? 1 : 2;
      var o = { duration: 420, easing: EASE, fill: 'forwards' }, t = this.token;
      var a = push
        ? [next.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], o),
           from.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translateX(-28%)', filter: 'brightness(.9)' }], o)]
        : [next.animate([{ transform: 'translateX(-28%)', filter: 'brightness(.9)' }, { transform: 'none', filter: 'brightness(1)' }], o),
           from.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], o)];
      // hide the old screen in the same frame the slide ends, so it never flashes back
      try { await Promise.all(a.map(function (x) { return x.finished; })); } catch (e) { throw 'stop'; }
      if (t !== this.token) throw 'stop';
      this.show(to);
      next.style.zIndex = ''; from.style.zIndex = '';
      a.forEach(function (x) { x.cancel(); });
    },
    push: function (id) { return this.slide(id, true); },
    pop: function (id) { return this.slide(id, false); },
    scroll: async function (id, to, ms) {
      var c = this.screens[id].querySelector('.cf-content'), u = this.u();
      var fromY = -(this.scrolled[id] || 0) * u;
      c.getAnimations().forEach(function (a) { a.cancel(); });
      c.animate([{ transform: 'translateY(' + fromY + 'px)' }, { transform: 'translateY(' + (-to * u) + 'px)' }],
        { duration: ms, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'forwards' });
      this.scrolled[id] = to;
      await this.wait(ms);
    },
    toggle: function (id) { this.el('[data-id="' + id + '"]').classList.toggle('is-on'); },
    radio: function (i) {
      this.phone.querySelectorAll('.cf-radio').forEach(function (r) { r.classList.toggle('is-sel', +r.dataset.i === i); });
    },
    seg: function (id, i) {
      this.el('[data-id="' + id + '"]').querySelectorAll('span').forEach(function (s, k) { s.classList.toggle('is-sel', k === i); });
    },
    run: async function () {
      var script = SCRIPTS[this.phone.dataset.flow];
      try { for (;;) { this.reset(); await script(this); } } catch (e) { if (e !== 'stop') throw e; }
    },
    stop: function () { this.token++; this.reset(); }
  };

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-flow]').forEach(function (phone) {
    var flow = new Flow(phone), running = false;
    if (reduce) return;
    new IntersectionObserver(function (entries) {
      var visible = entries[0].isIntersecting;
      if (visible && !running) { running = true; flow.run(); }
      else if (!visible && running) { running = false; flow.stop(); }
    }, { threshold: 0.35 }).observe(phone);
  });
})();
