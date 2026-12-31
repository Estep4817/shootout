// Shootout live feed v2. Reads the MyRacePass timing viewer and publishes the race on track.
// Needs window.__WK (write key). Optional: window.__LU = {cls:{car:[heatNum,start]}} lineups, window.__DAY = day tag.
(()=>{const LU=window.__LU||{};const B='https://shootout-live-default-rtdb.firebaseio.com';const K=window.__WK;const DAY=window.__DAY||'d';
const SITE='https://raw.githubusercontent.com/Estep4817/shootout/main/data.json';
const CM=[[/restricted/i,'ra'],[/stock\s*non/i,'snw'],[/non.?wing(ed)?\s*outlaw/i,'nwo'],[/winged\s*outlaw/i,'wo'],[/junior/i,'jr'],[/a.?class/i,'ac']];
const FK='__fin_'+DAY;let FIN={};try{FIN=JSON.parse(localStorage.getItem(FK)||'{}')}catch(e){}
window.__fin=FIN;const saveFin=()=>{try{localStorage.setItem(FK,JSON.stringify(FIN))}catch(e){}};
const G={};const SEEN=window.__seen=window.__seen||{};let last='';let baseDone=new Set();let baseAt=0;
const lastName=n=>n.replace(/[;|]/g,' ').replace(/\s+/g,' ').trim();
window.__snap=()=>{const q=s=>(document.querySelector(s)||{}).textContent||'';
 const title=q('#mrp-race-header .mrp-race-title strong').replace(/\s+/g,' ').trim();const sub=q('#mrp-race-header .mrp-race-title small').replace(/\s+/g,' ').trim();
 const info=q('#mrp-race-header .mrp-race-info strong');const lm=info.match(/(\d+)\s*\/\s*(\d+)/);const lap=lm?+lm[1]:0,laps=lm?+lm[2]:0;
 const fi=document.querySelector('#mrp-race-header .mrpicon-flag-solid');const fc=fi?[...fi.classList].find(c=>/green|yellow|red|checkered|white/.test(c))||'':'';const flag=fc==='white'?'green':fc;
 const rows=[];const seen=new Set();
 document.querySelectorAll('table.mrp-jumbotron-table>tbody>tr.mrp-driver-row').forEach(tr=>{const dc=tr.querySelector('td.mrp-driver-col');const car=((dc&&dc.querySelector('strong')||{}).textContent||'').trim();if(!car||seen.has(car))return;seen.add(car);
  const ps=((tr.querySelector('td.mrp-position-col')||{}).textContent||'').trim();const pos=/^\d+$/.test(ps)?+ps:null;
  let name='';if(dc){const c=dc.cloneNode(true);const st=c.querySelector('strong');if(st)st.remove();name=lastName(c.textContent||'')}
  const timed=/\d+\.\d{3}/.test(tr.textContent||'');rows.push({car,pos,name,timed})});
 const cm=CM.find(([re])=>re.test(sub));const cls=cm?cm[1]:null;
 const hm=title.match(/heat\s*(\d+)/i),qm=title.match(/qualifier\s*(\d+)/i);const kind=hm?'h':qm?'q':null;const num=hm?+hm[1]:qm?+qm[1]:null;
 const rm=title.match(/race\s*(\d+)/i);
 window.__raw={title,sub,info,flag,n:rows.length,cls,kind,num};
 if(!cls||!kind||/test|practice|hot ?lap/i.test(title)||rows.length<3)return null;
 const id=cls+'_'+kind+num;
 // Same driver listed twice (scorer re-added the car under another number): keep the one being timed, under the lineup's car number.
 const LN=window.__AL&&window.__AL[id]||{};const nm={};
 for(let i=0;i<rows.length;i++){const r=rows[i];if(LN[r.car])r.car=LN[r.car];const k=r.name.toLowerCase();if(k&&nm[k]!=null){const j=nm[k];if(r.timed&&!rows[j].timed){r.car=LN[r.car]||rows[j].car;rows[j]=r}rows.splice(i--,1);continue}nm[k]=i}
 // grid: lineup if we have it, else the order the cars sit in before the first lap is scored
 const lu=(kind==='q'?window.__LQ:LU||{})?.[cls]||null;const luOk=lu&&rows.filter(r=>lu[r.car]&&lu[r.car][0]===num).length>=Math.min(5,rows.length);
 if(lap===0&&!luOk)G[id]=rows.map(r=>r.car);
 const st={};rows.forEach((r,i)=>{st[r.car]=luOk?(lu[r.car]&&lu[r.car][0]===num?lu[r.car][1]:null):(G[id]?(G[id].indexOf(r.car)+1||null):i+1)});
 // One car running under a different number than the lineup: it gets the one open start spot.
 if(luOk){const miss=rows.filter(r=>st[r.car]==null);if(miss.length===1){const used=new Set(Object.values(st));for(let q=1;q<=rows.length;q++)if(!used.has(q)){st[miss[0].car]=q;break}}}
 // Cars seen crossing the timing loop at any point (rolling laps before green count). A car seen rolling that then never scores a lap is a DNF from its own start spot, not a no-show.
 const sn=SEEN[id]=SEEN[id]||{};rows.forEach(r=>{if(r.timed)sn[r.car]=1});
 // no-shows: a car that never tripped the loop at all once the race is 2 laps in. Its lane moves up a row, it goes to the tail.
 // A yellow or red before lap 2 usually means a car wrecked on the first lap: it took the green (MRP scores it DNF from its own start), so no lane shift.
 const CA=window.__early=window.__early||{};if((lap===1&&/yellow|red/.test(flag))||(lap===0&&/red/.test(flag)))CA[id]=1; // lap 0 yellows don't count: a car never timed through an aborted start was a scratch (12/30 NWO heat 12)
 let dns=new Set();
 if(lap>=2){let ns=rows.filter(r=>!r.timed&&!sn[r.car]&&st[r.car]!=null).sort((x,y)=>st[x.car]-st[y.car]);
  // After an early caution the front-most untimed car is the wreck; any others were scratches (12/30 NWO heats 3, 6, 7, 13).
  if(CA[id])ns=ns.slice(1);
  if(ns.length&&ns.length<=3){dns=new Set(ns.map(r=>r.car));const n=rows.length;
   for(let k=ns.length-1;k>=0;k--){const d=st[ns[k].car];let vac=d;
    rows.forEach(r=>{const s=st[r.car];if(dns.has(r.car)||s==null||s<=d||(s%2)!==(d%2))return;st[r.car]=s-2;if(s>vac)vac=s});
    rows.forEach(r=>{const s=st[r.car];if(dns.has(r.car)||s==null)return;if(s>vac)st[r.car]=s-1});
    st[ns[k].car]=n-(ns.length-1-k)}}}
 window.__dns=[...dns];
 const o={id,lap,laps,flag,status:'live',rows:rows.map(r=>[r.car,st[r.car],dns.has(r.car)||r.pos==null?null:r.pos-rows.filter(q=>dns.has(q.car)&&q.pos!=null&&q.pos<r.pos).length,r.name])};if(rm)o.race=+rm[1];return o};
window.__pub=async d=>{await fetch(B+'/live/k.json',{method:'DELETE'});const r=await fetch(B+'/live.json',{method:'PUT',body:JSON.stringify({k:K,d})});await fetch(B+'/live/k.json',{method:'DELETE'});return r.status};
// drop finals the site already has as official, so the live message stays small
const prune=async()=>{if(Date.now()-baseAt<60000)return;baseAt=Date.now();try{const j=await (await fetch(SITE+'?t='+Date.now(),{cache:'no-store'})).json();baseDone=new Set((j.races||[]).filter(r=>r.status==='done').map(r=>r.id));let ch=false;for(const id in FIN)if(baseDone.has(id)){delete FIN[id];ch=true}if(ch)saveFin()}catch(e){}};
clearInterval(window.__pubT);window.__pubN=0;window.__pubErr='';window.__pubLast=0;
const fin=P=>{if(P&&P.lap>=1&&!FIN[P.id]&&!baseDone.has(P.id)){FIN[P.id]={lap:Math.min(P.lap,P.laps||P.lap),laps:P.laps,flag:'checkered',rows:P.rows};saveFin()}};
let deadPub=0;
const tick=async()=>{try{if(window.__dead){ // timing got cut off: clear the race off the site once, then go quiet
  if(deadPub)return;deadPub=1;const st=await window.__pub({t:Date.now(),race:null,fin:FIN});window.__pubErr='timing stopped '+st;return}
 prune();const s=window.__snap();
 const P=window.__prev;if(P&&(!s||s.id!==P.id)){const r=window.__raw||{};
  // only call it final when timing has clearly moved to another race (not a blank page between loads)
  if(s||(r.title&&r.n>=1)||Date.now()-(window.__prevAt||0)>90000){fin(P);window.__prev=null}}
 if(s){window.__prev=s;window.__prevAt=Date.now()}
 const cur=s&&!FIN[s.id]&&!baseDone.has(s.id)?s:null;
 const sig=JSON.stringify([cur,Object.keys(FIN)]);if(sig===last&&Date.now()-window.__pubLast<60000)return;last=sig;
 // keep the official-results relay's data (written by another tab) in the message
 try{const o=await (await fetch(B+'/live/d/off.json',{cache:'no-store'})).json();window.__offKeep=o||null}catch(e){}
 const msg={t:Date.now(),race:cur,fin:FIN};if(window.__offKeep)msg.off=window.__offKeep;
 const st=await window.__pub(msg);window.__pubN++;window.__pubLast=Date.now();window.__pubErr=st===200?'':'HTTP '+st}catch(e){window.__pubErr=String(e)}};
try{window.__pubW&&window.__pubW.terminate();const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(1),2000)'])));w.onmessage=tick;window.__pubW=w;window.__pubMode='worker'}catch(e){window.__pubT=setInterval(tick,2000);window.__pubMode='interval'}
return 'p2 installed '+window.__pubMode+' day '+DAY})()
