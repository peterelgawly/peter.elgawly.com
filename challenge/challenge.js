/* The Designer Challenge: five games. Scores stay on this device until the leaderboard is built. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app'), langBtn = $('#lang');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('dc-' + k)) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('dc-' + k, JSON.stringify(v)); } catch (e) {} } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- words ---------- */
  const T = {
    en: {
      langBtn: 'ع', langName: 'عربي',
      home: ['Are you', 'a real', '<em>designer?</em>'],
      homeSub: 'Games and tools for designers. Play, compete, calm down.', scroll: 'Scroll', site: 'My website', byTitle: 'Thanks for <em>playing</em>', madeBy: 'Made by', who: 'Peter Elgawly', role: 'Art Director · Cairo', about: 'Born to design, built for brands. Come see the real work.', visit: 'Visit my website', layers: 'Layers', folder: 'Thank you', layerNames: ['Photo', 'Headline', 'Name', 'Note', 'Button'], tools: 'Games & tools', deckEyebrow: 'Playground', deckTitle: 'Pick your <em>card</em>', deckNote: 'New games and tools will land here.',
      start: 'Start', proto: 'Leaderboard', best: 'Your best',
      titles: ['Make the logo <em>bigger</em>', '<em>final</em>_FINAL_v2.pdf', 'Pixel perfect', 'Pro or not', 'Client translator'],
      soon: 'soon', go: "Let's go", game: 'Game', round: 'Round', pts: 'pts', quit: 'Quit', client: 'The client says',
      brief1: ['Client brief', 'Match every request.', 'Drag the logo to move it.', 'Drag the corner to resize.', '8 requests. They get faster.'],
      brief2: ['File rule', 'Client_Item_v01.ext', 'SaharaCoffee_Poster_v01.png', 'No spaces. Two-digit version.', '6 revisions. Every mistake = another "final".'],
      brief3: ['Pixel test', 'One thing is out of place.', 'Drag it where it belongs.', 'No guides. Trust your eye.', '8 layouts.'],
      brief4: ['Quick eye', 'Two designs. Tap the pro one.', '7 seconds each.', '10 rounds.'],
      brief5: ['Client to human', 'Read what the client says.', 'Pick what they really mean.', '7 messages.'],
      pxTask: 'Fix it by eye', check: 'Check', off: 'off', perfect: 'Pixel perfect!',
      px: { centre: 'Centre the logo.', left: 'Line it up.', vspace: 'Equal spacing.', dot: 'Centre the dot.', hspace: 'Equal gaps.', tops: 'Align the tops.', card: 'Centre the button.', margin: 'Same margin.' },
      pickWho: 'Quick eye', pick: 'Which one is pro?', right: 'Correct', nope: 'Nope',
      why: { contrast: 'Readable contrast wins.', fonts: 'One font family, not five.', stretch: 'Never stretch a logo.', crowd: 'Give it room to breathe.', align: 'Pick one alignment.', colors: 'Fewer colours, more impact.', lowres: 'Sharp images only.', hier: 'Let the headline lead.', effects: 'No WordArt. Ever.', busy: 'Keep text off busy backgrounds.' },
      says: { pop: 'Make it pop.', premium: 'Make it more premium.', apple: 'Make it like Apple.', fun: 'Make it more fun.', corp: 'Make it more corporate.', minimal: 'Make it minimal.', biglogo: 'Make the logo bigger.' },
      styles: { pop: 'high contrast', premium: 'dark and elegant', apple: 'clean and white', fun: 'bright and playful', corp: 'blue and structured', minimal: 'just one thing', biglogo: 'a giant logo', busy: 'everything everywhere' },
      meant: 'They meant',
      send: 'Send to client', save: 'Save file', next: 'Next',
      req: { bigger: 'Bigger.', left: 'A bit left.', smaller: 'Smaller.', topright: 'Top right.', centre: 'Centre it.', muchbigger: 'Much bigger!', bottomleft: 'Bottom left.', first: 'The first version again?' },
      react: ['Perfect! 😍', 'Hmm… almost.', "That's not what I said."],
      revision: 'Revision', typeHere: 'Type the file name…',
      saved: 'Saved like a pro.', wrong: 'Nope. It was', late: "Too slow. It was",
      yourDesk: 'Your desktop',
      tip: 'Pro tip',
      tips: ['Never send the editable file before the final payment.', 'Ask for the logo in SVG. A WhatsApp screenshot is not a logo.', 'Show three options. The client always picks the middle one.', 'Rename your files now, not at 3 a.m.', 'Write the brief down. "You said bigger" wins every argument.', '"Quick change" is never quick. Count your revisions.', 'Print one test copy before the 1,000 copies.', 'Keep a "client said" folder. Screenshots save careers.'],
      receipt: 'The Designer Challenge', date: 'Date', total: 'Total', title: 'Title', thanks: '*** Thank you for playing ***',
      games: ['Logo bigger', 'File names', 'Pixel perfect', 'Pro or not', 'Translator'],
      ranks: ['Canva Intern', 'Junior With Potential', 'Senior Designer', 'Art Director', 'Design God'],
      again: 'Play again', made: 'Made by Peter Elgawly', boardSoon: 'Leaderboard · coming soon', newBest: 'New best!',
      join: "Join this month's leaderboard", joinSub: 'Add your details to save your score. The top 3 each month get a badge.', userLbl: 'Username', userHint: '3–20: a–z, 0–9, dot or _',
      nameLbl: 'Your name', photoLbl: 'Photo (optional)', upload: 'Upload photo', noPhoto: 'Remove',
      consent: 'Your name, username and photo are public. Photos show after a quick review.',
      saveScore: 'Save my score', saving: 'Saving…', signOut: 'Not you? Start fresh',
      rankLbl: 'You are', rankSub: b => `this month · best score ${b}`, pendingPhoto: 'Your photo will show after review.', seeBoard: 'See the leaderboard', share: 'Share my card', shareText: s => `I scored ${s} on The Designer Challenge. Are you a real designer?`, downloaded: 'Card saved to your downloads.', shareErr: 'The card couldn’t be made. Try again.', topNote: 'You’re in the top 3! Hold your place until the month ends to win the badge.',
      errs: { error: 'Something went wrong. Try again.', name: 'Please choose another name (2–24 letters).', too_fast: 'That run was too fast to count.', too_old: 'This run expired. Play again to save a score.', run: 'This run can’t be saved. Play again to join the board.', limit: 'Too many runs for now. Try again later.', banned: 'This account can’t join the leaderboard.', photo_type: 'Use a JPG, PNG or WebP photo.', photo_size: 'That photo is too big.', photo: 'Choose a photo first.', auth: 'Please fill in the form again.', username: 'Username: 3–20 letters a–z, numbers, dot or _.', taken: 'That username is taken. Try another.', turnstile: 'Please complete the check above.' }
    },
    ar: {
      langBtn: 'EN', langName: 'English',
      home: ['إنت', 'ديزاينر', '<em>بجد؟</em>'],
      homeSub: 'ألعاب وأدوات للديزاينرز. العب، نافس، وهدّي أعصابك.', scroll: 'انزل', site: 'موقعي', byTitle: 'شكرًا إنك <em>لعبت</em>', madeBy: 'من تصميم', who: 'بيتر الجولي', role: 'آرت دايركتور · القاهرة', about: 'بصمّم للبراندات. تعالى شوف الشغل الحقيقي.', visit: 'زور موقعي', layers: 'الليرز', folder: 'شكرًا ليك', layerNames: ['الصورة', 'العنوان', 'الاسم', 'الوصف', 'الزرار'], tools: 'ألعاب وأدوات', deckEyebrow: 'الملعب', deckTitle: 'اختار <em>كارتك</em>', deckNote: 'ألعاب وأدوات جديدة هتنزل هنا.',
      start: 'ابدأ', proto: 'الليدربورد', best: 'أعلى سكور ليك',
      titles: ['كبّر <em>اللوجو</em>', '<em>final</em>_FINAL_v2.pdf', 'بكسل بيرفكت', 'برو ولا لأ', 'مترجم العملاء'],
      soon: 'قريبًا', go: 'يلا بينا', game: 'لعبة', round: 'جولة', pts: 'نقطة', quit: 'خروج', client: 'العميل بيقول',
      brief1: ['طلبات العميل', 'نفّذ كل طلب.', 'اسحب اللوجو عشان تحركه.', 'اسحب الركن عشان تكبّر وتصغّر.', '٨ طلبات، وكل مرة أسرع.'],
      brief2: ['قاعدة التسمية', 'Client_Item_v01.ext', 'SaharaCoffee_Poster_v01.png', 'من غير مسافات. رقم النسخة رقمين.', '٦ تعديلات. كل غلطة = "final" زيادة.'],
      brief3: ['اختبار البكسل', 'في حاجة مش في مكانها.', 'اسحبها لمكانها الصح.', 'من غير جايدز. ثق في عينك.', '٨ تصميمات.'],
      brief4: ['عين سريعة', 'تصميمين. دوس على البرو.', '٧ ثواني لكل واحد.', '١٠ جولات.'],
      brief5: ['ترجمة العميل', 'اقرأ العميل بيقول إيه.', 'اختار هو قصده إيه فعلًا.', '٧ رسايل.'],
      pxTask: 'ظبّطها بعينك', check: 'شيّك', off: 'بعيد', perfect: 'بكسل بيرفكت!',
      px: { centre: 'سنتر اللوجو.', left: 'ظبّط المحاذاة.', vspace: 'نفس المسافات.', dot: 'النقطة في النص.', hspace: 'نفس الفراغات.', tops: 'ساوي من فوق.', card: 'سنتر الزرار.', margin: 'نفس المارجن.' },
      pickWho: 'عين سريعة', pick: 'أنهي واحد برو؟', right: 'صح', nope: 'غلط',
      why: { contrast: 'التباين المقروء بيكسب.', fonts: 'عيلة خط واحدة، مش خمسة.', stretch: 'عمرك ما تمط اللوجو.', crowd: 'سيب مساحة تتنفس.', align: 'اختار محاذاة واحدة.', colors: 'ألوان أقل، تأثير أكبر.', lowres: 'صور حادة بس.', hier: 'خلّي العنوان هو اللي يقود.', effects: 'لا للوورد آرت. أبدًا.', busy: 'ما تحطش كلام على خلفية زحمة.' },
      says: { pop: 'عايزه يفرقع.', premium: 'عايزه شيك وغالي.', apple: 'عايزه زي أبل.', fun: 'عايزه فرفوش أكتر.', corp: 'عايزه رسمي شوية.', minimal: 'عايزه مينيمال.', biglogo: 'كبّر اللوجو.' },
      styles: { pop: 'تباين عالي', premium: 'غامق وأنيق', apple: 'نضيف وأبيض', fun: 'ملوّن ومرح', corp: 'أزرق ومنظّم', minimal: 'حاجة واحدة بس', biglogo: 'لوجو عملاق', busy: 'كل حاجة في كل حتة' },
      meant: 'قصده',
      send: 'ابعت للعميل', save: 'احفظ الفايل', next: 'اللي بعده',
      req: { bigger: 'كبّره شوية.', left: 'شمال سنة.', smaller: 'صغّره، كده كبير أوي.', topright: 'فوق على اليمين.', centre: 'في النص بالظبط.', muchbigger: 'لا، كبّره أكتر!', bottomleft: 'تحت على الشمال.', first: 'ممكن نرجع للأولاني؟' },
      react: ['تمام كده 😍', 'قربت…', 'مش ده اللي قلته.'],
      revision: 'تعديل رقم', typeHere: 'اكتب اسم الفايل…',
      saved: 'اتحفظ زي البرو.', wrong: 'لأ. الصح', late: 'اتأخرت. الصح',
      yourDesk: 'الديسكتوب بتاعك',
      tip: 'نصيحة برو',
      tips: ['ما تبعتش الفايل المفتوح قبل آخر دفعة.', 'اطلب اللوجو SVG. سكرين شوت من الواتساب مش لوجو.', 'اعرض ٣ اختيارات. العميل دايمًا هيختار اللي في النص.', 'سمّي فايلاتك دلوقتي، مش الساعة ٣ الفجر.', 'اكتب البريف. "إنت اللي قلت كبّره" بتكسب أي خناقة.', '"تعديل صغير" عمره ما بيبقى صغير. عِد التعديلات.', 'اطبع نسخة تجربة قبل الألف نسخة.', 'خلّي فولدر اسمه "العميل قال". السكرين شوتس بتنقذ.'],
      receipt: 'تحدي الديزاينر', date: 'التاريخ', total: 'المجموع', title: 'اللقب', thanks: '*** شكرًا إنك لعبت ***',
      games: ['كبّر اللوجو', 'أسامي الفايلات', 'بكسل بيرفكت', 'برو ولا لأ', 'مترجم العملاء'],
      ranks: ['متدرب كانفا', 'جونيور عنده أمل', 'سينيور ديزاينر', 'آرت دايركتور', 'أسطورة التصميم'],
      again: 'العب تاني', made: 'من تصميم Peter Elgawly', boardSoon: 'الليدربورد · قريبًا', newBest: 'رقم قياسي جديد!',
      join: 'ادخل ليدربورد الشهر', joinSub: 'اكتب بياناتك عشان تحفظ السكور. أول ٣ كل شهر ياخدوا بادج.', userLbl: 'اليوزر نيم', userHint: 'من ٣ لـ ٢٠: حروف إنجليزي وأرقام ونقطة أو _',
      nameLbl: 'اسمك', photoLbl: 'الصورة (اختياري)', upload: 'ارفع صورة', noPhoto: 'شيلها',
      consent: 'اسمك واليوزر والصورة هيظهروا للكل. الصور بتظهر بعد مراجعة سريعة.',
      saveScore: 'احفظ السكور', saving: 'بيتحفظ…', signOut: 'مش إنت؟ ابدأ من جديد',
      rankLbl: 'إنت رقم', rankSub: b => `الشهر ده · أعلى سكور ${b}`, pendingPhoto: 'صورتك هتظهر بعد المراجعة.', seeBoard: 'شوف الليدربورد', share: 'شارك الكارت بتاعك', shareText: s => `جبت ${s} في تحدي الديزاينر. إنت ديزاينر بجد؟`, downloaded: 'الكارت اتحفظ في التنزيلات.', shareErr: 'الكارت ما اتعملش. جرّب تاني.', topNote: 'إنت في أول ٣! حافظ على مكانك لآخر الشهر عشان تاخد البادج.',
      errs: { error: 'حصلت مشكلة. جرّب تاني.', name: 'اختار اسم تاني (من ٢ لـ ٢٤ حرف).', too_fast: 'الجولة دي كانت أسرع من إنها تتحسب.', too_old: 'الجولة دي خلصت. العب تاني عشان تحفظ.', run: 'الجولة دي مش هتتحفظ. العب تاني عشان تدخل الليدربورد.', limit: 'لعبت كتير. جرّب كمان شوية.', banned: 'الحساب ده مش مسموح له يدخل الليدربورد.', photo_type: 'استخدم صورة JPG أو PNG أو WebP.', photo_size: 'الصورة كبيرة أوي.', photo: 'اختار صورة الأول.', auth: 'املا الفورم تاني.', username: 'اليوزر: من ٣ لـ ٢٠ حرف إنجليزي أو أرقام أو نقطة أو _.', taken: 'اليوزر ده متاخد. جرّب غيره.', turnstile: 'كمّل التحقق اللي فوق.' }
    }
  };
  let lang = store.get('lang', /^ar/i.test(navigator.language || '') ? 'ar' : 'en');
  const t = k => T[lang][k];
  const arrow = () => (lang === 'ar' ? '←' : '→');
  let current = null; // the screen to redraw when the language changes

  function setLang(l) {
    lang = l; store.set('lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    langBtn.textContent = t('langBtn');
    langBtn.setAttribute('aria-label', t('langName'));
  }
  langBtn.addEventListener('click', () => { setLang(lang === 'ar' ? 'en' : 'ar'); if (current) current(); });

  let stage = null; // the 3D objects on the home screen
  let stopDeck = null, watchDeck = null, watchEnd = null, watchFold = null;
  const drop3d = () => {
    if (stage) { stage.destroy(); stage = null; }
    if (stopDeck) { stopDeck(); stopDeck = null; }
    if (watchDeck) { watchDeck.disconnect(); watchDeck = null; document.body.classList.remove('on-deck'); }
    if (watchFold) { watchFold.disconnect(); watchFold = null; }
    if (watchEnd) { watchEnd.disconnect(); watchEnd = null; document.body.classList.remove('on-end'); }
  };
  function show(html, cls = '') { drop3d(); app.innerHTML = `<section class="screen ${cls}">${html}</section>`; window.scrollTo(0, 0); return app.firstElementChild; }
  function playing(on) { document.body.classList.toggle('playing', on); }

  /* a countdown that reports how much time is left (1 to 0) */
  function timer(ms, tick, end) {
    let t0 = performance.now(), raf = 0, done = false;
    const step = now => { if (done) return; const f = Math.max(0, 1 - (now - t0) / ms); tick(f); if (f <= 0) { done = true; end(); } else raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return { stop() { done = true; cancelAnimationFrame(raf); }, left() { return Math.max(0, 1 - (performance.now() - t0) / ms); } };
  }
  const later = (fn, ms) => setTimeout(fn, reduce ? Math.min(ms, 400) : ms);
  const READ = 1000; // time to read each request before its clock starts

  /* ---------- pictures ---------- */
  const SVG = {
    cursor: '<svg viewBox="0 0 60 80"><path d="M6 4v62l16-15 11 25 12-5-11-25h22z" fill="#f4f1ec" stroke="#0a0a0a" stroke-width="4" stroke-linejoin="round"/></svg>',
    pen: '<svg viewBox="0 0 80 80"><path d="M40 6 62 44 48 72H32L18 44z" fill="#fb682a"/><path d="M40 6v34" stroke="#0a0a0a" stroke-width="4"/><circle cx="40" cy="44" r="6" fill="#0a0a0a"/><rect x="30" y="70" width="20" height="8" rx="2" fill="#f4f1ec"/></svg>',
    file: '<svg viewBox="0 0 80 96"><path d="M8 4h44l20 20v68H8z" fill="#f4f1ec"/><path d="M52 4v20h20" fill="#d9d4ca"/><rect x="8" y="56" width="64" height="22" fill="#fb682a"/><text x="40" y="72" text-anchor="middle" font-family="monospace" font-weight="700" font-size="13" fill="#0a0a0a">FINAL</text></svg>',
    chip: '<svg viewBox="0 0 80 100"><rect x="2" y="2" width="76" height="96" rx="4" fill="#f4f1ec"/><rect x="8" y="8" width="64" height="58" fill="#fb682a"/><text x="10" y="82" font-family="monospace" font-weight="700" font-size="10" fill="#0a0a0a">ORANGE</text><text x="10" y="93" font-family="monospace" font-size="9" fill="#0a0a0a">#FB682A</text></svg>',
    logo: '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fb682a"/><circle cx="50" cy="50" r="38" fill="none" stroke="#0a0a0a" stroke-width="3" stroke-dasharray="4 5"/><text x="50" y="59" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="25" letter-spacing="-1" fill="#0a0a0a">LOGO</text></svg>',
    doc: (ext, mess) => `<svg viewBox="0 0 38 46" aria-hidden="true"><path d="M2 2h24l10 10v32H2z" fill="${mess ? '#3a2220' : '#f4f1ec'}"/><path d="M26 2v10h10" fill="${mess ? '#5a2c28' : '#d9d4ca'}"/><rect x="2" y="28" width="34" height="11" fill="${mess ? '#ff3b30' : '#fb682a'}"/><text x="19" y="36.5" text-anchor="middle" font-family="monospace" font-weight="700" font-size="7" fill="#0a0a0a">${ext.toUpperCase()}</text></svg>`
  };

  /* ---------- screens ---------- */
  const score = [0, 0, 0, 0, 0];
  const GAMES = () => [game1, game2, game3, game4, game5];
  function done(i, total) { score[i] = Math.min(1000, total); tip(() => (i < 4 ? chapter(i + 1) : result())); }

  function loader() {
    playing(false);
    const el = show('<div class="load" aria-label="Loading">0</div>');
    const n = el.querySelector('.load');
    const t0 = performance.now(), ms = reduce ? 200 : 1100;
    const step = now => { const f = Math.min(1, (now - t0) / ms); n.textContent = Math.round(100 * (1 - Math.pow(1 - f, 3))); if (f < 1) requestAnimationFrame(step); else later(home, 250); };
    requestAnimationFrame(step);
  }

  function home() {
    current = home; playing(false); drop3d();
    const best = store.get('best', 0);
    app.innerHTML = `<div class="home" id="home">
      <section class="screen hero">
        <div class="floaters" aria-hidden="true">
          <div class="fl" style="top:16%;inset-inline-start:7%;--r:-14deg">${SVG.cursor}</div>
          <div class="fl" style="top:20%;inset-inline-end:9%;--r:18deg">${SVG.pen}</div>
          <div class="fl" style="bottom:14%;inset-inline-start:12%;--r:10deg">${SVG.file}</div>
          <div class="fl" style="bottom:18%;inset-inline-end:10%;--r:-8deg">${SVG.chip}</div>
        </div>
        <h1 class="mega">${t('home').map(l => `<span style="display:block">${l}</span>`).join('')}</h1>
        <p class="sub">${t('homeSub')}</p>
        <div class="row"><button class="go go--o" id="toDeck">${t('tools')} ↓</button><a class="go go--ghost" href="/">${t('site')} ${arrow()}</a></div>
        ${best ? `<span class="sticker">${t('best')}: ${best}</span>` : ''}
        <span class="cue" aria-hidden="true">${t('scroll')} ↓</span>
      </section>
      <section class="deck" id="deck">
        <div class="deck__pin">
          <p class="deck__eyebrow">${t('deckEyebrow')}</p>
          <h2 class="deck__t">${t('deckTitle')}</h2>
          <ol class="deck__cards">${DCCards.html(lang, arrow())}</ol>
          <p class="deck__note">${t('deckNote')}</p>
          <div data-share></div>
        </div>
      </section>
      <section class="how">
        <button class="fold" type="button">
          <span class="fold__icon" aria-hidden="true"><i class="fold__back"></i><i class="fold__paper"></i><i class="fold__front"></i></span>
          <span class="fold__name">${t('folder')}</span>
          <svg class="fold__cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2l15 11h-7.2l4 7.6-3.4 1.7-3.9-7.7L5 19.5z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>
        </button>
        <div class="ofile">
          <div class="ofile__bar"><span class="ofile__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="ofile__name" dir="ltr">thank-you_FINAL_v2.fig</span><span class="ofile__zoom" aria-hidden="true">100%</span></div>
          <div class="ofile__body">
            <div class="ofile__canvas">
              <p class="ofile__frame" aria-hidden="true" dir="ltr">Frame 1 · 1080 × 1350</p>
              <div class="by">
                <figure class="by__sel"><img class="by__ph" src="/img/peter-elgawly-art-director-cairo.webp" alt="${t('who')}" width="900" height="900" loading="lazy"><i></i><i></i><i></i><i></i></figure>
                <div class="by__c">
                  <h2 class="by__t">${t('byTitle')}</h2>
                  <p class="by__n"><small>${t('madeBy')}</small><b>${t('who')}</b><span>${t('role')}</span></p>
                  <p class="by__x">${t('about')}</p>
                  <a class="go go--o" href="/">${t('visit')} ${arrow()}</a>
                  <p class="by__links"><a href="https://www.behance.net/peterelgawly" target="_blank" rel="noopener">Behance</a><a href="https://www.linkedin.com/in/peterelgawly/" target="_blank" rel="noopener">LinkedIn</a></p>
                </div>
              </div>
            </div>
            <div class="ofile__layers" aria-hidden="true">
              <p>${t('layers')}</p>
              <ul>${t('layerNames').map((n, i) => `<li${i === 0 ? ' class="on"' : ''}>${n}</li>`).join('')}</ul>
            </div>
          </div>
        </div>
      </section>
      <a class="sticker sticker--o corner" href="/challenge/leaderboard/">${t('proto')} ${arrow()}</a>
    </div>`;
    window.scrollTo(0, 0);
    const el = $('#home');
    const deck = el.querySelector('#deck');
    stopDeck = DCCards.motion(deck);
    DCShare.mount(el.querySelector('[data-share]'), { lang });
    ['[data-card="challenge"]'].forEach(id => el.querySelector(id).addEventListener('click', () => chapter(0)));
    el.querySelector('#toDeck').addEventListener('click', () => scrollTo({ top: deck.offsetTop + (innerWidth > 720 ? deck.offsetHeight - innerHeight : 0), behavior: reduce ? 'auto' : 'smooth' }));
    // the 3D objects step back while the cards are on screen
    watchDeck = new IntersectionObserver(([e]) => document.body.classList.toggle('on-deck', e.isIntersecting), { rootMargin: '-35% 0px -35% 0px' });
    watchDeck.observe(deck);
    // the last section: a folder gets double-clicked and the file opens out of it. No 3D objects or floating button over it.
    const how = el.querySelector('.how'), fold = how.querySelector('.fold');
    watchEnd = new IntersectionObserver(([e]) => document.body.classList.toggle('on-end', e.isIntersecting), { rootMargin: '0px 0px -35% 0px' });
    watchEnd.observe(how);
    if (!reduce) {
      how.classList.add('is-wait');
      // start only once the folder is well inside the screen, so the whole file fits when it opens
      watchFold = new IntersectionObserver(([e]) => { if (e.isIntersecting) { how.classList.add('is-play'); watchFold.disconnect(); } }, { rootMargin: '0px 0px -28% 0px', threshold: 1 });
      watchFold.observe(fold);
      fold.addEventListener('click', () => how.classList.add('is-play', 'is-now'));   // no need to wait for the pointer
    }
    // flat objects move with the pointer until (or unless) the 3D ones load
    const fl = el.querySelectorAll('.fl');
    el.addEventListener('pointermove', e => {
      if (reduce) return;
      const dx = (e.clientX / innerWidth - 0.5), dy = (e.clientY / innerHeight - 0.5);
      fl.forEach((f, i) => { const k = (i % 2 ? -1 : 1) * (18 + i * 6); f.style.setProperty('--mx', (dx * k).toFixed(1) + 'px'); f.style.setProperty('--my', (dy * k).toFixed(1) + 'px'); });
    });
    import('./hero3d.js')
      .then(m => m.mount(() => el.classList.add('has3d')))
      .then(s3 => { if (!s3) return; if (!el.isConnected || current !== home) s3.destroy(); else stage = s3; })
      .catch(() => {});
  }

  function chapter(i) {
    current = () => chapter(i); playing(false);
    const b = t('brief' + (i + 1));
    const el = show(`
      <ol class="stack">${t('titles').map((x, j) => `<li class="${j === i ? 'on' : 'blur'}">${x}</li>`).join('')}</ol>
      <div class="receipt ${i % 2 ? 'tilt-r' : 'tilt-l'}">
        <h3>${b[0]}</h3><hr>
        ${i !== 1
          ? b.slice(1).map(x => `<p>— ${x}</p>`).join('')
          : `<p class="big"><code>${b[1]}</code></p><p>e.g. <code>${b[2]}</code></p><hr><p>— ${b[3]}</p><p>— ${b[4]}</p>`}
      </div>
      <button class="go go--o" id="go">${t('go')} ${arrow()}</button>`);
    el.querySelector('#go').addEventListener('click', () => { if (i === 0) startRun(); GAMES()[i](); });
    el.querySelector('#go').focus({ preventScroll: true });
  }

  function hud(game, roundTxt, pts) {
    return `<div class="hud" aria-hidden="true"><span>${t('game')} ${game}/5</span><span class="rd" data-rd>${roundTxt}</span><span class="pts" data-pts>${pts} ${t('pts')}</span></div>
      <button class="go go--ghost quit" type="button" data-quit>${t('quit')}</button>`;
  }

  /* ---------- game 1: make the logo bigger ---------- */
  function game1() {
    current = null; playing(true);
    const W = 100, H = 125, ROUNDS = 8;
    const first = { x: 50, y: 62.5, s: 30 };
    let logo = { ...first }, target = null, round = 0, total = 0, clock = null, busy = false;
    const STEPS = [
      ['bigger', l => ({ ...l, s: l.s * 1.5 })],
      ['left', l => ({ ...l, x: l.x - 17 })],
      ['smaller', l => ({ ...l, s: l.s * 0.55 })],
      ['topright', l => ({ ...l, x: W - l.s / 2 - 7, y: l.s / 2 + 7 })],
      ['centre', l => ({ ...l, x: 50, y: 62.5 })],
      ['muchbigger', l => ({ ...l, s: l.s * 1.9 })],
      ['bottomleft', l => ({ ...l, x: l.s / 2 + 7, y: H - l.s / 2 - 7 })],
      ['first', () => ({ ...first })]
    ];
    const el = show(`${hud(1, '', 0)}
      <div><span class="who">${t('client')}</span><h2 class="req" id="req"></h2></div>
      <div class="board" id="board" dir="ltr">
        <div class="target" id="tg"><span class="mono">drop<br>it here</span></div>
        <div class="logo" id="lg" tabindex="0" role="img" aria-label="Logo">${SVG.logo}<i class="handle" id="hd"></i></div>
        <div class="verdict" id="vd"><b></b><span></span></div>
      </div>
      <div class="bar"><i id="bar"></i></div>
      <button class="go go--o" id="send">${t('send')} ✓</button>`, 'g');
    const board = $('#board', el), lg = $('#lg', el), hd = $('#hd', el), tg = $('#tg', el), bar = $('#bar', el), req = $('#req', el), vd = $('#vd', el);
    const rd = el.querySelector('[data-rd]'), pts = el.querySelector('[data-pts]');
    el.querySelector('[data-quit]').addEventListener('click', () => { clock && clock.stop(); home(); });

    const fit = l => { const s = Math.min(82, Math.max(12, l.s)); return { s, x: Math.min(W - s / 2, Math.max(s / 2, l.x)), y: Math.min(H - s / 2, Math.max(s / 2, l.y)) }; };
    const place = (node, l) => { node.style.left = (l.x - l.s / 2) + '%'; node.style.top = ((l.y - l.s / 2) / H * 100) + '%'; node.style.width = l.s + '%'; node.style.height = (l.s / H * 100) + '%'; };
    const overlap = (a, b) => {
      const ix = Math.max(0, Math.min(a.x + a.s / 2, b.x + b.s / 2) - Math.max(a.x - a.s / 2, b.x - b.s / 2));
      const iy = Math.max(0, Math.min(a.y + a.s / 2, b.y + b.s / 2) - Math.max(a.y - a.s / 2, b.y - b.s / 2));
      const i = ix * iy; return i / (a.s * a.s + b.s * b.s - i);
    };
    place(lg, logo);

    function next() {
      if (round >= ROUNDS) return finish();
      busy = false;
      const [key, fn] = STEPS[round];
      target = fit(fn(logo));
      place(tg, target);
      req.textContent = t('req')[key];
      req.classList.remove('pop'); void req.offsetWidth; req.classList.add('pop');
      rd.textContent = `${t('round')} ${round + 1}/${ROUNDS}`;
      const ms = 12000 - round * 500;
      clock = null; bar.style.transform = 'scaleX(1)';
      later(() => { if (!el.isConnected || busy) return; clock = timer(ms, f => { bar.style.transform = `scaleX(${f})`; }, () => submit(0)); }, READ);
    }
    function submit(left) {
      if (busy) return; busy = true; clock && clock.stop();
      const m = overlap(logo, target);
      const got = m < 0.25 ? 0 : Math.round(125 * m * (0.7 + 0.3 * left));
      total += got; pts.textContent = `${total} ${t('pts')}`;
      vd.querySelector('b').textContent = Math.round(m * 100) + '%';
      vd.querySelector('span').textContent = (m >= 0.82 ? t('react')[0] : m >= 0.55 ? t('react')[1] : t('react')[2]) + `  +${got}`;
      vd.classList.add('on');
      later(() => { if (!el.isConnected) return; vd.classList.remove('on'); round++; next(); }, 1700);
    }
    $('#send', el).addEventListener('click', () => submit(clock ? clock.left() : 1));

    // drag to move, corner to resize, two fingers to pinch, wheel to resize
    const ptrs = new Map(); let drag = null;
    const unit = () => board.getBoundingClientRect().width / W;
    const centre = () => { const r = board.getBoundingClientRect(), u = r.width / W; return [r.left + logo.x * u, r.top + logo.y * u]; };
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const update = () => { logo = fit(logo); place(lg, logo); };
    board.addEventListener('pointerdown', e => {
      if (busy) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { board.setPointerCapture(e.pointerId); } catch (err) {}
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; drag = { mode: 'pinch', d0: dist(a, b) || 1, s0: logo.s }; return; }
      if (e.target === hd) { const [cx, cy] = centre(); drag = { mode: 'size', cx, cy, d0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1, s0: logo.s }; }
      else if (e.target.closest('#lg')) drag = { mode: 'move', px: e.clientX, py: e.clientY, x0: logo.x, y0: logo.y, u: unit() };
      else drag = null;
      e.preventDefault();
    });
    board.addEventListener('pointermove', e => {
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!drag || busy) return;
      if (drag.mode === 'move') { logo.x = drag.x0 + (e.clientX - drag.px) / drag.u; logo.y = drag.y0 + (e.clientY - drag.py) / drag.u; }
      else if (drag.mode === 'size') logo.s = drag.s0 * Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) / drag.d0;
      else if (drag.mode === 'pinch' && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; logo.s = drag.s0 * dist(a, b) / drag.d0; }
      update();
    });
    const up = e => { ptrs.delete(e.pointerId); if (!ptrs.size || (drag && drag.mode === 'pinch')) drag = null; };
    board.addEventListener('pointerup', up); board.addEventListener('pointercancel', up);
    board.addEventListener('wheel', e => { if (busy) return; e.preventDefault(); logo.s *= 1 - Math.max(-0.2, Math.min(0.2, e.deltaY * 0.0015)); update(); }, { passive: false });
    lg.addEventListener('keydown', e => {
      if (busy) return;
      const k = e.shiftKey ? 5 : 1, m = { ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, -k], ArrowDown: [0, k] }[e.key];
      if (m) { logo.x += m[0]; logo.y += m[1]; }
      else if (e.key === '+' || e.key === '=') logo.s *= 1.05;
      else if (e.key === '-') logo.s /= 1.05;
      else if (e.key === 'Enter') return submit(clock ? clock.left() : 1);
      else return;
      e.preventDefault(); update();
    });

    function finish() { done(0, total); }
    next();
  }

  /* ---------- game 2: final_FINAL_v2.pdf ---------- */
  function game2() {
    current = null; playing(true);
    const ROUNDS = 6;
    const CLIENTS = ['Nile Bakery', 'Sahara Coffee', 'Masr Motors', 'Delta Dental', 'Cairo Gym', 'Red Sea Hotel', 'Luxor Tea', 'Giza Games'];
    const ITEMS = ['Logo', 'Poster', 'Menu', 'Banner', 'Flyer', 'Brochure', 'Post', 'Label'];
    const EXTS = ['pdf', 'png', 'jpg', 'ai', 'svg'];
    const MESS = [
      (i, e) => `${i} final.${e}`, (i, e) => `${i} final FINAL.${e}`, (i, e) => `${i} final FINAL (2).${e}`,
      (i, e) => `${i} final FINAL (2) copy.${e}`, (i, e) => `${i} FINAL real USE THIS.${e}`, (i, e) => `final_final_v2_REAL (1).${e}`
    ];
    const cl = shuffle(CLIENTS), it = shuffle(ITEMS), v0 = 1 + Math.floor(Math.random() * 3);
    let round = 0, total = 0, miss = 0, clock = null, busy = false, want = '';
    const el = show(`${hud(2, '', 0)}
      <div class="rev">
        <h2 class="mega" id="rv"></h2>
        <div class="tags" id="tags"></div>
      </div>
      <div class="field">
        <input id="fi" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="${esc(t('typeHere'))}" placeholder="${esc(t('typeHere'))}">
        <div class="prog"><i id="pg"></i></div>
        <div class="fb" id="fb" role="status"></div>
      </div>
      <div class="bar"><i id="bar"></i></div>
      <button class="go go--o" id="save">${t('save')} ↵</button>
      <div class="desk"><h4>${t('yourDesk')}</h4><div class="files" id="files"></div></div>`, 'g');
    const fi = $('#fi', el), pg = $('#pg', el), fb = $('#fb', el), bar = $('#bar', el), files = $('#files', el);
    const rd = el.querySelector('[data-rd]'), pts = el.querySelector('[data-pts]');
    el.querySelector('[data-quit]').addEventListener('click', () => { clock && clock.stop(); home(); });

    function next() {
      if (round >= ROUNDS) return finish();
      busy = false;
      const c = cl[round % cl.length], i = it[round % it.length], e = rand(EXTS), v = String(v0 + round).padStart(2, '0');
      want = `${c.replace(/\s+/g, '')}_${i}_v${v}.${e}`;
      $('#rv', el).innerHTML = `${t('revision')} <em>${v}</em>`;
      $('#tags', el).innerHTML = `<span class="sticker">${c}</span><span class="sticker">${i}</span><span class="sticker">.${e.toUpperCase()}</span>`;
      rd.textContent = `${t('round')} ${round + 1}/${ROUNDS}`;
      fi.value = ''; fi.className = ''; fi.disabled = false; pg.style.width = '0'; fb.textContent = ''; fb.className = 'fb';
      fi.focus({ preventScroll: true });
      clock = null; bar.style.transform = 'scaleX(1)';
      later(() => { if (!el.isConnected || busy) return; clock = timer(26000 - round * 1500, f => { bar.style.transform = `scaleX(${f})`; }, () => submit(true)); }, READ);
    }
    fi.addEventListener('input', () => {
      const v = fi.value.trim().toLowerCase(), w = want.toLowerCase();
      const okSoFar = w.startsWith(v);
      fi.classList.toggle('bad', !okSoFar && v.length > 0);
      fi.classList.toggle('good', okSoFar && v === w);
      let n = 0; while (n < v.length && v[n] === w[n]) n++;
      pg.style.width = (n / w.length * 100) + '%';
    });
    function addFile(name, ext, mess) {
      const d = document.createElement('div');
      d.className = 'file' + (mess ? ' mess' : '');
      d.innerHTML = `${SVG.doc(ext, mess)}<span>${esc(name)}</span>`;
      files.appendChild(d);
    }
    function submit(late) {
      if (busy) return; busy = true; clock && clock.stop();
      const left = late ? 0 : clock ? clock.left() : 1;
      const right = !late && fi.value.trim().toLowerCase() === want.toLowerCase();
      const ext = want.split('.').pop(), item = want.split('_')[1].toLowerCase();
      fi.disabled = true;
      if (right) {
        const got = Math.round(166 * (0.6 + 0.4 * left));
        total += got; pts.textContent = `${total} ${t('pts')}`;
        fb.className = 'fb ok'; fb.textContent = `${t('saved')} +${got}`;
        fi.classList.add('good');
        addFile(want, ext, false);
      } else {
        fb.className = 'fb no';
        fb.innerHTML = `${late ? t('late') : t('wrong')}: <code>${esc(want)}</code>`;
        fi.classList.add('bad');
        addFile(MESS[Math.min(miss, MESS.length - 1)](item, ext), ext, true);
        miss++;
      }
      later(() => { if (!el.isConnected) return; round++; next(); }, right ? 1300 : 3000);
    }
    fi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(false); } });
    $('#save', el).addEventListener('click', () => submit(false));
    function finish() { done(1, total); }
    next();
  }

  /* ---------- game 3: pixel perfect ---------- */
  function game3() {
    current = null; playing(true);
    const PX = 4; // the board is drawn as a 400px design, so 1 unit = 4px
    const bars = (x, y, ws) => ws.map((w, i) => ({ k: 'bar', x, y: y + i * 8, w, h: 3.5 }));
    const LAYOUTS = [
      { key: 'centre', axis: 'x', still: [{ k: 'card', x: 10, y: 10, w: 80, h: 80 }, { k: 'bar', x: 28, y: 62, w: 44, h: 3.5 }, { k: 'bar', x: 34, y: 70, w: 32, h: 3.5 }], move: { k: 'logo', x: 38, y: 26, w: 24, h: 24 } },
      { key: 'left', axis: 'x', still: [{ k: 'head', x: 14, y: 20, w: 56, h: 8 }, ...bars(14, 36, [72, 72, 46])], move: { k: 'btn', x: 14, y: 68, w: 30, h: 10 } },
      { key: 'vspace', axis: 'y', still: [{ k: 'box', x: 20, y: 10, w: 60, h: 18 }, { k: 'box', x: 20, y: 72, w: 60, h: 18 }], move: { k: 'box', x: 20, y: 41, w: 60, h: 18 } },
      { key: 'dot', axis: 'xy', still: [{ k: 'ring', x: 20, y: 20, w: 60, h: 60 }], move: { k: 'dot', x: 45, y: 45, w: 10, h: 10 } },
      { key: 'hspace', axis: 'x', still: [{ k: 'box', x: 12, y: 41, w: 18, h: 18 }, { k: 'box', x: 70, y: 41, w: 18, h: 18 }], move: { k: 'box', x: 41, y: 41, w: 18, h: 18 } },
      { key: 'tops', axis: 'y', still: [{ k: 'photo', x: 10, y: 20, w: 38, h: 46 }], move: { k: 'para', x: 54, y: 20, w: 36, h: 30 } },
      { key: 'card', axis: 'xy', still: [{ k: 'card2', x: 12, y: 18, w: 62, h: 46 }], move: { k: 'btn', x: 31, y: 36.5, w: 24, h: 9 } },
      { key: 'margin', axis: 'x', still: [{ k: 'card', x: 10, y: 10, w: 80, h: 80 }, { k: 'sq', x: 18, y: 18, w: 14, h: 14 }, ...bars(18, 44, [64, 64, 40])], move: { k: 'sq', x: 68, y: 18, w: 14, h: 14 } }
    ];
    const ROUNDS = LAYOUTS.length;
    let round = 0, total = 0, clock = null, busy = false, pos = null, lay = null;
    const el = show(`${hud(3, '', 0)}
      <div><span class="who">${t('pxTask')}</span><h2 class="req" id="req"></h2></div>
      <div class="board board--sq" id="board" dir="ltr"><div class="verdict" id="vd"><b></b><span></span></div></div>
      <div class="bar"><i id="bar"></i></div>
      <button class="go go--o" id="chk">${t('check')} ✓</button>`, 'g');
    const board = $('#board', el), bar = $('#bar', el), req = $('#req', el), vd = $('#vd', el);
    const rd = el.querySelector('[data-rd]'), pts = el.querySelector('[data-pts]');
    el.querySelector('[data-quit]').addEventListener('click', () => { clock && clock.stop(); home(); });
    const put = (n, r) => { n.style.left = r.x + '%'; n.style.top = r.y + '%'; n.style.width = r.w + '%'; n.style.height = r.h + '%'; };
    const part = (r, cls) => { const n = document.createElement('div'); n.className = `px k-${r.k} ${cls || ''}`; put(n, r); board.insertBefore(n, vd); return n; };
    let mv = null;

    function next() {
      if (round >= ROUNDS) return done(2, total);
      busy = false;
      board.querySelectorAll('.px, .guide').forEach(n => n.remove());
      lay = LAYOUTS[round];
      lay.still.forEach(r => part(r));
      const off = () => (6 + Math.random() * 9) * (Math.random() < 0.5 ? -1 : 1);
      const m = lay.move;
      pos = { x: m.x + (lay.axis.includes('x') ? off() : 0), y: m.y + (lay.axis.includes('y') ? off() : 0) };
      pos.x = Math.min(100 - m.w, Math.max(0, pos.x)); pos.y = Math.min(100 - m.h, Math.max(0, pos.y));
      mv = part({ ...m, ...pos }, 'mv');
      mv.tabIndex = 0; mv.setAttribute('role', 'img'); mv.setAttribute('aria-label', t('px')[lay.key]);
      req.textContent = t('px')[lay.key];
      req.classList.remove('pop'); void req.offsetWidth; req.classList.add('pop');
      rd.textContent = `${t('round')} ${round + 1}/${ROUNDS}`;
      clock = null; bar.style.transform = 'scaleX(1)';
      later(() => { if (!el.isConnected || busy) return; clock = timer(16000 - round * 600, f => { bar.style.transform = `scaleX(${f})`; }, () => check(0)); }, READ);
    }
    function check(left) {
      if (busy) return; busy = true; clock && clock.stop();
      const m = lay.move, off = Math.hypot(pos.x - m.x, pos.y - m.y) * PX;
      const got = Math.round(125 * Math.max(0, 1 - off / 24) * (0.8 + 0.2 * left));
      total += got; pts.textContent = `${total} ${t('pts')}`;
      const g = part(m, 'guide ghost'); g.classList.remove('px');
      if (lay.axis.includes('x')) { const v = document.createElement('i'); v.className = 'guide gv'; v.style.left = (m.x + m.w / 2) + '%'; board.insertBefore(v, vd); }
      if (lay.axis.includes('y')) { const h = document.createElement('i'); h.className = 'guide gh'; h.style.top = (m.y + m.h / 2) + '%'; board.insertBefore(h, vd); }
      later(() => {
        if (!el.isConnected) return;
        const r = Math.round(off);
        vd.querySelector('b').textContent = r < 1 ? '0px' : r + 'px';
        vd.querySelector('span').textContent = (r < 1 ? t('perfect') : `${t('off')}`) + `  +${got}`;
        vd.classList.add('on');
        later(() => { if (!el.isConnected) return; vd.classList.remove('on'); round++; next(); }, 1500);
      }, 700);
    }
    $('#chk', el).addEventListener('click', () => check(clock ? clock.left() : 1));

    let drag = null;
    board.addEventListener('pointerdown', e => {
      if (busy || !e.target.classList.contains('mv')) return;
      const u = board.getBoundingClientRect().width / 100;
      drag = { px: e.clientX, py: e.clientY, x0: pos.x, y0: pos.y, u };
      try { board.setPointerCapture(e.pointerId); } catch (err) {}
      mv.classList.add('held'); e.preventDefault();
    });
    const move = (dx, dy) => {
      const m = lay.move;
      if (lay.axis.includes('x')) pos.x = Math.min(100 - m.w, Math.max(0, dx));
      if (lay.axis.includes('y')) pos.y = Math.min(100 - m.h, Math.max(0, dy));
      put(mv, { ...m, ...pos });
    };
    board.addEventListener('pointermove', e => { if (drag && !busy) move(drag.x0 + (e.clientX - drag.px) / drag.u, drag.y0 + (e.clientY - drag.py) / drag.u); });
    const up = () => { drag = null; mv && mv.classList.remove('held'); };
    board.addEventListener('pointerup', up); board.addEventListener('pointercancel', up);
    board.addEventListener('keydown', e => {
      if (busy || e.target !== mv) return;
      const k = e.shiftKey ? 2.5 : 0.25, d = { ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, -k], ArrowDown: [0, k] }[e.key];
      if (d) { e.preventDefault(); move(pos.x + d[0], pos.y + d[1]); }
      else if (e.key === 'Enter') check(clock ? clock.left() : 1);
    });
    next();
  }

  /* ---------- little posters for games 4 and 5 ---------- */
  const P = (style, inner) => `<div class="pst" style="${style}">${inner}</div>`;
  const PAIRS = {
    contrast: [P('background:#111', '<b style="color:#fff">SUMMER<br>SALE</b><i style="color:#fb682a">50% OFF</i>'),
               P('background:#fff', '<b style="color:#ffe94d">SUMMER<br>SALE</b><i style="color:#ffd9bf">50% OFF</i>')],
    fonts: [P('background:#f3f0e8', '<b>NILE<br>COFFEE</b><i>Fresh every morning</i>'),
            P('background:#f3f0e8', '<b style="font-family:\'Brush Script MT\',cursive;font-weight:400;text-transform:none;font-size:2.3em">Nile Coffee</b><i style="font-family:Impact,sans-serif;font-style:normal">OPEN NOW!!!</i><i style="font-family:\'Courier New\',monospace">Fresh every</i><i style="font-family:\'Times New Roman\',serif">morning</i>')],
    stretch: [P('background:#f3f0e8;align-items:center', '<span class="pl"></span><b style="font-size:1em">DELTA DENTAL</b>'),
              P('background:#f3f0e8;align-items:center', '<span class="pl" style="transform:scaleX(1.75)"></span><b style="font-size:1em">DELTA DENTAL</b>')],
    crowd: [P('background:#fb682a;padding:16%', '<b style="color:#111">BIG<br>NEWS</b><i style="color:#111">Opening on Friday</i>'),
            P('background:#fb682a;padding:3%;gap:2px', '<b style="color:#111;font-size:2.4em">BIG NEWS</b><i style="color:#111">Opening Friday!! Call now 0100 000 0000</i><i style="color:#111">Free gift · Best prices · Visit us</i><i style="color:#111">Facebook · Instagram · TikTok</i>')],
    align: [P('background:#111', '<b style="color:#fff">CAIRO<br>GYM</b><i style="color:#bbb">Train with us</i><span class="pbtn">JOIN</span>'),
            P('background:#111', '<b style="color:#fff;text-align:center;align-self:center">CAIRO<br>GYM</b><i style="color:#bbb;text-align:right;align-self:flex-end">Train with us</i><span class="pbtn" style="align-self:center">JOIN</span>')],
    colors: [P('background:#111', '<b style="color:#fff">LUXOR<br><span style="color:#fb682a">TEA</span></b><i style="color:#999">Since 1952</i>'),
             P('background:linear-gradient(135deg,#00e5ff,#ff00c8,#ffe600)', '<b><span style="color:#ff0">LUX</span><span style="color:#0f0">OR</span><br><span style="color:#f00">T</span><span style="color:#00f">EA</span></b><i style="color:#8000ff">Since 1952</i>')],
    lowres: [P('background:#f3f0e8', '<span class="pimg"></span><b style="font-size:1em">RED SEA HOTEL</b>'),
             P('background:#f3f0e8', '<span class="pimg" style="filter:blur(3px) contrast(1.3)"></span><b style="font-size:1em;filter:blur(1px)">RED SEA HOTEL</b>')],
    hier: [P('background:#f3f0e8', '<b>JAZZ<br>NIGHT</b><i>Friday · 9 pm</i><i>Downtown Cairo</i>'),
           P('background:#f3f0e8', '<i style="font-weight:600">Jazz night</i><i style="font-weight:600">Friday · 9 pm</i><i style="font-weight:600">Downtown Cairo</i><i style="font-weight:600">Tickets at door</i>')],
    effects: [P('background:#111', '<b style="color:#fff">GIZA<br>GAMES</b><i style="color:#fb682a">Level up</i>'),
              P('background:#111', '<b style="color:#ffe600;-webkit-text-stroke:2px #f0f;text-shadow:3px 3px 0 #0ff,6px 6px 0 #f00;font-style:italic">GIZA<br>GAMES</b><i style="color:#0f0;text-shadow:0 0 6px #0f0">Level up</i>')],
    busy: [P('background:#f3f0e8', '<span class="ppanel"><b>MASR<br>MOTORS</b><i>Test drive today</i></span>'),
           P('background:repeating-linear-gradient(45deg,#111 0 8px,#fb682a 8px 16px)', '<b style="color:#fff">MASR<br>MOTORS</b><i style="color:#fff">Test drive today</i>')]
  };
  const STYLES = {
    pop: P('background:#111;justify-content:center', '<b style="color:#fb682a;font-size:2.4em">BRAND</b><i style="color:#fff;font-weight:800">NOW</i>'),
    premium: P('background:#0c0c0c;justify-content:center;align-items:center', '<b style="color:#c9a96e;font-family:Georgia,serif;font-weight:400;letter-spacing:.3em;font-size:.95em">BRAND</b><i style="color:#c9a96e;opacity:.6;letter-spacing:.2em;font-size:.55em">EST. 1998</i>'),
    apple: P('background:#fff;justify-content:center;align-items:center', '<span class="papple"></span><i style="color:#111;font-size:.6em">Brand. Simply.</i>'),
    fun: P('background:#ffd23f;justify-content:center;align-items:center;overflow:hidden', '<span class="pfun"></span><b style="color:#ff3d7f;transform:rotate(-8deg);font-size:1.7em">BRAND!</b>'),
    corp: P('background:#fff;padding:0', '<span class="pcorp"></span><span class="pgrid"></span>'),
    minimal: P('background:#f3f0e8;justify-content:center;align-items:center', '<i style="color:#111;font-size:.6em;letter-spacing:.2em">BRAND</i>'),
    biglogo: P('background:#f3f0e8;justify-content:center;align-items:center;overflow:hidden', '<span class="pl" style="width:150%;height:auto;aspect-ratio:1"></span>'),
    busy: P('background:#7cf;gap:1px', '<b style="color:#f0f;font-size:1.1em">BRAND!!</b><i style="color:#f00">SALE SALE</i><i style="color:#080">Call now</i><i style="color:#00f">Free gift</i><i style="color:#ff0;background:#000">BEST</i>')
  };

  /* a round of "tap the right card" shared by games 4 and 5 */
  function pickGame(n, { rounds, ms, per, cls, title, build, why }) {
    current = null; playing(true);
    let round = 0, total = 0, clock = null, busy = false, ans = 0;
    const el = show(`${hud(n, '', 0)}
      <div><span class="who" id="who"></span><h2 class="req" id="req"></h2></div>
      <div class="picks ${cls}" id="picks"></div>
      <div class="bar"><i id="bar"></i></div>
      <div class="fb" id="fb" role="status"></div>`, 'g');
    const picks = $('#picks', el), bar = $('#bar', el), req = $('#req', el), fb = $('#fb', el), who = $('#who', el);
    const rd = el.querySelector('[data-rd]'), pts = el.querySelector('[data-pts]');
    el.querySelector('[data-quit]').addEventListener('click', () => { clock && clock.stop(); home(); });
    function next() {
      if (round >= rounds) return done(n - 1, total);
      busy = false;
      const r = build(round);
      ans = r.answer;
      who.textContent = title.who; req.textContent = r.text;
      req.classList.remove('pop'); void req.offsetWidth; req.classList.add('pop');
      picks.innerHTML = r.cards.map((c, i) => `<button class="pick" type="button" data-i="${i}" aria-label="${i + 1}">${c}</button>`).join('');
      fb.textContent = ''; fb.className = 'fb';
      rd.textContent = `${t('round')} ${round + 1}/${rounds}`;
      clock = null; bar.style.transform = 'scaleX(1)';
      later(() => { if (!el.isConnected || busy) return; clock = timer(ms, f => { bar.style.transform = `scaleX(${f})`; }, () => choose(-1)); }, READ);
    }
    function choose(i) {
      if (busy) return; busy = true;
      const left = i < 0 ? 0 : clock ? clock.left() : 1;
      clock && clock.stop();
      const ok = i === ans, got = ok ? Math.round(per * (0.5 + 0.5 * left)) : 0;
      total += got; pts.textContent = `${total} ${t('pts')}`;
      const cards = picks.querySelectorAll('.pick');
      cards[ans].classList.add('right');
      if (i >= 0 && !ok) cards[i].classList.add('wrong');
      fb.className = 'fb ' + (ok ? 'ok' : 'no');
      fb.textContent = `${ok ? t('right') : t('nope')} · ${why(round)}${ok ? `  +${got}` : ''}`;
      later(() => { if (!el.isConnected) return; round++; next(); }, 1900);
    }
    picks.addEventListener('click', e => { const b = e.target.closest('.pick'); if (b) choose(+b.dataset.i); });
    next();
  }

  function game4() {
    const keys = shuffle(Object.keys(PAIRS));
    pickGame(4, {
      rounds: 10, ms: 7000, per: 100, cls: 'picks--2', title: { get who() { return t('pickWho'); } },
      build: r => { const k = keys[r], proLeft = Math.random() < 0.5, [pro, ama] = PAIRS[k]; return { text: t('pick'), answer: proLeft ? 0 : 1, cards: proLeft ? [pro, ama] : [ama, pro] }; },
      why: r => t('why')[keys[r]]
    });
  }

  function game5() {
    const asks = shuffle(Object.keys(T.en.says)), opts = [];
    pickGame(5, {
      rounds: asks.length, ms: 10000, per: 143, cls: 'picks--4', title: { get who() { return t('client'); } },
      build: r => {
        const k = asks[r], others = shuffle(Object.keys(STYLES).filter(s => s !== k)).slice(0, 3), all = shuffle([k, ...others]);
        opts[r] = k;
        return { text: t('says')[k], answer: all.indexOf(k), cards: all.map(s => STYLES[s]) };
      },
      why: r => `${t('meant')}: ${t('styles')[opts[r]]}`
    });
  }

  /* ---------- leaderboard: sign in and save the score ---------- */
  const API = (window.DC_API || '').replace(/\/$/, '');
  const token = { get: () => { try { return localStorage.getItem('dc-token') || ''; } catch (e) { return ''; } }, set: v => { try { v ? localStorage.setItem('dc-token', v) : localStorage.removeItem('dc-token'); } catch (e) {} } };
  async function api(p, o = {}) {
    if (!API) throw Object.assign(new Error('soon'), { code: 'soon' });
    const init = { method: o.method || 'GET', headers: {} };
    if (token.get()) init.headers['x-player'] = token.get();
    if (o.json !== undefined) { init.headers['content-type'] = 'application/json'; init.body = JSON.stringify(o.json); }
    else if (o.body) { init.headers['content-type'] = o.type; init.body = o.body; }
    const r = await fetch(API + p, init);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(d.error || 'error'); e.code = d.error || 'error'; throw e; }
    if (d.token) token.set(d.token);
    return d;
  }
  let cfg = null, runId = null, saved = null;
  const cfgReady = api('/config').then(c => (cfg = c)).catch(() => null);
  function startRun() {
    runId = null; saved = null;
    cfgReady.then(c => c && api('/run/start', { method: 'POST' }).then(r => { runId = r.runId; }).catch(() => {}));
  }
  const loadScript = (() => { const seen = {}; return src => seen[src] || (seen[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = no; document.head.appendChild(s); })); })();
  const initials = n => [...String(n || '?').trim()].filter((c, i, a) => i === 0 || a[i - 1] === ' ').slice(0, 2).join('').toUpperCase();
  function errText(e) {
    const m = t('errs');
    return m[e && e.code] || m.error;
  }

  async function joinBox(box) {
    const c = await cfgReady;
    if (!box.isConnected) return;
    if (!c || c.ready === false) { box.innerHTML = `<span class="sticker">${t('boardSoon')}</span>`; return; }
    if (saved) return showSaved(box);
    if (!runId) { box.innerHTML = `<p class="sub">${t('errs').run}</p>`; return; }
    let me = null;
    try { me = (await api('/me')).me; } catch (e) {}
    if (!box.isConnected) return;
    entryForm(box, me);
  }

  /* square-crop and shrink a photo to 512px before it leaves the device */
  async function shrink(file) {
    const img = await createImageBitmap(file);
    const s = Math.min(img.width, img.height), out = Math.min(512, s);
    const c = document.createElement('canvas'); c.width = c.height = out;
    c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, out, out);
    return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.86));
  }

  /* name, username and photo. No login: this browser is remembered. */
  function entryForm(box, me) {
    let blob = null, preview = me ? me.photo : null, remove = false, token = '';
    box.innerHTML = `<form class="receipt join__r" id="pf" novalidate>
        <h3>${t('join')}</h3><p>${t('joinSub')}</p><hr>
        <label class="lbl" for="pn">${t('nameLbl')}</label>
        <input id="pn" maxlength="24" autocomplete="name" dir="auto" value="${esc(me ? me.name : '')}">
        <label class="lbl" for="pu">${t('userLbl')}</label>
        <div class="at" dir="ltr"><span aria-hidden="true">@</span><input id="pu" maxlength="20" autocomplete="nickname" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(me ? me.username : '')}"></div>
        <p class="hint">${t('userHint')}</p>
        <span class="lbl">${t('photoLbl')}</span>
        <div class="ph">
          <span class="av" id="av"></span>
          <div class="phc">
            <label class="phu"><input type="file" accept="image/jpeg,image/png,image/webp" id="pfile">${t('upload')}</label>
            <button type="button" id="prm">${t('noPhoto')}</button>
          </div>
        </div>
        <p class="note">${t('consent')}</p>
        <div id="ts"></div>
        <button class="go go--o" type="submit" id="sv">${t('saveScore')}</button>
        <p class="err" id="jerr" role="alert"></p>
        ${me ? `<button type="button" class="link" id="so">${t('signOut')}</button>` : ''}
      </form>`;
    const f = $('#pf', box), nm = $('#pn', box), un = $('#pu', box), av = $('#av', box), jerr = $('#jerr', box), sv = $('#sv', box);
    const paint = () => {
      av.style.backgroundImage = preview ? `url("${preview}")` : '';
      av.textContent = preview ? '' : initials(nm.value || '?');
      $('#prm', box).hidden = !preview;
    };
    paint();
    nm.addEventListener('input', paint);
    un.addEventListener('input', () => { un.value = un.value.toLowerCase().replace(/^@+/, '').replace(/\s+/g, '.'); });
    $('#prm', box).addEventListener('click', () => { blob = null; preview = null; remove = true; $('#pfile', box).value = ''; paint(); });
    $('#pfile', box).addEventListener('change', async e => {
      const file = e.target.files[0]; if (!file) return;
      try { blob = await shrink(file); preview = URL.createObjectURL(blob); remove = false; jerr.textContent = ''; paint(); }
      catch (er) { jerr.textContent = t('errs').photo_type; }
    });
    const so = $('#so', box);
    if (so) so.addEventListener('click', () => { token.set(''); entryForm(box, null); });
    if (cfg.turnstileSiteKey && !me) loadScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit').then(() => {
      if (box.isConnected) turnstile.render($('#ts', box), { sitekey: cfg.turnstileSiteKey, theme: 'light', callback: v => { token = v; } });
    }).catch(() => {});
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (sv.disabled) return;
      sv.disabled = true; sv.textContent = t('saving'); jerr.textContent = '';
      try {
        let p = await api('/join', { method: 'POST', json: { name: nm.value, username: un.value, removePhoto: remove, turnstile: token } });
        if (blob) p = await api('/photo', { method: 'POST', body: blob, type: 'image/jpeg' });
        const r = await api('/run/finish', { method: 'POST', json: { runId, scores: score.slice() } });
        saved = { ...r, me: p.me, pending: p.me.photoStatus === 'pending' };
        showSaved(box);
      } catch (er) {
        jerr.textContent = errText(er);
        sv.disabled = er.code === 'run' || er.code === 'too_old'; sv.textContent = t('saveScore');
      }
    });
  }

  const rankIdx = sum => (sum < 1500 ? 0 : sum < 3000 ? 1 : sum < 4000 ? 2 : sum < 4600 ? 3 : 4);
  function showSaved(box) {
    const i = rankIdx(saved.best), d = { rank: saved.rank, name: saved.me.name, photo: saved.me.photo, score: saved.best };
    box.innerHTML = `<div class="saved">
        <p class="ttl">${t('rankLbl')} #${saved.rank} · ${t('rankSub')(saved.best)}</p>
        <div class="mycard">${DCBadge.card({ ...d, sub: '@' + saved.me.username + ' · ' + t('ranks')[i], pts: t('pts') })}</div>
        ${saved.rank <= 3 ? `<p class="sub">${t('topNote')}</p>` : ''}
        ${saved.pending ? `<p class="sub">${t('pendingPhoto')}</p>` : ''}
        <div class="mycard-acts"><button class="go go--o" type="button" id="shr">${t('share')} ↗</button><a class="go go--ghost" href="/challenge/leaderboard/">${t('seeBoard')} ${arrow()}</a></div>
        <p class="sub" id="shm" role="status"></p>
      </div>`;
    DCBadge.tilt(box);
    const shr = $('#shr', box), msg = $('#shm', box);
    shr.addEventListener('click', async () => {
      shr.disabled = true;
      const month = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date());
      try { const how = await DCBadge.share({ ...d, subEn: `@${saved.me.username} · ${T.en.ranks[i]} · ${month}`, pts: 'pts', text: t('shareText')(saved.best) }); msg.textContent = how === 'downloaded' ? t('downloaded') : ''; }
      catch (e) { msg.textContent = t('shareErr'); }
      shr.disabled = false;
    });
  }

  /* ---------- between games ---------- */
  let tipsLeft = [];
  function tip(after) {
    current = () => tip(after); playing(false);
    if (!tipsLeft.length) tipsLeft = shuffle(T.en.tips.map((_, i) => i));
    const i = tipsLeft.pop();
    const el = show(`<div class="tip"><small>${t('tip')} #${i + 1}</small><p>${t('tips')[i]}</p></div>
      <button class="go go--o" id="nx">${t('next')} ${arrow()}</button>`);
    current = () => { const n = el.isConnected; if (n) { el.querySelector('small').textContent = `${t('tip')} #${i + 1}`; el.querySelector('p').textContent = t('tips')[i]; el.querySelector('#nx').textContent = t('next') + ' ' + arrow(); } };
    el.querySelector('#nx').addEventListener('click', after);
    el.querySelector('#nx').focus({ preventScroll: true });
  }

  function result() {
    current = result; playing(false);
    const sum = score.reduce((a, b) => a + b, 0), max = 5000;
    const rank = t('ranks')[rankIdx(sum)];
    const best = store.get('best', 0), isBest = sum > best;
    if (isBest) store.set('best', sum);
    const d = new Date(), date = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    const el = show(`
      <p class="ttl">${t('title')}</p>
      <h1 class="mega">${rank.split(' ').map((w, i, a) => i === a.length - 1 ? `<em>${w}</em>` : w).join(' ')}</h1>
      <div class="receipt print">
        <h3 class="c">${t('receipt')}</h3>
        <p class="c">peter.elgawly.com/challenge</p><hr>
        <p class="ln"><span>${t('date')}</span><span>${date}</span></p><hr>
        ${score.map((v, i) => `<p class="ln"><span>0${i + 1} ${t('games')[i]}</span><span>${v}</span></p>`).join('')}<hr>
        <p class="ln big"><span>${t('total')}</span><span>${sum} / ${max}</span></p>
        <p class="ln"><span>${t('best')}</span><span>${Math.max(best, sum)}${isBest ? ' ★' : ''}</span></p><hr>
        <p class="c">${t('thanks')}</p>
      </div>
      ${isBest && best ? `<span class="sticker sticker--o">${t('newBest')}</span>` : ''}
      <div class="row"><button class="go go--o" id="ag">${t('again')} ↻</button><a class="go go--ghost" href="/">${t('made')} ↗</a></div>
      <div data-share></div>
      <div class="join" id="join"></div>`, 'res');
    DCShare.mount(el.querySelector('[data-share]'), { lang, text: t('shareText')(sum) });
    el.querySelector('#ag').addEventListener('click', () => { score.fill(0); saved = null; chapter(0); });
    joinBox($('#join', el));
  }

  setLang(lang);
  loader();
})();
