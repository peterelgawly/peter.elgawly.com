/* Logos Challenge: one run, two games back to back, then the leaderboard.
   Each run deals half the logos to each game, so the first never gives away the second.
   Spot the real one: four versions, the three wrong ones made from the real shape (mirrored, stretched, tilted, recoloured).
   Name the logo: spell the brand with the letters underneath, with a clue or a letter if you're stuck. */
(() => {
  const app = document.getElementById('app'), langBtn = document.getElementById('lang'), LOGOS = window.DCLogos;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('dc-' + k)) ?? d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem('dc-' + k, JSON.stringify(v)); } catch (e) {} };

  const T = {
    en: { langBtn: 'ع', h: 'Logos <em>challenge</em>', intro: 'You see these every day. Four versions, only one is right.', rules: '2 games · faster answers score more', start: "Let's go", round: 'Logo', score: 'Score',
      q: n => `Which <b>${n}</b> logo is correct?`, yes: 'Spot on.', no: 'Not that one.', next: 'Next', finish: 'See my score', again: 'Play again', back: 'Back to the games', best: n => `Your best: ${n}/10`, opt: n => `Option ${n}`,
      why: { real: 'The real one', mirror: 'Mirrored', wide: 'Stretched', tall: 'Squeezed', tilt: 'Tilted', color: 'Wrong colour' },
      titles: ['Do you even brand?', 'You scroll too fast.', 'Solid eye.', 'Brand guardian.', 'Pixel-perfect eyes.'],
      legal: 'All logos belong to their owners. A fan quiz, not connected to any of these brands. Single-colour versions.',
      join: {
        join: "Join this month's leaderboard", joinSub: 'Add your details to save your score. The top 3 each month get a badge.', nameLbl: 'Name', userLbl: 'Username', userHint: '3–20: a–z, 0–9, dot or _', photoLbl: 'Photo (optional)', upload: 'Upload photo', noPhoto: 'Remove', consent: 'Your name, username, photo and score are shown publicly. Photos appear after review.', saveScore: 'Save my score', saving: 'Saving…', signOut: 'Not you? Start fresh', soon: 'Leaderboard · coming soon',
        rank: (r, b) => `You are #${r} · this month · best score ${b}`, top: 'You’re in the top 3! Hold your place until the month ends to win the badge.', pending: 'Your photo will show after review.', see: 'See the leaderboard', card: 'Share my card', downloaded: 'Card saved to your downloads.', shareErr: 'The card couldn’t be made. Try again.', cardText: n => `I scored ${n} on the Logos Challenge. Can you beat me?`,
        ranks: ['Canva Intern', 'Junior With Potential', 'Senior Designer', 'Art Director', 'Design God'],
        errs: { error: 'Something went wrong. Try again.', name: 'Please choose another name (2–24 letters).', too_fast: 'That run was too fast to count.', too_old: 'This run expired. Play again to save a score.', run: 'This run can’t be saved. Play again to join the board.', limit: 'Too many runs for now. Try again later.', banned: 'This account can’t join the leaderboard.', photo_type: 'Use a JPG, PNG or WebP photo.', photo_size: 'That photo is too big.', username: 'Username: 3–20 letters a–z, numbers, dot or _.', taken: 'That username is taken. Try another.' } },
      share: n => `I scored ${n} on the Logos Challenge. Can you beat me?`,
      two: 'Two games, back to back. Spot the real one, then name it. Then the leaderboard.', nextUp: 'Next game', board: 'Leaderboard', spotT: 'Spot the real one', spotS: 'Four versions, only one is right.', nameT: 'Name the logo', nameS: 'Spell the brand from its mark.',
      what: 'What logo is this?', clue: 'Show a clue', letter: 'Reveal a letter', reveal: 'Show the answer', erase: 'Delete', wrongName: 'Not quite. Try again.', own: 'Got it.', helped: 'Got it, with a hint.', shown: 'Here it is.', other: 'Try the other game',
      nameShare: n => `I named ${n}/10 logos. Can you beat me?`,
      clues: { apple: 'Phones, laptops and a bite.', nike: 'Just do it.', puma: 'A big cat in mid-jump.', spotify: 'Where your playlists live.', whatsapp: 'Green chats and voice notes.', paypal: 'Paying online with an email address.', netflix: 'One more episode…', tiktok: 'Short videos, endless scrolling.', pinterest: 'Boards full of saved ideas.', snapchat: 'Photos that disappear.' } },
    ar: { langBtn: 'EN', h: 'تحدي <em>اللوجوهات</em>', intro: 'بتشوفهم كل يوم. أربع نسخ، واحدة بس الصح.', rules: 'لعبتين · الأسرع ياخد نقط أكتر', start: 'يلا بينا', round: 'لوجو', score: 'السكور',
      q: n => `أنهي لوجو <b>${n}</b> الصح؟`, yes: 'برافو، هو ده.', no: 'لأ، مش ده.', next: 'اللي بعده', finish: 'شوف السكور', again: 'العب تاني', back: 'ارجع للألعاب', best: n => `أحسن سكور ليك: ${n}/10`, opt: n => `اختيار ${n}`,
      why: { real: 'الأصلي', mirror: 'معكوس', wide: 'ممطوط', tall: 'مضغوط', tilt: 'مايل', color: 'لون غلط' },
      titles: ['إنت متأكد إنك ديزاينر؟', 'بتقلّب بسرعة أوي.', 'عينك حلوة.', 'حارس البراند.', 'عينك بتشوف البكسل.'],
      legal: 'كل اللوجوهات ملك أصحابها. كويز للتسلية ومالوش علاقة بأي براند منهم. النسخ بلون واحد.',
      join: {
        join: 'ادخل ليدربورد الشهر ده', joinSub: 'اكتب بياناتك عشان سكورك يتحفظ. أول ٣ كل شهر ليهم بادچ.', nameLbl: 'الاسم', userLbl: 'اليوزر', userHint: '٣–٢٠ حرف إنجليزي أو رقم أو . أو _', photoLbl: 'صورة (اختياري)', upload: 'ارفع صورة', noPhoto: 'شيلها', consent: 'اسمك ويوزرك وصورتك وسكورك بيظهروا للناس. الصورة بتظهر بعد المراجعة.', saveScore: 'احفظ السكور', saving: 'بنحفظ…', signOut: 'مش إنت؟ ابدأ من جديد', soon: 'الليدربورد · قريبًا',
        rank: (r, b) => `ترتيبك #${r} · الشهر ده · أحسن سكور ${b}`, top: 'إنت في أول ٣! حافظ على مكانك لآخر الشهر وخد البادچ.', pending: 'صورتك هتظهر بعد المراجعة.', see: 'شوف الليدربورد', card: 'شارك الكارت بتاعك', downloaded: 'الكارت اتحفظ في التنزيلات.', shareErr: 'الكارت ما اتعملش. جرّب تاني.', cardText: n => `جبت ${n} في تحدي اللوجوهات. تقدر تغلبني؟`,
        ranks: ['متدرب كانفا', 'جونيور عنده أمل', 'سينيور ديزاينر', 'آرت دايركتور', 'أسطورة التصميم'],
        errs: { error: 'حصلت مشكلة. جرّب تاني.', name: 'اختار اسم تاني (من ٢ لـ ٢٤ حرف).', too_fast: 'الجولة دي أسرع من إنها تتحسب.', too_old: 'الجولة دي انتهت. العب تاني.', run: 'الجولة دي مش هتتحفظ. العب تاني.', limit: 'جولات كتير دلوقتي. جرّب بعدين.', banned: 'الحساب ده مش مسموح له.', photo_type: 'استخدم صورة JPG أو PNG أو WebP.', photo_size: 'الصورة كبيرة أوي.', username: 'اليوزر: من ٣ لـ ٢٠ حرف إنجليزي أو رقم أو . أو _', taken: 'اليوزر ده محجوز. جرّب غيره.' } },
      share: n => `جبت ${n} في تحدي اللوجوهات. تقدر تغلبني؟`,
      two: 'لعبتين ورا بعض. هات الأصلي، وبعدين سمّي اللوجو. وبعدها الليدربورد.', nextUp: 'اللعبة التانية', board: 'الليدربورد', spotT: 'هات الأصلي', spotS: 'أربع نسخ، واحدة بس الصح.', nameT: 'سمّي اللوجو', nameS: 'اكتب اسم البراند من علامته.',
      what: 'ده لوجو إيه؟', clue: 'تلميح', letter: 'اكشف حرف', reveal: 'وريني الإجابة', erase: 'امسح', wrongName: 'لأ، جرّب تاني.', own: 'صح!', helped: 'صح، بمساعدة.', shown: 'أهي الإجابة.', other: 'جرّب اللعبة التانية',
      nameShare: n => `عرفت أسامي ${n}/10 لوجوهات. تقدر تغلبني؟`,
      clues: { apple: 'موبايلات ولابتوبات وقطمة.', nike: 'Just do it.', puma: 'قطة كبيرة بتنط.', spotify: 'مكان البلاي ليست بتاعتك.', whatsapp: 'شات أخضر وفويس نوتس.', paypal: 'بتدفع أونلاين بالإيميل.', netflix: 'حلقة كمان وبس…', tiktok: 'فيديوهات قصيرة وسكرول مش بيخلص.', pinterest: 'بوردات مليانة أفكار.', snapchat: 'صور بتختفي.' } }
  };
  let lang = get('lang', /^ar/i.test(navigator.language || '') ? 'ar' : 'en');
  const t = k => T[lang][k];
  const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  let state = 'intro', mode = 'spot', rounds = [], at = 0, score = 0, deal = { spot: [], name: [] }, points = { spot: [], name: [] }, right = { spot: 0, name: 0 }, shownAt = 0;
  const HALF = Math.min(10, Math.floor(LOGOS.length / 2));
  /* up to 150 a logo: 100 for getting it, up to 50 more for being quick. Each game is then scored out of 1000. */
  const bonus = (fast, slow) => Math.round(50 * Math.min(1, Math.max(0, (slow - (performance.now() - shownAt)) / (slow - fast))));
  const gameScore = m => Math.round(1000 * points[m].reduce((a, c) => a + c, 0) / (150 * HALF));

  /* ---------- name the logo ---------- */
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function makeNames() {
    return deal.name.map(logo => {
      const word = logo.name.toUpperCase(), extra = Math.max(4, 14 - word.length);
      const tiles = shuffle([...word, ...Array.from({ length: extra }, () => ABC[Math.floor(Math.random() * 26)])]);
      return { logo, word, tiles, slots: Array(word.length).fill(null), locked: Array(word.length).fill(false), clue: false, hinted: false, result: null, miss: false };
    });
  }
  const full = r => r.slots.every(s => s !== null);
  const typed = r => r.slots.map(s => (s === null ? '' : r.tiles[s])).join('');
  function finishName(r, result) {
    r.result = result; r.miss = false;
    if (result !== 'shown') score++;
    points.name.push(result === 'own' ? 100 + bonus(5000, 25000) : result === 'helped' ? 50 : 0);
  }
  function check(r) {
    if (!full(r)) { r.miss = false; return; }
    if (typed(r) === r.word) finishName(r, r.hinted ? 'helped' : 'own'); else r.miss = true;
  }
  function putTile(r, tile) {
    const i = r.slots.indexOf(null);
    if (r.result || i < 0 || tile < 0 || r.slots.includes(tile)) return;
    r.slots[i] = tile; check(r);
  }
  function takeBack(r, i) { if (!r.result && !r.locked[i] && r.slots[i] !== null) { r.slots[i] = null; r.miss = false; } }
  function revealLetter(r) {
    const open = r.word.split('').findIndex((ch, i) => !r.locked[i]);
    if (r.result || open < 0) return;
    const used = r.slots.filter((s, i) => r.locked[i]);
    const tile = r.tiles.findIndex((ch, t) => ch === r.word[open] && !used.includes(t));
    r.slots = r.slots.map(s => (s === tile ? null : s));
    r.slots[open] = tile; r.locked[open] = true; r.hinted = true; check(r);
  }
  function nameView() {
    const r = rounds[at], done = !!r.result, l = r.logo;
    const word = done ? [...r.word] : r.slots.map(s => (s === null ? '' : r.tiles[s]));
    return `<div class="lg__bar mono"><span>${t('round')} ${at + 1}/${rounds.length}</span><span>${t('score')} ${score}</span></div>
      <div class="lg__dots" aria-hidden="true">${rounds.map(x => `<i class="${x.result || ''}${x === r && !done ? ' now' : ''}"></i>`).join('')}</div>
      <h1 class="lg__q">${t('what')}</h1>
      <div class="lg__mark" style="background:${l.bg || '#fff'}"><svg viewBox="-3 -3 30 30" aria-hidden="true"><path d="${l.d}" fill="${l.color}"/></svg></div>
      <div class="lg__slots${r.miss ? ' is-miss' : ''}${done ? ' is-' + r.result : ''}" dir="ltr">${word.map((ch, i) => `<button type="button" class="lg__slot${r.locked[i] ? ' is-locked' : ''}" data-slot="${i}"${done ? ' disabled' : ''}>${ch}</button>`).join('')}</div>
      <p class="lg__say" role="status">${done ? t(r.result) : r.miss ? t('wrongName') : r.clue ? t('clues')[l.id] : ''}</p>
      ${done ? `<div class="lg__foot"><button class="go" type="button" data-act="next">${t(at === rounds.length - 1 ? 'finish' : 'next')}</button></div>`
        : `<div class="lg__keys" dir="ltr">${r.tiles.map((ch, i) => `<button type="button" class="lg__key" data-tile="${i}"${r.slots.includes(i) ? ' disabled' : ''}>${ch}</button>`).join('')}</div>
      <div class="lg__help"><button type="button" class="lg__link" data-act="clue"${r.clue ? ' disabled' : ''}>${t('clue')}</button><button type="button" class="lg__link" data-act="letter">${t('letter')}</button><button type="button" class="lg__link" data-act="reveal">${t('reveal')}</button></div>
      ${back()}`}`;
  }
  function makeRounds() {
    return deal.spot.map(logo => {
      const fakes = shuffle([...(logo.noMirror ? [] : ['mirror']), 'wide', 'tall', 'tilt', 'color']).slice(0, 3);
      return { logo, options: shuffle(['real', ...fakes]), picked: null, side: Math.random() < 0.5 ? -1 : 1 };
    });
  }
  const MOVE = { mirror: () => 'translate(24 0) scale(-1 1)', wide: () => 'translate(12 12) scale(1.22 .82) translate(-12 -12)', tall: () => 'translate(12 12) scale(.8 1.18) translate(-12 -12)', tilt: s => `rotate(${14 * s} 12 12)` };
  function art(r, kind) {
    const l = r.logo, recolor = kind === 'color';
    const fill = recolor && !l.bg ? l.wrong : l.color;
    return `<svg viewBox="-3 -3 30 30" aria-hidden="true"><path d="${l.d}" fill="${fill}"${MOVE[kind] ? ` transform="${MOVE[kind](r.side)}"` : ''}/></svg>`;
  }
  const back = () => `<a class="go go--ghost" href="/challenge/">${t('back')}</a>`;

  function render() {
    if (state === 'intro') {
      app.innerHTML = `<h1 class="mega">${t('h')}</h1><p class="sub">${t('two')}</p><p class="sub mono">${t('rules')}</p>
        <div class="row"><button class="go go--o" type="button" data-act="start">${t('start')}</button><a class="go go--ghost" href="/challenge/leaderboard/?game=logos">${t('board')}</a></div>
        ${back()}<p class="lg__legal">${t('legal')}</p>`;
    } else if (state === 'between') {
      app.innerHTML = `<p class="lg__score" dir="ltr">${right.spot}<small>/${HALF}</small></p><p class="sub">${t('spotT')}</p>
        <h1 class="lg__q">${t('nextUp')}: <b>${t('nameT')}</b></h1><p class="sub">${t('nameS')}</p>
        <button class="go go--o" type="button" data-act="second">${t('start')}</button>`;
      app.querySelector('[data-act="second"]').focus({ preventScroll: true });
    } else if (state === 'play' && mode === 'name') {
      app.innerHTML = nameView();
      if (rounds[at].result) app.querySelector('[data-act="next"]').focus({ preventScroll: true });
    } else if (state === 'play') {
      const r = rounds[at], done = r.picked !== null;
      app.innerHTML = `<div class="lg__bar mono"><span>${t('round')} ${at + 1}/${rounds.length}</span><span>${t('score')} ${score}</span></div>
        <div class="lg__track"><i style="transform:scaleX(${(at + (done ? 1 : 0)) / rounds.length})"></i></div>
        <h1 class="lg__q">${T[lang].q(`<bdi>${r.logo.name}</bdi>`)}</h1>
        <div class="lg__grid">${r.options.map((k, i) => {
          const cls = !done ? '' : k === 'real' ? ' is-right' : k === r.picked ? ' is-wrong' : ' is-off';
          const bg = r.logo.bg ? (k === 'color' ? r.logo.wrong : r.logo.bg) : '#fff';
          return `<button class="lg__opt${cls}" type="button" data-pick="${k}" style="background:${bg}" aria-label="${T[lang].opt(i + 1)}${done ? ' · ' + t('why')[k] : ''}"${done ? ' disabled' : ''}>${art(r, k)}${done ? `<span class="lg__tag">${t('why')[k]}</span>` : ''}</button>`;
        }).join('')}</div>
        <div class="lg__foot">${done ? `<p class="lg__say" role="status">${t(r.picked === 'real' ? 'yes' : 'no')}</p><button class="go" type="button" data-act="next">${t(at === rounds.length - 1 ? 'finish' : 'next')}</button>` : back()}</div>`;
      if (done) app.querySelector('[data-act="next"]').focus({ preventScroll: true });
    } else {
      const total = gameScore('spot') + gameScore('name'), all = right.spot + right.name;
      const title = t('titles')[all >= 2 * HALF ? 4 : all >= 1.6 * HALF ? 3 : all >= 1.2 * HALF ? 2 : all >= 0.8 * HALF ? 1 : 0];
      app.innerHTML = `<p class="lg__score" dir="ltr">${total.toLocaleString('en')}<small>/2,000</small></p><h1 class="lg__q">${title}</h1>
        <p class="sub">${t('spotT')} ${right.spot}/${HALF} · ${t('nameT')} ${right.name}/${HALF}</p>
        <div class="lg__join" id="join"></div>
        <div class="row"><button class="go go--ghost" type="button" data-act="start">${t('again')}</button><a class="go go--ghost" href="/challenge/leaderboard/?game=logos">${t('board')}</a>${back()}</div>
        <div data-share></div><p class="lg__legal">${t('legal')}</p>`;
      window.DCShare && DCShare.mount(app.querySelector('[data-share]'), { lang, text: () => T[lang].share(total) });
      joinBox(app.querySelector('#join'));
    }
  }

  /* ---------- leaderboard: name, username and photo, then the badge card ---------- */
  const API = (window.DC_API || '').replace(/\/$/, '');
  const $ = (s, r) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const token = { get: () => { try { return localStorage.getItem('dc-token') || ''; } catch (e) { return ''; } }, set: v => { try { v ? localStorage.setItem('dc-token', v) : localStorage.removeItem('dc-token'); } catch (e) {} } };
  async function api(p, o = {}) {
    const init = { method: o.method || 'GET', headers: {} };
    if (token.get()) init.headers['x-player'] = token.get();
    if (o.json !== undefined) { init.headers['content-type'] = 'application/json'; init.body = JSON.stringify(o.json); }
    else if (o.body) { init.headers['content-type'] = o.type; init.body = o.body; }
    const r = await fetch(API + p, init), d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.error || 'error'), { code: d.error || 'error' });
    if (d.token) token.set(d.token);
    return d;
  }
  let runId = null, saved = null;
  const cfgReady = API ? api('/config').catch(() => null) : Promise.resolve(null);
  const boardOn = c => !!(c && c.ready !== false && (c.games || []).includes('logos'));
  const newRun = () => { runId = null; saved = null; cfgReady.then(c => boardOn(c) && api('/run/start', { method: 'POST' }).then(r => { runId = r.runId; }).catch(() => {})); };
  const j = k => T[lang].join[k];
  const errText = e => j('errs')[e && e.code] || j('errs').error;
  const initials = n => [...String(n || '?').trim()].filter((c, i, a) => i === 0 || a[i - 1] === ' ').slice(0, 2).join('').toUpperCase();

  async function joinBox(box) {
    const c = await cfgReady;
    if (!box.isConnected) return;
    if (!boardOn(c)) { box.innerHTML = `<span class="sticker">${j('soon')}</span>`; return; }
    if (saved) return showSaved(box);
    if (!runId) { box.innerHTML = `<p class="sub">${j('errs').run}</p>`; return; }
    let me = null;
    try { me = (await api('/me')).me; } catch (e) {}
    if (box.isConnected) entryForm(box, me);
  }
  /* square-crop and shrink a photo to 512px before it leaves the device */
  async function shrink(file) {
    const img = await createImageBitmap(file), s = Math.min(img.width, img.height), out = Math.min(512, s);
    const c = document.createElement('canvas'); c.width = c.height = out;
    c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, out, out);
    return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.86));
  }
  function entryForm(box, me) {
    let blob = null, preview = me ? me.photo : null, remove = false;
    box.innerHTML = `<form class="receipt join__r" novalidate>
        <h3>${j('join')}</h3><p>${j('joinSub')}</p><hr>
        <label class="lbl" for="pn">${j('nameLbl')}</label>
        <input id="pn" maxlength="24" autocomplete="name" dir="auto" value="${esc(me ? me.name : '')}">
        <label class="lbl" for="pu">${j('userLbl')}</label>
        <div class="at" dir="ltr"><span aria-hidden="true">@</span><input id="pu" maxlength="20" autocomplete="nickname" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(me ? me.username : '')}"></div>
        <p class="hint">${j('userHint')}</p>
        <span class="lbl">${j('photoLbl')}</span>
        <div class="ph"><span class="av" id="av"></span><div class="phc">
          <label class="phu"><input type="file" accept="image/jpeg,image/png,image/webp" id="pfile">${j('upload')}</label>
          <button type="button" id="prm">${j('noPhoto')}</button></div></div>
        <p class="note">${j('consent')}</p>
        <button class="go go--o" type="submit" id="sv">${j('saveScore')}</button>
        <p class="err" id="jerr" role="alert"></p>
        ${me ? `<button type="button" class="link" id="so">${j('signOut')}</button>` : ''}
      </form>`;
    const f = $('form', box), nm = $('#pn', box), un = $('#pu', box), av = $('#av', box), jerr = $('#jerr', box), sv = $('#sv', box);
    const paint = () => { av.style.backgroundImage = preview ? `url("${preview}")` : ''; av.textContent = preview ? '' : initials(nm.value || '?'); $('#prm', box).hidden = !preview; };
    paint();
    nm.addEventListener('input', paint);
    un.addEventListener('input', () => { un.value = un.value.toLowerCase().replace(/^@+/, '').replace(/\s+/g, '.'); });
    $('#prm', box).addEventListener('click', () => { blob = null; preview = null; remove = true; $('#pfile', box).value = ''; paint(); });
    $('#pfile', box).addEventListener('change', async e => {
      const file = e.target.files[0]; if (!file) return;
      try { blob = await shrink(file); preview = URL.createObjectURL(blob); remove = false; jerr.textContent = ''; paint(); }
      catch (er) { jerr.textContent = j('errs').photo_type; }
    });
    const so = $('#so', box);
    if (so) so.addEventListener('click', () => { token.set(''); entryForm(box, null); });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (sv.disabled) return;
      sv.disabled = true; sv.textContent = j('saving'); jerr.textContent = '';
      try {
        let p = await api('/join', { method: 'POST', json: { name: nm.value, username: un.value, removePhoto: remove } });
        if (blob) p = await api('/photo', { method: 'POST', body: blob, type: 'image/jpeg' });
        const r = await api('/run/finish', { method: 'POST', json: { runId, game: 'logos', scores: [gameScore('spot'), gameScore('name')] } });
        saved = { ...r, me: p.me, pending: p.me.photoStatus === 'pending' };
        showSaved(box);
      } catch (er) {
        jerr.textContent = errText(er);
        sv.disabled = er.code === 'run' || er.code === 'too_old'; sv.textContent = j('saveScore');
      }
    });
  }
  function showSaved(box) {
    const i = saved.best < 600 ? 0 : saved.best < 1200 ? 1 : saved.best < 1600 ? 2 : saved.best < 1840 ? 3 : 4;
    const d = { rank: saved.rank, name: saved.me.name, photo: saved.me.photo, score: saved.best };
    box.innerHTML = `<div class="saved"><p class="ttl">${j('rank')(saved.rank, saved.best)}</p>
        <div class="mycard">${DCBadge.card({ ...d, sub: '@' + saved.me.username + ' · ' + j('ranks')[i], pts: T[lang].pts })}</div>
        ${saved.rank <= 3 ? `<p class="sub">${j('top')}</p>` : ''}${saved.pending ? `<p class="sub">${j('pending')}</p>` : ''}
        <div class="mycard-acts"><button class="go go--o" type="button" id="shr">${j('card')} ↗</button><a class="go go--ghost" href="/challenge/leaderboard/?game=logos">${j('see')}</a></div>
        <p class="sub" id="shm" role="status"></p></div>`;
    DCBadge.tilt(box);
    const shr = $('#shr', box), msg = $('#shm', box);
    shr.addEventListener('click', async () => {
      shr.disabled = true;
      const month = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date());
      try { const how = await DCBadge.share({ ...d, subEn: `@${saved.me.username} · ${T.en.join.ranks[i]} · ${month}`, pts: 'pts', text: j('cardText')(saved.best) }); msg.textContent = how === 'downloaded' ? j('downloaded') : ''; }
      catch (e) { msg.textContent = j('shareErr'); }
      shr.disabled = false;
    });
  }

  function play(m) { mode = m; rounds = m === 'spot' ? makeRounds() : makeNames(); at = 0; score = 0; points[m] = []; state = 'play'; render(); shownAt = performance.now(); scrollTo(0, 0); }
  function start() {
    const all = shuffle(LOGOS); deal = { spot: all.slice(0, HALF), name: all.slice(HALF, 2 * HALF) };
    right = { spot: 0, name: 0 }; newRun(); play('spot');
  }
  app.addEventListener('click', e => {
    const hit = sel => e.target.closest(sel);
    const act = hit('[data-act]'), pick = hit('[data-pick]'), tile = hit('[data-tile]'), slot = hit('[data-slot]');
    const r = rounds[at];
    if (act) {
      const a = act.dataset.act;
      if (a === 'start') return start();
      if (a === 'second') return play('name');
      if (a === 'next') {
        if (at < rounds.length - 1) { at++; render(); shownAt = performance.now(); return scrollTo(0, 0); }
        right[mode] = score; state = mode === 'spot' ? 'between' : 'result';
        render(); return scrollTo(0, 0);
      }
      if (a === 'clue') { r.clue = true; r.hinted = true; r.miss = false; }
      if (a === 'letter') revealLetter(r);
      if (a === 'reveal') finishName(r, 'shown');
    } else if (tile) putTile(r, Number(tile.dataset.tile));
    else if (slot) takeBack(r, Number(slot.dataset.slot));
    else if (pick && r.picked === null) { r.picked = pick.dataset.pick; const ok = r.picked === 'real'; if (ok) score++; points.spot.push(ok ? 100 + bonus(2000, 8000) : 0); }
    else return;
    render();
  });
  addEventListener('keydown', e => {
    if (state !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (mode === 'spot') {
      if (!/^[1-4]$/.test(e.key)) return;
      const b = app.querySelectorAll('[data-pick]')[e.key - 1]; if (b && !b.disabled) b.click();
      return;
    }
    const r = rounds[at];
    if (r.result) return;
    if (e.key === 'Backspace') { for (let i = r.slots.length - 1; i >= 0; i--) if (r.slots[i] !== null && !r.locked[i]) { takeBack(r, i); break; } }
    else if (/^[a-z]$/i.test(e.key)) putTile(r, r.tiles.findIndex((ch, i) => ch === e.key.toUpperCase() && !r.slots.includes(i)));
    else return;
    e.preventDefault(); render();
  });

  function setLang(l) {
    lang = l; set('lang', l);
    document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    langBtn.textContent = t('langBtn');
    render();
  }
  langBtn.addEventListener('click', () => setLang(lang === 'en' ? 'ar' : 'en'));
  setLang(lang);
})();
