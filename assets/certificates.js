// Opens certificate images in a modal dialog.
(function () {
  var dialog = document.querySelector('.cert-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  var img = dialog.querySelector('img');
  document.querySelectorAll('.cert-open').forEach(function (btn) {
    btn.addEventListener('click', function () {
      img.src = btn.dataset.cert;
      img.alt = btn.dataset.alt || '';
      dialog.showModal();
    });
  });
  dialog.querySelector('.cert-close').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
})();
