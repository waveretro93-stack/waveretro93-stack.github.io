DZ.saveEntry = data => {
  const list = DZ.state.entries, i = list.findIndex(e => e.id === data.id);
  if (i < 0) list.push({...data, id:DZ.id()}); else list[i] = data;
};
DZ.removeEntry = id => DZ.state.entries = DZ.state.entries.filter(e => e.id !== id);
DZ.find = (q = '') => DZ.state.entries
  .filter(e => `${e.title} ${e.text} ${e.mood} ${e.date}`.toLowerCase().includes(q.toLowerCase()))
  .sort((a,b) => b.date.localeCompare(a.date));
