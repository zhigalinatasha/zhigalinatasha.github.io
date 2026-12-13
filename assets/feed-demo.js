// Brainrot Police: looping demo — scroll the feed, show a loading ring, then the stopping cue.
(function () {
  var phone = document.querySelector('[data-feed-demo]');
  if (!phone) return;
  var phases = ['is-scrolling', 'is-loading', 'is-done', 'is-fading'];
  function set(cls) {
    phases.forEach(function (p) { phone.classList.remove(p); });
    if (cls) phone.classList.add(cls);
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { set('is-done'); return; }

  var timers = [], running = false;
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function cycle() {
    timers = [];
    set(null);
    void phone.offsetWidth; // restart CSS animation
    at(700, function () { set('is-scrolling'); });
    at(4100, function () { set('is-loading'); });
    at(6300, function () { set('is-done'); });
    at(11300, function () { phone.classList.add('is-fading'); });
    at(11800, cycle);
  }
  function stop() { timers.forEach(clearTimeout); timers = []; running = false; }

  new IntersectionObserver(function (entries) {
    var visible = entries[0].isIntersecting;
    if (visible && !running) { running = true; cycle(); }
    else if (!visible && running) { stop(); set(null); }
  }, { threshold: 0.35 }).observe(phone);
})();
