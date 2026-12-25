const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let page = 'home', month = new Date(), picked = DZ.key(), query = '';
month.setDate(1);

function toast(msg) { $('#toast').textContent = msg; clearTimeout(toast.t); toast.t = setTimeout(() => $('#toast').textContent = '', 3500); }
async function commit(msg) {
  try { await DZ.save(); toast(msg); }
  catch { await DZ.load(); toast('Not saved. Check your device storage and try again.'); }
  DZ.applyTheme(); render();
}
const btn = (act,id,label,cls='') => `<button class="${cls}" data-act="${act}" data-id="${esc(id)}">${label}</button>`;
const short = k => new Date(k+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});
const card = e => btn('edit',e.id,`<i>${esc(e.mood.split(' ')[0])}</i><span><b>${esc(e.title || 'Untitled')}</b><span class="clip">${esc(e.text)}</span></span><small>${short(e.date)}<br>${esc(e.time || '')} ›</small>`,'item');
const cards = (list, empty) => list.map(card).join('') || `<p class="box">${empty}</p>`;
const habit = (h, manage) => `<div class="box habit">${btn('toggle',h.id,DZ.isDone(h)?'✓':'',`tick ${DZ.isDone(h)?'on':''}`)}<span><b>${esc(h.name)}</b><small>${h.freq==='daily'?'Daily':'Weekly'} · ${DZ.streak(h)} ${h.freq==='daily'?'day':'week'} streak ${DZ.streak(h)>6?'🔥':''}</small></span>${manage ? `<details><summary>History (${h.done.length})</summary><p>${[...h.done].sort().reverse().join('<br>')}</p>${btn('delHabit',h.id,'Remove habit','danger')}</details>` : ''}</div>`;
const stat = (icon,label,n,note='') => `<div class="box stat"><i>${icon}</i><small>${label}</small><b>${n}</b><small>${note}</small></div>`;
const newBtn = (date,label='+ New entry') => btn('new',date,label,'main wide');

const views = {
  home() {
    const {entries,habits,profile:p} = DZ.state, hour = new Date().getHours();
    const done = habits.filter(DZ.isDone).length;
    return `<section class="hero"><h2>Good ${hour<12?'morning':hour<18?'afternoon':'evening'}${p.name ? ', '+esc(p.name.split(' ')[0]) : ''}! 👋</h2><p>You don’t have to figure everything out today. Take one step, and keep moving.</p></section>${newBtn(DZ.key(),'+ Write today’s entry')}
    <div class="stats">${stat('📖','Journal entries',entries.length,'Moments')}${stat('✅','Active habits',habits.length,'Routines')}${stat('🏆','Today’s habits',done+'/'+habits.length,'Completed')}</div>
    <div class="row"><h2>Recent journal entries</h2><button class="link" data-go="journal">View all →</button></div>${cards(DZ.find().slice(0,2),'No entries yet.')}
    <h2>Today’s habits</h2>${habits.map(h => habit(h)).join('') || '<p class="box">Add your first habit on the Habits screen.</p>'}
    <blockquote class="box">“Small steps still move you forward.”<small>DAYZERO</small></blockquote>`;
  },
  journal: () => `<input id="search" type="search" placeholder="🔍 Search your entries..." aria-label="Search entries" value="${esc(query)}">${newBtn(DZ.key())}<div id="results">${cards(DZ.find(query),'No matching entries.')}</div>`,
  calendar: () => `${DZ.calendar(month,picked)}<div class="row"><h2>Entries for ${short(picked)}</h2>${btn('new',picked,'+ Add entry','main')}</div>${cards(DZ.state.entries.filter(e => e.date === picked),'No entries on this date.')}<p class="motto">🗓️<br>Plan. Reflect. Grow.</p>`,
  habits() {
    const h = DZ.state.habits, done = h.filter(DZ.isDone).length, pc = h.length ? Math.round(done/h.length*100) : 0;
    return `<h2>Your routines</h2><details class="box"><summary>+ Add habit</summary><form id="habitForm"><label>Habit name<input name="name" required maxlength="60"></label><label>Frequency<select name="freq"><option>daily</option><option>weekly</option></select></label><button class="main wide">Save habit</button></form></details>${h.map(x => habit(x,true)).join('')}
    <div class="box row"><b>Small actions.<br>Real momentum.<small>${done} of ${h.length} habits complete</small></b><div class="ring" style="--p:${pc}%"><span>${pc}%</span></div></div><p class="box">💡 Tip: start with routines that are realistic and meaningful.</p>`;
  },
  insights() {
    const {entries,habits} = DZ.state, moods = {};
    entries.forEach(e => moods[e.mood] = (moods[e.mood] || 0) + 1);
    const week = [6,5,4,3,2,1,0].map(n => { const d = new Date(); d.setDate(d.getDate()-n); const k = DZ.key(d); return [d.toLocaleDateString(undefined,{weekday:'short'}), entries.filter(e => e.date === k).length]; });
    const max = Math.max(1, ...week.map(w => w[1]));
    return `<div class="stats">${stat('✏️','Total entries',entries.length)}${stat('✅','Habits tracked',habits.length)}${stat('😊','Moods recorded',entries.length)}</div>
    <div class="box"><h2>Journal activity · 7 days</h2><small>${week.reduce((s,w) => s+w[1],0)} entries</small><div class="chart">${week.map(([d,n]) => `<div><s style="height:${n/max*90}px"></s>${d}<br>${n}</div>`).join('')}</div></div>
    <div class="box"><h2>Mood snapshot</h2>${Object.entries(moods).map(([m,n]) => `<p>${esc(m)}: ${n} (${Math.round(n/entries.length*100)}%)<s class="bar" style="width:${n/entries.length*100}%"></s></p>`).join('') || '<p>No moods recorded yet.</p>'}</div>
    <p class="box">ℹ️ These summaries are calculated from your entries and habits.</p>`;
  },
  profile() {
    const p = DZ.state.profile, opts = (list,v) => list.map(x => `<option ${x===v?'selected':''}>${x}</option>`).join('');
    return `<div class="who"><div class="av big">${esc(initial())}</div><span><h2>${esc(p.name || 'Your name')}</h2><small>Your personal DAYZERO space</small></span></div>
    <form id="profileForm" class="box"><h2>Appearance</h2><label>Display name<input name="name" maxlength="40" value="${esc(p.name)}"></label><label>Avatar emoji<select name="avatar">${opts(DZ.avatars,p.avatar)}</select></label><label>Colour theme<select name="theme">${opts(DZ.themes,p.theme)}</select></label><button class="main wide">Save preferences</button></form>
    <div class="box"><h2>Backup &amp; restore</h2>${btn('export','','⬇ Export backup','wide')}<label>⬆ Import backup<input type="file" id="import" accept=".json,application/json"></label><small>Data stays on this device and is not encrypted.</small></div>
    <div class="box">☁️ <b>Optional cloud sync</b><small>Not included in this version</small></div>${btn('reset','','🗑 Delete all DAYZERO data','danger wide')}`;
  }
};
const titles = {home:'Overview',journal:'Journal',calendar:'Calendar',habits:'Habits',insights:'Insights',profile:'Profile & settings'};
const initial = () => DZ.state.profile.name.trim()[0]?.toUpperCase() || DZ.state.profile.avatar;
function render() {
  $('#view').innerHTML = views[page]();
  $('#title').textContent = titles[page]; $('#me').textContent = initial();
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.go === page));
}
function openEditor(entry) {
  const f = $('#entryForm'); f.reset(); $('#del').hidden = !entry.id;
  if (entry.mood && ![...f.elements.mood.options].some(o => o.value === entry.mood)) f.elements.mood.add(new Option(entry.mood));
  for (const k of ['id','title','date','mood','text']) if (entry[k] !== undefined) f.elements[k].value = entry[k];
  $('#editor').showModal();
}
const actions = {
  new: date => openEditor({id:'',date}),
  edit: id => openEditor(DZ.state.entries.find(e => e.id === id)),
  close: () => $('#editor').close(),
  menu: () => document.body.classList.toggle('nonav'),
  delEntry: () => { if (confirm('Delete this entry?')) { DZ.removeEntry($('#entryForm').elements.id.value); $('#editor').close(); commit('Entry deleted'); } },
  toggle: id => { DZ.toggle(DZ.state.habits.find(h => h.id === id)); commit('Habit updated'); },
  delHabit: id => { if (confirm('Remove this habit and its history?')) { DZ.state.habits = DZ.state.habits.filter(h => h.id !== id); commit('Habit removed'); } },
  month: n => { month.setMonth(month.getMonth() + Number(n)); render(); },
  pick: k => { picked = k; render(); },
  export: () => DZ.export(),
  reset: () => { if (confirm('Delete all entries, habits and settings? This cannot be undone.')) { DZ.state = DZ.fresh(); commit('All data deleted'); } }
};
function wire() {
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.go) { page = b.dataset.go; render(); scrollTo(0,0); }
    else if (b.dataset.act) actions[b.dataset.act](b.dataset.id);
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (e.target.getAttribute('id') === 'entryForm') {
      if (!data.text.trim()) return alert('Write something before saving.');
      data.time = DZ.state.entries.find(x => x.id === data.id)?.time || new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
      DZ.saveEntry(data); $('#editor').close(); commit('Entry saved');
    } else if (e.target.getAttribute('id') === 'habitForm') {
      if (!data.name.trim()) return toast('Enter a habit name.');
      DZ.state.habits.push({id:DZ.id(), name:data.name.trim(), freq:data.freq, done:[]}); commit('Habit added');
    } else { Object.assign(DZ.state.profile, data); commit('Preferences saved'); }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'search') { query = e.target.value; $('#results').innerHTML = cards(DZ.find(query),'No matching entries.'); }
  });
  document.addEventListener('change', async e => {
    if (e.target.id !== 'import' || !e.target.files[0]) return;
    try {
      const data = JSON.parse(await e.target.files[0].text());
      if (!DZ.valid(data)) throw 0;
      if (confirm('Importing replaces ALL current data. Continue?')) { DZ.state = data; await commit('Backup restored'); }
    } catch { toast('That file is not a valid DAYZERO backup.'); }
    e.target.value = '';
  });
}
// Recover an entry that the earlier save bug stored inside the profile.
async function recover() {
  const p = DZ.state.profile;
  if (!p.text) return;
  DZ.saveEntry({id:p.id, title:p.title, date:p.date, mood:p.mood, text:p.text});
  for (const k of ['id','title','date','mood','text']) delete p[k];
  await DZ.save();
}
DZ.load().then(recover).then(async () => {
  if (!DZ.state.profile.ui) { Object.assign(DZ.state.profile,{theme:'dark',ui:1}); await DZ.save(); } wire(); DZ.applyTheme(); render(); })
  .catch(() => $('#view').textContent = 'DAYZERO could not open its storage. Use a normal (not private) browser tab and reload.');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
