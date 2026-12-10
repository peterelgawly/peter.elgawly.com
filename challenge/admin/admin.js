/* Private admin page: approve photos, hide, ban or rename players. Needs the admin key. */
(() => {
  const root = document.getElementById('adm');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let token = sessionStorage.getItem('dc-admin') || '';
  const blobs = [];

  async function api(p, o = {}) {
    const r = await fetch('/challenge/api/admin/' + p, { method: o.method || 'GET', headers: { authorization: 'Bearer ' + token, ...(o.json ? { 'content-type': 'application/json' } : {}) }, body: o.json ? JSON.stringify(o.json) : undefined });
    if (r.status === 401) { sessionStorage.removeItem('dc-admin'); token = ''; login('That key didn’t work.'); throw new Error('auth'); }
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'error');
    return r.json();
  }
  // uploaded photos need the admin key, so they're fetched and shown from memory
  async function img(url) {
    if (!url) return '';
    if (!url.startsWith('/challenge/api/admin/')) return url;
    const r = await fetch(url, { headers: { authorization: 'Bearer ' + token } });
    if (!r.ok) return '';
    const u = URL.createObjectURL(await r.blob()); blobs.push(u); return u;
  }

  function login(msg = '') {
    root.innerHTML = `<h1>Challenge admin</h1>
      <form id="lf"><input type="password" name="k" placeholder="Admin key" autocomplete="current-password" aria-label="Admin key"><button class="go go--o">Open</button></form>
      <p class="flag">${esc(msg)}</p>`;
    root.querySelector('#lf').addEventListener('submit', e => { e.preventDefault(); token = e.target.k.value.trim(); sessionStorage.setItem('dc-admin', token); draw(); });
  }

  async function act(id, action, name) {
    try { await api('action', { method: 'POST', json: { id, action, name } }); draw(); }
    catch (e) { if (e.message !== 'auth') alert('That didn’t work: ' + e.message); }
  }

  async function draw() {
    if (!token) return login();
    blobs.splice(0).forEach(u => URL.revokeObjectURL(u));
    root.innerHTML = '<h1>Challenge admin</h1><p class="muted">Loading…</p>';
    let pending, players;
    try { [pending, players] = await Promise.all([api('pending'), api('players')]); } catch (e) { return; }
    const pics = await Promise.all(pending.players.map(p => img(p.photo)));
    const tops = await Promise.all(players.players.map(p => p.photoStatus === 'approved' ? img(p.photo) : ''));
    root.innerHTML = `<h1>Challenge admin</h1>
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
      <button class="go go--ghost" id="out">Lock admin</button>`;
    root.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.a;
      if (a === 'rename') { const n = prompt('New name', b.dataset.name); if (n) act(b.dataset.id, 'rename', n); return; }
      if (a === 'ban' && !confirm('Ban this player? Their scores leave the board and they can’t submit new ones.')) return;
      act(b.dataset.id, a);
    }));
    root.querySelector('#out').addEventListener('click', () => { sessionStorage.removeItem('dc-admin'); token = ''; login(); });
  }
  draw();
})();
