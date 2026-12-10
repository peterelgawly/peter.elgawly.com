/* Share buttons. Every share carries the challenge link. */
(() => {
  const LINK = 'https://peter.elgawly.com/challenge/';
  const L = {
    en: { label: 'Share the challenge', more: 'More apps', copy: 'Copy link', copied: 'Link copied', text: 'Are you a real designer? Take The Designer Challenge.' },
    ar: { label: 'شارك التحدي', more: 'تطبيقات تانية', copy: 'انسخ اللينك', copied: 'اللينك اتنسخ', text: 'إنت ديزاينر بجد؟ جرّب تحدي الديزاينر.' }
  };
  const u = encodeURIComponent;
  const NETS = [
    { id: 'whatsapp', name: 'WhatsApp', url: t => `https://wa.me/?text=${u(t + ' ' + LINK)}`, icon: '<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 7.8c-.9.3-1.3 1.3-1 2.5.7 2.8 3.4 5.4 6 5.9 1.2.2 2.1-.3 2.3-1.1l.1-.8-2.2-1-.9 1c-1.600-.600-2.900-1.900-3.500-3.300l.9-.9-.9-2.300z" fill="currentColor"/>' },
    { id: 'x', name: 'X', url: t => `https://twitter.com/intent/tweet?text=${u(t)}&url=${u(LINK)}`, icon: '<path d="M4 4h4.2l12 16H16zM19.5 4 13.4 10.9M10.800 13.800 4.500 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>' },
    { id: 'linkedin', name: 'LinkedIn', url: () => `https://www.linkedin.com/sharing/share-offsite/?url=${u(LINK)}`, icon: '<path d="M4 9h3.4v11H4zM5.7 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h3.2v1.6c.6-1 1.9-1.9 3.6-1.9 2.700 0 3.700 1.700 3.700 4.600V20h-3.400v-6c0-1.500-.300-2.600-1.800-2.600-1.700 0-1.900 1.300-1.900 2.700V20H10z" fill="currentColor"/>' },
    { id: 'facebook', name: 'Facebook', url: () => `https://www.facebook.com/sharer/sharer.php?u=${u(LINK)}`, icon: '<path d="M13.500 21v-7.500H16l.4-3h-2.900V8.700c0-.9.3-1.5 1.600-1.500h1.500V4.500c-.3 0-1.2-.1-2.2-.1-2.200 0-3.7 1.3-3.7 3.800v2.3H8.200v3h2.500V21z" fill="currentColor"/>' }
  ];
  const COPY = '<path d="M9 15l6-6M10 6.500l1.500-1.500a4 4 0 0 1 5.700 5.700L15.700 12.200M14 17.500 12.500 19a4 4 0 0 1-5.700-5.700L8.300 11.800" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>';
  const MORE = '<circle cx="6" cy="12" r="2.4" fill="currentColor"/><circle cx="17" cy="5.5" r="2.4" fill="currentColor"/><circle cx="17" cy="18.500" r="2.400" fill="currentColor"/><path d="M8 11l7-4.5M8 13l7 4.500" stroke="currentColor" stroke-width="1.6"/>';
  const btn = (id, name, icon) => `<button type="button" class="shr__b" data-net="${id}" aria-label="${name}" title="${name}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></button>`;

  /* mount(element, { lang, text }) — text is what gets written next to the link */
  function mount(el, o = {}) {
    if (!el) return;
    const w = L[o.lang === 'ar' ? 'ar' : 'en'];
    const text = () => (typeof o.text === 'function' ? o.text() : o.text) || w.text;
    el.classList.add('shr');
    el.innerHTML = `<span class="shr__t">${w.label}</span>
      <span class="shr__row">${NETS.map(n => btn(n.id, n.name, n.icon)).join('')}${btn('copy', w.copy, COPY)}${navigator.share ? btn('more', w.more, MORE) : ''}</span>
      <span class="shr__msg" role="status"></span>`;
    const msg = el.querySelector('.shr__msg');
    let timer = 0;
    const say = s => { msg.textContent = s; clearTimeout(timer); timer = setTimeout(() => { msg.textContent = ''; }, 2500); };
    const copy = async () => {
      try { await navigator.clipboard.writeText(LINK); say(w.copied); }
      catch (e) { say(LINK); }
    };
    el.onclick = async e => {
      const b = e.target.closest('[data-net]');
      if (!b) return;
      const id = b.dataset.net;
      if (id === 'copy') return copy();
      if (id === 'more') { try { await navigator.share({ title: 'The Designer Challenge', text: text(), url: LINK }); } catch (err) {} return; }
      window.open(NETS.find(n => n.id === id).url(text()), '_blank', 'noopener');
    };
  }
  window.DCShare = { mount, LINK };
})();
