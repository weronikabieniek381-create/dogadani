/* Połączenie z Firebase (Firestore) i wspólne funkcje. */
const KURSY={en:'Angielski',es:'Hiszpański'},PLIKI={en:'angielski.html',es:'hiszpanski.html'};
const FS=(()=>{
const C=window.FIREBASE||{},gotowe=!!C.apiKey&&!!C.projectId&&!/WKLEJ/.test(C.apiKey+C.projectId);
const R=`projects/${C.projectId}/databases/(default)/documents`,U='https://firestore.googleapis.com/v1/'+R;
const en=v=>v===null||v===undefined?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}:typeof v==='string'?{stringValue:v}:Array.isArray(v)?{arrayValue:{values:v.map(en)}}:{mapValue:{fields:pola(v)}};
const pola=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,en(v)]));
const de=v=>'integerValue' in v?Number(v.integerValue):'doubleValue' in v?v.doubleValue:'stringValue' in v?v.stringValue:'booleanValue' in v?v.booleanValue:'arrayValue' in v?(v.arrayValue.values||[]).map(de):'mapValue' in v?obj(v.mapValue.fields):null;
const obj=f=>Object.fromEntries(Object.entries(f||{}).map(([k,v])=>[k,de(v)]));
const dok=x=>({id:x.name.split('/').pop(),d:obj(x.fields),ut:x.updateTime});
const api=async(url,o={},token)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{
  const r=await fetch(url+(url.includes('?')?'&':'?')+'key='+encodeURIComponent(C.apiKey),{...o,signal:c.signal,cache:'no-store',headers:{...(o.body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})}});
  const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error&&j.error.message||'HTTP '+r.status);e.status=r.status;e.kod=j.error&&j.error.status;throw e}return j}finally{clearTimeout(t)}};
const sc=p=>U+'/'+p.split('/').map(encodeURIComponent).join('/');
return{gotowe,api,
 get:async(p,t)=>{try{return dok(await api(sc(p),{},t))}catch(e){if(e.status===404)return null;throw e}},
 put:async(p,d,ut,t)=>dok(await api(sc(p)+(ut===false?'?currentDocument.exists=false':ut?'?currentDocument.updateTime='+encodeURIComponent(ut):''),{method:'PATCH',body:JSON.stringify({fields:pola(d)})},t)),
 list:async(p,t)=>{let a=[],n='';do{const j=await api(sc(p)+'?pageSize=100'+(n?'&pageToken='+encodeURIComponent(n):''),{},t);a=a.concat((j.documents||[]).map(dok));n=j.nextPageToken||''}while(n);return a},
 /* kilka zmian naraz: albo wszystkie, albo żadna */
 commit:(w,t)=>api(U+':commit',{method:'POST',body:JSON.stringify({writes:w.map(([p,d])=>d?{update:{name:R+'/'+p,fields:pola(d)}}:{delete:R+'/'+p})})},t)}})();
const losowa=n=>{const b=new Uint32Array(1),m=4294967296-4294967296%n;do crypto.getRandomValues(b);while(b[0]>=m);return b[0]%n};
const nowyKod=()=>Array.from({length:12},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[losowa(31)]).join('');
const czystyKod=k=>String(k||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,20);
const pustyKurs=(done=0)=>({epoka:1+losowa(2e9),st:{done,cur:null,ts:done?Date.now():0},ost:0,dni:{},bledy:[],odp:[]});
const dzien=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
/* dopisuje do danych kursu nowy postęp i odpowiedzi */
const dopisz=(u,st,odp)=>{const n=JSON.parse(JSON.stringify(u)),t=Math.floor(Date.now()/1000),z=dzien(new Date()),x=n.dni[z]||{s:0,ok:0,zle:0},g=t-n.ost,s=(v,m)=>String(v??'').slice(0,m);
 if(g>0&&g<300)x.s+=g;n.ost=t;
 if(st){n.st.done=Math.max(n.st.done,Math.min(24,st.done|0));if(st.ts>n.st.ts){n.st.ts=st.ts;n.st.cur=st.cur||null}}
 for(const e of odp){const q=s(e.q,160);if(!q)continue;x[e.ok?'ok':'zle']++;n.odp.unshift({t:e.t||t,l:e.l|0,k:s(e.k,12),q,a:s(e.a,300),c:s(e.c,200),ok:!!e.ok});
  const i=n.bledy.findIndex(b=>b.q===q),b=i<0?null:n.bledy.splice(i,1)[0];if(!e.ok)n.bledy.push({q,c:s(e.c,200),n:(b?b.n:0)+1});else if(b&&b.n>1)n.bledy.push({...b,n:b.n-1})}
 n.odp=n.odp.slice(0,60);n.bledy=n.bledy.slice(-80);n.dni[z]=x;n.dni=Object.fromEntries(Object.entries(n.dni).sort().slice(-90));return n};
/* prywatne rzeczy osoby: fiszki, zeszyt, profil. Zmiana nakładana jest zawsze na najnowszą wersję. */
const MOJE=kod=>{const p=co=>'osoby/'+kod+'/moje/'+co;return{
 get:async co=>{const d=await FS.get(p(co));return d&&Array.isArray(d.d.lista)?d.d.lista:[]},
 zmien:async(co,fn)=>{for(let i=0;;i++){const d=await FS.get(p(co)),l=fn(d&&Array.isArray(d.d.lista)?d.d.lista:[]);if(l.length>600||JSON.stringify(l).length>600000)throw Object.assign(new Error('duzo'),{kod:'DUZO'});
  try{await FS.put(p(co),{lista:l,ost:Math.floor(Date.now()/1000)},d?d.ut:false);return l}catch(e){if(i>2||![400,409,412].includes(e.status))throw e}}}}};
const noweId=()=>nowyKod().slice(0,8)+Date.now().toString(36);
const bladZapisu=e=>e&&e.kod==='DUZO'?'Miejsce się skończyło. Usuń coś starego i spróbuj ponownie.':e&&e.status===403?'Ta funkcja nie jest jeszcze włączona. Administratorka musi wkleić nowe reguły w Firebase.':'Nie udało się zapisać. Sprawdź internet i spróbuj ponownie.';
