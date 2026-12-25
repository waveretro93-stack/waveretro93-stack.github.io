const DZ = {};
DZ.key = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
DZ.fresh = () => ({version:2, entries:[], habits:[], profile:{name:'',avatar:'🌱',theme:'dark', ui:1,start:DZ.key()}});
DZ.id = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
DZ.db = () => new Promise((ok,no) => {
  const r = indexedDB.open('dayzero',1);
  r.onupgradeneeded = () => r.result.createObjectStore('data');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
DZ.run = async (mode, work) => {
  const db = await DZ.db();
  return new Promise((ok,no) => {
    const t = db.transaction('data',mode), r = work(t.objectStore('data'));
    t.oncomplete = () => { db.close(); ok(r.result); };
    t.onabort = t.onerror = () => { db.close(); no(t.error); };
  });
};
DZ.load = async () => DZ.state = await DZ.run('readonly', s => s.get('state')) || DZ.fresh();
DZ.save = () => DZ.run('readwrite', s => s.put(DZ.state,'state'));
DZ.valid = d => {
  const str = v => typeof v === 'string', date = v => str(v) && /^\d{4}-\d\d-\d\d$/.test(v);
  return !!d && d.version === 2 && Array.isArray(d.entries) && Array.isArray(d.habits) && !!d.profile
    && ['name','avatar','theme'].every(k => str(d.profile[k])) && date(d.profile.start)
    && d.entries.every(e => e && ['id','title','mood','text'].every(k => str(e[k])) && date(e.date))
    && d.habits.every(h => h && str(h.id) && str(h.name) && ['daily','weekly'].includes(h.freq) && Array.isArray(h.done) && h.done.every(date));
};
DZ.export = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(DZ.state,null,2)],{type:'application/json'}));
  a.download = `dayzero-backup-${DZ.key()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
