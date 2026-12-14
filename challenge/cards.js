/* The games and tools on the challenge landing page.
   To add a new one: make its folder, then add one entry to DCCards.LIST below. */
(() => {
  const ICON = {
    challenge: '<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M28 14h40v18c0 13-9 23-20 23S28 45 28 32z" fill="#fff" stroke="#0a0a0a" stroke-width="5"/><path d="M28 22H16c0 13 6 19 14 20M68 22h12c0 13-6 19-14 20" fill="none" stroke="#0a0a0a" stroke-width="5"/><path d="M42 55h12v14H42zM30 69h36v13H30z" fill="#fff" stroke="#0a0a0a" stroke-width="5" stroke-linejoin="round"/></svg>',
    squeeze: '<img src="/challenge/squeeze/frames/00.webp" alt="" width="800" height="800" loading="lazy">',
    logos: '<svg viewBox="0 0 96 96" aria-hidden="true"><g fill="#fff" stroke="#0a0a0a" stroke-width="5"><rect x="12" y="12" width="32" height="32" rx="8"/><rect x="52" y="12" width="32" height="32" rx="8"/><rect x="12" y="52" width="32" height="32" rx="8"/><rect x="52" y="52" width="32" height="32" rx="8"/></g><path d="M59 68l7 7 12-14" fill="none" stroke="#0a0a0a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    simulator: '<img src="/challenge/simulator/img/me-h.webp" alt="" loading="lazy">',
    soon: '<svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="34" fill="#fff" stroke="#0a0a0a" stroke-width="5"/><path d="M48 30v36M30 48h36" stroke="#0a0a0a" stroke-width="7" stroke-linecap="round"/></svg>'
  };
  const LIST = [
    { id: 'challenge', tone: 'orange', en: { title: 'The Challenge', text: '5 games, one score, a monthly leaderboard.', tag: 'Compete', cta: 'Take it' }, ar: { title: 'التحدي', text: '٥ ألعاب وسكور واحد وليدربورد كل شهر.', tag: 'نافس', cta: 'ابدأ' } },
    { id: 'squeeze', tone: 'paper', href: '/challenge/squeeze/', en: { title: 'Squeeze me', text: 'Too many edits? Squeeze it out and calm down.', tag: 'Calm', cta: 'Squeeze' }, ar: { title: 'اعصرني', text: 'تعديلات كتير؟ اعصر وهدّي أعصابك.', tag: 'اهدى', cta: 'اعصر' } },
    { id: 'logos', tone: 'dark', href: '/challenge/logos/', en: { title: 'Logos Challenge', text: 'Spot it, name it, then join the leaderboard.', tag: 'Sharp eye', cta: 'Play' }, ar: { title: 'تحدي اللوجوهات', text: 'هات الأصلي، سمّيه، وادخل الليدربورد.', tag: 'عين حادة', cta: 'العب' } },
    { id: 'simulator', tone: 'orange', href: '/challenge/simulator/', en: { title: 'Designer Simulator', text: 'One day at the agency: clients, revisions, chaos.', tag: 'Survive', cta: 'Clock in' }, ar: { title: 'محاكي الديزاينر', text: 'يوم في الوكالة: عملاء وتعديلات وفوضى.', tag: 'استحمل', cta: 'ابدأ اليوم' } }
  ];
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  const html = (lang, arrow) => LIST.map((c, i) => {
    const w = c[lang], soon = c.id === 'soon';
    const tag = soon ? 'div' : c.href ? 'a' : 'button';
    const attrs = c.href ? `href="${c.href}"` : soon ? '' : `type="button" data-card="${c.id}"`;
    return `<li class="fc fc--${c.tone}">
      <${tag} class="fc__in" ${attrs}>
        <span class="fc__face fc__front"><span class="fc__top">${ROMAN[i]}</span><span class="fc__body">${ICON[c.id]}<b>${w.title}</b><span>${w.text}</span>${w.cta ? `<em>${w.cta} ${arrow}</em>` : ''}</span><span class="fc__bot">${w.tag}</span></span>
        <span class="fc__face fc__back" aria-hidden="true"><span class="fc__top">${ROMAN[i]}</span><span class="fc__body"><span class="fc__mark">PE</span></span><span class="fc__bot">${w.tag}</span></span>
      </${tag}>
    </li>`;
  }).join('');

  /* cards start face down and flip one after another as you scroll */
  function motion(section) {
    const inner = [...section.querySelectorAll('.fc__in')];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { section.classList.add('deck--still'); return () => {}; }
    const clamp = v => Math.min(1, Math.max(0, v)), ease = t => t * t * (3 - 2 * t);
    const cur = inner.map(() => 0);
    let raf = 0;
    const target = (el, i) => {
      if (innerWidth <= 720) { const r = el.parentElement.getBoundingClientRect(); return clamp((innerHeight * 0.98 - r.top - (i % 2) * 40) / (innerHeight * 0.3)); }
      const r = section.getBoundingClientRect();
      const p = clamp((innerHeight * 0.25 - r.top) / Math.max(1, r.height - innerHeight * 0.85));
      return clamp((p - i * 0.19) / 0.3);
    };
    const frame = () => {
      raf = 0;
      let moving = false;
      inner.forEach((el, i) => {
        const to = el.matches(':focus-visible') || el.dataset.up ? 1 : target(el, i);
        cur[i] += (to - cur[i]) * 0.14;
        if (Math.abs(to - cur[i]) < 0.002) cur[i] = to; else moving = true;
        const f = ease(cur[i]), lift = Math.sin(Math.PI * f);
        el.style.transform = `translateY(${(-14 * lift).toFixed(1)}px) scale(${(1 + 0.04 * lift).toFixed(3)}) rotateY(${(180 * (1 - f)).toFixed(1)}deg)`;
        el.classList.toggle('is-up', f > 0.5);
      });
      if (moving) raf = requestAnimationFrame(frame);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
    // a click on a face-down card turns it over first
    inner.forEach(el => {
      el.addEventListener('click', e => { if (!el.classList.contains('is-up')) { e.preventDefault(); e.stopImmediatePropagation(); el.dataset.up = '1'; go(); } });
      el.addEventListener('focus', go);
    });
    addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
    frame();
    return () => { removeEventListener('scroll', go); removeEventListener('resize', go); cancelAnimationFrame(raf); };
  }

  window.DCCards = { LIST, html, motion };
})();
