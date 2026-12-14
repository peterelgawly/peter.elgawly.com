/* The Designer Challenge leaderboard page */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app'), langBtn = $('#lang');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = k => { try { return JSON.parse(localStorage.getItem('dc-' + k)); } catch (e) { return null; } };
  const T = {
    en: {
      langBtn: 'ع', langName: 'عربي', title: 'Leader<em>board</em>', month: 'This month', hall: 'Hall of fame',
      players: n => `${n} ${n === 1 ? 'player' : 'players'}`, empty: 'No scores yet this month. Be the first.',
      hallEmpty: 'Past winners will show here from next month.', play: 'Play the challenge', you: 'You', pts: 'pts',
      soon: 'The leaderboard is coming soon.', err: 'The leaderboard didn’t load. Try again in a moment.',
      ranks: ['Canva Intern', 'Junior With Potential', 'Senior Designer', 'Art Director', 'Design God'], medals: ['Gold', 'Silver', 'Bronze'],
      share: 'Share my card', shareText: s => `I scored ${s} on The Designer Challenge. Are you a real designer?`, downloaded: 'Card saved to your downloads.', shareErr: 'The card couldn’t be made. Try again.'
    },
    ar: {
      langBtn: 'EN', langName: 'English', title: '<em>الليدربورد</em>', month: 'الشهر ده', hall: 'قاعة المشاهير',
      players: n => `${n} لاعب`, empty: 'لسه مفيش سكورات الشهر ده. خليك الأول.',
      hallEmpty: 'الفايزين هيظهروا هنا من الشهر الجاي.', play: 'العب التحدي', you: 'إنت', pts: 'نقطة',
      soon: 'الليدربورد قريبًا.', err: 'الليدربورد ما حملش. جرّب كمان شوية.',
      ranks: ['متدرب كانفا', 'جونيور عنده أمل', 'سينيور ديزاينر', 'آرت دايركتور', 'أسطورة التصميم'], medals: ['ذهبي', 'فضي', 'برونزي'],
      share: 'شارك الكارت بتاعك', shareText: s => `جبت ${s} في تحدي الديزاينر. إنت ديزاينر بجد؟`, downloaded: 'الكارت اتحفظ في التنزيلات.', shareErr: 'الكارت ما اتعملش. جرّب تاني.'
    }
  };
  const LOGOS = new URLSearchParams(location.search).get('game') === 'logos';   // the Logos Challenge has its own board
  if (LOGOS) Object.assign(T.en, { play: 'Play the Logos Challenge', shareText: s => `I scored ${s} on the Logos Challenge. Can you beat me?` });
  if (LOGOS) Object.assign(T.ar, { play: 'العب تحدي اللوجوهات', shareText: s => `جبت ${s} في تحدي اللوجوهات. تقدر تغلبني؟` });
  let lang = get('lang') || (/^ar/i.test(navigator.language || '') ? 'ar' : 'en'), view = 'month', data = {};
  const t = k => T[lang][k];
  const arrow = () => (lang === 'ar' ? '←' : '→');
  const STEPS = LOGOS ? [600, 1200, 1600, 1840] : [1500, 3000, 4000, 4600];
  const rankName = s => t('ranks')[STEPS.filter(n => s >= n).length];
  const monthName = s => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(s + '-01T00:00:00Z'));
  const initials = n => [...String(n || '?').trim()].filter((c, i, a) => i === 0 || a[i - 1] === ' ').slice(0, 2).join('').toUpperCase();
  const avatar = (r, cls = 'av') => r.photo
    ? `<span class="${cls}"><img src="${esc(r.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer"></span>`
    : `<span class="${cls}">${esc(initials(r.name))}</span>`;

  function setLang(l) {
    lang = l; try { localStorage.setItem('dc-lang', JSON.stringify(l)); } catch (e) {}
    document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    langBtn.textContent = t('langBtn'); langBtn.setAttribute('aria-label', t('langName'));
  }
  langBtn.addEventListener('click', () => { setLang(lang === 'ar' ? 'en' : 'ar'); draw(); });

  async function load(v) {
    const base = (window.DC_API || '').replace(/\/$/, '');
    if (!base) throw Object.assign(new Error('soon'), { soon: true });
    let tok = ''; try { tok = localStorage.getItem('dc-token') || ''; } catch (e) {}
    if (LOGOS) {   // an older server only knows one board; don't show the wrong one
      const c = await fetch(base + '/config').then(x => x.json()).catch(() => null);
      if (!c || !(c.games || []).includes('logos')) throw Object.assign(new Error('soon'), { soon: true });
    }
    const q = new URLSearchParams({ ...(LOGOS ? { game: 'logos' } : {}), ...(v === 'hall' ? { view: 'hall' } : {}) }).toString();
    const r = await fetch(base + '/leaderboard' + (q ? '?' + q : ''), { headers: tok ? { 'x-player': tok } : {} });
    if (r.status === 404 || r.status === 503 || !(r.headers.get('content-type') || '').includes('json')) throw Object.assign(new Error('soon'), { soon: true });
    if (!r.ok) throw new Error('err');
    return r.json();
  }

  const badge = r => DCBadge.card({ rank: r.rank, name: r.name, photo: r.photo, score: r.score, sub: r.username ? '@' + r.username : rankName(r.score), me: r.me, you: t('you'), pts: t('pts') });
  function podium(rows) {
    const order = [rows[1], rows[0], rows[2]].filter(Boolean);
    return `<ol class="pod pod--b">${order.map(r => `<li>${badge(r)}</li>`).join('')}</ol>`;
  }
  const line = r => `<li class="lr${r.me ? ' is-me' : ''}">
      <span class="lr__n">${r.rank}</span>${avatar(r)}
      <span class="lr__who"><b dir="auto">${esc(r.name)}${r.me ? ` <i>${t('you')}</i>` : ''}</b><small><bdi dir="ltr">@${esc(r.username)}</bdi> · ${rankName(r.score)}</small></span>
      <span class="lr__pts">${r.score}</span></li>`;

  function draw() {
    const d = data[view];
    const tabs = `<div class="tabs" role="tablist">
        <button role="tab" aria-selected="${view === 'month'}" data-v="month">${t('month')}</button>
        <button role="tab" aria-selected="${view === 'hall'}" data-v="hall">${t('hall')}</button></div>`;
    let body = '';
    if (!d) body = '<p class="sub">…</p>';
    else if (d.soon) body = `<p class="sub">${t('soon')}</p>`;
    else if (d.err) body = `<p class="sub">${t('err')}</p>`;
    else if (view === 'month') {
      body = `<p class="ttl">${monthName(d.season)} · ${t('players')(d.players)}</p>`;
      if (!d.rows.length) body += `<p class="sub">${t('empty')}</p>`;
      else body += podium(d.rows.slice(0, 3)) + (d.rows.length > 3 || d.me ? `<ol class="lb">${d.rows.slice(3).map(line).join('')}${d.me ? line(d.me) : ''}</ol>` : '');
      const mine = d.rows.find(r => r.me) || d.me;
      if (mine) body += `<div class="mycard-acts"><button class="go go--ghost" id="shr">${t('share')} ↗</button></div><p class="sub" id="shm" role="status"></p>`;
    } else {
      body = d.seasons.length ? d.seasons.map(s => `<section class="hof"><p class="ttl">${monthName(s.season)}</p>${podium(s.top)}</section>`).join('') : `<p class="sub">${t('hallEmpty')}</p>`;
    }
    app.innerHTML = `<section class="screen lbp">
        <h1 class="mega">${t('title')}</h1><nav class="boards" aria-label="${lang === 'ar' ? 'اختار الليدربورد' : 'Choose a leaderboard'}">
          <a href="/challenge/leaderboard/"${LOGOS ? '' : ' aria-current="page"'}>${lang === 'ar' ? 'تحدي الديزاينر' : 'Designer Challenge'}</a>
          <a href="/challenge/leaderboard/?game=logos"${LOGOS ? ' aria-current="page"' : ''}>${lang === 'ar' ? 'تحدي اللوجوهات' : 'Logos Challenge'}</a></nav>${tabs}${body}
        <a class="go go--o" href="${LOGOS ? '/challenge/logos/' : '/challenge/'}">${t('play')} ${arrow()}</a><div data-share></div></section>`;
    DCShare.mount(app.querySelector('[data-share]'), { lang });
    app.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => show(b.dataset.v)));
    DCBadge.tilt(app);
    const shr = $('#shr', app);
    if (shr) shr.addEventListener('click', async () => {
      const r = d.rows.find(x => x.me) || d.me, msg = $('#shm', app);
      shr.disabled = true;
      try {
        const how = await DCBadge.share({ ...r, sub: `@${r.username}`, subEn: `@${r.username} · ${T.en.ranks[t('ranks').indexOf(rankName(r.score))]} · ${new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(d.season + '-01T00:00:00Z'))}`, pts: 'pts', text: t('shareText')(r.score) });
        msg.textContent = how === 'downloaded' ? t('downloaded') : '';
      } catch (e) { msg.textContent = t('shareErr'); }
      shr.disabled = false;
    });
    app.querySelectorAll('.av img').forEach(img => img.addEventListener('error', () => { const s = img.parentElement; s.textContent = initials(s.closest('li').querySelector('b').textContent); }));
  }
  async function show(v) {
    view = v; draw();
    if (data[v] && !data[v].err) return;
    try { data[v] = await load(v); } catch (e) { data[v] = e.soon ? { soon: true } : { err: true }; }
    if (view === v) draw();
  }
  setLang(lang);
  show('month');
})();
