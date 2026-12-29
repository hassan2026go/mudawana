// تخزين Google Drive: كل عنصر يرفع مشفراً وحده مرة واحدة، ثم فهرس بأسماء العناصر
(()=>{
const note=t=>say(t),PART=1050000,MAX=25*1024*1024,hex=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('');
const call=async(op,name,body)=>dec.decode(await api('/drive?op='+op+'&name='+(name||''),{method:'POST',body}));
const json=t=>{let r;try{r=JSON.parse(t)}catch(e){}if(!r?.ok)throw Error('Drive لم يستجب. تأكد من تحديث السكربت ونشره.');return r};
const list=async()=>json(await call('list')).names;
async function send(base,text,pw,have){const u=new Uint8Array(await(await seal(text,pw)).arrayBuffer()),n=Math.ceil(u.length/PART);for(let i=0;i<n;i++){const name=base+'.'+i+'.'+n;if(!have.has(name))json(await call('put',name,b64(u.subarray(i*PART,(i+1)*PART))))}return n}
async function fetchObj(base,n,pw){const a=[];for(let i=0;i<n;i++){let t='';for(let k=0;k<4&&!t;k++){if(k)await new Promise(r=>setTimeout(r,2000*k));try{t=await call('get',base+'.'+i+'.'+n)}catch(e){if(k===3)throw e}}if(!t)throw Error('جزء ناقص في Drive.');a.push(un(t))}return unseal(await new Blob(a).arrayBuffer(),pw)}
const password=async()=>{const p=pass||await recall();if(!p)throw Error('افتح الخزنة مرة واحدة أولاً.');return p};
let busy=false;
const run=fn=>async()=>{if(busy)return;busy=true;try{await fn()}catch(e){say(e.message||'تعذرت العملية.')}busy=false;scrollTo(0,0)};
async function upload(quiet){
 const say=quiet?()=>{}:note;
 const pw=await password(),all=JSON.parse(await dump()),have=new Set(await list()),index=[],skipped=[];let prefs=null,done=0;const texts=new Map;
 for(const x of all){say('Drive: '+(++done)+' من '+all.length);
  if(x.type==='prefs'){prefs=x;continue}
  const t=JSON.stringify(x);if(t.length>MAX*1.34){skipped.push(x.title);continue}
  const base=x.id.replace(/[^\w-]/g,'_')+'-'+await hex(pw+t);
  let n=0;for(const h of have)if(h.startsWith(base+'.')){const c=+h.split('.')[2];if([...Array(c).keys()].every(i=>have.has(base+'.'+i+'.'+c)))n=c;break}
  if(!n)n=await send(base,t,pw,have);
  texts.set(base,t);index.push({base,n,id:x.id,type:x.type,title:x.title||'',date:x.date||'',proj:x.proj})}
 if(!index.length)throw Error('لا توجد بيانات للرفع.');
 for(let k=0;;k++){say('Drive: التحقق من الملفات…');const now=new Set(await list()),bad=index.filter(e=>[...Array(e.n).keys()].some(i=>!now.has(e.base+'.'+i+'.'+e.n)));if(!bad.length)break;if(k===2)throw Error('لم تكتمل: '+bad.map(e=>e.title).join('، ')+'. أعد المحاولة.');for(const e of bad)await send(e.base,texts.get(e.base),pw,now)}
 const m='m-'+Date.now(),n=await send(m,JSON.stringify({index,prefs}),pw,have);
 localStorage.setItem('mdn_dsynced:'+accountEmail,'1');say('تم الحفظ في Drive: '+index.length+' عنصر.'+(skipped.length?' لم تُرفع لكبرها (فوق 25MB): '+skipped.join('، '):''));
}
async function choose(all){
 const pw=await password(),names=await list();
 const ms=names.filter(n=>/^m-\d+\.0\./.test(n)).sort().reverse();if(!ms.length)throw Error('لا توجد نسخة في Drive.');
 let man;for(const f of ms){const [base,,n]=f.split('.');if([...Array(+n).keys()].every(i=>names.includes(base+'.'+i+'.'+n))){man=JSON.parse(await fetchObj(base,+n,pw));break}}
 if(!man)throw Error('لا توجد نسخة مكتملة.');
 const get=async sel=>{const out=[],lost=[];let k=0;for(const e of sel){say('تنزيل '+(++k)+' من '+sel.length);try{out.push(JSON.parse(await fetchObj(e.base,e.n,pw)))}catch(x){lost.push(e.title||e.type)}}if(!out.length)throw Error('تعذر تنزيل العناصر.');if(sel.length===man.index.length&&man.prefs)out.push(man.prefs);const m=await load(JSON.stringify(out));if(m)localStorage.setItem('mdn_dsynced:'+accountEmail,'1');if(lost.length)say((m||'')+' تعذر تنزيل: '+lost.join('، '))};
 if(all)return get(man.index);
 document.getElementById('rs')?.remove();
 const o=el('div');o.id='rs';o.style.cssText='position:fixed;inset:0;z-index:20;overflow:auto;padding:20px;background:'+getComputedStyle(document.body).backgroundColor;
 const q=el('input'),L2=el('div');q.placeholder='ابحث بالاسم';q.style.width='100%';
 const render=()=>{L2.textContent='';for(const e of man.index.filter(e=>!e.proj&&e.title.toLowerCase().includes(q.value.toLowerCase()))){const r=el('div','','card');r.append(el('span',(tabs[e.type]||e.type)+' · '+e.title+' · '+e.date+' '),btn('استعادة',run(async()=>{o.remove();await get([e,...man.index.filter(f=>f.proj===e.id)])})));L2.append(r)}};
 q.oninput=render;o.append(btn('إغلاق',()=>o.remove()),q,L2);document.body.append(o);render();
}
window.driveSave=async quiet=>{if(busy)return false;busy=true;let ok=false;try{await upload(quiet);ok=true}catch(e){if(!quiet)note(e.message||'تعذر الحفظ.')}busy=false;return ok};
const _cloud=cloud;
cloud=F=>{_cloud(F);if(!token)return;const r=el('div','','row');r.append(btn('حفظ في Drive',run(upload),'main'),btn('استعادة الكل من Drive',run(()=>choose(true))),btn('اختيار من Drive',run(()=>choose(false))));F.append(el('b','Google Drive (الملفات حتى 25MB لكل ملف)'),r)};
})();
