// A period is a day, or a Monday-to-Sunday week for weekly habits.
DZ.period = (h, key) => {
  const d = new Date(key + 'T12:00');
  if (h.freq === 'weekly') d.setDate(d.getDate() - (d.getDay()+6)%7);
  return DZ.key(d);
};
DZ.isDone = h => h.done.some(k => DZ.period(h,k) === DZ.period(h,DZ.key()));
DZ.toggle = h => {
  const now = DZ.period(h,DZ.key());
  if (DZ.isDone(h)) h.done = h.done.filter(k => DZ.period(h,k) !== now);
  else h.done.push(DZ.key());
};
DZ.streak = h => {
  const set = new Set(h.done.map(k => DZ.period(h,k))), d = new Date(DZ.period(h,DZ.key()) + 'T12:00');
  const step = h.freq === 'weekly' ? 7 : 1;
  let n = 0;
  if (!set.has(DZ.key(d))) d.setDate(d.getDate()-step); // current period is still open
  while (set.has(DZ.key(d))) { n++; d.setDate(d.getDate()-step); }
  return n;
};
