// Shootout official-results relay. Run in the MyRacePass /events/<id>/races tab.
// Every ~45 s it reloads the page in a hidden frame, parses official results, and sends any heat the site
// does not have yet (or has differently) to the live board as d.off. Needs window.__WK (write key).
(()=>{const B='https://shootout-live-default-rtdb.firebaseio.com';const K=window.__WK;
const RAW='https://raw.githubusercontent.com/Estep4817/shootout/main/';
const key=(c,k,n)=>c+'_'+k+n;
let fr=document.getElementById('__offr');if(!fr){fr=document.createElement('iframe');fr.id='__offr';fr.style.cssText='position:fixed;left:0;top:0;width:1200px;height:900px;opacity:0;pointer-events:none;z-index:-1;border:0';document.body.appendChild(fr)}
let parser='';
const cycle=async()=>{try{
 if(!parser){const c=await (await fetch(RAW+'offparse.js?'+Date.now())).text();if(!c.includes('document.body.innerText'))throw new Error('parser');parser=c.replace('document.body.innerText','window.__OT').replace('setTimeout(r,3500)','setTimeout(r,1)')}
 await new Promise(res=>{fr.onload=res;fr.src=location.pathname+'?_='+Date.now();setTimeout(res,20000)});
 await new Promise(r=>setTimeout(r,6000));
 window.__OT=fr.contentDocument.body.innerText;window.__MIN={};
 const o=await (0,eval)(parser);const lines=o.split('\n').slice(1).filter(Boolean);
 const j=await (await fetch(RAW+'data.json?'+Date.now(),{cache:'no-store'})).json();const have={};
 (j.races||[]).forEach(r=>{if(r.status==='done')have[r.id]=(r.rows||[]).map(x=>x.car+';'+(x.start??'')+';'+(x.pos??'')).sort().join('|')});
 const off={};
 for(const l of lines){const [h,...rs]=l.split(' | ');const m=h.trim().match(/^(\w+) ([hq]) (\d+)$/);if(!m)continue;const id=key(m[1],m[2],m[3]);
  const rows=rs.map(x=>x.split(';')).filter(a=>a[0]&&a[1]);if(rows.length<3)continue;
  const sig=rows.map(a=>a[0]+';'+a[1]+';'+(a[2]||'')).sort().join('|');if(have[id]===sig)continue;
  off[id]={rows:rows.map(a=>[a[0],+a[1]||null,a[2]?+a[2]:null,a[4]||''])}}
 window.__offN=lines.length;window.__off=off;
 const want=JSON.stringify(off);
 const d=await (await fetch(B+'/live/d.json?x='+Date.now(),{cache:'no-store'})).json();
 if(d&&JSON.stringify(d.off||{})!==want){d.off=off;
  await fetch(B+'/live/k.json',{method:'DELETE'});const r=await fetch(B+'/live.json',{method:'PUT',body:JSON.stringify({k:K,d})});await fetch(B+'/live/k.json',{method:'DELETE'});
  window.__offPut=(window.__offPut||0)+1;window.__offErr=r.status===200?'':'HTTP '+r.status}else window.__offErr='';
 window.__offAt=Date.now();window.__offC=(window.__offC||0)+1}catch(e){window.__offErr=String(e)}};
clearInterval(window.__offT);cycle();window.__offT=setInterval(cycle,45000);return 'o2 installed'})()
