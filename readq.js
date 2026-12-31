(async()=>{
// Paste in the MRP /events/<id>/races tab right after ONE page load. No timer: MRP blocked us 12/30 for a 45 s refresh.
// Prints heats that differ from the site as load.py lines. window.__R keeps everything. Works logged in or out (race numbers only show logged in).
const HD=/^(?:RACE \d+ \| )?(HEAT|QUALIFIER|Q) ?(\d+)$/i,CM=[[/restricted/i,'ra'],[/stock\s*non/i,'snw'],[/non.?wing(ed)?\s*outlaw/i,'nwo'],[/winged\s*outlaw/i,'wo'],[/junior/i,'jr'],[/a.?class/i,'ac']];
const T=()=>((document.body||{}).innerText||'').split('\n').map(l=>l.trim());for(let i=0;i<8&&!T().some(l=>HD.test(l));i++)await new Promise(r=>setTimeout(r,2000));
let n=-1;for(let i=0;i<10;i++){const k=T().join('|').length;if(k===n)break;n=k;await new Promise(r=>setTimeout(r,1000))}
const R={};let cur=null,prev='';
for(const l of T()){if(!l)continue;let m=l.match(HD);if(m){const c=CM.find(([re])=>re.test(prev));cur=c?c[1]+(/^h/i.test(m[1])?'_h':'_q')+m[2]:null;if(cur)R[cur]=[];prev=l;continue}prev=l;if((/main|feature/i.test(l)||/^RACE \d+/i.test(l))&&!/\t/.test(l))cur=null;
m=l.match(/^(?:(\d+)\s*(DNF|DQ)?|(DNS|DQ|DNF))\t+(\d+)\t+(\S+)\t+([^\t]+)/);if(m&&cur)R[cur].push([m[5],+m[4],m[1]?+m[1]:'',m[2]||m[3]||'',m[6].trim()])}
window.__R=R;const j=await (await fetch('https://raw.githubusercontent.com/Estep4817/shootout/main/data.json?'+Date.now())).json();const o=[];
for(const id in R){if(!R[id].length||!R[id].some(x=>x[2]))continue;const r=j.races.find(x=>x.id===id);const a=r&&r.status==='done'?r.rows.map(x=>x.car+';'+x.start+';'+(x.pos||'')).sort().join('|'):'',b=R[id].map(x=>x.slice(0,3).join(';')).sort().join('|');if(a!==b)o.push((a?'CHANGED ':'')+id.replace(/_([hq])/,' $1 ')+' | '+R[id].map(x=>x.join(';')).join(' | '))}
return 'races '+Object.keys(R).length+' H48 '+(R.nwo_h48||[]).slice(0,3).map(x=>x[0]).join(',')+'\n'+(o.join('\n')||'nothing new')+(Object.keys(R).length?'':'\n'+document.body.innerText.slice(0,300))
})()
