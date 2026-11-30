/* ================= CLIENT STATE: a local game, or a mirror of a network game ================= */
// SIMG is the real game when you play alone; G is always what *you* are allowed to see.
let SIMG=null,VIEW=null,viewT=0;
const VERSION='1.3.0';
const HOME='galacticcrisis.com';
const NET={entered:false,create:false,on:false,ws:null,pid:null,token:null,host:false,me:-1,room:null,pend:new Map(),rid:1,state:'off',url:'',chat:[],stat:null,paused:null,lastSnap:0,snapT:0,q:Promise.resolve(),leaving:false,retry:0,app:null,lan:[],started:false,table:null,tables:null,tblT:null};
function simRun(fn){const v=G;G=SIMG;try{return fn()}finally{G=v===SIMG?SIMG:v}}
function useSim(g){SIMG=g;G=g;VIEW=null;rebuildView()}
// Rebuild the local player's fogged view of the real game.
function rebuildView(){if(NET.on||!SIMG)return;if(SIMG.demo||SIMG.human<0||!SIMG.fog){G=SIMG;VIEW=null;return}G=SIMG;const V=viewOf(SIMG.human);G=V;refresh();VIEW=V;viewT=performance.now()}
// Every player action goes through here. Alone: run it on the real game. Online: send it to the host.
function cmd(c,cb){if(NET.on){const rid=NET.rid++;if(cb)NET.pend.set(rid,cb);netSend({t:'cmd',c,rid});return}
 if(!SIMG)return;const r=simRun(()=>applyCmd(SIMG.human,c));refreshSim();if(cb)cb(r)}
function refreshSim(){simRun(()=>refresh());rebuildView()}
const isHost=()=>!NET.on||NET.host;
function setSpeed(s){if(NET.on){if(s===0||!NET.host){netSend({t:'pause',v:s===0})}if(NET.host&&s>0)netSend({t:'speed',s});return}
 if(!SIMG)return;SIMG.speed=s;if(G)G.speed=s;if(s)lastSpd=s;renderTop()}
function gamePaused(){return NET.on?(!G||G.speed===0||!!NET.paused):(!G||G.speed===0)}

/* ---------- network ---------- */
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
function myName(){return LS.get('gc.name','')}
function myToken(){let t=LS.get('gc.token','');if(t.length<8){try{const a=new Uint8Array(16);crypto.getRandomValues(a);t=[...a].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){t=Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)+Date.now().toString(36)}LS.set('gc.token',t)}return t}
// '192.168.1.20' → ws://192.168.1.20:7733/ws · 'play.example.com' → wss://play.example.com/ws · full URLs kept
function normAddr(a){a=(a||'').trim();if(!a)return'';if(/^https?:\/\//.test(a))a=a.replace(/^http/,'ws');
 if(!/^wss?:\/\//.test(a)){const host=a.split('/')[0];const hasPort=/:\d+$/.test(host);const local=/^(localhost|\d{1,3}(\.\d{1,3}){3}|\[[0-9a-f:]+\])(:\d+)?$/i.test(host)||/\.local(:\d+)?$/i.test(host);
  const same=host===location.host&&/^https?:$/.test(location.protocol);a=(same?(location.protocol==='https:'?'wss://':'ws://'):(hasPort||local?'ws://':'wss://'))+a}
 const u=new URL(a);if(!u.port&&u.protocol==='ws:')u.port='7733';u.pathname='/ws';return u.toString()}
const srvHost=()=>NET.remote||location.host;
function netSend(m){if(NET.ws&&NET.ws.readyState===1)NET.ws.send(JSON.stringify(m))}
// The table you sit at, so a reload or a closed tab goes straight back to it (kept 30 minutes).
function saveRejoin(){if(NET.addr)LS.set('gc.rejoin',JSON.stringify({a:NET.addr,t:NET.table||'',c:!!NET.wantHost,at:Date.now()}))}
function dropRejoin(){LS.set('gc.rejoin','')}
function getRejoin(){try{const r=JSON.parse(LS.get('gc.rejoin','')||'null');return r&&r.a&&Date.now()-r.at<1800000?r:null}catch(e){return null}}
function netConnect(addr){NET.wantHost=!!NET.create;NET.addr=addr;let url;try{url=normAddr(addr)}catch(e){toast('That address is not valid',true);return}
 netClose(true);NET.leaving=false;NET.url=url;NET.state='connecting';NET.on=true;NET.retry=0;NET.chat=[];NET.room=null;NET.started=false;NET.table=null;NET.tables=null;renderMP();openWS()}
function openWS(){let ws;try{ws=new WebSocket(NET.url)}catch(e){NET.state='failed';renderMP();return}NET.ws=ws;ws.binaryType='arraybuffer';
 const t0=setTimeout(()=>{if(ws.readyState===0)ws.close()},6000);
 ws.onopen=()=>{clearTimeout(t0);NET.retry=0;NET.state='open';NET.browseFail=false;netSend({t:'hello',token:myToken(),name:myName()||'Commander',ver:VERSION,z:typeof DecompressionStream!=='undefined',create:!!NET.wantHost,table:NET.table||undefined})};
 ws.onmessage=ev=>{NET.q=NET.q.then(()=>decode(ev.data)).then(m=>{if(m)netMsg(m)}).catch(e=>console.error(e))};
 ws.onclose=()=>{clearTimeout(t0);if(NET.ws!==ws)return;NET.ws=null;if(NET.leaving||!NET.on||NET.state==='replaced')return;
  if(NET.state==='connecting'&&!NET.pid){NET.state='failed';NET.on=false;NET.browseFail=true;renderMP();toast('Could not reach a game at that address',true);return}
  NET.state='lost';if(NET.pid||NET.retry>1)showNetLost(true);NET.retry++;setTimeout(()=>{if(NET.on&&!NET.leaving&&NET.state==='lost')openWS()},Math.min(5000,800*NET.retry))}}
async function decode(d){if(typeof d==='string')return JSON.parse(d);const s=new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return JSON.parse(await new Response(s).text())}
function netClose(silent){NET.leaving=true;const ws=NET.ws;NET.ws=null;if(ws)try{ws.close()}catch(e){}NET.on=false;NET.state='off';NET.pid=null;NET.host=false;NET.me=-1;NET.room=null;NET.stat=null;NET.paused=null;NET.table=null;NET.tables=null;clearInterval(NET.tblT);NET.pend.clear();showNetLost(false);const pe=document.getElementById('players');if(pe)pe.classList.add('hidden')}
function leaveNet(){dropRejoin();netSend({t:'leave'});netClose();running=false;startDemo();renderTitle()}
function netMsg(m){
 switch(m.t){
 case'replaced':NET.state='replaced';showReplaced();break;
 case'welcome':NET.pid=m.pid;NET.table=m.table||null;saveRejoin();NET.tables=null;clearInterval(NET.tblT);NET.state='open';showNetLost(false);break;
 case'tables':dropRejoin();NET.tables=m;NET.room=null;NET.pid=null;NET.state='open';showNetLost(false);if(screen!=='title'&&screen!=='mp'&&screen!=='lobby'){running=false;G=null;startDemo()}renderTables();break;
 case'reject':dropRejoin();NET.leaving=true;toast(m.why,true);netClose();if(screen!=='title'&&screen!=='mp'){running=false;startDemo()}renderMPScreen();break;
 case'lobby':{const was=NET.room;NET.room=m.room;saveRejoin();NET.host=m.room.host===NET.pid;const mine=m.room.players.find(p=>p.pid===NET.pid);NET.me=mine&&mine.seat?PK.indexOf(mine.seat):-1;
  if(!m.room.started){NET.started=false;NET.entered=false;if(screen==='game'||screen==='results'||screen==='brief'){running=false;G=null;startDemo()}renderLobby()}
  else if(NET.me<0||screen==='lobby'||screen==='mp'){renderLobby()}
  if(screen==='game')renderPlayers();break}
 case'start':NET.stat=m.stat;NET.me=m.me;buildCfg(m.size);NET.started=true;NET.entered=false;break;
 case'snap':{const V=m.v;if(!NET.stat)return;for(let i=0;i<V.sys.length;i++)Object.assign(V.sys[i],NET.stat.sys[i]);V.lanes=NET.stat.lanes;
  const first=!NET.entered;G=V;NET.paused=m.paused||null;NET.snapT=performance.now();refresh();
  if(first){NET.entered=true;if(G.over)showResults();else netEnter()}else if(G.over&&screen==='game'&&running){running=false;setTimeout(showResults,1200)}break}
 case'res':{const cb=NET.pend.get(m.rid);NET.pend.delete(m.rid);if(cb)cb(m.r);break}
 case'chat':NET.chat.push(m);if(NET.chat.length>120)NET.chat.shift();renderChat();if(m.pid!==NET.pid&&m.pid!==0)AU.play('hover');break;
 case'note':toast(m.text,!!m.bad);break;
 }}
function netEnter(){sel=null;hover=null;panel={k:'none'};acc=0;lastPhase=G.phase;lastEvN=G.evn||0;seenCards=new Set();mode='pol';syncModes();terr.sig='';enterGame();homeView(true);AU.play('start');const f=G.fac[H_()];if(f)banner(f.name,(NET.room&&NET.room.players.filter(p=>p.seat).length>1?'Multiplayer · ':'')+DESC[f.key].lead)}
function showReplaced(){const el=$('#netlost');if(!el)return;el.classList.remove('hidden');el.innerHTML=`<div class="mbox glass"><div class="ph cap">Connection</div><div class="mbody"><h2>Open in another tab</h2><p style="color:var(--ink2)">This game is now open in another tab or window.</p><div class="mrow"><button class="btn pri" data-a="nethere">Play here</button><button class="btn warn" data-a="mpleave">Leave the game</button></div></div></div>`}
function showNetLost(on){const el=$('#netlost');if(!el)return;el.classList.toggle('hidden',!on);if(on)el.innerHTML=`<div class="mbox glass"><div class="ph cap">Connection</div><div class="mbody"><h2>Connection lost</h2><p style="color:var(--ink2)">Trying to reach the host again. Your seat is kept for you; the AI takes command if you are away for more than 20 seconds.</p><div class="spin"></div><div class="mrow"><button class="btn warn" data-a="mpleave">Leave the game</button></div></div></div>`}
