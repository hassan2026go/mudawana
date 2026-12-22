// بطاقة المشروع. تحفظ مشفرة على الجهاز مثل بقية العناصر
let cur=null,code=null;
const open_=x=>{cur=x;code=null;tab='proj';$('q').value='';draw();scrollTo(0,0)};
const copy=t=>navigator.clipboard.writeText(t).then(()=>say('تم النسخ'),()=>say('تعذر النسخ'));
const inp=(ph,v,type)=>{const i=el(type==='area'?'textarea':'input');i.placeholder=ph;i.value=v||'';if(type==='password')i.type=type;i.dir='auto';return i};
function projResult(c,x){const r=el('div','','row');if(x.deleted)r.append(btn('استعادة',async()=>{delete x.deleted;await put(x);draw()}),sure('حذف نهائي',()=>del(x)));else r.append(btn('فتح المشروع',()=>open_(x),'main'));c.append(r)}
function projects(F){
 if(!cur){
  F.append(btn('+ مشروع جديد',()=>open_(make('proj',{p:{rows:[]}})),'main'));
  for(const x of items.filter(x=>x.type==='proj'&&!x.deleted&&!x.arch)){const c=el('div','','card');c.append(el('b',x.title));projResult(c,x);F.append(c)}
  const pw=inp('كلمة لملف النسخة (12 حرفاً على الأقل)','','password');
  F.append(el('b','نسخة مشفرة للمشاريع وملفاتها'),pw,btn('تصدير',async()=>{if(pw.value.length<12)return say('12 حرفاً على الأقل.');const all=JSON.parse(await dump()).filter(x=>x.type==='proj'||x.proj);save('mudawana-projects.mdn',await seal(JSON.stringify(all),pw.value))}),picker('استيراد','.mdn',async([f])=>{try{await load(await unseal(await f.arrayBuffer(),pw.value))}catch(e){say('الكلمة أو الملف غير صحيح.')}}));
  return;
 }
 const x=cur,p=x.p,name=inp('اسم التطبيق',x.title),desc=inp('شرح المشروع',p.desc,'area'),repo=inp('رابط المستودع',p.repo),url=inp('رابط التطبيق',p.url);
 name.oninput=()=>x.title=name.value;desc.oninput=()=>p.desc=desc.value;repo.oninput=()=>p.repo=repo.value;url.oninput=()=>p.url=url.value;
 const store=async()=>{if(!(x.title||'').trim()){say('اكتب اسم التطبيق.');return false}x.body=[p.desc,p.repo,p.url,...p.rows.map(r=>[r.k,r.u,r.note].join(' '))].join('\n');return put(x)};
 F.append(btn('رجوع',()=>{cur=null;draw()}),name,desc,repo,url,el('b','الحسابات والمفاتيح'));
 for(const r of p.rows){
  const c=el('div','','card'),s=inp('كلمة السر أو المفتاح',r.s,'password'),row=el('div','','row');
  for(const [key,ph] of [['k','الخدمة أو اسم المفتاح (مثل Supabase)'],['u','البريد أو اسم المستخدم'],['s'],['note','لأي تطبيق وأين يستخدم']]){const i=key==='s'?s:inp(ph,r[key]);i.oninput=()=>r[key]=i.value;c.append(i)}
  row.append(btn('إظهار/إخفاء',()=>s.type=s.type==='password'?'text':'password'),btn('نسخ السر',()=>copy(r.s||'')),sure('حذف',async()=>{p.rows.splice(p.rows.indexOf(r),1)}));c.append(row);F.append(c);
 }
 F.append(btn('+ حساب أو مفتاح',()=>{p.rows.push({});draw()}),el('b','الملفات والأكواد والصور'),picker('إرفاق ملفات','',async fs=>{if(!await store())return;for(const f of fs)await put(make('file',{title:f.name,blob:f,proj:x.id}));draw()}));
 for(const f of items.filter(f=>f.proj===x.id&&!f.deleted)){
  const c=el('div','','card'),row=el('div','','row');c.append(el('b',f.title));
  if(/\.(txt|md|html?|css|js|jsx|ts|tsx|json|py|kt|java|sh|xml|sql|toml|ya?ml|env)$/i.test(f.title))row.append(btn('فتح وتعديل',async()=>{code={f,text:await f.blob.text()};draw()}));
  row.append(btn('تصدير',()=>save(f.title,f.blob)),sure('حذف',async()=>{f.deleted=Date.now();await put(f)}));c.append(row);
  if(code?.f===f){const t=inp('',code.text,'area');t.dir='ltr';t.wrap='off';t.style.cssText='font-family:monospace;min-height:320px';t.oninput=()=>code.text=t.value;c.append(t,btn('حفظ الملف',async()=>{f.blob=new Blob([code.text],{type:f.blob.type||'text/plain'});if(await put(f))say('حُفظ الملف')},'main'),btn('نسخ الكل',()=>copy(code.text)))}
  F.append(c);
 }
 F.append(btn('حفظ المشروع',async()=>{if(await store())say('تم الحفظ')},'main'),sure('حذف المشروع',async()=>{x.deleted=Date.now();if(await store())cur=null}));
}
