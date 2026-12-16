/* Profil osoby: własne fiszki (też ze zdjęcia) i zeszyt. */
{
const $=i=>document.getElementById(i),m=$('m'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
const pr=new URLSearchParams(location.search),kod=czystyKod(pr.get('k')),M=MOJE(kod);
const kom=(t,zle)=>{$('kom').textContent=t||'';$('kom').className='in'+(zle?' zle':'')};
let os,ku=[],fi=[],no=[],pf={},tab='profil';
const JEZ={en:'angielski',es:'hiszpański'},GL={en:/^en[-_]GB/i,es:/^es[-_]ES/i},jezyki=()=>os.kursy.filter(k=>JEZ[k]);
let jez=pr.get('c');
/* obrazki do wyboru */
const AV={
kot:['#f6c65b','<path d="M22 34L20 14L36 24H44L60 14L58 34Z" fill="#3a2430"/><circle cx="40" cy="42" r="21" fill="#3a2430"/><circle cx="32" cy="40" r="4" fill="#f6c65b"/><circle cx="48" cy="40" r="4" fill="#f6c65b"/><path d="M36 48h8l-4 5z" fill="#ff9aa2"/><path d="M18 47l12 2M18 54l12-1M62 47l-12 2M62 54l-12-1" stroke="#fff" stroke-width="1.500"/>'],
slonce:['#58b6e8','<g stroke="#ffd257" stroke-width="5" stroke-linecap="round"><path d="M40 10v8M40 62v8M10 40h8M62 40h8M19 19l6 6M55 55l6 6M61 19l-6 6M25 55l-6 6"/></g><circle cx="40" cy="40" r="16" fill="#ffd257"/>'],
herbata:['#1b2a5c','<path d="M20 34h36v12a18 16 0 0 1-36 0z" fill="#fff"/><path d="M56 38h4a7 7 0 0 1 0 14h-6" stroke="#fff" stroke-width="4" fill="none"/><path d="M14 66h48" stroke="#cf1f2e" stroke-width="5" stroke-linecap="round"/><path d="M31 28q-4-6 0-12M42 28q-4-6 0-12" stroke="#f6c65b" stroke-width="3" fill="none" stroke-linecap="round"/>'],
kwiat:['#2f7d5b','<g fill="#ffd9e2"><circle cx="40" cy="24" r="11"/><circle cx="55" cy="35" r="11"/><circle cx="49" cy="52" r="11"/><circle cx="31" cy="52" r="11"/><circle cx="25" cy="35" r="11"/></g><circle cx="40" cy="40" r="9" fill="#f6c65b"/>'],
ryba:['#f08a5d','<path d="M14 40Q34 18 56 40Q34 62 14 40Z" fill="#fff"/><path d="M52 40L68 28V52Z" fill="#fff"/><circle cx="27" cy="37" r="3.500" fill="#2b1216"/><path d="M38 31q6 9 0 18" stroke="#f08a5d" stroke-width="3" fill="none"/>'],
gwiazda:['#5b3f8c','<path d="M40 12L48 31L69 33L53 47L58 67L40 56L22 67L27 47L11 33L32 31Z" fill="#ffd257"/>'],
serce:['#ffd9de','<path d="M40 66C8 44 14 18 30 18Q38 18 40 27Q42 18 50 18C66 18 72 44 40 66Z" fill="#cf1f2e"/>'],
ptak:['#bfe3d4','<circle cx="38" cy="42" r="20" fill="#1f6f8b"/><path d="M56 36L70 41L56 46Z" fill="#f08a2c"/><circle cx="46" cy="36" r="4" fill="#fff"/><circle cx="47" cy="36" r="2" fill="#2b1216"/><path d="M22 42q12 18 22 2z" fill="#8fd0e0"/><path d="M34 61v9M42 61v9" stroke="#f08a2c" stroke-width="3"/>']};
const obraz=k=>{const[a,b]=AV[k]||AV.slonce;return`<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="40" fill="${a}"/>${b}</svg>`};
/* głos */
const syn=window.speechSynthesis;let gl={};const glosy=()=>{try{const v=syn.getVoices();for(const k of['en','es'])gl[k]=v.find(x=>GL[k].test(x.lang))||v.find(x=>x.lang.toLowerCase().startsWith(k))}catch(e){}};if(syn){glosy();try{syn.addEventListener('voiceschanged',glosy)}catch(e){}}
const mow=f=>{if(!gl[f.j])return kom('Ten telefon nie ma głosu dla tego języka. Można go doinstalować w ustawieniach.',true);try{if(syn.speaking)syn.cancel();const u=new SpeechSynthesisUtterance(f.o);u.voice=gl[f.j];u.lang=gl[f.j].lang;u.rate=.8;syn.speak(u)}catch(e){}};
const glosnik=f=>{const b=btn('gl2','',()=>mow(f));b.setAttribute('aria-label','Posłuchaj: '+f.o);b.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zM15 8.500a4.500 4.500 0 0 1 0 7zM15 4v2a7 7 0 0 1 0 12v2a9 9 0 0 0 0-16z"/></svg>';return b};
const zapisz=async(co,fn,ok)=>{try{const l=await M.zmien(co,fn);kom(ok||'');return l}catch(e){kom(bladZapisu(e),true);return null}};
const rysuj=()=>{document.querySelectorAll('#zak button').forEach(b=>b.setAttribute('aria-current',b.dataset.t===tab));m.replaceChildren();({profil,fiszki,zeszyt})[tab]();scrollTo(0,0)};
const idz=t=>{zamknijNotatke();tab=t;kom('');rysuj()};
document.querySelectorAll('#zak button').forEach(b=>b.onclick=()=>idz(b.dataset.t));
const glowa=()=>{$('av').innerHTML=obraz(pf.a);$('imie').textContent=os.imie;$('pod').textContent=jezyki().map(k=>{const c=ku.find(x=>x.id===k);return`${JEZ[k]}: ${c?c.d.st.done:0} z 24 lekcji`}).join(', ')};

/* PROFIL */
const dzis=()=>dzien(new Date());
const profil=()=>{const dni=new Set(ku.flatMap(k=>Object.entries(k.d.dni||{}).filter(x=>x[1].s||x[1].ok||x[1].zle).map(x=>x[0])));let s=0;const d=new Date();if(!dni.has(dzien(d)))d.setDate(d.getDate()-1);while(dni.has(dzien(d))){s++;d.setDate(d.getDate()-1)}
 const t=el('div','trzy'),le=ku.reduce((a,k)=>a+k.d.st.done,0);[[s,'dni nauki z rzędu'],[le,'ukończonych lekcji'],[fi.length,'własnych fiszek'],[no.length,'notatek w zeszycie']].forEach(([x,y])=>{const b=el('div');b.append(el('b','',x),el('span','',y));t.append(b)});
 m.append(t);jezyki().forEach(k=>{const a=el('a','big','Ucz się: '+JEZ[k]);a.href=PLIKI[k]+'?k='+kod;m.append(a)});
 m.append(el('h2','','Mój obrazek'));const g=el('div','avs');Object.keys(AV).forEach(k=>{const b=btn('','',async()=>{const l=await zapisz('profil',()=>[{a:k}],'Obrazek zmieniony.');if(l){pf=l[0];glowa();g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}});b.innerHTML=obraz(k);b.setAttribute('aria-label',k);b.setAttribute('aria-pressed',(pf.a||'slonce')===k);g.append(b)});m.append(g)};

/* FISZKI. n = ile razy z rzędu umiem, d = od kiedy znowu pokazać */
const za=n=>{const d=new Date();d.setDate(d.getDate()+n);return dzien(d)},ODST=[0,1,3,7,14,30];
const doPowt=()=>fi.filter(f=>!f.d||f.d<=dzis());
const fiszki=()=>{const n=doPowt().length;m.append(el('h2','','Moje fiszki'));
 if(fi.length){m.append(el('p','',n?`Na dziś do powtórki: ${n}.`:'Na dziś wszystko powtórzone. Brawo!'),btn('big',n?'Ćwicz teraz':'Ćwicz mimo to',()=>cwicz(n?doPowt():fi)))}else m.append(el('p','','Tu będą twoje własne słówka. Najszybciej: zrób zdjęcie strony z podręcznika albo listy słówek.'));
 m.append(el('h3','','Dodaj nowe'),btn(fi.length?'sec':'big','Ze zdjęcia',()=>importuj(true)),btn('sec','Wklej lub wpisz listę',()=>importuj(false)),btn('sec','Jedna fiszka',()=>edytuj()));
 const z={};fi.forEach(f=>(z[f.z||'Moje słówka']=z[f.z||'Moje słówka']||[]).push(f));if(fi.length)m.append(el('h3','','Zestawy'));
 Object.entries(z).reverse().forEach(([t,l])=>{const d=el('details'),x=el('div');d.append(el('summary','',`${t} (${l.length})`),x);x.append(btn('sec','Ćwicz ten zestaw',()=>cwicz(l)));l.forEach(f=>{const r=el('div','para'),q=el('div');q.append(el('b','',f.o),el('span','mut',f.p));r.append(q,glosnik(f),btn('','Zmień',()=>edytuj(f)));x.append(r)});
  x.append(btn('sec','Usuń cały zestaw',async()=>{if(!confirm(`Usunąć zestaw „${t}” i jego fiszki (${l.length})?`))return;const u=new Set(l.map(f=>f.id)),w=await zapisz('fiszki',a=>a.filter(f=>!u.has(f.id)),'Zestaw usunięty.');if(w){fi=w;rysuj()}}));m.append(d)})};
const wyborJ=f=>{const s=el('select');s.id='jz';jezyki().forEach(k=>{const o=el('option','',JEZ[k]);o.value=k;s.append(o)});s.value=f||jez;const l=el('label','','Język');l.htmlFor='jz';return jezyki().length>1?[l,s]:[]};
const pole=(id,t,v,max)=>{const l=el('label','',t),i=el('input');l.htmlFor=i.id=id;i.value=v||'';i.maxLength=max;i.autocomplete='off';return[l,i]};
const edytuj=f=>{m.replaceChildren(el('h2','',f?'Zmień fiszkę':'Nowa fiszka'));const j=wyborJ(f&&f.j),a=pole('fo','Słowo lub zdanie w obcym języku',f&&f.o,200),b=pole('fp','Po polsku',f&&f.p,200);m.append(...j,...a,...b);
 m.append(btn('big','Zapisz',async()=>{const o=a[1].value.trim(),p=b[1].value.trim(),J=j[1]?j[1].value:f?f.j:jez;if(!o||!p)return kom('Wypełnij oba pola.',true);const w=await zapisz('fiszki',l=>f?l.map(x=>x.id===f.id?{...x,o,p,j:J}:x):[...l,{id:noweId(),j:J,o,p,z:'Moje słówka',n:0,d:''}],'Zapisano.');if(w){fi=w;jez=J;if(f)rysuj();else edytuj()}}));
 if(f)m.append(btn('sec','Usuń tę fiszkę',async()=>{if(!confirm(`Usunąć fiszkę „${f.o}”?`))return;const w=await zapisz('fiszki',l=>l.filter(x=>x.id!==f.id),'Fiszka usunięta.');if(w){fi=w;rysuj()}}));m.append(btn('sec','Wróć do fiszek',()=>{kom('');rysuj()}))};
const cwicz=lista=>{const q=[...lista].sort(()=>Math.random()-.5).slice(0,30),ile=q.length,wyn={};let i=0,dobrze=0,odw=false;kom('');
 const koniec=async()=>{m.replaceChildren(el('h2','','Koniec powtórki'),el('p','',`Za pierwszym razem dobrze: ${dobrze} z ${ile}.`),btn('big','Wróć do fiszek',rysuj));await wyslij()};
 const wyslij=async()=>{const u={...wyn};if(!Object.keys(u).length)return;const w=await zapisz('fiszki',l=>l.map(f=>u[f.id]?{...f,...u[f.id]}:f),'Postęp w fiszkach zapisany.');if(w)fi=w};
 const pokaz=()=>{if(i>=q.length)return koniec();const f=q[i],c=btn('karta','',()=>{c.replaceChildren(el('strong','',odw?f.p:f.o),el('span','',odw?f.o:f.p));dol.replaceChildren(glosnik(f),g);g.hidden=false;c.disabled=true});
  c.append(el('strong','',odw?f.o:f.p),el('span','',odw?'Co to znaczy? Dotknij, aby sprawdzić':'Powiedz na głos, potem dotknij'));
  const g=el('div','dwag'),dol=el('div');dol.style.cssText='display:grid;gap:12px;justify-items:center';g.style.width='100%';const pierwszy=!(f.id in wyn);
  g.append(btn('sec','Jeszcze nie',()=>{wyn[f.id]={n:0,d:dzis()};q.push(f);i++;pokaz()}),btn('big','Umiem',()=>{if(pierwszy){dobrze++;const n=Math.min(5,(f.n||0)+1);wyn[f.id]={n,d:za(ODST[n])}}else wyn[f.id]={n:0,d:za(1)};i++;pokaz()}));
  m.replaceChildren(el('p','mut',`Zostało: ${q.length-i}`),c,dol,btn('sec',odw?'Pokazuj najpierw polski':'Pokazuj najpierw obcy język',()=>{odw=!odw;pokaz()}),btn('sec','Zakończ i zapisz',koniec));scrollTo(0,0)};pokaz()};

/* DODAWANIE Z LISTY I ZE ZDJĘCIA */
const PLZ=/[ąćęłńśźż]/i;let plSl={};
const polskie=k=>plSl[k]=plSl[k]||new Set(Object.values(POMOC.slownik(k)).join(' ').toLowerCase().match(/\p{L}{3,}/gu));
const punkty=(x,k)=>{let p=PLZ.test(x)?3:0;if(/[ñ¿¡áéíú]/i.test(x))p-=3;for(const t of x.toLowerCase().match(/[\p{L}']+/gu)||[]){if(POMOC.slownik(k)[t])p--;if(polskie(k).has(t))p++}return p};
const linie=(txt,k)=>{const w=new Set(),r=[];txt.split(/\n/).forEach(x=>{x=x.replace(/\[[^\]]*\]/g,' ').replace(/^[\s\d.)(•*·-]+(?=[\p{L}¿¡])/u,'').trim();if(!/\p{L}{2}/u.test(x))return;
 const s=x.split(/\s+[-–—=:→|]+\s+|\t+|\s{3,}|\s*[=;|:→–—]\s*/).map(y=>y.trim()).filter(y=>/\p{L}/u.test(y));let o=s[0],p=s.slice(1).join(', ');if(!p){if(punkty(o,k)>0){p=o;o=''}}else if(punkty(o,k)>punkty(p,k)){[o,p]=[p,o]}
 const key=(o+'|'+p).toLowerCase();if(!w.has(key)){w.add(key);r.push({o:o.slice(0,200),p:p.slice(0,200)})}});return r.slice(0,80)};
window._linie=linie;
const zeSl=(o,k)=>{const s=POMOC.slownik(k)[o.toLowerCase().replace(/[.,!?¿¡]/g,'').trim()];return s?s.replace(/\s*\(.*$/,''):''};
const laduj=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
const zmniejsz=async f=>{const b=await createImageBitmap(f,{imageOrientation:'from-image'}),s=Math.min(1,2000/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*s;c.height=b.height*s;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return c};
const czytaj=async(c,k,post)=>{if(!window.Tesseract)await laduj('https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js');let w;
 try{w=await Tesseract.createWorker([k==='es'?'spa':'eng','pol'],1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0',logger:x=>post(x.status==='recognizing text'?x.progress:-1)});await w.setParameters({preserve_interword_spaces:'1',tessedit_pageseg_mode:'4'});return(await w.recognize(c)).data.text}finally{if(w)w.terminate()}};
const importuj=foto=>{kom('');m.replaceChildren(el('h2','',foto?'Fiszki ze zdjęcia':'Fiszki z listy'));const j=wyborJ(),k=()=>j[1]?j[1].value:jez,d=new Date(),n=pole('zn','Nazwa zestawu',(foto?'Zdjęcie ':'Lista ')+d.toLocaleDateString('pl'),60);m.append(...j,...n);
 const t=el('textarea');t.id='tx';t.maxLength=20000;const lt=el('label','',foto?'Odczytany tekst. Popraw, jeśli coś się nie zgadza':'Jedna para w linijce, np. dog - pies');lt.htmlFor='tx';const dol=el('div');dol.style.cssText='display:grid;gap:12px';
 dol.append(lt,t,btn('big','Zrób fiszki z linijek',()=>{const l=linie(t.value,k());if(!l.length)return kom('Nie widzę tu żadnych słów.',true);sprawdz(l,k(),n[1].value)}),btn('sec','Wybierz słowa z tekstu',()=>slowa(t.value,k(),n[1].value)));
 if(foto){dol.hidden=true;const l=el('label','big plik','Zrób lub wybierz zdjęcie'),i=el('input');i.type='file';i.accept='image/*';i.id='zd';l.append(i);const im=el('img','foto'),pa=el('progress'),st=el('p','mut','Najlepiej wychodzi druk: równo, z bliska, w dobrym świetle. Pismo ręczne często się nie uda. Zdjęcie zostaje w telefonie, nigdzie go nie wysyłam.');im.alt='Wybrane zdjęcie';im.hidden=pa.hidden=true;pa.max=1;
  i.onchange=async()=>{const f=i.files[0];if(!f)return;kom('');i.disabled=true;im.src=URL.createObjectURL(f);im.hidden=pa.hidden=false;pa.removeAttribute('value');st.textContent='Przygotowuję czytanie. Za pierwszym razem trwa to dłużej, bo pobiera się około 10 MB.';
   try{const x=await czytaj(await zmniejsz(f),k(),p=>{if(p>=0){pa.value=p;st.textContent=`Czytam zdjęcie: ${Math.round(p*100)}%`}});t.value=x.replace(/\n{2,}/g,'\n').trim();dol.hidden=false;st.textContent=t.value?'Gotowe. Sprawdź tekst poniżej.':'Nie znalazłam tekstu na tym zdjęciu. Spróbuj ostrzejszego zdjęcia.';if(t.value)lt.scrollIntoView()}
   catch(e){console.warn(e);st.textContent='Nie udało się odczytać zdjęcia. Sprawdź internet i spróbuj innego zdjęcia.'}pa.hidden=true;i.disabled=false;i.value=''};m.append(l,st,pa,im)}
 m.append(dol,btn('sec','Wróć do fiszek',()=>{kom('');rysuj()}))};
const slowa=(txt,k,n)=>{const w=[...new Set((txt.toLowerCase().match(/[\p{L}][\p{L}'’]+/gu)||[]).filter(x=>!PLZ.test(x)))].slice(0,250);if(!w.length)return kom('Nie widzę tu żadnych słów.',true);kom('');const z=new Set();m.replaceChildren(el('h2','','Wybierz słowa'),el('p','','Dotknij słów, których chcesz się uczyć.'));const g=el('div','slowa');w.forEach(x=>{const b=btn('',x,()=>{z.has(x)?z.delete(x):z.add(x);b.setAttribute('aria-pressed',z.has(x));d.textContent=`Dalej (${z.size})`});b.setAttribute('aria-pressed',false);g.append(b)});
 const d=btn('big','Dalej (0)',()=>z.size?sprawdz([...z].map(o=>({o,p:''})),k,n):kom('Wybierz przynajmniej jedno słowo.',true));m.append(g,d,btn('sec','Wróć do fiszek',()=>{kom('');rysuj()}));scrollTo(0,0)};
const sprawdz=(l,k,n)=>{kom('');l.forEach(x=>{if(!x.p&&x.o)x.p=zeSl(x.o,k)});m.replaceChildren(el('h2','','Sprawdź fiszki'),el('p','','Popraw błędy, odznacz niepotrzebne i uzupełnij puste pola.'));const g=el('div'),W=l.map((x,i)=>{const r=el('div','wiersz'),c=el('input'),q=el('div','pola'),a=el('input'),b=el('input');c.type='checkbox';c.checked=true;c.setAttribute('aria-label','Dodaj fiszkę '+(i+1));a.value=x.o;b.value=x.p;a.maxLength=b.maxLength=200;a.setAttribute('aria-label','Obcy język '+(i+1));b.setAttribute('aria-label','Po polsku '+(i+1));a.placeholder=JEZ[k];b.placeholder='po polsku';q.append(a,b);r.append(c,q);g.append(r);return{c,a,b}});m.append(g);
 const tl=btn('sec','Uzupełnij brakujące tłumaczenia',async()=>{const br=W.filter(x=>x.c.checked&&(!x.a.value.trim()!==!x.b.value.trim()));if(!br.length)return kom('Nic nie brakuje.');tl.disabled=true;let ile=0,lim=false;
  for(const x of br.slice(0,40)){const na=!x.b.value.trim(),q=(na?x.a:x.b).value.trim();kom(`Tłumaczę: ${++ile} z ${Math.min(40,br.length)}`);try{const r=await(await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(q)+'&langpair='+(na?k+'|pl':'pl|'+k))).json(),y=r.responseData&&r.responseData.translatedText;if(r.quotaFinished||/MYMEMORY WARNING/i.test(y)||Number(r.responseStatus)===429){lim=true;break}if(y&&Number(r.responseStatus)===200)(na?x.b:x.a).value=new DOMParser().parseFromString(y,'text/html').body.textContent.slice(0,200)}catch(e){lim=true;break}}
  tl.disabled=false;kom(lim?'Tłumacz teraz nie odpowiada albo skończył się dzienny limit. Resztę wpisz ręcznie.':'Gotowe. Sprawdź tłumaczenia, bo automat czasem się myli.',lim)});
 m.append(btn('sec','Zamień strony miejscami',()=>W.forEach(x=>{[x.a.value,x.b.value]=[x.b.value,x.a.value]})),tl,el('p','mut','Do tłumaczenia słowa trafiają do darmowego serwisu MyMemory.'),btn('big','Dodaj do moich fiszek',async e=>{const b=e.currentTarget,ok=W.filter(x=>x.c.checked&&x.a.value.trim()&&x.b.value.trim()),br=W.filter(x=>x.c.checked).length-ok.length;if(!ok.length)return kom('Uzupełnij przynajmniej jedną parę.',true);if(br&&!confirm(`Niepełnych fiszek: ${br}. Pominąć je i dodać resztę?`))return;b.disabled=true;
  const nowe=ok.map(x=>({id:noweId(),j:k,o:x.a.value.trim(),p:x.b.value.trim(),z:(n||'').trim()||'Moje słówka',n:0,d:''}));let ile=0;const w=await zapisz('fiszki',a=>{const s=new Set(a.map(f=>f.j+f.o.toLowerCase()+f.p.toLowerCase())),d=nowe.filter(f=>!s.has(f.j+f.o.toLowerCase()+f.p.toLowerCase()));ile=d.length;return[...a,...d]});b.disabled=false;if(w){fi=w;jez=k;rysuj();kom('Dodano fiszek: '+ile+'.')}}),btn('sec','Anuluj',()=>{kom('');rysuj()}));scrollTo(0,0)};

/* ZESZYT */
let otw=null,zeg=0,kol=Promise.resolve();const SZ='szkic-'+kod;
const wyslijNot=()=>{clearTimeout(zeg);if(!otw||!otw.zm)return kol;const x={id:otw.id,t:otw.t,x:otw.x,d:Math.floor(Date.now()/1000)};otw.zm=false;const o=otw;kol=kol.then(async()=>{const l=await zapisz('zeszyt',a=>[x,...a.filter(y=>y.id!==x.id)].filter(y=>y.t.trim()||y.x.trim()),'Zapisano w zeszycie.');if(l){no=l;try{if(!o.zm)localStorage.removeItem(SZ)}catch(e){}if(!otw&&tab==='zeszyt')rysuj()}else o.zm=true;return l});return kol};
const zamknijNotatke=()=>{if(otw){wyslijNot();otw=null}};
const notatka=n=>{otw=n?{...n,zm:false}:{id:noweId(),t:'',x:'',zm:false};const o=otw,a=pole('nt','Tytuł',o.t,120),t=el('textarea','linie'),l=el('label','','Notatka');t.id=l.htmlFor='nx';t.value=o.x;t.maxLength=8000;kom('');
 const zm=()=>{o.t=a[1].value;o.x=t.value;o.zm=true;try{localStorage.setItem(SZ,JSON.stringify({id:o.id,t:o.t,x:o.x}))}catch(e){}kom('Piszesz…');clearTimeout(zeg);zeg=setTimeout(wyslijNot,1500)};a[1].oninput=t.oninput=zm;
 m.replaceChildren(...a,l,t,btn('big','Gotowe',async()=>{const z=o.zm;const r=z?await wyslijNot():1;if(r){otw=null;rysuj()}}));
 if(n)m.append(btn('sec','Usuń notatkę',async()=>{if(!confirm('Usunąć tę notatkę? Tego nie można cofnąć.'))return;clearTimeout(zeg);otw=null;try{localStorage.removeItem(SZ)}catch(e){}await kol;const w=await zapisz('zeszyt',l=>l.filter(x=>x.id!==n.id),'Notatka usunięta.');if(w){no=w;rysuj()}}));scrollTo(0,0);if(!n)a[1].focus()};
const zeszyt=()=>{m.append(el('h2','','Mój zeszyt'),btn('big','Nowa notatka',()=>notatka()));if(!no.length)m.append(el('p','','Zapisuj tu, co chcesz zapamiętać: trudne zwroty, pytania, własne przykłady.'));
 const g=el('div');g.style.cssText='display:grid;gap:10px';const lista=q=>g.replaceChildren(...no.filter(x=>!q||(x.t+' '+x.x).toLowerCase().includes(q)).map(x=>{const b=btn('not','',()=>notatka(x));b.append(el('b','',x.t||'Bez tytułu'),el('span','',x.x.slice(0,120)||'Pusta notatka'),el('span','',new Date(x.d*1000).toLocaleDateString('pl')));return b}));
 if(no.length>4){const i=el('input');i.type='search';i.id='nq';i.placeholder='Szukaj w zeszycie';i.setAttribute('aria-label','Szukaj w zeszycie');i.oninput=()=>lista(i.value.trim().toLowerCase());m.append(i)}lista('');m.append(g,el('p','mut','Zeszyt nie pokazuje się w panelu administratorki.'))};
addEventListener('visibilitychange',()=>{if(document.hidden)wyslijNot()});

const start=async()=>{if(!FS.gotowe)return kom('Strona nie jest jeszcze połączona z bazą.',true);if(kod.length!==12)return location.replace('index.html');kom('Wczytuję…');
 try{const o=await FS.get('osoby/'+kod);if(!o)return kom('Ten link nie działa. Poproś o nowy.',true);os=o.d;if(!jezyki().includes(jez))jez=jezyki()[0];let p;[ku,fi,no,p]=await Promise.all([Promise.all(jezyki().map(async k=>{const d=await FS.get('osoby/'+kod+'/kursy/'+k);return d&&{id:k,d:d.d}})).then(x=>x.filter(Boolean)),M.get('fiszki'),M.get('zeszyt'),M.get('profil')]);pf=p[0]||{};
  let sz=null;try{sz=JSON.parse(localStorage.getItem(SZ))}catch(e){}glowa();$('zak').hidden=false;kom('');const h=location.hash.slice(1);if(['fiszki','zeszyt'].includes(h))tab=h;
  if(sz&&sz.id&&(sz.t||sz.x)){tab='zeszyt';rysuj();notatka({...sz,d:0});otw.zm=true;kom('Odzyskałam niezapisaną notatkę. Sprawdź ją i kliknij Gotowe.')}else rysuj()}
 catch(e){if(e.status===403)return kom(bladZapisu(e),true);kom('Nie udało się połączyć. Sprawdź internet.',true);m.replaceChildren(btn('big','Spróbuj ponownie',()=>{m.replaceChildren();start()}))}};
start();
}
