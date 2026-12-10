/* The badge card: GOLD / SILVER / BRONZE for the month's top 3, "#rank" for everyone else.
   Shared by the challenge, the leaderboard and the share image. */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TIERS = ['gold', 'silver', 'bronze'];
  const COLORS = { gold: '#f0cf7a', silver: '#dfe4ea', bronze: '#dc9a68', '': '#fb682a' };
  /* soft matte metal: light at the top, deeper towards the bottom */
  const METAL = {
    gold: ['#f1e3b8', '#cdb273', '#8d7440', '#6a5630'],
    silver: ['#f2f4f6', '#bfc5cc', '#7e858e', '#5d636b'],
    bronze: ['#efcbb0', '#c08a66', '#855740', '#63402f'],
    '': ['#ffb08a', '#e0662f', '#97421d', '#6f3016']
  };
  const STOPS = [0, 0.34, 0.74, 1];
  const metal = (g, tier, x0, y0, x1, y1) => { const m = g.createLinearGradient(x0, y0, x1, y1); METAL[tier].forEach((v, i) => m.addColorStop(STOPS[i], v)); return m; };
  const tierOf = rank => TIERS[rank - 1] || '';
  const wordOf = rank => (rank >= 1 && rank <= 3 ? TIERS[rank - 1].toUpperCase() : '#' + rank);
  const initials = n => [...String(n || '?').trim()].filter((c, i, a) => i === 0 || a[i - 1] === ' ').slice(0, 2).join('').toUpperCase();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* head and shoulders, shown when there is no photo */
  const BUST = 'M100 12c27 0 45 21 45 51 0 22-9 41-22 50-1 9 2 16 11 20 36 13 55 31 60 72l4 49H2l4-49c5-41 24-59 60-72 9-4 12-11 11-20-13-9-22-28-22-50 0-30 18-51 45-51z';

  /* a PE medal in the player's colour: gold, silver, bronze, or orange for everyone else */
  const MEDAL = tier => `/challenge/medals/${tier || 'orange'}.webp`;
  const face = (tier, word, name, photo) => `
          <span class="bdg__ph${photo ? '' : ' bdg__ph--none'}">${photo ? `<img src="${esc(photo)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : silhouette(name)}</span>
          <span class="bdg__tier" aria-hidden="true">${word}</span>`;
  const silhouette = name => `<svg viewBox="0 0 200 254" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="${BUST}"/><text x="100" y="212" text-anchor="middle">${esc(initials(name))}</text></svg>`;

  /* the card as HTML */
  function card({ rank, name, photo, score, sub, me, you = 'You', pts = 'pts' }) {
    const tier = tierOf(rank), word = wordOf(rank);
    return `<article class="bdg${tier ? ' bdg--' + tier : ''}${me ? ' is-me' : ''}" style="--wl:${[...word].length}">
        <div class="bdg__p">
          ${face(tier, word, name, photo)}
          <span class="bdg__pts">${Number(score).toLocaleString('en')} ${esc(pts)}</span>
        </div>
        <h3 class="bdg__n" dir="auto">${esc(name)}${me ? ` <i>${esc(you)}</i>` : ''}</h3>
        <p class="bdg__s">#${rank} · ${esc(sub)}</p>
        <span class="bdg__shine" aria-hidden="true"></span>
        <span class="bdg__medal"><img src="${MEDAL(tier)}" alt="" width="640" height="640"></span>
      </article>`;
  }

  /* tilt toward the pointer (mouse, pen or a finger dragging sideways) */
  function tilt(root) {
    root.querySelectorAll('.bdg__ph img').forEach(img => img.addEventListener('error', () => { const s = img.parentElement; s.classList.add('bdg__ph--none'); s.innerHTML = silhouette(s.closest('.bdg').querySelector('.bdg__n').textContent); }));
    if (reduce) return;
    root.querySelectorAll('.bdg').forEach(c => {
      const move = e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.classList.add('is-tilting');
        c.style.setProperty('--ry', ((x - 0.5) * 22).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - y) * 18).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        c.style.setProperty('--px', ((x - 0.5) * 3).toFixed(2));
        c.style.setProperty('--py', ((y - 0.5) * 3).toFixed(2));
      };
      const reset = () => { c.classList.remove('is-tilting'); ['--rx', '--ry'].forEach(v => c.style.setProperty(v, '0deg')); ['--px', '--py'].forEach(v => c.style.setProperty(v, '0')); };
      c.addEventListener('pointermove', move);
      c.addEventListener('pointerleave', reset);
      c.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') reset(); });
      c.addEventListener('pointercancel', reset);
    });
  }

  /* ---------- share image, 1080 × 1350 (Instagram portrait) ---------- */
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const loadImg = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

  async function draw(d, withPhoto) {
    try { await Promise.all(['800 80px Inter', '600 30px Inter'].map(f => document.fonts.load(f))); } catch (e) {}
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), tier = tierOf(d.rank), col = COLORS[tier], word = wordOf(d.rank);
    g.fillStyle = '#060708'; g.fillRect(0, 0, W, H);
    // bevelled frame
    const cx = 150, cy = 36, cw = 780, ch = 1158;
    g.save(); g.translate(W / 2, 152); g.scale(0.9, 0.9); g.translate(-W / 2, -cy);
    g.save(); g.shadowColor = 'rgba(0,0,0,0.92)'; g.shadowBlur = 130; g.shadowOffsetY = 70;
    const fg = g.createLinearGradient(cx, cy, cx + cw, cy + ch); [[0, '#2d2f33'], [0.4, '#151618'], [0.7, '#25262a'], [1, '#0d0e10']].forEach(([o, v]) => fg.addColorStop(o, v));
    g.fillStyle = fg; rr(g, cx, cy, cw, ch, 80); g.fill(); g.restore();
    const hl = g.createLinearGradient(0, cy, 0, cy + 200); hl.addColorStop(0, 'rgba(255,255,255,0.55)'); hl.addColorStop(1, 'rgba(255,255,255,0.04)');
    g.lineWidth = 3; g.strokeStyle = hl; rr(g, cx + 1.5, cy + 1.5, cw - 3, ch - 3, 79); g.stroke();
    if (tier) { g.save(); g.globalAlpha = 0.5; g.strokeStyle = METAL[tier][1]; g.lineWidth = 2; rr(g, cx + 1, cy + 1, cw - 2, ch - 2, 80); g.stroke(); g.restore(); }
    // recessed panel
    const px = cx + 31, py = cy + 31, pw = cw - 62, ph = 962;
    g.save(); rr(g, px, py, pw, ph, 54); g.clip();
    const pg = g.createLinearGradient(0, py, 0, py + ph); pg.addColorStop(0, '#18191a'); pg.addColorStop(1, '#0d0e0f');
    g.fillStyle = pg; g.fillRect(px, py, pw, ph);
    g.save(); g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 46; g.shadowOffsetY = 8; g.lineWidth = 40; g.strokeStyle = '#000'; rr(g, px - 20, py - 20, pw + 40, ph + 40, 74); g.stroke(); g.restore();
    const lx = px + pw / 2, ly = py + ph * 0.23;
    const lg = g.createRadialGradient(lx, py, 0, lx, py, ph * 0.75); lg.addColorStop(0, 'rgba(255,255,255,0.07)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = lg; g.fillRect(px, py, pw, ph);
    // the player
    const bw = pw * 0.9, bh = ph * 0.66, bx = px + (pw - bw) / 2, by = py + ph - bh - 14;
    const img = withPhoto ? await loadImg(d.photo) : null;
    if (img) {
      const o = document.createElement('canvas'); o.width = Math.round(bw); o.height = Math.round(bh);
      const q = o.getContext('2d'), k = Math.max(bw / img.width, bh / img.height), iw = img.width * k, ih = img.height * k;
      q.drawImage(img, (bw - iw) / 2, (bh - ih) / 2, iw, ih);
      q.globalCompositeOperation = 'destination-in'; q.translate(bw / 2, bh * 0.5); q.scale(bw * 0.5, bh * 0.5);
      const m = q.createRadialGradient(0, 0, 0, 0, 0, 1); m.addColorStop(0.62, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)');
      q.fillStyle = m; q.fillRect(-2, -2, 4, 4);
      g.drawImage(o, bx, by);
    } else {
      const k = Math.min(bw / 200, ph * 0.62 / 254);
      g.save(); g.translate(px + pw / 2 - 100 * k, py + ph - 254 * k); g.scale(k, k);
      const sg = g.createLinearGradient(0, 0, 0, 254); sg.addColorStop(0, '#3b3d42'); sg.addColorStop(1, '#1c1d20');
      g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 40; g.fillStyle = sg; g.fill(new Path2D(BUST)); g.shadowColor = 'transparent';
      g.fillStyle = '#f4f1ec'; g.font = '800 38px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(initials(d.name), 100, 212);
      g.restore();
    }
    g.fillStyle = METAL[tier][1]; g.font = '700 34px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '16px';
    g.fillText(word, lx + 8, cy + cw * 0.3); g.letterSpacing = '0px';
    // score pill
    const pts = `${Number(d.score).toLocaleString('en')} ${d.pts || 'pts'}`;
    g.font = '600 32px Inter, Arial, sans-serif'; const tw = g.measureText(pts).width;
    g.fillStyle = 'rgba(80,82,88,0.92)'; rr(g, px + pw - tw - 74, py + ph - 78, tw + 52, 56, 28); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pts, px + pw - tw / 2 - 48, py + ph - 49);
    g.restore();
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.moveTo(px + 54, py + ph + 2); g.lineTo(px + pw - 54, py + ph + 2); g.stroke();
    // name and line under it
    g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(255,255,255,0.86)';
    let ns = 54; g.font = `700 ${ns}px Inter, "Segoe UI", Tahoma, sans-serif`;
    const nm = String(d.name || '').toUpperCase();
    while (g.measureText(nm).width > pw - 20 && ns > 28) { ns -= 2; g.font = `700 ${ns}px Inter, "Segoe UI", Tahoma, sans-serif`; }
    g.direction = /[\u0600-\u06ff]/.test(nm) ? 'rtl' : 'ltr';
    g.textAlign = g.direction === 'rtl' ? 'right' : 'left';
    g.fillText(nm, g.direction === 'rtl' ? px + pw - 10 : px + 10, py + ph + 78);
    g.direction = 'ltr'; g.textAlign = 'left';
    let sub = `#${d.rank} · ${String(d.subEn || d.sub || '').toUpperCase()}`, ss = 30;
    g.font = `500 ${ss}px Inter, "Segoe UI", sans-serif`;
    while (g.measureText(sub).width > pw - 20 && ss > 18) { ss -= 2; g.font = `500 ${ss}px Inter, "Segoe UI", sans-serif`; }
    g.fillStyle = 'rgba(207,207,207,0.45)'; g.fillText(sub, px + 10, py + ph + 124);
    // the medal, breaking out over the top edge
    const medal = await loadImg(MEDAL(tier)), ms = cw * 0.38;
    if (medal) { g.save(); g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 40; g.shadowOffsetY = 22; g.drawImage(medal, W / 2 - ms / 2, cy - cw * 0.16, ms, ms); g.restore(); }
    g.restore();
    // footer
    g.fillStyle = '#fb682a'; rr(g, 150, 1220, 64, 64, 14); g.fill();
    g.fillStyle = '#fff'; g.font = '800 30px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PE', 182, 1253);
    g.textAlign = 'left'; g.fillStyle = '#f4f1ec'; g.font = '700 28px ui-monospace, Consolas, monospace'; g.fillText('THE DESIGNER CHALLENGE', 236, 1240);
    g.fillStyle = 'rgba(244,241,236,0.55)'; g.font = '500 26px ui-monospace, Consolas, monospace'; g.fillText('peter.elgawly.com/challenge', 236, 1274);
    return new Promise(ok => { try { c.toBlob(b => ok(b), 'image/png'); } catch (e) { ok(null); } });
  }
  async function image(d) {
    // a photo from another site can block the export; then the card uses initials
    return (await draw(d, true)) || draw(d, false);
  }
  async function share(d) {
    const blob = await image(d);
    if (!blob) throw new Error('image');
    const file = new File([blob], 'designer-challenge-card.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: d.text, url: 'https://peter.elgawly.com/challenge/' }); return 'shared'; }
      catch (e) { if (e.name === 'AbortError') return 'cancelled'; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return 'downloaded';
  }

  window.DCBadge = { card, tilt, image, share, tierOf, wordOf };
})();
