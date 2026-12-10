/* Discourages casual copying of images. It cannot stop screenshots or developer tools. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    'img, svg image { -webkit-user-drag: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }' +
    '@media print { img { visibility: hidden !important; } }';
  document.head.appendChild(css);

  /* true when an image is anywhere under the pointer, even beneath an overlay */
  function overImage(e) {
    if (e.target && e.target.tagName === 'IMG') return true;
    return document.elementsFromPoint(e.clientX, e.clientY).some(function (el) { return el.tagName === 'IMG'; });
  }

  /* right-click and long-press "Save image" */
  document.addEventListener('contextmenu', function (e) { if (overImage(e)) e.preventDefault(); }, true);

  /* dragging an image to the desktop */
  document.addEventListener('dragstart', function (e) {
    var t = e.target;
    if (t && t.nodeType === 1 && (t.tagName === 'IMG' || t.querySelector('img'))) e.preventDefault();
  }, true);

  /* Ctrl/Cmd + S, "save page" */
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 's') e.preventDefault();
  });
})();
