(() => {
  'use strict';
  const L = globalThis.SpendLedger;
  const $ = id => document.getElementById(id);
  const STORAGE = 'spendwise-bd.ledger.v1';
  let mine = [], sample = null, editing = null, removing = null, toastTimer;
  let corrupt = false;
  try { mine = L.saved(localStorage.getItem(STORAGE)); }
  catch {
    $('storage-warning').hidden = false;
    try {
      corrupt = localStorage.getItem(STORAGE) !== null;
      if (corrupt) $('storage-warning').textContent = 'এই ব্রাউজারের আগের হিসাব পড়া যাচ্ছে না। আগের তথ্য বদলানো হবে না; নতুন হিসাব CSV হিসেবে নামিয়ে রাখুন।';
    } catch { /* The same banner covers blocked storage. */ }
  }
  const today = () => L.date(new Date());
  const initialMonth = () => today().slice(0,7);
  const rows = () => sample ?? mine;
  const monthFmt = new Intl.DateTimeFormat('bn-BD',{month:'long',year:'numeric',timeZone:'UTC'});
  const dayFmt = new Intl.DateTimeFormat('bn-BD',{day:'numeric',month:'short',timeZone:'UTC'});
  const palette = {food:'#408769',travel:'#527b9c',home:'#5f8235',shopping:'#935a83',health:'#ad6642',education:'#6969a5',other:'#687a72'};
  function persist(next) {
    if (sample !== null) {sample = next; return true;}
    mine = next;
    if (corrupt) return false;
    try { localStorage.setItem(STORAGE,JSON.stringify(mine)); $('storage-warning').hidden = true; return true; }
    catch { $('storage-warning').hidden = false; return false; }
  }
  function say(msg) {
    clearTimeout(toastTimer);
    $('status').textContent = msg;
    toastTimer = setTimeout(() => { $('status').textContent = ''; },3300);
  }
  function el(tag,text,cls) {
    const node=document.createElement(tag);
    if (text !== undefined) node.textContent=text;
    if (cls) node.className=cls;
    return node;
  }
  function ico(name) {
    const ns='http://www.w3.org/2000/svg';
    const s=document.createElementNS(ns,'svg');
    s.setAttribute('aria-hidden','true');
    const u=document.createElementNS(ns,'use');
    u.setAttribute('href','#i-' + name); s.append(u); return s;
  }
  function option(select,key,label) {
    const opt=el('option',label);opt.value=key;select.append(opt);
  }
  for (const [key,label] of Object.entries(L.names)) {
    option($('category'),key,label); option($('category-filter'),key,label);
  }
  function months(selected) {
    const next=[...new Set([initialMonth(),selected,...rows().map(r=>r.date.slice(0,7))])].filter(Boolean).sort().reverse();
    $('month').replaceChildren();
    for (const m of next) option($('month'),m,monthFmt.format(new Date(m + '-01T12:00:00Z')));
    $('month').value=selected || initialMonth();
  }
  function render() {
    const month=$('month').value;
    const monthRows=L.filter(rows(),month);
    const view=L.filter(monthRows,month,$('category-filter').value,$('search').value);
    const report=L.summary(monthRows);
    $('total').textContent=L.money(report.total);
    $('count').textContent=L.numeric.format(report.count);
    const top=report.categories[0];
    $('top').textContent=top ? L.names[top[0]] : '—';
    $('top-total').textContent=top ? L.money(top[1]) : 'এখনো খরচ নেই';
    const breakdown=$('breakdown');breakdown.replaceChildren();
    if (!top) breakdown.append(el('div','খরচ যোগ করলে এখানে খাতভিত্তিক হিসাব দেখা যাবে।','empty'));
    for (const [cat,cents] of report.categories) {
      const row=el('div',undefined,'progress-row'), label=el('div',undefined,'progress-label'), track=el('div',undefined,'track'), bar=el('span');
      const percent=cents/report.total*100;
      label.append(el('span',L.names[cat]),el('span',L.money(cents)));
      track.setAttribute('role','img');track.setAttribute('aria-label',L.numeric.format(Math.round(percent))+'%');
      bar.style.width=percent+'%';bar.style.setProperty('--bar',palette[cat]);track.append(bar);row.append(label,track);breakdown.append(row);
    }
    const body=$('rows');body.replaceChildren();
    for (const r of view) {
      const tr=el('tr'), info=el('td'), actions=el('td'), group=el('div',undefined,'row-actions');
      info.append(dayFmt.format(new Date(r.date+'T12:00:00Z')),el('small',L.names[r.category]));
      for (const [type,title,handler] of [['edit','সম্পাদনা',()=>openForm(r)],['trash','মুছুন',()=>{
        removing=r.id;$('remove-title').textContent=r.desc;$('remove').returnValue='cancel';$('remove').showModal();
      }]]) {
        const button=el('button',undefined,'button icon-button'+(type==='trash'?' delete':''));
        button.type='button';button.title=title;button.setAttribute('aria-label',title+': '+r.desc);
        button.append(ico(type));button.addEventListener('click',handler);group.append(button);
      }
      actions.append(group);
      tr.append(el('td',r.desc),info,el('td',L.money(r.cents),'num'),actions);body.append(tr);
    }
    $('empty').hidden=!!view.length;
    $('empty').textContent=monthRows.length?'ফিল্টারের সঙ্গে কোনো খরচ মেলেনি।':'এ মাসে কোনো খরচ নেই। নতুন খরচ যোগ করুন বা ওপর থেকে নমুনা দেখুন।';
    $('table-wrap').hidden=!view.length;
    $('export').disabled=!view.length;
    $('export').title='নির্বাচিত মাস ও ফিল্টারে দেখা লেনদেন CSV হিসেবে নামান';
  }
  function openForm(r) {
    editing=r?.id ?? null;
    $('form-title').textContent=r?'খরচ সম্পাদনা করুন':'খরচ যোগ করুন';
    $('description').value=r?.desc ?? '';
    $('amount').value=r ? (r.cents/100).toFixed(2) : '';
    $('date').value=r?.date ?? today();
    $('category').value=r?.category ?? 'food';
    $('form-error').textContent='';
    $('entry').showModal();
  }
  $('add').onclick=()=>openForm();
  $('close').onclick=$('cancel').onclick=()=>$('entry').close();
  $('expense-form').onsubmit=e=>{
    e.preventDefault();
    try {
      const id=editing ?? (Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(2)).join('-'));
      const r=L.entry({desc:$('description').value,amount:$('amount').value,date:$('date').value,category:$('category').value},id);
      const ok=persist(editing ? rows().map(x=>x.id===editing?r:x) : [...rows(),r]);
      $('entry').close();$('category-filter').value='';$('search').value='';months(r.date.slice(0,7));render();
      say(sample!==null?'নমুনা হিসাব বদলেছে।':ok?'খরচ সংরক্ষণ হয়েছে।':'খরচ যোগ হয়েছে, কিন্তু ব্রাউজারে সংরক্ষণ হয়নি।');
    } catch (error) { $('form-error').textContent=error.message; }
  };
  $('remove').addEventListener('close',()=>{
    if ($('remove').returnValue==='confirm' && removing!==null) {
      const ok=persist(rows().filter(r=>r.id!==removing));
      months($('month').value);render();$('add').focus();
      say(ok?'খরচ মুছে ফেলা হয়েছে।':'তালিকা থেকে মুছেছে, কিন্তু পরিবর্তন সংরক্ষণ হয়নি।');
    }
    removing=null;
  });
  $('mode').onclick=()=>{
    sample=sample===null ? L.demo(new Date()) : null;
    $('mode').textContent=sample===null?'নমুনা দেখুন':'নিজের হিসাবে ফিরুন';
    $('demo-banner').hidden=sample===null;
    $('search').value='';$('category-filter').value='';months(initialMonth());render();
  };
  $('month').onchange=$('category-filter').onchange=$('search').oninput=render;
  $('export').onclick=()=>{
    const m=$('month').value;
    const view=L.filter(rows(),m,$('category-filter').value,$('search').value);
    if (!view.length) return;
    const url=URL.createObjectURL(new Blob([L.csv(view)],{type:'text/csv;charset=utf-8'}));
    const a=el('a');a.href=url;a.download='spendwise-'+(sample!==null?'demo-':'')+m+'.csv';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    say('CSV ডাউনলোড শুরু হয়েছে।');
  };
  months(initialMonth());render();
})();
