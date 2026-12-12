// Xacador shared client. Set API to your Render URL before deploying.
const XAC = {
  API: window.XAC_API || 'https://YOUR-XACADOR-API.onrender.com/api',
  token: () => localStorage.getItem('xac_token'),
  setSession(t, u) { localStorage.setItem('xac_token', t); localStorage.setItem('xac_user', JSON.stringify(u)); },
  user: () => { try { return JSON.parse(localStorage.getItem('xac_user')); } catch (e) { return null; } },
  logout() { localStorage.removeItem('xac_token'); localStorage.removeItem('xac_user'); location.href = 'auth.html'; },
  async api(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (XAC.token()) headers.Authorization = 'Bearer ' + XAC.token();
    let res;
    try { res = await fetch(XAC.API + path, { ...opts, headers, body: opts.body ? JSON.stringify(opts.body) : undefined }); }
    catch (e) { throw new Error('No connection. Check your network and try again.'); }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && XAC.token() && !path.startsWith('/auth/login')) { XAC.logout(); }
    if (!res.ok) throw new Error(data.error || 'Something went wrong');
    return data;
  }
};
XAC.LOGO_SVG = '<svg viewBox="460 275 530 375" aria-hidden="true"><path class="lg-n" fill="#0a1048" d="M472 279H631L764 437H638Q622 437 610 443Z"/><path fill="#0044ff" d="M822 279H977L816 474Q805 485 790 486H715L597 645H464L610 473Q622 461 637 461H812L746 378Z"/><path class="lg-n" fill="#0a1048" d="M727 510H790Q822 510 843 477L986 645H821L717 522Z"/></svg>';
// Escape anything that came from users (course titles, topic names, links) before putting it in HTML.
XAC.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
XAC.safeUrl = u => /^https?:\/\//i.test(u) ? u : '#';
XAC.guard = () => { if (!XAC.token()) { location.replace('auth.html'); return false; } return true; };
XAC.topbar = (el) => { const u = XAC.user() || {}; el.innerHTML = `<div class="top"><div class="logo" style="margin:0">${XAC.LOGO_SVG}XACADOR</div><span><a href="app.html" class="ghost">Home</a> <a href="history.html" class="ghost">History</a> <a href="weak.html" class="ghost">Weak spots</a> <a href="leaderboard.html" class="ghost">Leaderboard</a> <a href="support.html" class="ghost">Support</a> <a href="settings.html" class="ghost">Settings</a> <button class="ghost" id="out">Sign out</button></span></div>`; el.querySelector('#out').onclick = () => XAC.api('/auth/logout', { method: 'POST' }).catch(() => {}).finally(XAC.logout); };
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));

// ---- shared helpers added for onboarding, Google sign-in and reports ----
XAC.GOOGLE_CLIENT_ID = window.XAC_GOOGLE_CLIENT_ID || '';
XAC.refCode = () => { const r = new URLSearchParams(location.search).get('ref'); if (r) sessionStorage.setItem('xac_ref', r.slice(0, 40)); return sessionStorage.getItem('xac_ref') || ''; };
XAC.after = r => { XAC.setSession(r.token, r.user); location.href = r.needsOnboarding ? 'onboarding.html' : 'app.html'; };
XAC.google = (box, onError) => {
  if (!XAC.GOOGLE_CLIENT_ID) { box.classList.add('hide'); return; }
  const go = () => { google.accounts.id.initialize({ client_id: XAC.GOOGLE_CLIENT_ID, callback: async resp => {
      try { XAC.after(await XAC.api('/auth/google', { method: 'POST', body: { credential: resp.credential, ref: XAC.refCode() || undefined } })); } catch (e) { onError(e.message); } } });
    google.accounts.id.renderButton(box, { theme: 'outline', size: 'large', text: 'continue_with', width: Math.min(360, box.offsetWidth || 320) }); };
  const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = go; document.head.appendChild(s);
};
// Report dialog: asks what is wrong, then sends it. kind = 'question' | 'course'
XAC.report = (kind, id) => new Promise(resolve => {
  const d = document.createElement('dialog');
  d.innerHTML = '<h3 style="font-size:1rem">Report a problem</h3><p class="hint">Say what is wrong so an admin can fix it.</p><textarea id="rp-t" maxlength="500" style="min-height:90px" placeholder="e.g. The marked answer is wrong, or the question is unclear"></textarea><div class="msg" id="rp-m"></div><div class="nav"><button class="btn alt" id="rp-c" type="button">Cancel</button><button class="btn" id="rp-s" type="button">Send</button></div>';
  document.body.appendChild(d); d.showModal();
  const close = ok => { d.close(); d.remove(); resolve(ok); };
  d.querySelector('#rp-c').onclick = () => close(false);
  d.querySelector('#rp-s').onclick = async () => {
    const reason = d.querySelector('#rp-t').value.trim(), m = d.querySelector('#rp-m');
    if (reason.length < 5) { m.textContent = 'Please add a few words'; m.className = 'msg err'; return; }
    try { await XAC.api('/report', { method: 'POST', body: kind === 'course' ? { kind, courseKey: id, reason } : { kind, questionId: id, reason } }); close(true); }
    catch (e) { m.textContent = e.message; m.className = 'msg err'; }
  };
});
