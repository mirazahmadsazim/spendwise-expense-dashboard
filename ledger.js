(() => {
  'use strict';
  const names = {food:'খাবার', travel:'যাতায়াত', home:'বাসা ও বিল', shopping:'কেনাকাটা', health:'স্বাস্থ্য', education:'শিক্ষা', other:'অন্যান্য'};
  const en = {food:'Food',travel:'Transport',home:'Home and bills',shopping:'Shopping',health:'Health',education:'Education',other:'Other'};
  const bangla = '০১২৩৪৫৬৭৮৯';
  const latin = s => String(s).replace(/[০-৯]/g, d => bangla.indexOf(d));
  const numeric = new Intl.NumberFormat('bn-BD', {maximumFractionDigits: 2});
  const money = cents => '৳ ' + numeric.format(cents / 100);
  const highest = 9999999999;
  const date = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  function validDate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || s < '1900-01-01') return false;
    const d = new Date(s + 'T12:00:00Z');
    return !Number.isNaN(+d) && d.toISOString().slice(0,10) === s;
  }
  function parseAmount(value) {
    const s = latin(value).trim();
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
    const [whole, fraction = ''] = s.split('.');
    const n = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
    return Number.isSafeInteger(n) && n > 0 && n <= highest ? n : null;
  }
  function entry(input, id) {
    const desc = String(input.desc ?? '').trim();
    if (!desc || desc.length > 100) throw new Error('১ থেকে ১০০ অক্ষরের বিবরণ লিখুন।');
    const cents = parseAmount(input.amount);
    if (cents === null) throw new Error('সঠিক টাকার পরিমাণ লিখুন। যেমন: ২৫০.৫০।');
    if (!validDate(input.date)) throw new Error('সঠিক তারিখ বেছে নিন।');
    if (!Object.hasOwn(names, input.category)) throw new Error('একটি খাত বেছে নিন।');
    return {id, desc, cents, date:input.date, category:input.category};
  }
  function saved(raw) {
    if (raw === null) return [];
    const rows = JSON.parse(raw);
    if (!Array.isArray(rows)) throw new Error('Invalid ledger');
    const ids = new Set();
    for (const r of rows) {
      if (!r || typeof r.id !== 'string' || !r.id || ids.has(r.id) || typeof r.desc !== 'string' || !r.desc.trim() || r.desc.length > 100 ||
          !Number.isSafeInteger(r.cents) || r.cents < 1 || r.cents > highest || !validDate(r.date) || !Object.hasOwn(names,r.category)) throw new Error('Invalid record');
      ids.add(r.id);
    }
    return rows;
  }
  function filter(rows, month, category = '', query = '') {
    const q = latin(query).trim().toLowerCase();
    return rows.filter(r => r.date.startsWith(month) && (!category || r.category === category) &&
      latin(r.desc + ' ' + names[r.category] + ' ' + en[r.category]).toLowerCase().includes(q))
      .sort((a,b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  }
  function summary(rows) {
    const by = new Map();
    let total = 0;
    for (const r of rows) {total += r.cents;by.set(r.category,(by.get(r.category) ?? 0) + r.cents);}
    return {total,count:rows.length,categories:[...by].sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0]))};
  }
  const quote = s => '"' + String(s).replace(/"/g,'""') + '"';
  function csv(rows) {
    const cell = s => quote(/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(s) ? "'" + s : s);
    return '\ufeffDate,Description,Category,Amount (BDT)\r\n' + rows.map(r =>
      [quote(r.date),cell(r.desc),quote(names[r.category]),(r.cents / 100).toFixed(2)].join(',')
    ).join('\r\n') + '\r\n';
  }
  function demo(now) {
    const month = date(now).slice(0,7);
    return [
      [1,'ইন্টারনেট বিল',120000,'home'],[3,'সপ্তাহের বাজার',168000,'food'],[5,'বাস ভাড়া',14000,'travel'],
      [8,'নোটবই ও কলম',48000,'education'],[10,'দুপুরের খাবার',38550,'food'],[13,'ওষুধ',62000,'health'],
      [16,'বিদ্যুৎ বিল',134500,'home'],[19,'জুতা',110000,'shopping']
    ].map(([day,desc,cents,category], i) => ({
      id:'demo-' + i,desc,cents,category,date:month + '-' + String(Math.min(day,now.getDate())).padStart(2,'0')
    }));
  }
  const api = {names,latin,numeric,money,date,validDate,parseAmount,entry,saved,filter,summary,csv,demo};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.SpendLedger = api;
})();
