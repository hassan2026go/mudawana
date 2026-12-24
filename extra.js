// رمز الخزنة يحفظ مشفراً بمفتاح التطبيق فلا يطلب عند كل رفع أو استعادة
async function remember(p){lockRec={...lockRec,vp:await L.seal(mk,{id:'vp',v:p})};await tx('readwrite',s=>s.put(lockRec))}
async function recall(){try{return lockRec.vp?(await L.open(mk,lockRec.vp)).v:''}catch(e){return''}}
const inb=(ph,type='password')=>{const i=el('input');i.type=type;i.placeholder=ph;i.autocomplete=type==='password'?'new-password':'off';i.style.width='100%';return i};
async function restore(id,choose){
 document.getElementById('rs')?.remove();
 const o=el('div'),msg=el('p','جارٍ التنزيل…'),body=el('div');o.id='rs';o.style.cssText='position:fixed;inset:0;z-index:20;overflow:auto;padding:20px;background:'+getComputedStyle(document.body).backgroundColor;
 o.append(btn('إغلاق',()=>o.remove()),msg,body);document.body.append(o);
 const run=async fn=>{try{await fn()}catch(e){msg.textContent=e.message||'تعذرت العملية.'}};
 const apply=list=>run(async()=>{msg.textContent='جارٍ الاستعادة…';msg.textContent=await load(JSON.stringify(list))||'أُلغيت الاستعادة.';o.scrollTo(0,0)});
 const show=all=>{
  if(!choose)return apply(all);
  msg.textContent='اختر ما تريد استعادته';const q=inb('ابحث بالاسم','search'),L2=el('div');body.textContent='';body.append(q,L2);
  const data=all.filter(x=>x.id&&!x.proj),withFiles=l=>l.concat(all.filter(f=>f.proj&&l.some(p=>p.id===f.proj)));
  const render=()=>{L2.textContent='';const t=q.value.trim().toLowerCase();
   for(const type of new Set(data.map(x=>x.type))){const l=data.filter(x=>x.type===type&&(x.title||'').toLowerCase().includes(t));if(!l.length)continue;
    const c=el('div','','card');c.append(el('b',(tabs[type]||type)+' ('+l.length+')'),btn('استعادة القسم',()=>apply(withFiles(l)),'main'));
    for(const x of l){const r=el('div','','row');r.append(el('span',(x.title||tabs[type])+' · '+(x.date||'')+(x.deleted?' (في السلة)':'')),btn('استعادة',()=>apply(withFiles([x]))));c.append(r)}
    L2.append(c)}};
  q.oninput=render;render();
 };
 await run(async()=>{
  const buf=await cloudGet(id),dec_=async p=>{const all=JSON.parse(await unseal(buf,p));await remember(p);return all};
  const saved=pass||await recall();let all;if(saved)try{all=await dec_(saved)}catch(e){}
  if(all)return show(all);
  msg.textContent='أدخل رمز الخزنة الذي رُفعت به هذه النسخة (مرة واحدة على هذا الهاتف).';
  const i=inb('رمز الخزنة');body.append(i,btn('متابعة',async()=>{let a;try{a=await dec_(i.value)}catch(e){msg.textContent='الرمز غير صحيح.';return}body.textContent='';show(a)},'main'));
 });
}
function vaultChange(F){
 const a=inb('رمز الخزنة الجديد (12 حرفاً على الأقل)'),b=inb('أعد كتابته');
 F.append(el('b','تغيير رمز الخزنة'),a,b,btn('تغيير الرمز',async()=>{
  if(a.value.length<12||a.value!==b.value)return say('12 حرفاً على الأقل ومتطابقة.');
  const old=pass;pass=a.value;try{await store();await remember(pass)}catch(e){pass=old;return say('تعذر التغيير.')}
  a.value=b.value='';say('تغير الرمز. ارفع نسخة جديدة؛ النسخ القديمة تُفتح بالرمز القديم.');scrollTo(0,0)}));
}
function lockChange(F){
 const old=inb('كلمة القفل الحالية'),a=inb('كلمة القفل الجديدة (10 أحرف على الأقل)'),b=inb('أعد كتابتها'),c=inb('رمز التأكيد من البريد','text');
 const post=(u,d)=>api(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d||{})});
 const run=fn=>async()=>{try{await fn()}catch(e){say(e.message)}scrollTo(0,0)};
 F.append(el('b','تغيير قفل التطبيق'),old,a,b,btn('أرسل رمز التأكيد إلى بريدي',run(async()=>{await post('/confirm/send');say('أرسلنا الرمز إلى '+accountEmail)})),c,btn('تغيير القفل',run(async()=>{
  if(a.value.length<10||a.value!==b.value)return say('10 أحرف على الأقل ومتطابقة.');
  let rec;try{rec=await L.change(lockRec,old.value,a.value)}catch(e){return say('كلمة القفل الحالية غير صحيحة.')}
  await post('/confirm/check',{code:c.value});await tx('readwrite',s=>s.put(rec));lockRec=rec;old.value=a.value=b.value=c.value='';say('تغير قفل التطبيق.')}),'main'));
}
