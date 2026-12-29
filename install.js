// زر تثبيت ظاهر لمن يفتح الرابط من المتصفح
(()=>{
if(matchMedia('(display-mode: standalone)').matches)return;
let ask=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
addEventListener('DOMContentLoaded',()=>{
 const box=document.createElement('div');box.id='installbox';box.style.cssText='text-align:center;padding:12px';
 const b=document.createElement('button'),t=document.createElement('p');b.textContent='📲 تثبيت التطبيق على الهاتف';
 b.onclick=async()=>{if(ask){ask.prompt();const r=await ask.userChoice;ask=null;if(r.outcome==='accepted')box.remove();return}
  t.textContent='افتح الرابط في Chrome، ثم اضغط ⋮ واختر «إضافة إلى الشاشة الرئيسية» ثم «تثبيت».'};
 const c=document.createElement('button');c.textContent='🔗 نسخ رابط التطبيق';c.onclick=()=>navigator.clipboard.writeText(location.origin).then(()=>t.textContent='نُسخ الرابط.',()=>t.textContent=location.origin);
 box.append(b,c,t);document.getElementById('lock').after(box);
 addEventListener('appinstalled',()=>box.remove());
 new MutationObserver(()=>box.hidden=document.getElementById('lock').hidden).observe(document.getElementById('lock'),{attributes:true,attributeFilter:['hidden']});
});
})();
