/* Łączy lekcje z Firebase: wczytuje postęp, zapisuje odpowiedzi, obsługuje mikrofon. */
{
const pr=new URLSearchParams(location.search),kod=czystyKod(pr.get('k')),lad=document.getElementById('lad');
const komunikat=(m,b)=>{lad.hidden=false;lad.replaceChildren();const p=document.createElement('p');p.textContent=m;lad.append(p);if(b){const x=document.createElement('button');x.className='big';x.textContent=b[0];x.onclick=b[1];lad.append(x)}};
const sciezka='osoby/'+kod+'/kursy/'+window.KURS_ID;
const start=async()=>{
 if(!FS.gotowe)return komunikat('Strona nie jest jeszcze połączona z bazą. Uzupełnij plik konfiguracja.js.');
 if(kod.length!==12)return location.replace('index.html');
 komunikat('Wczytuję lekcje…');let os,ku;
 try{[os,ku]=await Promise.all([FS.get('osoby/'+kod),FS.get(sciezka)])}catch(e){return komunikat('Nie udało się połączyć. Sprawdź internet i spróbuj ponownie.',['Spróbuj ponownie',start])}
 if(!os||!ku)return komunikat('Ten link nie działa. Poproś o nowy.',['Wpisz kod',()=>location.replace('index.html')]);
 uruchom(os.d,ku);lad.hidden=true};
const uruchom=(os,ku)=>{
let u=ku.d,ut=ku.ut;const K=window.KURS={id:kod,kod,kurs:window.KURS_ID,imie:os.imie,epoka:u.epoka,st:u.st};
let kolejka=[],ostatni=null,leci=null,zegar=0;const QK='kolejka-'+kod+K.kurs+K.epoka;
try{kolejka=JSON.parse(localStorage.getItem(QK))||[]}catch(e){}
const pamietaj=()=>{try{localStorage.setItem(QK,JSON.stringify(kolejka))}catch(e){}};
const raz=async()=>{const o=kolejka.slice(0,50),s=ostatni;
 for(let i=0;;i++){try{const r=await FS.put(sciezka,dopisz(u,s,o),ut);u=r.d;ut=r.ut;break}
  catch(e){if(i>2||![400,403,404,409,412].includes(e.status))throw e;
   const n=await FS.get(sciezka);if(!n||n.d.epoka!==K.epoka){location.reload();throw e}if(n.ut===ut)throw e;u=n.d;ut=n.ut}}
 kolejka.splice(0,o.length);pamietaj()};
/* zapisy idą po kolei, nigdy dwa naraz */
const wyslij=()=>leci=(leci||Promise.resolve()).catch(()=>{}).then(raz);
K.log=e=>{e.t=Math.floor(Date.now()/1000);kolejka.push(e);if(kolejka.length>200)kolejka.shift();pamietaj();clearTimeout(zegar);zegar=setTimeout(()=>{if(kolejka.length)wyslij().catch(()=>{})},2500)};
if(kolejka.length)setTimeout(()=>wyslij().catch(()=>{}),2000);
addEventListener('online',()=>wyslij().catch(()=>{}));
const doc={set:async d=>{ostatni=d;await wyslij()},onSnapshot(n){const t=setTimeout(()=>n({exists:K.st.ts>0||K.st.done>0,data:()=>K.st,metadata:{fromCache:false}}),0);return()=>clearTimeout(t)}};
window.claude={use:async n=>n==='db'?{doc:()=>doc}:n==='user'?{id:async()=>kod}:null};
const w=document.getElementById('widzi');if(w)w.textContent='Uczy się: '+K.imie+'. Postępy i odpowiedzi widzi też '+(window.FIREBASE.imie||'administratorka strony')+'.';
const z=document.getElementById('inny');if(z&&os.kursy.length>1){z.href='index.html?k='+kod;z.hidden=false}
/* mikrofon: działa na stronie z https w Chrome, Edge i Safari */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let sl=null;
K.cicho=()=>{if(sl)try{sl.abort()}catch(e){}};
K.mikrofon=pole=>{if(!SR)return null;const d=document.createElement('div'),b=document.createElement('button'),i=document.createElement('p');b.type='button';b.className='sec';b.textContent='Mów do mikrofonu';i.className='mut';i.setAttribute('role','status');d.style.cssText='display:grid;gap:8px';d.append(b,i);
 b.onclick=()=>{if(sl){try{sl.stop()}catch(e){}return}try{speechSynthesis.cancel()}catch(e){}
  const r=new SR();r.lang=K.kurs==='es'?'es-ES':'en-GB';r.interimResults=true;r.onresult=e=>{pole.value=[...e.results].map(x=>x[0].transcript).join(' ')};
  r.onerror=e=>{i.textContent=e.error==='not-allowed'?'Mikrofon jest zablokowany. Zezwól na niego w ustawieniach przeglądarki albo po prostu powiedz to na głos.':e.error==='no-speech'?'Nic nie słychać. Spróbuj jeszcze raz.':e.error==='aborted'?'':'Mikrofon nie zadziałał. Wystarczy powiedzieć to na głos.'};
  r.onend=()=>{sl=null;b.textContent='Mów do mikrofonu'};try{r.start();sl=r;b.textContent='Słucham… dotknij, aby skończyć';i.textContent=''}catch(e){sl=null}};return d};
window.START()};
start();
}
