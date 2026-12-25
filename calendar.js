DZ.calendar = (month, selected) => {
  const y = month.getFullYear(), m = month.getMonth();
  const used = new Set(DZ.state.entries.map(e => e.date));
  let cells = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => `<b>${d}</b>`).join('');
  cells += '<span></span>'.repeat(new Date(y,m,1).getDay());
  for (let d = 1; d <= new Date(y,m+1,0).getDate(); d++) {
    const k = DZ.key(new Date(y,m,d));
    cells += `<button data-act="pick" data-id="${k}" class="${used.has(k)?'has':''} ${k===DZ.key()?'today':''} ${k===selected?'sel':''}">${d}</button>`;
  }
  return `<p class="row"><button data-act="month" data-id="-1" aria-label="Previous month">‹</button> <b>${month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b> <button data-act="month" data-id="1" aria-label="Next month">›</button></p><div class="grid">${cells}</div>`;
};
