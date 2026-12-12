// Nox panel: explanation + follow-up chat for one question. Needs XAC (app.js) and XR (render.js).
XAC.nox = function (box, q, choice) {
  const hist = [];
  box.innerHTML = '<button class="ghost nx">Explain with Nox</button><div class="th"></div><div class="ask hide"><input maxlength="500" placeholder="Ask Nox a follow-up..." autocomplete="off"><button class="ghost">Ask</button></div>';
  const th = box.querySelector('.th'), ask = box.querySelector('.ask'), inp = ask.querySelector('input'), nx = box.querySelector('.nx');
  const bubble = (cls, text, rich) => { const d = document.createElement('div'); d.className = cls; th.appendChild(d); if (rich) XR.rich(d, text); else d.textContent = text; return d; };
  async function call(path, body, thinking) {
    const t = bubble('nox', thinking, false);
    try { const r = await XAC.api(path, { method: 'POST', body }); t.remove(); bubble('nox', r.text, true); hist.push({ role: 'assistant', content: r.text }); return true; }
    catch (e) { t.className = 'msg err'; t.textContent = e.message; return false; }
  }
  nx.onclick = async () => {
    nx.disabled = true;
    const ok = await call('/nox/explain', { questionId: q.id, choice: Number.isInteger(choice) ? choice : undefined }, 'Nox is thinking...');
    if (ok) { nx.classList.add('hide'); ask.classList.remove('hide'); inp.focus(); } else nx.disabled = false;
  };
  const send = async () => {
    const m = inp.value.trim(); if (!m) return; inp.value = '';
    bubble('me', m, false);
    const h = hist.slice(); hist.push({ role: 'user', content: m });
    await call('/nox/chat', { questionId: q.id, message: m, history: h }, 'Nox is thinking...');
  };
  ask.querySelector('button').onclick = send;
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } };
};
