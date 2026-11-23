/* ================= MULTIPLAYER SCREENS: hub, lobby, in-game players and chat ================= */
let lanTimer=null,chatOpen=false;
const recent=()=>{try{return JSON.parse(LS.get('gc.recent','[]'))}catch(e){return[]}};
function addRecent(a){const r=recent().filter(x=>x!==a);r.unshift(a);LS.set('gc.recent',JSON.stringify(r.slice(0,4)))}
async function detectApp(){if(!/^https?:$/.test(location.protocol))return;try{const r=await fetch('/api/info',{cache:'no-store'});if(r.ok){const j=await r.json();if(j&&j.version)NET.app=j}}catch(e){}}
function pollLan(){clearInterval(lanTimer);if(!NET.app)return;const go=async()=>{if(screen!=='mp'){clearInterval(lanTimer);return}try{const r=await fetch('/api/lan',{cache:'no-store'});NET.lan=await r.json()}catch(e){NET.lan=[]}const el=$('#lanlist');if(el)setH(el,lanRows())};go();lanTimer=setInterval(go,2000)}
function renderMP(){if(screen==='mp')renderMPScreen();else if(screen==='lobby')renderLobby()}
const facDot=(k,sz)=>{const d=PDEF[PK.indexOf(k)];return d?`<span class="pdot" style="background:${d.color};color:${d.color};${sz?`width:${sz}px;height:${sz}px`:''}"></span>`:'<span class="pdot none"></span>'};
/* ---------- hub ---------- */
function renderMPScreen(fresh){if(fresh!==false&&/^https?:$/.test(location.protocol)){detectApp().then(()=>{if(screen==='mp')renderMPScreen(false)})}const app=NET.app,busy=NET.on&&NET.state==='connecting';const nm=myName();const rc=recent();
 const hostWhy=!app?'Hosting needs the Galactic Crisis app. You can still join a game by address.':app.dedicated?'This page comes from a dedicated server: join it with its address.':'';const reopen=app&&!app.dedicated&&app.open;
 $('#mp').innerHTML=`<div class="shead"><div><h2>Multiplayer</h2><div class="sub">Up to four commanders, one galaxy. The AI runs every faction nobody takes.</div></div><button class="btn" data-a="totitle">‹ Back</button></div>
 <div class="mpgrid">
  <div class="mpcol">
   <section class="glass"><div class="ph cap">Your commander</div><div class="pbody"><label class="fl" for="mpname">Name other players see</label><input id="mpname" class="inp" maxlength="20" placeholder="Commander" value="${esc(nm)}" autocomplete="off" spellcheck="false"></div></section>
   <section class="glass mphost"><div class="ph cap">Host a table</div><div class="pbody"><p>Open a game on this computer. Players on your network see it automatically; anyone else joins with your address.</p>
    <button class="btn pri big" data-a="mphost" ${hostWhy||busy?'disabled':''}>${reopen?'Return to your table':'Host a game'}</button>${reopen?'<div class="sub" style="margin-top:8px">A table is already open on this computer'+(app.started?' and its game is running':'')+'.</div>':''}${hostWhy?`<div class="why">${esc(hostWhy)}</div>`:''}
    ${app&&app.addr&&app.addr.length?`<div class="addrs"><span>This computer</span>${app.addr.map(a=>`<code>${esc(a)}</code>`).join('')}</div>`:''}</div></section>
  </div>
  <section class="glass mpjoin"><div class="ph cap">Join by address</div><div class="pbody"><label class="fl" for="mpaddr">Host address</label><div class="joinrow"><input id="mpaddr" class="inp" placeholder="192.168.1.20:7733" value="${esc(rc[0]||(app&&app.dedicated?location.host:''))}" autocomplete="off" spellcheck="false"><button class="btn pri" data-a="mpjoin" ${busy?'disabled':''}>${busy?'Connecting…':'Join'}</button></div>
   ${rc.length?`<div class="sect">Recent</div><div class="chips">${rc.map(a=>`<button class="chip" data-a="mprecent" data-x="${esc(a)}">${esc(a)}</button>`).join('')}</div>`:''}
   <div class="sect">Playing over the internet</div><ul class="tips"><li>The host forwards <b>TCP port 7733</b> on their router and shares their public address, or</li><li>everyone joins the same virtual network (Tailscale or ZeroTier) and uses those addresses, or</li><li>someone runs a <b>dedicated server</b> (see the README on GitHub) and everyone joins it.</li></ul></div></section>
  <section class="glass mplan"><div class="ph cap">On your network<span class="r">${app?'<span class="scan"></span>':''}</span></div><div class="pbody scroll" id="lanlist">${lanRows()}</div></section>
 </div>`;show('mp');
 const ni=$('#mpname');ni.addEventListener('input',()=>LS.set('gc.name',ni.value.trim()));
 const ai=$('#mpaddr');ai.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#mp [data-a=mpjoin]').click()}});pollLan()}
function lanRows(){if(!NET.app)return`<div class="empty"><b>Scanning needs the app</b><span>Run Galactic Crisis from the app to find games on your network automatically. Joining by address works from anywhere.</span></div>`;
 const L=NET.lan||[];if(!L.length)return`<div class="empty radar"><i></i><b>Scanning your network</b><span>Tables hosted on this network appear here within a few seconds.</span></div>`;
 return L.map(g=>`<div class="lanrow"><div><b>${esc(g.name||'Galactic Crisis')}</b><div class="sub">${esc(g.addr)} · ${g.players} player${g.players===1?'':'s'} · ${g.started?'<span style="color:var(--warn)">in progress</span>':'<span style="color:var(--good)">in the lobby</span>'}${g.ver&&g.ver.slice(0,3)!==VERSION.slice(0,3)?' · <span style="color:var(--bad)">version '+esc(g.ver)+'</span>':''}</div></div><button class="btn sm pri" data-a="mplanjoin" data-x="${esc(g.addr)}">Join</button></div>`).join('')}
function needName(){const n=($('#mpname')&&$('#mpname').value.trim())||myName();if(!n){toast('Enter a name first',true);const i=$('#mpname');if(i)i.focus();return false}LS.set('gc.name',n);return true}
function mpHost(){if(!needName())return;NET.create=true;netConnect(location.host);NET.create=false}
function mpJoin(addr){if(!needName())return;addr=(addr||'').trim();if(!addr){toast('Enter the host address',true);return}addRecent(addr);netConnect(addr)}
/* ---------- lobby ---------- */
function renderLobby(){const R=NET.room;if(!R){return}const me=R.players.find(p=>p.pid===NET.pid);const host=NET.host;const started=R.started;
 const seatOwner=k=>R.players.find(p=>p.seat===k);const I=sizeInfo(R.size||'large');const gold={};for(const d of PDEF)gold[d.key]=tierText(d.key,I.c,I.n)[2];
 const seats=PDEF.map(d=>{const o=seatOwner(d.key),mine=o&&o.pid===NET.pid,X=DESC[d.key];
  let who,btn;
  if(o){who=`<div class="occ"><span class="pname">${esc(o.name)}</span>${o.pid===R.host?'<span class="tag">Host</span>':''}${started?(o.ai?'<span class="tag warnt">Away · AI in command</span>':!o.conn?'<span class="tag warnt">Reconnecting</span>':''):o.pid===R.host?'':o.ready?'<span class="tag good">Ready</span>':'<span class="tag">Not ready</span>'}</div>`;
   btn=mine&&!started?`<button class="btn sm" data-a="mpseat" data-k="">Leave seat</button>`:host&&!mine?`<button class="btn sm ghost" data-a="mpkick" data-x="${o.pid}" title="Remove ${esc(o.name)} from the table">Remove</button>`:''}
  else{who=`<div class="occ ai"><span class="pname">AI</span><span class="sub">${started?'The AI commands this faction':'Open seat'}</span></div>`;
   const can=!me||!me.seat;btn=`<button class="btn sm ${can?'pri':''}" data-a="mpseat" data-k="${d.key}" ${can?'':'disabled title="You already have a faction"'}>${started?'Take command':me&&me.seat?'Switch here':'Take seat'}</button>`;if(me&&me.seat&&!started)btn=`<button class="btn sm" data-a="mpseat" data-k="${d.key}">Switch here</button>`}
  return`<div class="seat ${mine?'mine':''} ${o?'taken':''}" style="--c:${d.color}">${emb(d.key,d.color,54)}<div class="sinfo"><h3>${d.name}</h3><div class="ty">${d.type} · difficulty <span style="color:var(--gold);letter-spacing:2px">${'★'.repeat(X.stars)}<span style="opacity:.25">${'★'.repeat(5-X.stars)}</span></span></div><p>${esc(X.lead)}</p><div class="sgoal">${badge(3,18)}<span><b>Gold</b>${esc(gold[d.key])}</span></div><div class="stats">${[['Economy',X.stats.eco],['Military',X.stats.mil],['Tech',X.stats.tech],['Territory',X.stats.land]].map(([l,n])=>`<div class="stat">${l}<span class="sb">${[1,2,3,4].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span></div>`).join('')}</div></div><div class="seatfoot">${who}<div class="sbtn">${btn}</div></div></div>`}).join('');
 const seg=(k,opts,cur,dis)=>`<div class="seg">${opts.map(([v,t])=>`<button data-a="mpopt" data-k="${k}" data-v="${v}" aria-pressed="${String(cur)===String(v)}" ${dis?'disabled':''}>${t}</button>`).join('')}</div>`;
 const lock=!host||started;const lockWhy=started?'Set when the game started':'The host chooses';
 const others=R.players.filter(p=>!p.seat);
 const why=lobbyBlock(R);
 const action=started?(me&&me.seat?`<button class="btn pri big" data-a="mpenter">Return to the game</button>`:`<div class="why">Take command of a faction above to join the game in progress.</div>`)
  :host?`<button class="btn pri big" data-a="mpstart" ${why?'disabled':''}>Start the game</button>${why?`<div class="why">${esc(why)}</div>`:''}`
  :me&&me.seat?`<button class="btn ${me.ready?'':'pri'} big" data-a="mpready" data-v="${me.ready?0:1}">${me.ready?'Not ready':'Ready'}</button><div class="sub" style="margin-top:8px">${me.ready?'Waiting for the host to start.':'Mark yourself ready when you have picked a faction.'}</div>`:`<div class="why">Pick a faction to play.</div>`;
 const saves=(R.saves||[]).filter(s=>s.file!=='last-finished.json');
 $('#lobby').innerHTML=`<div class="shead"><div><h2>${esc(R.name||'Lobby')}</h2><div class="sub">${started?`Game in progress · year ${R.year}${R.paused?' · paused':''}`:'Lobby'} · ${R.players.length} of 8 at the table${R.dedicated?' · dedicated server':''}</div></div><button class="btn" data-a="mpleave">Leave table</button></div>
 <div class="lobgrid">
  <div class="lcol"><section class="glass grow"><div class="ph cap">Factions<span class="r sub">Nobody in a seat means the AI plays it</span></div><div class="pbody seats">${seats}</div></section>
   ${others.length?`<section class="glass"><div class="ph cap">Still choosing</div><div class="pbody wait">${others.map(p=>`<span>${facDot(null)}${esc(p.name)}${p.pid===R.host?' <span class="tag">Host</span>':''}${!p.conn?' <span class="tag warnt">Reconnecting</span>':''}</span>`).join('')}</div></section>`:''}
   <div class="lact">${action}</div></div>
  <div class="rcol">
   <section class="glass"><div class="ph cap">Game settings${lock?`<span class="r sub">${lockWhy}</span>`:''}</div><div class="pbody">
    <div class="optrow"><span>Galaxy</span>${seg('size',[['classic','Classic'],['large','Large'],['vast','Vast']],R.size,lock||!!R.load)}</div>
    <div class="optrow"><span>Fog of war</span>${seg('fog',[['true','On'],['false','Off']],R.fog,lock||!!R.load)}</div>
    ${!started&&host?`<div class="optrow"><span>Saved game</span><select id="mpload" class="inp sm"><option value="">New galaxy</option>${saves.map(s=>`<option value="${esc(s.file)}" ${R.load&&R.load.name===s.file?'selected':''}>${esc(s.file.replace('.json',''))} · year ${s.year||0}${s.players?' · '+esc(s.players):''}</option>`).join('')}</select></div>`:R.load?`<div class="optrow"><span>Saved game</span><b>${esc(R.load.name.replace('.json',''))} · year ${R.load.year}</b></div>`:''}
    ${R.addr&&R.addr.length?`<div class="addrs"><span>Players join at</span>${R.addr.map(a=>`<code>${esc(a)}</code>`).join('')}</div>`:''}
   </div></section>
   <section class="glass chatbox"><div class="ph cap">Table chat</div><div class="pbody scroll" id="lchat">${chatHTML(40)}</div><div class="chatin"><input id="lchatin" class="inp" maxlength="240" placeholder="Message the table" autocomplete="off"><button class="btn sm" data-a="mpchat">Send</button></div></section>
  </div></div>`;
 if(screen!=='lobby')show('lobby');
 const ci=$('#lchatin');ci.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();sendChat(ci)}});const lc=$('#lchat');lc.scrollTop=lc.scrollHeight;
 const ld=$('#mpload');if(ld)ld.addEventListener('change',()=>netSend({t:'opt',load:ld.value||null}))}
function lobbyBlock(R){const ps=R.players;const seated=ps.filter(p=>p.seat);if(!seated.length)return'Take a faction first';const loose=ps.filter(p=>!p.seat&&p.conn);if(loose.length)return'Waiting for '+loose[0].name+' to pick a faction';const nr=seated.filter(p=>p.pid!==R.host&&!p.ready&&p.conn);if(nr.length)return'Waiting for '+nr[0].name+' to be ready';return''}
/* ---------- chat ---------- */
function chatColor(m){if(!m.seat)return'#a8ecff';const d=PDEF[PK.indexOf(m.seat)];return d?d.color:'#a8ecff'}
function chatHTML(n){const L=NET.chat.slice(-n);if(!L.length)return'<div class="sub" style="padding:6px 0">No messages yet.</div>';return L.map(m=>m.pid===0?`<div class="cm sys">${esc(m.text)}</div>`:`<div class="cm"><b style="color:${chatColor(m)}">${esc(m.name)}</b><span>${esc(m.text)}</span></div>`).join('')}
function sendChat(inp){const t=inp.value.trim();if(!t)return;netSend({t:'chat',text:t});inp.value=''}
function renderChat(){const lc=$('#lchat');if(lc&&screen==='lobby'){lc.innerHTML=chatHTML(40);lc.scrollTop=lc.scrollHeight}
 const c=$('#chat');if(!c)return;if(!NET.on||screen!=='game'){c.classList.add('hidden');return}c.classList.remove('hidden');
 const now=Date.now();const L=chatOpen?NET.chat.slice(-8):NET.chat.filter(m=>now-m.time<14000).slice(-5);
 $('#chatlog').innerHTML=L.map(m=>m.pid===0?`<div class="cm sys">${esc(m.text)}</div>`:`<div class="cm"><b style="color:${chatColor(m)}">${esc(m.name)}</b><span>${esc(m.text)}</span></div>`).join('');
 c.classList.toggle('open',chatOpen);c.classList.toggle('empty',!L.length&&!chatOpen)}
function openChat(){if(!NET.on||screen!=='game')return;chatOpen=true;renderChat();const i=$('#chatin');i.value='';i.focus()}
function closeChat(){chatOpen=false;const i=$('#chatin');if(i)i.blur();renderChat()}
/* ---------- in-game player strip ---------- */
function renderPlayers(){const el=$('#players');if(!el)return;if(!NET.on||!NET.room||screen!=='game'){el.classList.add('hidden');return}const R=NET.room;el.classList.remove('hidden');
 setH(el,R.players.filter(p=>p.seat).map(p=>`<span class="pl ${p.pid===NET.pid?'me':''} ${!p.conn||p.ai?'away':''}" title="${esc(p.name)}${p.pid===R.host?' · host':''}${p.ai?' · away, the AI is in command':!p.conn?' · reconnecting':''}">${facDot(p.seat)}${esc(p.name)}${p.pid===R.host?'<i class="crown"></i>':''}${p.ai?'<em>AI</em>':!p.conn?'<em>…</em>':''}</span>`).join('')+`<button class="btn sm ghost" data-a="mptable" title="Open the table: players, chat and seats">Table</button>`)}
