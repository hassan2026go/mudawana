// مجلدات للمذكرات والملفات والصور، وبطاقات منظمة للخزنة
(()=>{
const FT=['note','file','img','photo','image'];let dir='';
const names=t=>[...new Set(items.filter(x=>x.type===t&&!x.deleted&&x.folder).map(x=>x.folder))].sort();
const inp=(ph,v)=>{const i=el('input');i.placeholder=ph;i.value=v||'';i.dir='auto';i.autocomplete='off';return i};
window.folderOk=x=>!FT.includes(tab)||!dir||x.folder===dir;
window.folderBtn=(x,r)=>{if(!FT.includes(x.type)||x.deleted)return;r.append(btn('📁 '+(x.folder||'نقل'),async()=>{
 const n=prompt('اسم المجلد (اتركه فارغاً للإخراج منه). الموجودة: '+(names(x.type).join('، ')||'لا يوجد'),x.folder||'');if(n===null)return;
 if(n.trim())x.folder=n.trim();else delete x.folder;await put(x);draw()}))};
const _draw=draw;let last='';
draw=()=>{if(tab!==last){dir='';last=tab}_draw();if(!FT.includes(tab))return;
 const bar=el('div','','row'),all=names(tab);if(dir&&!all.includes(dir))all.push(dir);
 for(const n of ['',...all])bar.append(btn((n?'📁 '+n:'كل العناصر'),()=>{dir=n;draw()},n===dir?'main':undefined));
 bar.append(btn('+ مجلد',()=>{const n=(prompt('اسم المجلد الجديد')||'').trim();if(n){dir=n;draw()}}));$('form').prepend(bar)};
const _put=put;put=x=>{if(dir&&x.type===tab&&!items.includes(x)&&!x.folder)x.folder=dir;return _put(x)};
// الخزنة
const KINDS={site:['🌐 موقع أو حساب',['الرابط','البريد أو المستخدم','*كلمة السر','ملاحظة']],bank:['🏦 بنك أو بطاقة',['اسم البنك','رقم الحساب أو البطاقة','تاريخ الانتهاء','*الرقم السري','ملاحظة']],key:['🔑 مفتاح برمجي',['الخدمة','*المفتاح','لأي تطبيق وأين يستخدم','تاريخ الانتهاء']],text:['📝 نص حر',['=النص']]};
const gen=()=>{const c='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*?';let o='';const lim=256-256%c.length;while(o.length<20){const b=crypto.getRandomValues(new Uint8Array(1))[0];if(b<lim)o+=c[b%c.length]}return o};
const copy=t=>navigator.clipboard.writeText(t).then(()=>say('تم النسخ'),()=>say('تعذر النسخ'));
let edit=null,kind='',find='';
const _vault=vault;
vault=F=>{if(!secrets){edit=null;kind='';find='';return _vault(F)}
 F.append(btn('قفل الخزنة',()=>{secrets=null;pass='';draw()}));
 const add=el('div','','row');for(const k in KINDS)add.append(btn('+ '+KINDS[k][0],()=>{edit=null;kind=k;draw()}));F.append(add);
 if(kind){const e=edit,name=inp('الاسم',e?.n),box=el('div','','card'),get={};box.append(name);
  for(const l of KINDS[kind][1]){const hide=l[0]==='*',area=l[0]==='=',label=l.replace(/^[*=]/,'');let i;
   if(area){i=el('textarea');i.value=e?.f?.[label]??e?.t??'';i.placeholder=label;i.dir='auto';i.style.minHeight='200px'}else i=inp(label,e?.f?.[label]);
   get[label]=i;box.append(i);
   if(hide){i.type='password';const r=el('div','','row');r.append(btn('👁 إظهار',()=>i.type=i.type==='password'?'text':'password'),btn('🎲 توليد قوي',()=>{if(i.value&&!confirm('استبدال القيمة الحالية؟'))return;i.value=gen();i.type='text'}));box.append(r)}}
  box.append(btn('حفظ',async()=>{if(!name.value.trim())return say('اكتب الاسم.');const f={};for(const k in get)f[k]=get[k].value;const n={n:name.value.trim(),k:kind,f};const old=secrets.slice();if(e)secrets[secrets.indexOf(e)]=n;else secrets.push(n);if(!await store()){secrets=old;return}kind='';edit=null;draw();say('حُفظ مشفراً')},'main'),btn('إلغاء',()=>{kind='';edit=null;draw()}));F.append(box)}
 const s=inp('ابحث في الخزنة',find),L2=el('div');F.append(s,L2);
 const render=()=>{L2.textContent='';for(const e of secrets){const k=KINDS[e.k]?e.k:'text';
  if(!(e.n+' '+Object.entries(e.f||{}).filter(([l])=>!KINDS[k][1].includes('*'+l)&&k!=='text').map(x=>x[1]).join(' ')).toLowerCase().includes(find.toLowerCase()))continue;
  const c=el('div','','card');c.append(el('b',KINDS[k][0].split(' ')[0]+' '+e.n));
  for(const [label,val] of Object.entries(e.f||{'النص':e.t})){if(!val)continue;const hide=KINDS[k][1].includes('*'+label)||k==='text',v=el('div',label+': '+(hide?'••••••':val)),r=el('div','','row');v.dir='auto';v.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';
   if(hide)r.append(btn('👁',()=>{v.textContent=label+': '+(v.textContent.endsWith('••••••')?val:'••••••')}));r.append(btn('نسخ',()=>copy(val)));c.append(v,r)}
  const r=el('div','','row');r.append(btn('تعديل',()=>{edit=e;kind=k;draw();scrollTo(0,0)}),sure('حذف',async()=>{secrets.splice(secrets.indexOf(e),1);await store()}));c.append(r);L2.append(c)}};
 s.oninput=()=>{find=s.value;render()};render();
 if(window.vaultChange)vaultChange(F);
};
})();
