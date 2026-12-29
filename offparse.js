// Run in the MyRacePass /events/<id>/races tab. MIN = {cls: lowest heat number wanted}. Returns lines for day.py results.
(async()=>{await new Promise(r=>setTimeout(r,3500));const MIN=window.__MIN||{};
const CM=[[/restricted/i,'ra'],[/stock\s*non/i,'snw'],[/non.?wing(ed)?\s*outlaw/i,'nwo'],[/winged\s*outlaw/i,'wo'],[/junior/i,'jr'],[/a.?class/i,'ac']];
const ln=n=>{const p=n.replace(/\s+/g,' ').trim().split(' ');if(p.length<2)return p[0]||'';return /^(jr\.?|sr\.?|ii|iii|iv)$/i.test(p[p.length-1])&&p.length>2?p.slice(-2).join(' '):p[p.length-1]};
const t=document.body.innerText;const L=t.split('\n');const out=[];let cur=null,prev='';
for(const raw of L){const line=raw.trim();if(!line)continue;
 const h=line.match(/RACE\s+(\d+)\s*\|\s*(HEAT|QUALIFIER)\s+(\d+)/i);
 if(h){const cm=CM.find(([re])=>re.test(prev));cur=cm?{cls:cm[1],kind:/heat/i.test(h[2])?'h':'q',num:+h[3],rows:[]}:null;if(cur)out.push(cur);prev=line;continue}
 if(cur){const cells=raw.split('\t').map(c=>c.trim()).filter(c=>c!=='');const l=line.replace(/\s+/g,' ');
  let m=l.match(/^(\d+)\s+(DNF|DQ|DNS)?\s*(\d+)\s+(\S+)\s/),car,st,fin,fl;
  if(m){fin=m[1];fl=m[2]||'';st=m[3];car=m[4]}else{m=l.match(/^(DNS|DQ|DNF)\s+(\d+)\s+(\S+)\s/);if(m){fin='';fl=m[1];st=m[2];car=m[3]}}
  if(m){let name=cells.find((c,i)=>i>=2&&/[A-Za-z]{2}/.test(c)&&c!==car&&!/,\s*[A-Z]{2}$/.test(c)&&!/^(DNF|DNS|DQ)$/i.test(c))||'';if(!name){const rest=l.slice(l.indexOf(' '+car+' ')+car.length+2);name=rest.split(/\s+[A-Z][a-z.' -]+,\s*[A-Z]{2}/)[0]}
   cur.rows.push([car,st,fin,fl,ln(name)].join(';'))}}
 prev=line}
const lines=out.filter(r=>r.rows.length>=3&&r.num>=(MIN[r.cls]||1)).map(r=>r.cls+' '+r.kind+' '+r.num+' | '+r.rows.join(' | '));
return 'len '+t.length+' races '+out.length+'\n'+lines.join('\n')})()
