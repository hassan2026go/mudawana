// قائمة سفلية، نسخ Drive تلقائي ويدوي، تسجيل صوتي، تذكيرات
(()=>{
const css=el('style');css.textContent=`.wrap{grid-template-columns:minmax(0,1fr)}#nav{position:fixed;bottom:0;left:0;right:0;top:auto;z-index:15;flex-direction:row;overflow-x:auto;gap:4px;padding:6px;background:var(--bg,#eef2fb);box-shadow:0 -2px 8px #0002}#nav button{flex:0 0 76px}main{padding-bottom:110px}@media(prefers-color-scheme:dark){#nav{background:var(--bg,#101828)}}`;document.head.append(css);
const key=n=>'mdn_'+n+':'+accountEmail,get=n=>localStorage.getItem(key(n)),set=(n,v)=>localStorage.setItem(key(n),v);
const mark=()=>{set('ddirty',Date.now())};
const _put=put,_del=del;put=async x=>{const r=await _put(x);if(r)mark();return r};del=async x=>{await _del(x);mark()};
let tried=0;
setInterval(async()=>{const d=Number(get('ddirty'));if(!d||!mk||!token||!navigator.onLine||document.querySelector('main').hidden||Date.now()-d<30000||Date.now()-tried<600000||!get('dsynced'))return;
 tried=Date.now();if(await window.driveSave(true)&&Number(get('ddirty'))===d)set('ddirty','')},15000);
const vaultPw=async()=>{const p=pass||await recall();if(!p)say('افتح الخزنة مرة واحدة أولاً.');return p};
function manual(){const r=el('div','','row');
 r.append(btn('☁️ حفظ في Drive الآن',()=>window.driveSave(false)),btn('💾 نسخة ملف على الهاتف',async()=>{const p=await vaultPw();if(p)save('mudawana-'+new Date().toISOString().slice(0,10)+'.mdn',await seal(await dump(),p))}),picker('📂 استعادة من ملف','.mdn',async([f])=>{const p=await vaultPw();if(!p)return;try{await load(await unseal(await f.arrayBuffer(),p))}catch(e){say('الملف أو رمز الخزنة لا يطابق.')}}));return r}
let rec=null;
async function voice(){
 if(rec){rec.stop();return}
 try{const s=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[],m=new MediaRecorder(s);m.ondataavailable=e=>parts.push(e.data);
  m.onstop=async()=>{s.getTracks().forEach(t=>t.stop());rec=null;const b=new Blob(parts,{type:m.mimeType||'audio/webm'});if(await put(make('file',{title:'تسجيل '+new Date().toLocaleString('ar')+(b.type.includes('mp4')?'.m4a':'.webm'),blob:b})))say('حُفظ التسجيل في «الملفات».');draw()};
  m.start();rec=m;draw();say('جارٍ التسجيل…')}catch(e){say('لم يُسمح باستخدام الميكروفون.')}
}
const _folderBtn=window.folderBtn;
window.folderBtn=(x,r)=>{_folderBtn(x,r);if(x.blob?.type.startsWith('audio'))r.append(btn('▶ تشغيل',()=>{const a=el('audio');a.controls=true;a.src=URL.createObjectURL(x.blob);r.after(a);a.play()}))};
const day=n=>{const d=new Date(Date.now()+n*864e5);return d.toLocaleDateString('en-CA')};
const _draw=draw;
draw=()=>{_draw();
 if(tab==='note')$('form').prepend(btn(rec?'⏹ إيقاف التسجيل':'🎙 تسجيل صوتي',voice,rec?'main':undefined));
 if(tab==='note'||tab==='vault'&&secrets)$('form').append(manual());
 if(tab==='cal'){const soon=items.filter(x=>x.type==='cal'&&!x.deleted&&!x.arch&&x.date>=day(0)&&x.date<=day(7)).sort((a,b)=>a.date.localeCompare(b.date));
  if(soon.length){const c=el('div','','card');c.append(el('b','🔔 خلال 7 أيام'));for(const x of soon)c.append(el('div',(x.date===day(0)?'اليوم':x.date)+' · '+(x.title||(x.body||'').slice(0,40))));$('form').prepend(c)}}};
})();
