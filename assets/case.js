// Highlights the current section in the case-study sidebar while scrolling.
(function () {
  var links = document.querySelectorAll('.case-nav a[href^="#"]');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('active'); });
      var link = byId[e.target.id];
      if (link) link.classList.add('active');
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  Object.keys(byId).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) observer.observe(el);
  });
})();

// "Back to top": appears in the left sidebar (and as a round button on phones)
// once you have scrolled past the start of the case
(function () {
  var main = document.querySelector('main.case');
  if (!main) return;
  var nav = main.querySelector('.case-nav');
  var buttons = [];
  function make(cls, html, label) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.innerHTML = html; b.setAttribute('aria-label', label);
    b.addEventListener('click', function () {
      var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    });
    buttons.push(b);
    return b;
  }
  if (nav) nav.appendChild(make('case-top', '<span aria-hidden="true">↑</span> Back to top', 'Back to the top of the case'));
  main.appendChild(make('case-top case-top-float', '<span aria-hidden="true">↑</span>', 'Back to the top of the case'));
  function update() {
    var show = window.scrollY > window.innerHeight * 0.8;
    buttons.forEach(function (b) { b.classList.toggle('is-shown', show); });
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
