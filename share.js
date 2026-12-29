// استقبال المشاركة من التطبيقات الأخرى، وترتيب الإعدادات في أقسام
(()=>{
async function take(){
 if(!mk||document.querySelector('main').hidden||!('caches'in window))return;
 const c=await caches.open('share-inbox'),keys=await c.keys();let n=0;
 for(const k of keys){const r=await c.match(k);if(!r)continue;await c.delete(k);
  const name=decodeURIComponent(r.headers.get('x-name')||''),blob=await r.blob(),text=r.headers.get('x-kind')==='text';
  const img=blob.type.startsWith('image/');
  const x=text?make('note',{title:name||'رابط مشارك',body:await blob.text()}):make(img&&tabs.img?'img':img&&tabs.photo?'photo':'file',{title:name,blob});
  if(await put(x))n++;else await c.put(k,r)}
 if(n){draw();say('استلمت '+n+' عنصراً من المشاركة.')}
}
let taking=false;const run=async()=>{if(taking)return;taking=true;try{await take()}catch(e){}taking=false};
setInterval(run,2000);
const open={};
const _draw=draw;
draw=()=>{_draw();if(tab!=='set')return;const F=$('form'),kids=[...F.children];
 const out=kids.find(k=>k.textContent.startsWith('🚪'));
 let box;const group=t=>{const d=el('details','','card'),s=el('summary',t);s.style.cssText='font-weight:700;padding:6px 0;cursor:pointer';d.append(s);d.open=!!open[t];d.ontoggle=()=>open[t]=d.open;F.append(d);box=d};
 group('🎨 المظهر');
 for(const k of kids){if(k===out)continue;const t=k.textContent;
  if(t.startsWith('الحساب'))group('☁️ الحساب والنسخ السحابي');else if(t.startsWith('Google Drive'))group('📁 Google Drive');
  box.append(k)}
 if(out)F.append(out)};
})();
