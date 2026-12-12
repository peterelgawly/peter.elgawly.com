/* Private admin page: approve photos, hide, ban or rename players. Needs the admin key. */
(() => {
  const root = document.getElementById('adm');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let token = sessionStorage.getItem('dc-admin') || '';
  const blobs = [];

  const BASE = (window.DC_API || '').replace(/\/$/, '');
  async function api(p, o = {}) {
    if (!BASE) { root.innerHTML = '<h1>Challenge admin</h1><p class="muted">The leaderboard server is not set up yet (config.js is empty).</p>'; throw new Error('soon'); }
    const r = await fetch(BASE + '/admin/' + p, { method: o.method || 'GET', headers: { 'x-admin-key': token, ...(o.json ? { 'content-type': 'application/json' } : {}) }, body: o.json ? JSON.stringify(o.json) : undefined });
    if (r.status === 401) { sessionStorage.removeItem('dc-admin'); token = ''; login('That key didn’t work.'); throw new Error('auth'); }
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'error');
    return r.json();
  }
  // photo links from the server are already signed, so they load as they are
  const img = async url => url || '';

  function login(msg = '') {
    root.innerHTML = `<h1>Challenge admin</h1>
      <form id="lf"><input type="password" name="k" placeholder="Admin password" autocomplete="current-password" aria-label="Admin password"><button class="go go--o">Open</button></form>
      <p class="flag">${esc(msg)}</p>`;
    root.querySelector('#lf').addEventListener('submit', e => { e.preventDefault(); token = e.target.k.value.trim(); sessionStorage.setItem('dc-admin', token); draw(); });
  }

  /* the very first visit: prove it's your project, then choose the admin password */
  function firstTime(msg = '') {
    root.innerHTML = `<h1>Set up the challenge</h1>
      <p class="muted">First time here. This creates the database tables and sets your admin password. It takes about a minute.</p>
      <form id="sf" class="adm__f">
        <label>Appwrite project ID <small class="muted">(top of the Appwrite console, next to the project name; this proves you own the project)</small><input name="code" autocomplete="off" spellcheck="false" required></label>
        <label>Choose an admin password <small class="muted">(12 or more characters; keep it in your password manager)</small><input type="password" name="pw" autocomplete="new-password" minlength="12" required></label>
        <button class="go go--o">Set up</button>
      </form>
      <p class="flag" id="sm">${esc(msg)}</p>`;
    const f = root.querySelector('#sf'), sm = root.querySelector('#sm');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const code = f.code.value.trim(), pw = f.pw.value;
      f.querySelector('button').disabled = true;
      for (let tries = 0; tries < 12; tries++) {
        sm.textContent = tries ? 'Creating the tables, one moment… (' + tries + ')' : 'Working…';
        let r, d = {};
        try { r = await fetch(BASE + '/setup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, password: pw }) }); d = await r.json().catch(() => ({})); }
        catch (er) { sm.textContent = 'Couldn’t reach the server. Check the address in config.js.'; break; }
        if (r.ok && d.ok) { token = pw; sessionStorage.setItem('dc-admin', pw); return draw(); }
        if (r.status === 403) { sm.textContent = 'That project ID isn’t right.'; break; }
        if (r.status === 409) { sm.textContent = 'This is already set up. Use your admin password.'; setTimeout(() => login(), 1200); return; }
        if (r.status === 400) { sm.textContent = 'The password needs at least 12 characters.'; break; }
        if (r.status === 202 || d.retry) { await new Promise(ok => setTimeout(ok, 8000)); continue; }
        sm.textContent = 'Something went wrong: ' + (d.error || r.status); break;
      }
      f.querySelector('button').disabled = false;
    });
  }

  async function act(id, action, name) {
    try { await api('action', { method: 'POST', json: { id, action, name } }); draw(); }
    catch (e) { if (e.message !== 'auth') alert('That didn’t work: ' + e.message); }
  }

  async function draw() {
    if (!BASE) { root.innerHTML = '<h1>Challenge admin</h1><p class="muted">The leaderboard server is not set up yet (config.js is empty).</p>'; return; }
    try { const st = await (await fetch(BASE + '/admin/status')).json(); if (!st.ready) return firstTime(); } catch (e) { root.innerHTML = '<h1>Challenge admin</h1><p class="flag">Couldn’t reach the server. Check the address in config.js.</p>'; return; }
    if (!token) return login();
    blobs.splice(0).forEach(u => URL.revokeObjectURL(u));
    root.innerHTML = '<h1>Challenge admin</h1><p class="muted">Loading…</p>';
    let pending, players;
    let notReady = false;
    try { [pending, players] = await Promise.all([api('pending'), api('players')]); }
    catch (e) { if (e.message === 'auth' || e.message === 'soon') return; notReady = true; pending = { players: [] }; players = { season: '', players: [] }; }
    const pics = await Promise.all(pending.players.map(p => img(p.photo)));
    const tops = await Promise.all(players.players.map(p => p.photoStatus === 'approved' ? img(p.photo) : ''));
    root.innerHTML = `<h1>Challenge admin</h1>${notReady ? '<p class="flag">The database isn’t ready yet. Press “Create the database” at the bottom, wait a minute, then reload.</p>' : ''}
      <section><h2>Photos waiting for you (${pending.players.length})</h2>
        ${pending.players.length ? `<div class="cards">${pending.players.map((p, i) => `
          <div class="card">${pics[i] ? `<img src="${esc(pics[i])}" alt="">` : '<div class="muted">No preview</div>'}
            <b dir="auto">${esc(p.name)}</b><small>@${esc(p.username)}</small>
            <div class="acts"><button class="yes" data-a="approve" data-id="${esc(p.id)}">Approve</button><button data-a="reject" data-id="${esc(p.id)}">Reject</button></div>
          </div>`).join('')}</div>` : '<p class="muted">Nothing to review.</p>'}
      </section>
      <section><h2>Players this month (${esc(players.season)})</h2>
        <table><thead><tr><th>#</th><th></th><th>Name</th><th>Username</th><th>Best</th><th></th></tr></thead><tbody>
        ${players.players.map((p, i) => `<tr>
          <td>${i + 1}</td><td>${tops[i] ? `<img src="${esc(tops[i])}" alt="">` : ''}</td>
          <td dir="auto">${esc(p.name)} ${p.hidden ? '<span class="flag">hidden</span>' : ''} ${p.banned ? '<span class="flag">banned</span>' : ''}</td>
          <td class="muted">@${esc(p.username)}</td><td>${p.score}</td>
          <td><div class="acts">
            <button data-a="rename" data-id="${esc(p.id)}" data-name="${esc(p.name)}">Rename</button>
            <button data-a="${p.hidden ? 'unhide' : 'hide'}" data-id="${esc(p.id)}">${p.hidden ? 'Show' : 'Hide'}</button>
            <button data-a="${p.banned ? 'unban' : 'ban'}" data-id="${esc(p.id)}">${p.banned ? 'Unban' : 'Ban'}</button>
          </div></td></tr>`).join('') || '<tr><td colspan="6" class="muted">No scores yet.</td></tr>'}
        </tbody></table>
      </section>
      <section><h2>First-time setup</h2><p class="muted">Creates the database tables and the photo folder. Run it once after deploying the server; running it again is harmless.</p><button class="go go--ghost" id="setup">Create the database</button><pre id="setupOut" class="muted"></pre></section>
      <button class="go go--ghost" id="out">Lock admin</button>`;
    root.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.a;
      if (a === 'rename') { const n = prompt('New name', b.dataset.name); if (n) act(b.dataset.id, 'rename', n); return; }
      if (a === 'ban' && !confirm('Ban this player? Their scores leave the board and they can’t submit new ones.')) return;
      act(b.dataset.id, a);
    }));
    root.querySelector('#setup').addEventListener('click', async e => {
      e.target.disabled = true; const out = root.querySelector('#setupOut'); out.textContent = 'Working…';
      try { out.textContent = (await api('setup', { method: 'POST' })).steps.join('\n'); } catch (er) { out.textContent = 'That didn’t work: ' + er.message; }
      e.target.disabled = false;
    });
    root.querySelector('#out').addEventListener('click', () => { sessionStorage.removeItem('dc-admin'); token = ''; login(); });
  }
  draw();
})();
