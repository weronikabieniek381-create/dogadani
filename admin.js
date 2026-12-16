/* Panel administratora. */
{
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(x,f,c)=>{const b=el('button',c||'',x);b.type='button';b.onclick=f;return b},N=v=>Number(v)||0,T=v=>v==null?'':String(v);
let ses=null;try{ses=JSON.parse(sessionStorage.getItem('panel'))}catch(e){}
const ID='https://identitytoolkit.googleapis.com/v1/accounts:',info=(m,zly)=>{$('info').hidden=!m;$('infot').textContent=m||'';$('info').style.background=zly?'#ffbe8a':''};
const zapamietaj=()=>{try{ses?sessionStorage.setItem('panel',JSON.stringify(ses)):sessionStorage.removeItem('panel')}catch(e){}};
const post=(u,d)=>FS.api(u,{method:'POST',body:JSON.stringify(d)});
const token=async()=>{if(!ses)throw Object.assign(new Error(),{status:401});if(ses.do<Date.now()+60000){const r=await post('https://securetoken.googleapis.com/v1/token',{grant_type:'refresh_token',refresh_token:ses.r});ses={t:r.id_token,r:r.refresh_token,uid:r.user_id,do:Date.now()+r.expires_in*1000};zapamietaj()}return ses.t};
const widok=x=>['log','reg','pan'].forEach(i=>$(i).hidden=i!==x);
const wyloguj=m=>{ses=null;zapamietaj();widok('log');$('lb').hidden=!m;$('lb').textContent=m||''};
$('lf').onsubmit=async e=>{e.preventDefault();const b=$('lf').querySelector('button');b.disabled=true;$('lb').hidden=true;
 try{const r=await post(ID+'signInWithPassword',{email:$('em').value.trim(),password:$('ha').value,returnSecureToken:true});ses={t:r.idToken,r:r.refreshToken,uid:r.localId,do:Date.now()+r.expiresIn*1000};zapamietaj();$('ha').value='';await wczytaj(true)}
 catch(x){const m=x.message||'';wyloguj(/INVALID|NOT_FOUND|MISSING/.test(m)&&!/API/i.test(m)?'Niepoprawny e-mail lub hasło.':/TOO_MANY/.test(m)?'Za dużo prób. Odczekaj chwilę.':/OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED|CONFIGURATION_NOT_FOUND/.test(m)?'Włącz w Firebase logowanie „E-mail/hasło” (krok 3 instrukcji).':/API key/i.test(m)?'Klucz apiKey w pliku konfiguracja.js jest niepoprawny.':'Nie udało się połączyć z Firebase. '+m)}b.disabled=false};
$('zap').onclick=async()=>{const m=$('em').value.trim();if(!m){$('em').focus();return}try{await post(ID+'sendOobCode',{requestType:'PASSWORD_RESET',email:m})}catch(e){}$('lb').hidden=false;$('lb').textContent='Jeśli to konto istnieje, wysłałam link do zmiany hasła na podany adres. Sprawdź też spam.'};
$('wyl').onclick=()=>wyloguj();$('ods').onclick=()=>wczytaj();$('rsp').onclick=()=>wczytaj(true);
const kopiuj=async(t,b)=>{const s=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Skopiowano'}catch(e){b.textContent='Zaznacz i skopiuj ręcznie'}setTimeout(()=>{b.textContent=s},2500)};
/* reguły z wpisanym UID, gotowe do wklejenia */
const reguly=async m=>{widok('reg');$('rb').textContent=m||'';try{const r=await fetch('reguly-firestore.txt',{cache:'no-store'});if(!r.ok)throw 0;$('rt').textContent=(await r.text()).replace('TUTAJ_UID',ses.uid)}catch(e){$('rt').textContent='Nie mogę wczytać pliku reguly-firestore.txt. Sprawdź, czy jest na stronie.'}};
$('rk').onclick=e=>kopiuj($('rt').textContent,e.target);
/* sprawdza bez logowania, czy obcy nie zobaczy ani nie doda danych */
const test=async()=>{let a=false,b=false;try{await FS.list('osoby')}catch(e){a=e.status===403}const k='TEST'+nowyKod().slice(4);try{await FS.put('osoby/'+k,{test:true})}catch(e){b=e.status===403}if(!b)try{await FS.commit([['osoby/'+k,null]],await token())}catch(e){}return a&&b};
let osoby=[];
const wczytaj=async sprawdz=>{if(!ses)return wyloguj();let t;
 try{t=await token()}catch(e){return wyloguj(e.status?'Sesja wygasła. Zaloguj się ponownie.':'Brak połączenia. Spróbuj ponownie.')}
 try{const l=await FS.list('osoby',t);try{await FS.list('osoby/TESTTESTTEST/moje',t)}catch(e){if(e.status===403)return reguly('Nowe funkcje (własne fiszki i zeszyt) potrzebują nowych reguł. Wklej je tak samo jak poprzednio.');throw e}osoby=await Promise.all(l.filter(o=>Array.isArray(o.d.kursy)).map(async o=>({...o,k:await FS.list('osoby/'+o.id+'/kursy',t),m:await FS.list('osoby/'+o.id+'/moje',t)})))}
 catch(e){if(e.status===403&&!/has not been used|disabled/i.test(e.message))return reguly();if(e.status===401)return wyloguj('Zaloguj się ponownie.');widok('pan');return info(e.status===404||e.status===403?'Nie znajduję bazy. Utwórz Firestore Database w Firebase (krok 4 instrukcji) i sprawdź projectId.':'Nie udało się wczytać danych. Sprawdź internet i odśwież.',true)}
 osoby.sort((a,b)=>T(a.d.imie).localeCompare(T(b.d.imie),'pl'));widok('pan');rysuj();
 if(sprawdz){$('stan').textContent='Sprawdzam zabezpieczenia…';if(await test())$('stan').textContent='Zabezpieczenia działają: bez kodu nikt nie zobaczy danych.';else{$('stan').textContent='';reguly('Uwaga: obecne reguły wpuszczają obcych albo nie udało się ich sprawdzić. Wklej reguły jeszcze raz.')}}};
const zmien=async(m,w)=>{$('pan').classList.add('zajety');try{await FS.commit(w,await token());await wczytaj();info(m)}catch(e){info('Nie udało się zapisać zmiany. Spróbuj ponownie.',true)}$('pan').classList.remove('zajety')};
const kiedy=t=>{t=N(t);if(!t)return'jeszcze nie';const r=Date.now()/1000-t,d=new Date(t*1000),g=d.toLocaleTimeString('pl',{hour:'2-digit',minute:'2-digit'}),w=new Date();w.setDate(w.getDate()-1);return r<120?'przed chwilą':r<3600?Math.floor(r/60)+' min temu':dzien(d)===dzien(new Date())?'dziś o '+g:dzien(d)===dzien(w)?'wczoraj o '+g:d.toLocaleDateString('pl')+', '+g};
const czas=s=>{const m=Math.round(s/60);return m<60?m+' min':Math.floor(m/60)+' godz. '+m%60+' min'};
const kurs=(id,u)=>{const b=el('div','kurs'),st=u.st||{},n=N(st.done),c=st.cur,D=u.dni||{},dni=[];let t7=0,ak=0,ok=0,zl=0;
 for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const x=D[dzien(d)];dni.push([d,N(x&&x.s)]);if(i<7&&x){t7+=N(x.s);ak++}}Object.values(D).forEach(x=>{ok+=N(x.ok);zl+=N(x.zle)});
 const g=el('div','gl');g.append(el('h3','',`${KURSY[id]}: ${n} z 24 lekcji`),el('span','mut','Ostatnio: '+kiedy(u.ost)));
 const ka=el('div','kafle');ka.setAttribute('role','img');ka.setAttribute('aria-label',`Ukończone ${n} z 24 lekcji`);for(let i=0;i<24;i++)ka.append(el('i',i<n?'d':i===n?'t':''));
 const ty=i=>T(LEKCJE[id][i]),q=c&&Array.isArray(c.q)?c.q.length:0;
 b.append(g,ka,el('p','',c&&q?`W trakcie: lekcja ${N(c.l)+1}, „${ty(N(c.l))}”, krok ${Math.min(N(c.p)+1,q)} z ${q}.`:n<24?`Następna: lekcja ${n+1}, „${ty(n)}”.`:'Cały kurs ukończony.'));
 const li=el('div','liczby');[[czas(t7),'nauki w 7 dni'],[ak+' z 7','dni z nauką'],[ok+zl?Math.round(100*ok/(ok+zl))+'%':'brak','dobrych odpowiedzi']].forEach(([x,y])=>{const d=el('div');d.append(el('b','',x),el('span','',y));li.append(d)});b.append(li);
 const dw=el('div','dwa'),l=el('div'),p=el('div'),w=el('div','dni'),mx=Math.max(600,...dni.map(x=>x[1]));l.append(el('h3','','Minuty dziennie, ostatnie 14 dni'),w);
 dni.forEach(([d,s])=>{const x=el('div'),i=el('i'),m=Math.round(s/60);i.style.height=75*s/mx+'%';x.append(m||'',i,String(d.getDate()));w.append(x)});
 p.append(el('h3','','Co sprawia trudność'));const bl=[...(u.bledy||[])].sort((x,y)=>N(y.n)-N(x.n)).slice(0,6),ul=el('ul');bl.forEach(x=>{const i=el('li','',T(x.q));i.append(el('span','mut',`Poprawnie: ${T(x.c)}. Błędy: ${N(x.n)}`));ul.append(i)});p.append(bl.length?ul:el('p','mut','Na razie nic, brak błędów do powtórzenia.'));dw.append(l,p);b.append(dw);
 const od=u.odp||[],de=el('details'),o=el('ul');de.append(el('summary','',`Ostatnie odpowiedzi (${od.length})`),od.length?o:el('p','mut','Pojawią się po pierwszych ćwiczeniach.'));
 od.forEach(e=>{const i=el('li');i.append(el('span',e.ok?'ok':'zle',e.ok?'Dobrze':e.k==='mówienie'?'Do powtórki':'Błąd'),' '+T(e.q),el('span','mut',`${e.a?'Odpowiedź: '+T(e.a):'Powiedziane na głos'}${e.ok||!e.c?'':'. Poprawnie: '+T(e.c)}. ${T(e.k)}, ${kiedy(e.t)}`));o.append(i)});b.append(de);return b};
const rysuj=()=>{const L=$('lista'),otw=new Set([...L.querySelectorAll('details[open]')].map(x=>x.dataset.o));L.replaceChildren();if(!osoby.length){const s=el('section','os');s.append(el('h2','','Nikogo jeszcze nie ma'),el('p','','Dodaj pierwszą osobę poniżej. Dostanie osobisty link, bez hasła i rejestracji.'));L.append(s)}
 osoby.forEach(o=>{const s=el('section','os'),im=T(o.d.imie),li=el('div','link'),r=el('div','rzad'),url=new URL('index.html?k='+o.id,location.href).href,P='osoby/'+o.id;
 r.append(el('code','',url),btn('Kopiuj link',e=>kopiuj(url,e.target)));li.append(el('p','mut',`Osobisty link. Każdy, kto go ma, wchodzi jako ${im}.`),r);s.append(el('h2','',im),li);
 o.k.filter(x=>KURSY[x.id]).forEach(x=>s.append(kurs(x.id,x.d)));
 const wf=o.m.find(x=>x.id==='fiszki');if(wf&&wf.d.lista&&wf.d.lista.length)s.append(el('p','mut','Własne fiszki: '+wf.d.lista.length));
 const de=el('details'),a=el('div','akcje');de.append(el('summary','','Ustawienia: '+im),a);
 o.k.filter(x=>KURSY[x.id]).forEach(x=>{const f=el('div','rzad'),se=el('select'),lb=el('label','',KURSY[x.id]+', zacznij od');se.id='s'+o.id+x.id;lb.htmlFor=se.id;LEKCJE[x.id].forEach((t,i)=>{const p=el('option','',i+1+'. '+t);p.value=i;se.append(p)});se.value=Math.min(23,N(x.d.st&&x.d.st.done));
  f.append(lb,se,btn('Ustaw',()=>{const n=+se.value;if(confirm(`Ustawić lekcję ${n+1}? Statystyki zostaną, zmieni się tylko miejsce w kursie.`)){const st=pustyKurs(n);st.st.ts=Date.now();zmien(`${im} zacznie teraz od lekcji ${n+1}.`,[[P+'/kursy/'+x.id,{...x.d,epoka:st.epoka,st:st.st}]])}}));a.append(f)});
 Object.keys(KURSY).filter(k=>!o.d.kursy.includes(k)).forEach(k=>a.append(btn('Dodaj kurs: '+KURSY[k],()=>zmien(`${im}: dodano kurs ${KURSY[k]}.`,[[P,{...o.d,kursy:[...o.d.kursy,k]}],[P+'/kursy/'+k,pustyKurs()]]))));
 const z=el('div','rzad'),usun=[...o.m.map(x=>[P+'/moje/'+x.id,null]),...o.k.map(x=>[P+'/kursy/'+x.id,null]),[P,null]];
 z.append(btn('Nowy link',()=>{if(confirm('Utworzyć nowy link? Stary przestanie działać.')){const n='osoby/'+nowyKod();zmien(`${im} ma nowy link. Stary przestał działać.`,[[n,o.d],...o.k.map(x=>[n+'/kursy/'+x.id,x.d]),...o.m.map(x=>[n+'/moje/'+x.id,x.d]),...usun])}}),btn('Usuń osobę',()=>{if(confirm(`Usunąć: ${im}? Cały postęp, fiszki i zeszyt znikną i nie można tego cofnąć.`))zmien(`Usunięto: ${im}.`,usun)}));a.append(z);s.append(de);L.append(s)});
 L.querySelectorAll('details').forEach((x,i)=>{x.dataset.o=x.querySelector('summary').textContent.split('(')[0]+i;x.open=otw.has(x.dataset.o)})};
$('nf').onsubmit=e=>{e.preventDefault();const im=$('ni').value.trim().slice(0,40),ks=Object.keys(KURSY).filter(k=>$('c'+k).checked);if(!im||!ks.length)return info('Wpisz imię i zaznacz co najmniej jeden kurs.',true);const p='osoby/'+nowyKod();zmien(`Dodano: ${im}. Skopiuj osobisty link i wyślij go tej osobie.`,[[p,{imie:im,kursy:ks}],...ks.map(k=>[p+'/kursy/'+k,pustyKurs()])]);$('ni').value='';scrollTo(0,0)};
if(!FS.gotowe){widok('log');$('lf').hidden=$('zap').hidden=true;$('lb').hidden=false;$('lb').textContent='Najpierw uzupełnij plik konfiguracja.js: wklej apiKey i projectId z Firebase (krok 5 instrukcji).'}else if(ses)wczytaj(true);else widok('log');
}
