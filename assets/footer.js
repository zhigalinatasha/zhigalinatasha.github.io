/* Footer: "Email" copies the address instead of opening the mail app */
(function () {
  document.querySelectorAll('.copy-email').forEach(function (link) {
    var tip = link.querySelector('.copy-tip');
    var timer;
    function done(text) {
      tip.textContent = text;
      link.classList.add('copied');
      clearTimeout(timer);
      timer = setTimeout(function () { link.classList.remove('copied'); tip.textContent = 'Copy email'; }, 1800);
    }
    function fallback(value) {
      var t = document.createElement('textarea');
      t.value = value; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      t.remove();
      return ok;
    }
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var email = link.dataset.email;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(function () { done('Copied!'); }, function () { done(fallback(email) ? 'Copied!' : email); });
      } else {
        done(fallback(email) ? 'Copied!' : email);
      }
    });
  });
})();
