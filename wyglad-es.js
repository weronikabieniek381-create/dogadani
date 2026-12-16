/* Wachlarz flamenco: każda ukończona lekcja maluje jeden z 24 listków. */
window.SCENA=n=>{
const X=200,Y=226,K=172/24,p=(r,a)=>{const t=a*Math.PI/180;return[(X-r*Math.cos(t)).toFixed(1),(Y-r*Math.sin(t)).toFixed(1)]};let s='',d='',z='';
for(let i=0;i<24;i++){const a=4+i*K,b=a+K,m=(a+b)/2,on=i<n,nx=i===n;
 z+=`<path d="M${p(0,m)}L${p(86,m)}" stroke="${i%2?'#7a2a17':'#5b1a12'}" stroke-width="5.500" stroke-linecap="round"/>`;
 s+=`<path d="M${p(78,a)}L${p(172,a)}Q${p(186,m)} ${p(172,b)}L${p(78,b)}Z" fill="${on?i%2?'#bf1329':'#a30e21':nx?'#f07a1c':i%2?'#fff6e4':'#ffe9c4'}" stroke="#fff6e4" stroke-width=".8"/>`;
 if(on)d+=(i%2?[96,126,156]:[111,141]).map((r,j)=>{const[c,e]=p(r,m);return`<circle cx="${c}" cy="${e}" r="${(r/30).toFixed(1)}" fill="#fff"/>`}).join('')}
const dom=(x,y,w,h,o)=>`<rect x="${x}" y="${y}" width="${w}" height="${300-y}" fill="#fffaf0"/><rect x="${x+w-w*.22}" y="${y}" width="${w*.22}" height="${300-y}" fill="#f3dfc3"/><path d="M${x-4} ${y+1}L${x+w/2} ${y-h}L${x+w+4} ${y+1}Z" fill="#c8552b"/><path d="M${x+w/2} ${y-h}L${x+w+4} ${y+1}H${x+w*.72}Z" fill="#a8421f"/>${o.map(([a,b])=>`<path d="M${x+a} ${y+b+13}v-9a4.500 4.500 0 0 1 9 0v9z" fill="#2c5f8a"/><path d="M${x+a-2} ${y+b+13}h13v4h-13z" fill="#2f7d4f"/><circle cx="${x+a}" cy="${y+b+13}" r="2" fill="#e0244a"/><circle cx="${x+a+5}" cy="${y+b+14}" r="2" fill="#e0244a"/><circle cx="${x+a+10}" cy="${y+b+13}" r="2" fill="#e0244a"/>`).join('')}`;
return`<svg viewBox="0 0 400 252"><circle cx="200" cy="150" r="146" fill="#ffd45a"/><path d="M-900 214Q-200 168 60 196T420 190T1300 210V300H-900Z" fill="#e58a2b"/><path d="M-900 232Q-100 206 120 222T460 216T1300 230V300H-900Z" fill="#cf6f22"/>
${dom(-64,176,50,16,[[10,14],[28,14]])}${dom(-12,196,44,14,[[8,12],[25,12]])}${dom(366,198,42,14,[[8,12],[24,12]])}${dom(410,180,52,16,[[10,14],[30,14]])}
${z}${s}${d}<circle cx="${X}" cy="${Y}" r="9" fill="#3a0d12"/><circle cx="${X}" cy="${Y}" r="4" fill="#f9b81f"/><path d="M200 234q-5 8-3 18M200 234q5 8 4 18" stroke="#bf1329" stroke-width="3" fill="none"/></svg>`};
