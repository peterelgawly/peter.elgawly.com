/* The home page's dot cursor, for the project pages and their image viewer. Keep in step with index.html. */
(function () {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var css = document.createElement('style');
  css.textContent =
    'html.ccur, html.ccur * { cursor: none !important; }' +
    '.cur-dot { position: fixed; top: 0; left: 0; z-index: 99999; width: 96px; height: 96px; margin: -48px 0 0 -48px; box-sizing: border-box; border: 3px solid #fff; border-radius: 50%; background: #fff; pointer-events: none; opacity: 0; will-change: transform; transition: opacity 0.25s, background-color 0.25s; }' +
    '.cur-dot.hot { background: rgb(251 104 42 / 0.3); }' +
    '.cur-dot.on { opacity: 1; }';
  document.head.appendChild(css);

  var d = document.createElement('div');
  d.className = 'cur-dot';
  d.setAttribute('aria-hidden', 'true');
  document.body.appendChild(d);
  document.documentElement.classList.add('ccur');

  var x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, sc = 0.1667, ts = 0.1667, run = false;
  var HOT = 'a, button, [role="button"], summary, label, input[type="checkbox"]';
  function loop() {
    cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; sc += (ts - sc) * 0.16;
    d.style.transform = 'translate(' + cx.toFixed(1) + 'px, ' + cy.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
    if (Math.abs(x - cx) > 0.1 || Math.abs(y - cy) > 0.1 || Math.abs(ts - sc) > 0.005) requestAnimationFrame(loop); else run = false;
  }
  function go() { if (!run) { run = true; requestAnimationFrame(loop); } }
  addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (!d.classList.contains('on')) { cx = e.clientX; cy = e.clientY; }
    x = e.clientX; y = e.clientY; d.classList.add('on');
    var t = e.target.closest && e.target.closest(HOT);
    ts = t ? 0.75 : 0.1667; d.classList.toggle('hot', !!t); go();
  }, { passive: true });
  addEventListener('pointerdown', function () { ts = 0.12; go(); });
  addEventListener('pointerup', function () { ts = 0.1667; go(); });
  document.addEventListener('mouseleave', function () { d.classList.remove('on'); });
  document.addEventListener('mouseenter', function () { d.classList.add('on'); });
})();
