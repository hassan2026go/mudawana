// نسخ سحابي تلقائي بعد التعديل
(()=>{
const C=window.autoMs||{idle:15000,gap:120000,tick:10000};
const key=n=>'mdn_'+n+':'+accountEmail,get=n=>localStorage.getItem(key(n)),set=(n,v)=>localStorage.setItem(key(n),v);
const bar=el('p');bar.id='autobar';bar.style.cssText='text-align:center;font-size:.85em;opacity:.75';document.querySelector('main').prepend(bar);
const show=t=>{const d=get('last');bar.textContent='☁️ '+(t||(d?'آخر نسخة: '+new Date(+d).toLocaleString('ar'):'لا توجد نسخة سحابية بعد'))};
let changed=0,busy=false,tried=0;
const mark=()=>{changed=Date.now();set('dirty','1')};
const _put=put,_del=del,_cloudPut=cloudPut,_load=load;
put=async x=>{const r=await _put(x);if(r)mark();return r};
del=async x=>{await _del(x);mark()};
load=async t=>{const r=await _load(t);if(r)set('synced','1');return r};
cloudPut=async(blob,quiet)=>{await _cloudPut(blob,quiet);set('synced','1');set('last',Date.now());set('dirty','');show()};
async function run(){
 if(busy||!mk||document.querySelector('main').hidden)return;
 if(!token)return show('سجّل الخروج ثم الدخول لتفعيل النسخ.');
 if(!navigator.onLine)return show('دون إنترنت، سيُرفع لاحقاً.');
 if(!get('dirty')||Date.now()-changed<C.idle||Date.now()-tried<(Number(get('size'))>8e6?C.gap*15:C.gap))return show();
 if(!items.some(x=>x.id!=='vault'))return show();
 const pw=pass||await recall();if(!pw)return show('لتفعيل النسخ التلقائي افتح الخزنة مرة واحدة.');
 busy=true;tried=Date.now();const started=changed;
 try{
  // هاتف لم يُزامن بعد لا يكتب فوق نسخ سابقة
  if(!get('synced')&&(await api('/backups')).versions.length)return show('للتفعيل: استعد نسختك أو ارفعها يدوياً مرة واحدة.');
  const blob=await seal(await dump(),pw);
  if(blob.size>50*1024*1024)return show('النسخة أكبر من 50MB ولم تُرفع.');
  set('size',blob.size);show('جارٍ الرفع…');await cloudPut(blob,true);
  if(changed!==started)set('dirty','1');
 }catch(e){show('تعذر الرفع، سنعيد المحاولة.')}finally{busy=false}
}
show();setInterval(run,C.tick);addEventListener('online',run);
})();
