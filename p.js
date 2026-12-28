(()=>{const LU=window.__LU;const B='https://shootout-live-default-rtdb.firebaseio.com';const K=window.__WK;
let FIN={};try{FIN=JSON.parse(localStorage.getItem('__fin')||'{}')}catch(e){}
window.__fin=FIN;let last='';
window.__snap=()=>{const title=(document.querySelector('#mrp-race-header .mrp-race-title strong')||{}).textContent||'';const sub=(document.querySelector('#mrp-race-header .mrp-race-title small')||{}).textContent||'';
 const info=(document.querySelector('#mrp-race-header .mrp-race-info strong')||{}).textContent||'';const lm=info.match(/(\d+)\s*\/\s*(\d+)/);const lap=lm?+lm[1]:0,laps=lm?+lm[2]:0;
 const fi=document.querySelector('#mrp-race-header .mrpicon-flag-solid');const fc=fi?[...fi.classList].find(c=>/green|yellow|red|checkered|white/.test(c))||'':'';const flag=fc==='white'?'green':fc;
 const rows=[];document.querySelectorAll('table.mrp-jumbotron-table>tbody>tr.mrp-driver-row').forEach(tr=>{const car=((tr.querySelector('td.mrp-driver-col strong')||{}).textContent||'').trim();const ps=((tr.querySelector('td.mrp-position-col')||{}).textContent||'').trim();const pos=/^\d+$/.test(ps)?+ps:null;if(car)rows.push([car,pos])});
 const votes={};rows.forEach(([c])=>{const l=LU[c];if(l)votes[l[0]]=(votes[l[0]]||0)+1});const best=Object.entries(votes).sort((a,b)=>b[1]-a[1])[0];
 window.__raw={title,sub,info,flag,n:rows.length,best};
 if(/test|practice|hot ?lap/i.test(title)||!best||best[1]<5)return null;
 const hn=+best[0];
 if(!flag&&lap===0)return null;
 return {id:'wo_h'+hn,lap,laps,flag,status:flag==='checkered'?'done':'live',rows:rows.map(([c,p])=>[c,(LU[c]&&LU[c][0]===hn)?LU[c][1]:null,p])}};
window.__pub=async d=>{await fetch(B+'/live/k.json',{method:'DELETE'});const r=await fetch(B+'/live.json',{method:'PUT',body:JSON.stringify({k:K,d})});await fetch(B+'/live/k.json',{method:'DELETE'});return r.status};
clearInterval(window.__pubT);window.__pubN=0;window.__pubErr='';window.__pubLast=0;
const tick=async()=>{try{const s=window.__snap();
 const P=window.__prev;if(P&&(!s||s.id!==P.id)&&P.lap>=1&&!FIN[P.id]){FIN[P.id]={lap:P.lap,flag:'checkered',rows:P.rows};try{localStorage.setItem('__fin',JSON.stringify(FIN))}catch(e){}}
 if(s)window.__prev=s;else if(P&&FIN[P.id])window.__prev=null;
 if(s&&s.status==='done'){FIN[s.id]={lap:s.lap,flag:'checkered',rows:s.rows};try{localStorage.setItem('__fin',JSON.stringify(FIN))}catch(e){}}
 const cur=s&&s.status!=='done'&&!FIN[s.id]?s:null;
 const sig=JSON.stringify([cur,Object.keys(FIN).length,s&&s.status==='done'?s.rows:0]);if(sig===last&&Date.now()-window.__pubLast<60000)return;last=sig;
 const st=await window.__pub({t:Date.now(),race:cur,fin:FIN});window.__pubN++;window.__pubLast=Date.now();window.__pubErr=st===200?'':'HTTP '+st}catch(e){window.__pubErr=String(e)}};try{window.__pubW&&window.__pubW.terminate();const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(1),2000)'])));w.onmessage=tick;window.__pubW=w;window.__pubMode='worker'}catch(e){window.__pubT=setInterval(tick,2000);window.__pubMode='interval'}return 'installed '+Object.keys(LU).length+' '+window.__pubMode})()