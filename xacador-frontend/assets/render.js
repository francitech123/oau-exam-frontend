// Renders question text safely: escapes HTML, then math ($..$, $$..$$) via KaTeX and [[smiles:..]] via SmilesDrawer.
const XR = {
  load(src, isCss) { return new Promise(r => { const e = document.createElement(isCss ? 'link' : 'script'); if (isCss) { e.rel = 'stylesheet'; e.href = src; } else e.src = src; e.onload = e.onerror = r; document.head.appendChild(e); }); },
  ready: null,
  init() {
    if (!XR.ready) XR.ready = (async () => {
      const k = 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/';
      XR.load(k + 'katex.min.css', true);
      await XR.load(k + 'katex.min.js'); await XR.load(k + 'contrib/auto-render.min.js');
      await XR.load('https://cdn.jsdelivr.net/npm/smiles-drawer@2.1.7/dist/smiles-drawer.min.js');
    })();
    return XR.ready;
  },
  async rich(el, text) {
    const html = XAC.esc(text).replace(/\[\[smiles:([^\]]+)\]\]/g, (m, s) => `<svg class="mol" data-smiles="${s}" width="260" height="160"></svg>`).replace(/\n/g, '<br>');
    el.innerHTML = html;
    await XR.init();
    try { if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {}
    if (window.SmilesDrawer) el.querySelectorAll('svg.mol').forEach(svg => {
      try { const d = new SmilesDrawer.SvgDrawer({ width: 260, height: 160 }); SmilesDrawer.parse(svg.dataset.smiles, t => d.draw(t, svg, 'light'), () => { svg.outerHTML = '<code>' + XAC.esc(svg.dataset.smiles) + '</code>'; }); } catch (e) {}
    });
  }
};
