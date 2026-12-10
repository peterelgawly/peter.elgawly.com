/* Squeeze me: Bezi, a furry stress toy for designers with too many amendments.
   The toy is a rendered animation: how hard you squeeze picks the frame.
   Press and hold, drag, pinch, use the slider or the space bar. */
(() => {
  const $ = s => document.querySelector(s);
  const canvas = $('#toy'), g = canvas.getContext('2d'), slider = $('#amt'), say = $('#say'), countEl = $('#count'), langBtn = $('#lang'), sndBtn = $('#snd');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('dc-' + k)) ?? d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem('dc-' + k, JSON.stringify(v)); } catch (e) {} };

  const T = {
    en: {
      langBtn: 'ع', q: 'Nervous from all the edits and amendments?', h: 'Squeeze <em>me.</em>', sub: 'I’m here to keep you calm.',
      shareText: n => n ? `I squeezed Bezi ${n} ${n === 1 ? 'time' : 'times'} to survive the edits. Your turn:` : 'Too many edits? Squeeze this and calm down:',
      pops: ['Ctrl+Z!', 'Oof!', 'Squish!', 'Eek!'],
      slider: 'Or squeeze with this', how: 'Press and hold, drag, or hold the space bar. On a phone, pinch.', back: 'Back to the games', sound: 'Sound on', mute: 'Sound off', aria: 'Squeeze Bezi',
      count: n => `You squeezed <b>${n}</b> ${n === 1 ? 'time' : 'times'}.`,
      asks: ['Make the logo bigger', 'Can it pop more?', 'One small change…', 'final_final_v9', 'Try it in blue?', 'My cousin says no', 'Move it 1px', 'Like the first one'],
      calm: ['Breathe in…', 'And breathe out.', 'The logo can wait.', 'It’s only pixels.', 'You are a good designer.', 'Invoice that revision.', 'Drink some water.', 'Save as v2. Smile.', 'Nobody will see that 1px.']
    },
    ar: {
      langBtn: 'EN', q: 'متوتر من التعديلات اللي مش بتخلص؟', h: '<em>اعصرني.</em>', sub: 'أنا هنا عشان تهدى.',
      shareText: n => n ? `عصرت بيزي ${n} مرة عشان أستحمل التعديلات. دورك:` : 'تعديلات كتير؟ اعصر وهدّي أعصابك:',
      pops: ['كنترول زد!', 'آآه!', 'بلوب!', 'عينيّا!'],
      slider: 'أو اعصر من هنا', how: 'اضغط واستنى، أو اسحب، أو امسك مسطرة المسافة. على الموبايل اقرص بصباعين.', back: 'ارجع للألعاب', sound: 'الصوت شغال', mute: 'الصوت مقفول', aria: 'اعصر بيزي',
      count: n => `عصرتني <b>${n}</b> مرة.`,
      asks: ['كبّر اللوجو', 'ممكن يفرقع أكتر؟', 'تعديل صغير بس…', 'final_final_v9', 'جرّبه أزرق؟', 'ابن خالتي مش عاجبه', 'حرّكه ١ بكسل', 'زي الأولاني'],
      calm: ['خد نفس…', 'وطلّعه براحة.', 'اللوجو مش هيطير.', 'دي بكسلات بس.', 'إنت ديزاينر شاطر.', 'حاسب على التعديل ده.', 'اشرب مية.', 'احفظ v2 وابتسم.', 'محدش هيشوف الـ١ بكسل.']
    }
  };
  let lang = get('lang', /^ar/i.test(navigator.language || '') ? 'ar' : 'en');
  let count = get('squeezes', 0), sound = get('sound', true), calmAt = -1;
  const t = k => T[lang][k];

  function setLang(l) {
    lang = l; set('lang', l);
    document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    langBtn.textContent = t('langBtn');
    document.querySelectorAll('[data-t]').forEach(n => { n.innerHTML = t(n.dataset.t); });
    canvas.setAttribute('aria-label', t('aria'));
    texts();
    DCShare.mount($('[data-share]'), { lang, text: () => t('shareText')(count) });
    bubbles.forEach(b => { b.text = t('asks')[b.i]; });
    kick();
  }
  function texts() {
    countEl.innerHTML = t('count')(count);
    sndBtn.textContent = sound ? t('sound') : t('mute');
    sndBtn.setAttribute('aria-pressed', String(sound));
    say.textContent = calmAt >= 0 ? t('calm')[calmAt] : '';
  }

  /* ---------- the toy ---------- */
  const FRAMES = 29;
  const frames = Array.from({ length: FRAMES }, (_, i) => { const im = new Image(); im.decoding = 'async'; im.onload = () => kick(); im.src = `frames/${String(i).padStart(2, '0')}.webp`; return im; });
  let W = 0, H = 0, R = 100, squeeze = 0, target = 0, holding = false, spaceDown = false, squeezedNow = false;
  let pos = 0, vel = 0, shown = 0; // springy position in the animation, 0 relaxed to 1 squeezed

  /* client messages floating around: each squeeze pops one */
  const bubbles = [0, 1, 2, 3].map(i => ({ i, slot: i, text: '', s: 0, popped: 0 }));
  let nextAsk = 4;
  const SLOTS = [[-0.72, -0.92], [0.72, -0.9], [-0.82, 0.7], [0.82, 0.72]];

  function popBubble() {
    const live = bubbles.filter(b => !b.popped);
    if (!live.length) return;
    const b = live[Math.floor(Math.random() * live.length)];
    b.popped = 1;
    setTimeout(() => { b.i = nextAsk++ % t('asks').length; b.text = t('asks')[b.i]; b.popped = 0; b.s = 0; kick(); }, 2600);
  }

  function squeezed() {
    count++; set('squeezes', count);
    calmAt = (count - 1) % t('calm').length;
    texts(); popBubble(); if (sound) DCSound.play('squeeze');
    popEl.textContent = t('pops')[(count - 1) % t('pops').length]; popEl.classList.add('on');
    if (navigator.vibrate && !reduce) { try { navigator.vibrate(18); } catch (e) {} }
  }
  function release() { popEl.classList.remove('on'); if (sound) DCSound.play('release'); }
  ['pointerdown', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, () => { if (sound) DCSound.unlock(); }, { passive: true }));
  const popEl = $('#pop');

  /* ---------- input ---------- */
  const ptrs = new Map();
  let pinch0 = 0;
  const local = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left - W / 2, y: e.clientY - r.top - H * 0.55 }; };
  canvas.addEventListener('pointerdown', e => {
    ptrs.set(e.pointerId, local(e));
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y) || 1; holding = false; }
    else if (Math.hypot(local(e).x, local(e).y) < R * 1.5) holding = true;
    kick();
  });
  canvas.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, local(e));
    if (ptrs.size === 2 && pinch0) { const [a, b] = [...ptrs.values()]; target = Math.max(0, Math.min(1, (1 - Math.hypot(a.x - b.x, a.y - b.y) / pinch0) * 1.8)); }
    kick();
  });
  const up = e => {
    ptrs.delete(e.pointerId);
    if (!ptrs.size) { holding = false; pinch0 = 0; target = spaceDown ? 1 : 0; slider.value = 0; }
    kick();
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  slider.addEventListener('input', () => { target = slider.value / 100; kick(); });
  addEventListener('keydown', e => { if ((e.code === 'Space' || (e.key === 'Enter' && e.target === canvas)) && e.target !== slider && !e.target.closest('button, a')) { e.preventDefault(); spaceDown = true; target = 1; kick(); } });
  addEventListener('keyup', e => { if (e.code === 'Space' || e.key === 'Enter') { if (spaceDown) { spaceDown = false; target = 0; kick(); } } });
  sndBtn.addEventListener('click', () => { sound = !sound; set('sound', sound); texts(); if (sound) DCSound.play('squeeze'); });
  langBtn.addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));

  /* ---------- drawing ---------- */
  function size() {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    g.setTransform(d, 0, 0, d, 0, 0);
    R = Math.min(W, H) * 0.29;
    g.imageSmoothingQuality = 'high';
    kick();
  }
  const round = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  let raf = 0, last = performance.now();
  function kick() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.033, (now - last) / 1000) * 60; last = now;
    const time = now / 1000;
    // how hard it is being squeezed
    const want = holding ? 1 : target;
    squeeze += (want - squeeze) * (1 - Math.pow(reduce ? 0.000001 : 0.0006, dt / 60));
    if (!squeezedNow && squeeze > 0.6) { squeezedNow = true; squeezed(); }
    if (squeezedNow && squeeze < 0.25) { squeezedNow = false; release(); }
    // a little spring, so letting go bounces
    if (reduce) { pos = squeeze; vel = 0; }
    else { vel += (squeeze - pos) * 0.22 * dt; vel *= Math.pow(0.7, dt); pos += vel * dt; }

    g.clearRect(0, 0, W, H);
    const i = Math.round(Math.max(0, Math.min(1, pos)) * (FRAMES - 1));
    if (frames[i].complete && frames[i].naturalWidth) shown = i;
    const img = frames[shown];
    if (img.complete && img.naturalWidth) {
      // breathing and the bounce stretch it from the floor
      const squash = reduce ? 0 : Math.max(-0.08, Math.min(0.08, -pos * (pos < 0 ? 0.5 : 0) + vel * 0.12));
      const breathe = reduce ? 0 : Math.sin(time * 1.8) * 0.006 * (1 - Math.min(1, pos));
      const size = W * 0.92, floor = H * 0.89;
      const w = size * (1 + squash), h = size * (1 - squash + breathe);
      g.drawImage(img, W / 2 - w / 2, floor - h * 0.925, w, h);
    }
    drawBubbles(W / 2, time);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }

  /* client messages */
  function drawBubbles(cx, time) {
    const fs = Math.max(11, Math.min(14, W * 0.026));
    g.font = `700 ${fs}px ui-monospace, Consolas, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    bubbles.forEach(b => {
      const goal = b.popped ? 0 : 1;
      b.s += (goal - b.s) * 0.16;
      if (b.s < 0.02 && b.popped) return;
      const w = g.measureText(b.text).width + 22, h = fs + 18;
      const [sx, sy] = SLOTS[b.slot];
      const x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, cx + sx * W * 0.42));
      const y = H * 0.5 + sy * H * 0.42 + (reduce ? 0 : Math.sin(time * 1.2 + b.slot * 2) * 6);
      g.save(); g.translate(x, y); g.scale(b.popped ? 2 - b.s : b.s, b.popped ? 2 - b.s : b.s); g.globalAlpha = b.s; g.rotate((b.slot % 2 ? 1 : -1) * 0.05);
      g.fillStyle = '#0a0a0a'; round(-w / 2 + 4, -h / 2 + 4, w, h, h / 2); g.fill();
      g.fillStyle = '#fff'; round(-w / 2, -h / 2, w, h, h / 2); g.fill(); g.lineWidth = 2; g.strokeStyle = '#0a0a0a'; g.stroke();
      g.fillStyle = '#0a0a0a'; g.direction = lang === 'ar' && /[؀-ۿ]/.test(b.text) ? 'rtl' : 'ltr'; g.fillText(b.text, 0, 1);
      g.restore();
    });
  }

  addEventListener('resize', size);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); });
  setLang(lang);
  bubbles.forEach(b => { b.text = t('asks')[b.i]; });
  size();
})();
