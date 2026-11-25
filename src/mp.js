/* ================= MULTIPLAYER SCREENS: hub, lobby, in-game players and chat ================= */
let lanTimer=null,chatOpen=false;
const recent=()=>{try{return JSON.parse(LS.get('gc.recent','[]'))}catch(e){return[]}};
function addRecent(a){const r=recent().filter(x=>x!==a);r.unshift(a);LS.set('gc.recent',JSON.stringify(r.slice(0,4)))}
async function detectApp(){if(!/^https?:$/.test(location.protocol))return;try{const r=await fetch('/api/info',{cache:'no-store'});if(r.ok){const j=await r.json();if(j&&j.version)NET.app=j}}catch(e){}}
function pollLan(){clearInterval(lanTimer);if(!NET.app||NET.app.dedicated)return;const go=async()=>{if(screen!=='mp'){clearInterval(lanTimer);return}try{const r=await fetch('/api/lan',{cache:'no-store'});NET.lan=await r.json()}catch(e){NET.lan=[]}const el=$('#lanlist');if(el)setH(el,lanRows())};go();lanTimer=setInterval(go,2000)}
function renderMP(){if(screen==='mp')renderMPScreen();else if(screen==='lobby')renderLobby()}
const facDot=(k,sz)=>{const d=PDEF[PK.indexOf(k)];return d?`<span class="pdot" style="background:${d.color};color:${d.color};${sz?`width:${sz}px;height:${sz}px`:''}"></span>`:'<span class="pdot none"></span>'};
/* ---------- hub ---------- */
function renderMPScreen(fresh){if(fresh!==false&&/^https?:$/.test(location.protocol)){detectApp().then(()=>{if(screen==='mp')renderMPScreen(false)})}
 const app=NET.app,busy=NET.on&&NET.state==='connecting';const nm=myName();const rc=recent();
 const hostWhy=!app?'Needs the desktop app':app.dedicated?'This is a dedicated server: join it instead':'';const reopen=app&&!app.dedicated&&app.open;
 const net='The host forwards TCP port 7733 on their router and shares their public IP. Or everyone joins one Tailscale or ZeroTier network. Or someone runs a dedicated server (see the README on GitHub).';
 $('#mp').innerHTML=`<div class="mpw"><div class="shead"><div><h2>Multiplayer</h2><div class="sub">Up to four players. The AI plays every faction nobody takes.</div></div><button class="btn" data-a="totitle">‹ Back</button></div>
 <div class="mpgrid">
  <section class="mpmain">
   <label class="fl" for="mpname">Your name</label><input id="mpname" class="inp" maxlength="20" placeholder="Commander" value="${esc(nm)}" autocomplete="off" spellcheck="false">
   ${app&&app.dedicated?`<h3>Play online</h3>
   <button class="btn pri big" data-a="mponline" ${busy?'disabled':''}>${busy?'Connecting…':'Find a table'}</button>
   <h3>Another server</h3>`:`<h3>Host</h3>
   <button class="btn pri big" data-a="mphost" ${hostWhy||busy?'disabled':''}${tipA('Host a game','Opens a table on this computer. Players on your network see it automatically.',hostWhy)}>${reopen?'Return to your table':'Host a game'}</button>
   ${hostWhy?`<div class="why">${esc(hostWhy)}</div>`:app&&app.addr&&app.addr.length?`<div class="addrs">Your address ${app.addr.slice(0,2).map(a=>`<code>${esc(a)}</code>`).join('')}</div>`:''}
   <h3>Join</h3>`}
   <div class="joinrow"><input id="mpaddr" class="inp" placeholder="Host address, e.g. 192.168.1.20" value="${esc(rc[0]&&!(app&&app.dedicated&&rc[0]===location.host)?rc[0]:'')}" autocomplete="off" spellcheck="false"><button class="btn pri" data-a="mpjoin" ${busy?'disabled':''}>${busy?'Connecting…':'Join'}</button></div>
   ${rc.length>1?`<div class="chips">${rc.slice(1).map(a=>`<button class="chip" data-a="mprecent" data-x="${esc(a)}">${esc(a)}</button>`).join('')}</div>`:''}
   <span class="help"${tipA('Playing over the internet',net)}>Playing over the internet?</span>
  </section>
  ${app&&app.dedicated?'':`<section class="mplan"><h3>On your network ${app?'<span class="scan"></span>':''}</h3><div class="scroll" id="lanlist">${lanRows()}</div></section>`}
 </div></div>`;show('mp');
 const ni=$('#mpname');ni.addEventListener('input',()=>LS.set('gc.name',ni.value.trim()));
 const ai=$('#mpaddr');ai.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#mp [data-a=mpjoin]').click()}});pollLan()}
function lanRows(){if(!NET.app)return`<div class="empty"><b>Needs the desktop app</b><span>Join by address instead.</span></div>`;
 const L=NET.lan||[];if(!L.length)return`<div class="empty radar"><i></i><b>Looking for games…</b></div>`;
 return L.map(g=>`<div class="lanrow"><div><b>${esc(g.name||'Galactic Crisis')}</b><div class="sub">${g.players} player${g.players===1?'':'s'} · ${g.started?'<span style="color:var(--warn)">playing</span>':'<span style="color:var(--good)">open</span>'}${g.ver&&g.ver.slice(0,3)!==VERSION.slice(0,3)?' · <span style="color:var(--bad)">version '+esc(g.ver)+'</span>':''}</div></div><button class="btn sm pri" data-a="mplanjoin" data-x="${esc(g.addr)}">Join</button></div>`).join('')}
function needName(){const n=($('#mpname')&&$('#mpname').value.trim())||myName();if(!n){toast('Enter a name first',true);const i=$('#mpname');if(i)i.focus();return false}LS.set('gc.name',n);return true}
function mpHost(){if(!needName())return;NET.create=true;netConnect(location.host);NET.create=false}
function mpJoin(addr){if(!needName())return;addr=(addr||'').trim();if(!addr){toast('Enter the host address',true);return}addRecent(addr);netConnect(addr)}
/* ---------- tables on a dedicated server ---------- */
function sitAt(id){NET.table=id;netSend({t:'hello',token:myToken(),name:myName()||'Commander',ver:VERSION,z:typeof DecompressionStream!=='undefined',table:id})}
function renderTables(){const T=NET.tables;if(!T)return;const L=T.list||[];const full=L.length>=T.max;
 const rows=L.length?L.map(t=>`<div class="lanrow"><div><b>${esc(t.name||'Table')}</b><div class="sub">${t.players} at the table · ${t.started?`<span style="color:var(--warn)">playing, year ${t.year}</span>`:'<span style="color:var(--good)">in the lobby</span>'} · ${esc((SIZES[t.size]||{label:''}).label)}</div></div><button class="btn sm ${t.started?'':'pri'}" data-a="mpsit" data-x="${esc(t.id)}" ${t.full?'disabled title="This table is full"':''}>${t.full?'Full':'Join'}</button></div>`).join('')
  :`<div class="empty"><b>No tables yet</b><span>Open one, then tell your friends to join it.</span></div>`;
 $('#lobby').innerHTML=`<div class="shead"><div><h2>${esc(T.name||'Online tables')}</h2><div class="sub">Join a table or open your own. Up to four players each.</div></div><button class="btn" data-a="mpleave">‹ Back</button></div>
 <div class="tables"><div class="scroll">${rows}</div><button class="btn pri big" data-a="mpnew" ${full?'disabled':''}>Open a new table</button>${full?'<div class="why">Every table on this server is in use. Join one, or try again soon.</div>':''}</div>`;
 if(screen!=='lobby')show('lobby');
 clearInterval(NET.tblT);NET.tblT=setInterval(()=>{if(!NET.tables||screen!=='lobby'||!NET.on){clearInterval(NET.tblT);return}netSend({t:'tables'})},3000)}
/* ---------- lobby ---------- */
function renderLobby(){const R=NET.room;if(!R){return}const me=R.players.find(p=>p.pid===NET.pid);const host=NET.host;const started=R.started;
 const seatOwner=k=>R.players.find(p=>p.seat===k);const I=sizeInfo(R.size||'large');const gold={};for(const d of PDEF)gold[d.key]=tierText(d.key,I.c,I.n)[2];
 const seats=PDEF.map(d=>{const o=seatOwner(d.key),mine=o&&o.pid===NET.pid,X=DESC[d.key];
  let who,btn;
  if(o){who=`<div class="occ"><span class="pname">${esc(o.name)}</span>${o.pid===R.host?'<span class="tag">Host</span>':''}${started?(o.ai?'<span class="tag warnt">Away · AI in command</span>':!o.conn?'<span class="tag warnt">Reconnecting</span>':''):o.pid===R.host?'':o.ready?'<span class="tag good">Ready</span>':'<span class="tag">Not ready</span>'}</div>`;
   btn=mine&&!started?`<button class="btn sm" data-a="mpseat" data-k="">Leave seat</button>`:host&&!mine?`<button class="btn sm ghost" data-a="mpkick" data-x="${o.pid}" title="Remove ${esc(o.name)} from the table">Remove</button>`:''}
  else{who=`<div class="occ ai"><span class="pname">AI</span><span class="sub">${started?'The AI commands this faction':'Open seat'}</span></div>`;
   const can=!me||!me.seat;btn=`<button class="btn sm ${can?'pri':''}" data-a="mpseat" data-k="${d.key}" ${can?'':'disabled title="You already have a faction"'}>${started?'Take command':me&&me.seat?'Switch here':'Take seat'}</button>`;if(me&&me.seat&&!started)btn=`<button class="btn sm" data-a="mpseat" data-k="${d.key}">Switch here</button>`}
  return`<div class="seat ${mine?'mine':''} ${o?'taken':''}" style="--c:${d.color}">${emb(d.key,d.color,54)}<div class="sinfo"><h3>${d.name}</h3><span class="stars">${'★'.repeat(X.stars)}<i>${'★'.repeat(5-X.stars)}</i></span></div><div class="seatfoot">${who}<div class="sbtn">${btn}</div></div></div>`}).join('');
 const seg=(k,opts,cur,dis)=>`<div class="seg">${opts.map(([v,t])=>`<button data-a="mpopt" data-k="${k}" data-v="${v}" aria-pressed="${String(cur)===String(v)}" ${dis?'disabled':''}>${t}</button>`).join('')}</div>`;
 const lock=!host||started;const lockWhy=started?'Set when the game started':'The host chooses';
 const why=lobbyBlock(R);
 const action=started?(me&&me.seat?`<button class="btn pri big" data-a="mpenter">Return to the game</button>`:`<div class="why">Take command of a faction above to join the game in progress.</div>`)
  :host?`<button class="btn pri big" data-a="mpstart" ${why?'disabled':''}>Start the game</button>${why?`<div class="why">${esc(why)}</div>`:''}`
  :me&&me.seat?`<button class="btn ${me.ready?'':'pri'} big" data-a="mpready" data-v="${me.ready?0:1}">${me.ready?'Not ready':'Ready'}</button><div class="sub" style="margin-top:8px">${me.ready?'Waiting for the host to start.':'Mark yourself ready when you have picked a faction.'}</div>`:`<div class="why">Pick a faction to play.</div>`;
 const saves=(R.saves||[]).filter(s=>!s.file.endsWith('last-finished.json'));
 $('#lobby').innerHTML=`<div class="shead"><div><h2>${esc(R.name||'Lobby')}</h2><div class="sub">${started?`Game in progress · year ${R.year}${R.paused?' · paused':''}`:'Lobby'} · ${R.players.length} of 8 at the table${R.dedicated?' · dedicated server':''}</div></div><button class="btn" data-a="mpleave">Leave table</button></div>
 <div class="lobgrid">
  <div class="lcol"><section class="glass"><div class="ph cap">Factions<span class="r sub">Empty seats are played by the AI</span></div><div class="pbody seats">${seats}</div></section>
   <section class="glass"><div class="ph cap">At the table</div><div class="pbody wait">${R.players.map(p=>`<span class="${p.seat?'':'choosing'}">${facDot(p.seat)}${esc(p.name)}${p.pid===R.host?' <span class="tag">Host</span>':''}${!p.seat?' <span class="sub">choosing</span>':''}${!p.conn?' <span class="tag warnt">Reconnecting</span>':''}</span>`).join('')}</div></section>
   <section class="glass"><div class="ph cap">Game settings${lock?`<span class="r sub">${lockWhy}</span>`:''}</div><div class="pbody">
    <div class="optrow"><span>Galaxy</span>${seg('size',[['classic','Classic'],['large','Large'],['vast','Vast']],R.size,lock||!!R.load)}</div>
    <div class="optrow"><span>Fog of war</span>${seg('fog',[['true','On'],['false','Off']],R.fog,lock||!!R.load)}</div>
    ${!started&&host?`<div class="optrow"><span>Saved game</span><select id="mpload" class="inp sm"><option value="">New galaxy</option>${saves.map(s=>`<option value="${esc(s.file)}" ${R.load&&R.load.name===s.file?'selected':''}>${esc(s.file.replace('.json',''))} · year ${s.year||0}${s.players?' · '+esc(s.players):''}</option>`).join('')}</select></div>`:R.load?`<div class="optrow"><span>Saved game</span><b>${esc(R.load.name.replace('.json',''))} · year ${R.load.year}</b></div>`:''}
    ${R.addr&&R.addr.length?`<div class="addrs"><span>Players join at</span>${R.addr.map(a=>`<code>${esc(a)}</code>`).join('')}</div>`:''}
   </div></section>
   <div class="lact">${action}</div></div>
  <div class="rcol">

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
