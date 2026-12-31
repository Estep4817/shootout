// One-try guard for the timing viewer. Install BEFORE or right after the page loads. If the timing server refuses, errors or
// doesn't answer once, everything to it is cut off (window.__dead = why). No retries. A drop after 60 s of good connection gets one reconnect.
(()=>{if(window.__guard)return 'guard already on';window.__guard=1;window.__dead='';window.__gn={req:0,bad:0,blocked:0,open:0};
const N=window.__gn,OURS=/firebaseio\.com|raw\.githubusercontent\.com|github\.io/;const abs=u=>{try{return new URL(typeof u==='string'?u:(u&&u.url)||String(u),location.href).href}catch(e){return ''}};
const HUB=/negotiate|signalr|hub|\/connect|\/start|\/reconnect|\/poll/i;const socks=new Set();let goodAt=0,drops=0;
const strip=u=>u.split('?')[0].slice(0,120);
const kill=why=>{N.bad++;if(window.__dead)return;window.__dead=why;for(const s of socks){try{s.close()}catch(e){}}try{const c=window.jQuery&&window.jQuery.connection;c&&c.hub&&c.hub.stop&&c.hub.stop()}catch(e){}try{window.stop()}catch(e){}console.log('GUARD stopped: '+why)};
window.__kill=kill;
let miss=0; // the page's own 5 min heartbeat (/relay/ping): quit after 3 misses in a row (Matt, 12/31 5:29 PM; was 1). Refusals still quit right away.
const judge=(u,st)=>{if(/\/relay\/ping/.test(u)){if(st===0){N.bad++;if(++miss>=3)kill('3 heartbeats in a row with no answer');return}miss=0}if(st===0||st===401||st===403||st===429||st>=500||(st>=400&&HUB.test(u)))kill('HTTP '+st+' '+strip(u))};
const F=window.fetch.bind(window);
window.fetch=(u,o)=>{const a=abs(u);if(OURS.test(a)||/^(blob|data):/.test(a))return F(u,o);if(window.__dead){N.blocked++;return new Promise(()=>{})}N.req++;
 let t=/negotiate|\/start/i.test(a)?setTimeout(()=>kill('no answer '+strip(a)),20000):0;
 return F(u,o).then(r=>{clearTimeout(t);judge(a,r.status);return r},e=>{clearTimeout(t);if(!(e&&e.name==='AbortError'))/\/relay\/ping/.test(a)?judge(a,0):kill('no connection '+strip(a));throw e})};
const XO=XMLHttpRequest.prototype.open,XS=XMLHttpRequest.prototype.send;
XMLHttpRequest.prototype.open=function(m,u){this.__u=abs(u);return XO.apply(this,arguments)};
XMLHttpRequest.prototype.send=function(){const a=this.__u||'';if(OURS.test(a))return XS.apply(this,arguments);if(window.__dead){N.blocked++;return}N.req++;
 let t=/negotiate|\/start/i.test(a)?setTimeout(()=>kill('no answer '+strip(a)),20000):0;let ab=0;this.addEventListener('abort',()=>{ab=1});
 this.addEventListener('loadend',()=>{clearTimeout(t);if(!ab)judge(a,this.status)});return XS.apply(this,arguments)};
const wrap=(C,name)=>{if(!C)return;const W=function(u,p){if(window.__dead){N.blocked++;throw new Error('timing stopped')}N.req++;const s=p===undefined?new C(u):new C(u,p);const a=abs(u);let op=0;socks.add(s);
  const t=setTimeout(()=>{if(!op)kill('no answer '+name+' '+strip(a))},20000);
  s.addEventListener('open',()=>{op=Date.now();clearTimeout(t);N.open++;goodAt=op});
  s.addEventListener('close',e=>{clearTimeout(t);socks.delete(s);if(window.__dead)return;if(!op)kill(name+' refused '+strip(a));else if(Date.now()-op<60000&&e.code!==1000)kill(name+' dropped right away');else drops++});
  if(name==='SSE')s.addEventListener('error',()=>{if(!op||s.readyState===2)kill('SSE refused '+strip(a));else if(Date.now()-op<60000){s.close();kill('SSE dropped')}});
  return s};W.prototype=C.prototype;for(const k of ['CONNECTING','OPEN','CLOSING','CLOSED'])W[k]=C[k];return W};
window.WebSocket=wrap(window.WebSocket,'WS');if(window.EventSource)window.EventSource=wrap(window.EventSource,'SSE');
return 'guard on'})()
