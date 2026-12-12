// Local attempt history (IndexedDB). Full review data stays on the student's device for 30 days.
const XS = {
  DAYS: 30,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('xacador', 1);
      r.onupgradeneeded = () => { const s = r.result.createObjectStore('attempts', { keyPath: 'attemptId' }); s.createIndex('at', 'savedAt'); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  },
  async tx(mode, fn) { const db = await XS.open(); return new Promise((res, rej) => { const t = db.transaction('attempts', mode); const out = fn(t.objectStore('attempts')); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }); },
  async save(result) { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); await XS.tx('readwrite', s => s.put({ ...result, savedAt: Date.now() })); } catch (e) {} },
  async get(id) { try { const r = await XS.tx('readonly', s => s.get(id)); return r && XS.fresh(r) ? r : null; } catch (e) { return null; } },
  async all() { try { return (await XS.tx('readonly', s => s.getAll())).filter(XS.fresh); } catch (e) { return []; } },
  fresh: r => Date.now() - r.savedAt < XS.DAYS * 864e5,
  daysLeft: r => Math.max(0, Math.ceil(XS.DAYS - (Date.now() - r.savedAt) / 864e5)),
  async purge() { try { const old = (await XS.tx('readonly', s => s.getAll())).filter(r => !XS.fresh(r)); for (const r of old) await XS.tx('readwrite', s => s.delete(r.attemptId)); } catch (e) {} }
};
XS.purge();
