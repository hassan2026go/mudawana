// قفل التطبيق: مفتاح رئيسي عشوائي مغلف بكلمة المرور وبمفتاح الاسترداد
const L=(()=>{
const E=new TextEncoder(),D=new TextDecoder(),rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const aes=(raw,use)=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,use);
async function kek(secret,salt){const k=await crypto.subtle.importKey('raw',E.encode(secret),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function enc(k,data){const iv=rnd(12),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,data)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o}
const dec=async(k,u)=>new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12)));
const wrap=async(secret,raw)=>{const salt=rnd(16);return{salt,data:await enc(await kek(secret,salt),raw)}};
const unwrap=async(secret,w)=>dec(await kek(secret,w.salt),w.data);
const clean=s=>s.replace(/[^0-9a-f]/gi,'').toUpperCase();
async function create(pw){const raw=rnd(32),code=clean([...rnd(20)].map(b=>b.toString(16).padStart(2,'0')).join(''));return{code:code.match(/.{4}/g).join('-'),record:{id:'lock',pw:await wrap(pw,raw),rk:await wrap(code,raw)},key:await aes(raw,['encrypt','decrypt'])}}
const unlock=async(rec,pw)=>aes(await unwrap(pw,rec.pw),['encrypt','decrypt']);
async function recover(rec,code,newPw){const raw=await unwrap(clean(code),rec.rk);return{record:{...rec,pw:await wrap(newPw,raw)},key:await aes(raw,['encrypt','decrypt'])}}
async function seal(k,x){const{blob,...m}=x;if(blob)m.mime=blob.type||'';const j=E.encode(JSON.stringify(m)),b=new Uint8Array(blob?await blob.arrayBuffer():0),all=new Uint8Array(4+j.length+b.length);new DataView(all.buffer).setUint32(0,j.length);all.set(j,4);all.set(b,4+j.length);return{id:x.id,e:await enc(k,all)}}
async function open(k,r){const a=await dec(k,r.e),n=new DataView(a.buffer).getUint32(0),x=JSON.parse(D.decode(a.slice(4,4+n)));if('mime'in x){x.blob=new Blob([a.slice(4+n)],{type:x.mime});delete x.mime}return x}
const change=async(rec,o,n)=>({...rec,pw:await wrap(n,await unwrap(o,rec.pw))});
async function make(pw,K,email){const raw=rnd(32);return{record:{id:'lock',email,pw:await wrap(pw,raw),sk:await wrap(K,raw)},key:await aes(raw,['encrypt','decrypt'])}}
async function relink(rec,K,pw){const raw=await unwrap(K,rec.sk);return{record:{...rec,pw:await wrap(pw,raw)},key:await aes(raw,['encrypt','decrypt'])}}
return{make,relink,change,create,unlock,recover,seal,open};
})();
