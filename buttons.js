/* The home page's pill buttons, for the project pages. Keep in step with index.html. */
(function () {
  var glass = 'background: linear-gradient(160deg, rgb(255 255 255 / 0.08), rgb(255 255 255 / 0.015) 55%), rgb(10 10 11 / 0.45); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.1), inset 0 1px 0 rgb(255 255 255 / 0.1);';
  var css = document.createElement('style');
  css.textContent = [
    '.btn { position: relative; overflow: hidden; isolation: isolate; border-radius: 999px; min-height: 48px; padding: 0 8px 0 22px; gap: 14px; transition: background-color 0.25s var(--ease), color 0.25s var(--ease), transform 0.15s var(--ease), box-shadow 0.25s var(--ease); }',
    '.btn--d { color: #fff; ' + glass + ' }',
    '.btn--w { padding: 0 24px 0 56px; }',
    '.bt__l { position: relative; display: block; overflow: hidden; line-height: 1.5; }',
    '.bt__l > span { display: block; transition: transform 0.4s var(--ease); }',
    '.bt__l > span + span { position: absolute; left: 0; top: 100%; }',
    '.btn:hover .bt__l > span, .btn:focus-visible .bt__l > span { transform: translateY(-100%); }',
    '.bt__o { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 50%; background: #fff; color: #010101; flex: none; transition: background-color 0.3s ease, width 0.35s var(--ease); }',
    '.bt__o svg { width: 15px; height: 15px; transition: rotate 0.4s var(--ease); }',
    '.btn:hover .bt__o svg, .btn:focus-visible .bt__o svg { rotate: 1turn; }',
    '.btn--w .bt__o { position: absolute; left: 4px; top: 4px; bottom: 4px; width: 40px; height: auto; border-radius: 999px; justify-content: flex-start; padding-left: 12px; background: #000; color: var(--accent); z-index: -1; }',
    '.btn--w .bt__l { transition: color 0.4s ease; }',
    '.btn--w:hover .bt__o, .btn--w:focus-visible .bt__o { width: calc(100% - 8px); }',
    '.btn--w:hover .bt__l, .btn--w:focus-visible .bt__l { color: #fff; }',
    '.btn--w:hover { background: var(--accent); }',
    '@media (hover: hover) { .btn--d:hover { background: var(--accent); color: #000; box-shadow: none; } .btn--d:hover .bt__o { background: #000; color: var(--accent); } }',
    '@media (hover: none) { .btn--d:hover { ' + glass + ' } }',
    '@media (max-width: 560px) { .talk .acts { flex-direction: column; align-items: stretch; width: min(100%, 320px); margin-inline: auto; } .talk .acts .btn--d { justify-content: space-between; padding-left: 24px; } }',
    '@media (prefers-reduced-motion: reduce) { .bt__l > span, .bt__o, .bt__o svg { transition: none; } }'
  ].join('\n');
  document.head.appendChild(css);

  var arrow = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12v6.5"/></svg>';
  document.querySelectorAll('a.btn').forEach(function (b) {
    var text = b.textContent.trim();
    b.textContent = '';
    var label = document.createElement('span');
    label.className = 'bt__l';
    label.innerHTML = '<span></span><span aria-hidden="true"></span>';
    label.children[0].textContent = label.children[1].textContent = text;
    b.appendChild(label);
    b.insertAdjacentHTML('beforeend', '<span class="bt__o">' + arrow + '</span>');
  });
})();
