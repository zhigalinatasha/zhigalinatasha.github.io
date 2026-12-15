// Brainrot Police: looping phone demos. Each [data-feed-demo] lists its phases in
// data-steps as "ms:class,...", ending with "ms:loop".
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-feed-demo]').forEach(function (phone) {
    var steps = phone.dataset.steps.split(',').map(function (s) {
      var p = s.split(':'); return { t: +p[0], cls: p[1] };
    });
    var classes = steps.map(function (s) { return s.cls; }).filter(function (c) { return c !== 'loop'; });
    function set(cls) {
      classes.forEach(function (c) { phone.classList.remove(c); });
      if (cls) phone.classList.add(cls);
    }
    if (reduce) { set(classes.filter(function (c) { return c !== 'is-fading'; }).pop()); return; }

    var timers = [], running = false;
    function cycle() {
      timers = [];
      set(null);
      void phone.offsetWidth; // restart CSS animations
      steps.forEach(function (s) {
        timers.push(setTimeout(s.cls === 'loop' ? cycle : function () {
          if (s.cls === 'is-fading') phone.classList.add(s.cls); else set(s.cls);
        }, s.t));
      });
    }
    function stop() { timers.forEach(clearTimeout); timers = []; running = false; }

    new IntersectionObserver(function (entries) {
      var visible = entries[0].isIntersecting;
      if (visible && !running) { running = true; cycle(); }
      else if (!visible && running) { stop(); set(null); }
    }, { threshold: 0.35 }).observe(phone);
  });
})();
