/* ================= MULTIPLAYER SCREENS: hub, lobby, in-game players and chat ================= */
let lanTimer=null,chatOpen=false;
const recent=()=>{try{return JSON.parse(LS.get('gc.recent','[]'))}catch(e){return[]}};
function addRecent(a){const r=recent().filter(x=>x!==a);r.unshift(a);LS.set('gc.recent',JSON.stringify(r.slice(0,4)))}
// Served by a game server (galacticcrisis.com, or the app on this computer): use it. Anywhere else (itch.io, the plain HTML file): use the online tables at galacticcrisis.com.
async function detectApp(){if(/^https?:$/.test(location.protocol)){try{const r=await fetch('/api/info',{cache:'no-store'});if(r.ok){const j=await r.json();if(j&&j.version){NET.app=j;NET.remote=null;return}}}catch(e){}}
 try{const r=await fetch('https://'+HOME+'/api/info',{cache:'no-store'});if(r.ok){const j=await r.json();if(j&&j.version&&j.dedicated){NET.app=j;NET.remote=HOME}}}catch(e){}}
function pollLan(){clearInterval(lanTimer);if(!NET.app||NET.app.dedicated)return;const go=async()=>{if(screen!=='mp'){clearInterval(lanTimer);return}try{const r=await fetch('/api/lan',{cache:'no-store'});NET.lan=await r.json()}catch(e){NET.lan=[]}const el=$('#lanlist');if(el)setH(el,lanRows())};go();lanTimer=setInterval(go,2000)}
function renderMP(){if(screen==='mp')renderMPScreen(false);else if(screen==='lobby')renderLobby()}
const facDot=(k,sz)=>{const d=PDEF[PK.indexOf(k)];return d?`<span class="pdot" style="background:${d.color};color:${d.color};${sz?`width:${sz}px;height:${sz}px`:''}"></span>`:'<span class="pdot none"></span>'};
/* ---------- hub: one screen (online: new table + open tables; desktop: host + your network) ---------- */
let mpAddrOpen=false,mpCodeV='';
function ensureName(){let n=myName();if(!n){n='Commander '+(100+Math.floor(Math.random()*900));LS.set('gc.name',n)}return n}
function renderMPScreen(fresh){if(fresh!==false&&/^https?:$/.test(location.protocol)){detectApp().then(()=>{if(screen==='mp')renderMPScreen(false)})}
 const app=NET.app,online=!!(app&&app.dedicated)||!!(NET.on&&NET.tables&&!NET.room),busy=NET.on&&NET.state==='connecting'&&!online;const nm=ensureName();const rc=recent();
 if(online&&!NET.on&&!NET.browseFail){netConnect(srvHost());if(NET.invite){NET.table=NET.invite;NET.invite=null}return}
 const reopen=app&&!app.dedicated&&app.open;const full=online&&NET.tables&&(NET.tables.list||[]).length>=NET.tables.max;
 let body;
 if(online)body=`<button class="btn pri go" data-a="mpnew" ${full||!NET.tables?'disabled':''}>New table</button>
  <div class="sub mhint">${full?'Every table on this server is in use. Join one, or try again soon.':'You get a room code to give your friends. The AI plays every faction nobody takes.'}</div>
  <div class="joinrow codejoin"><input id="mpcode" class="inp" placeholder="Room code" maxlength="8" value="${esc(mpCodeV)}" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn" data-a="mpcode" ${NET.tables?'':'disabled'}>Join</button></div>
  <h3>Open tables</h3><div id="tbllist" class="tlist">${tableRows()}</div>`;
 else if(app)body=`<button class="btn pri go" data-a="mphost" ${busy?'disabled':''}${tipA('Host a game','Opens a table on this computer. Players on your network see it automatically.')}>${reopen?'Return to your table':'Host a game'}</button>
  <div class="sub mhint">${app.addr&&app.addr.length?`Players on your network see it automatically. Your address: ${app.addr.slice(0,2).map(a=>`<code>${esc(a)}</code>`).join(' ')}`:'Players on your network see it automatically.'}</div>
  <h3>On your network <span class="scan"></span></h3><div id="lanlist" class="tlist">${lanRows()}</div>`;
 else body=`<h3>Join a game</h3><div class="sub" style="margin:2px 0 4px">Enter the address the host gives you.</div>${joinRow(rc)}`;
 const foot=app?(mpAddrOpen?`<div class="maddr">${joinRow(rc)}</div>`:`<span class="lnk" data-a="mpaddr">Join another server by address</span>`):'';
 $('#mp').innerHTML=`<div class="mpa"><div class="mtop"><h2>Multiplayer</h2><span class="sp"></span><label class="nm"><span>Your name</span><input id="mpname" class="inp" maxlength="20" value="${esc(nm)}" autocomplete="off" spellcheck="false"></label><button class="btn" data-a="totitle">‹ Back</button></div>
 <div class="mcard">${body}</div><div class="mfoot">${foot}</div></div>`;show('mp');
 const ni=$('#mpname');ni.addEventListener('input',()=>{if(ni.value.trim())LS.set('gc.name',ni.value.trim())});ni.addEventListener('blur',()=>{if(!ni.value.trim())ni.value=myName()});
 const ci=$('#mpcode');if(ci){ci.addEventListener('input',()=>{mpCodeV=ci.value});ci.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#mp [data-a=mpcode]').click()}})}
 const ai=$('#mpaddr');if(ai)ai.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#mp [data-a=mpjoin]').click()}});pollLan();pollTables()}
function joinRow(rc){return`<div class="joinrow"><input id="mpaddr" class="inp" placeholder="Server address" value="${esc(rc[0]&&!(NET.app&&NET.app.dedicated&&rc[0]===srvHost())?rc[0]:'')}" autocomplete="off" spellcheck="false"><button class="btn pri" data-a="mpjoin">Join</button></div>
 ${rc.length>1?`<div class="chips">${rc.slice(1).map(a=>`<button class="chip" data-a="mprecent" data-x="${esc(a)}">${esc(a)}</button>`).join('')}</div>`:''}
 <span class="help"${tipA('Playing over the internet','The host forwards TCP port 7733 on their router and shares their public IP. Or everyone joins one Tailscale or ZeroTier network. Or someone runs a dedicated server (see the README on GitHub).')}>Playing over the internet?</span>`}
function lanRows(){if(!NET.app)return'';
 const L=NET.lan||[];if(!L.length)return`<div class="empty"><b>Looking for games…</b></div>`;
 return L.map(g=>`<div class="trow"><div><b>${esc(g.name||'Galactic Crisis')}</b><div class="sub">${g.players} player${g.players===1?'':'s'} · ${g.started?'<span style="color:var(--warn)">playing</span>':'<span style="color:var(--good)">open</span>'}${g.ver&&g.ver.slice(0,3)!==VERSION.slice(0,3)?' · <span style="color:var(--bad)">version '+esc(g.ver)+'</span>':''}</div></div><span></span><button class="btn sm pri" data-a="mplanjoin" data-x="${esc(g.addr)}">Join</button></div>`).join('')}
function needName(){const i=$('#mpname');const n=(i&&i.value.trim())||ensureName();LS.set('gc.name',n);return true}
function mpHost(){needName();NET.create=true;netConnect(location.host);NET.create=false}
function mpJoin(addr){needName();addr=(addr||'').trim();if(!addr){toast('Enter the server address',true);return}addRecent(addr);NET.browseFail=false;netConnect(addr)}
/* ---------- tables on a dedicated server ---------- */
function sitAt(id){needName();NET.table=id;netSend({t:'hello',token:myToken(),name:myName()||'Commander',ver:VERSION,z:typeof DecompressionStream!=='undefined',table:id})}
const seatDots=t=>Array.isArray(t.taken)?`<span class="dots"${tipA('Factions','Filled: a player commands it. Ring: the AI does.')}>${PDEF.map(d=>`<i style="--c:${d.color}" class="${t.taken.includes(d.key)?'on':''}"></i>`).join('')}</span>`:`<span class="sub">${t.players} player${t.players===1?'':'s'}</span>`;
function tableRows(){const T=NET.tables;
 if(!T)return NET.browseFail?`<div class="empty"><b>Could not reach the server</b><button class="btn sm" data-a="mpretry">Try again</button></div>`:`<div class="empty"><b>Looking for tables…</b></div>`;
 const L=T.list||[];if(!L.length)return`<div class="empty"><b>No open tables yet</b><span>Start one with New table.</span></div>`;
 return L.map(t=>`<div class="trow"><div><b>${esc(t.name||'Table')}</b><div class="sub">${t.started?`<span style="color:var(--warn)">playing, year ${t.year}</span>`:'<span style="color:var(--good)">in the lobby</span>'} · ${esc((SIZES[t.size]||{label:''}).label)}</div></div>${seatDots(t)}<button class="btn sm ${t.started||t.full?'':'pri'}" data-a="mpsit" data-x="${esc(t.id)}" ${t.full?'disabled':''}>${t.full?'Full':'Join'}</button></div>`).join('')}
function renderTables(){if(screen!=='mp'){renderMPScreen(false);return}const el=$('#tbllist');if(!el){renderMPScreen(false);return}setH(el,tableRows());
 const T=NET.tables,full=T&&(T.list||[]).length>=T.max,b=$('#mp [data-a=mpnew]');if(b)b.disabled=!T||full;const cb=$('#mp [data-a=mpcode]');if(cb)cb.disabled=!T}
function pollTables(){clearInterval(NET.tblT);if(!(NET.app&&NET.app.dedicated)&&!NET.tables)return;NET.tblT=setInterval(()=>{if(screen!=='mp'||!NET.on||NET.pid){clearInterval(NET.tblT);return}netSend({t:'tables'})},3000)}
// The link opens the server you are connected to (galacticcrisis.com from itch.io or the app), else this page.
function inviteURL(R){let base=location.origin+location.pathname;try{const u=new URL(NET.url);if(u.host!==location.host||!/^https?:$/.test(location.protocol))base=(u.protocol==='wss:'?'https://':'http://')+u.host+'/'}catch(e){}return base+'#t='+R.id}
function copyInvite(){const R=NET.room;if(!R)return;const u=inviteURL(R);const done=()=>toast('Link copied. Send it to your friends.');
 const old=()=>{const t=document.createElement('textarea');t.value=u;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();ok?done():toast(u)};
 try{navigator.clipboard.writeText(u).then(done,old)}catch(e){old()}}
/* ---------- table (lobby) ---------- */
let lchatOn=false;
function renderLobby(){const R=NET.room;if(!R){return}const me=R.players.find(p=>p.pid===NET.pid);const host=NET.host;const started=R.started;
 const owner=k=>R.players.find(p=>p.seat===k);const tap=TOUCH?'tap':'click';
 const cards=PDEF.map(d=>{const o=owner(d.key),mine=!!(o&&o.pid===NET.pid),X=DESC[d.key];let who,extra='',open=false;
  if(o){const tags=[];if(o.pid===R.host)tags.push('<span class="tag">Host</span>');
   if(started){if(o.ai)tags.push('<span class="tag warnt">Away · AI in command</span>');else if(!o.conn)tags.push('<span class="tag warnt">Reconnecting</span>')}
   else if(o.pid!==R.host)tags.push(o.ready?'<span class="tag good">Ready</span>':'<span class="tag">Not ready</span>');
   who=`<b>${esc(o.name)}${mine?' (you)':''}</b>`;extra=tags.join('')+(mine&&!started?`<button class="btn sm ghost" data-a="mpseat" data-k="">Leave seat</button>`:host&&!mine?(o.conn?`<button class="btn sm ghost" data-a="mpmkhost" data-x="${o.pid}">Make host</button>`:'')+`<button class="btn sm ghost" data-a="mpkick" data-x="${o.pid}">Remove</button>`:'')}
  else{open=!started||!(me&&me.seat);who=`<span class="ai">${started?(open?'AI in command · '+tap+' to take over':'AI in command'):'AI · '+tap+' to play'}</span>`}
  return`<div class="fcard${mine?' mine':''}${o?' taken':''}${open?' open':''}" style="--c:${d.color}"${open?` data-a="mpseat" data-k="${d.key}" role="button" tabindex="0"`:''}>${emb(d.key,d.color,44)}<h4>${d.name}</h4><span class="fst">${'★'.repeat(X.stars)}<i>${'★'.repeat(5-X.stars)}</i></span><p>${X.lead}</p><div class="fwho">${who}<span class="fx">${extra}</span></div></div>`}).join('');
 const seg=(k,opts,cur,dis)=>`<div class="seg">${opts.map(([v,t])=>`<button data-a="mpopt" data-k="${k}" data-v="${v}" aria-pressed="${String(cur)===String(v)}" ${dis?'disabled':''}>${t}</button>`).join('')}</div>`;
 const lock=!host||started;const saves=(R.saves||[]).filter(s=>!s.file.endsWith('last-finished.json'));
 const save=!started&&host&&saves.length?`<span>Saved game</span><select id="mpload" class="inp sm"><option value="">New galaxy</option>${saves.map(s=>`<option value="${esc(s.file)}" ${R.load&&R.load.name===s.file?'selected':''}>${esc(s.file.replace('.json',''))} · year ${s.year||0}${s.players?' · '+esc(s.players):''}</option>`).join('')}</select>`:R.load?`<span>Saved game</span><b>${esc(R.load.name.replace('.json',''))} · year ${R.load.year}</b>`:'';
 const loose=R.players.filter(p=>!p.seat&&p.conn&&p.pid!==NET.pid);const why=lobbyBlock(R);
 const status=started?`Game in progress · year ${R.year}${R.paused?' · paused':''}${me&&me.seat?'':'. Pick a faction the AI commands to join.'}`
  :host?(why||'Everyone is ready.'):me&&me.seat?(me.ready?'Waiting for the host to start.':'Press Ready when you have picked a faction.'):'Pick a faction to play.';
 const btn=started?(me&&me.seat?`<button class="btn pri" data-a="mpenter">Return to the game</button>`:'')
  :host?`<button class="btn pri" data-a="mpstart" ${why?'disabled':''}>Start the game</button>`:me&&me.seat?`<button class="btn ${me.ready?'':'pri'}" data-a="mpready" data-v="${me.ready?0:1}">${me.ready?'Not ready':'Ready'}</button>`:'';
 const inv=R.dedicated?`<span class="inv"><span class="il">Room code</span><code class="rc"${tipA('Room code','Friends open Multiplayer, type this code and press Join. Or send them the link.')}>${esc(R.id)}</code><button class="btn sm" data-a="mpcopy">Copy link</button></span>`
  :R.addr&&R.addr.length?`<span class="inv"><span class="il">Players join at</span>${R.addr.slice(0,2).map(a=>`<code>${esc(a)}</code>`).join('')}</span>`:'';
 $('#lobby').innerHTML=`<div class="lobx${lchatOn?' chaton':''}"><div class="mtop"><h2>${esc(R.name||'Table')}</h2>${inv}<span class="sp"></span><button class="btn lchatbtn" data-a="mpchatt">Chat</button><button class="btn" data-a="mpleave">Leave table</button></div>
 <div class="lbody"><div class="lmain"><div class="fcards">${cards}</div>
  <div class="lopts"><span>Galaxy</span>${seg('size',[['classic','Classic'],['large','Large'],['vast','Vast']],R.size,lock||!!R.load)}<span>Fog of war</span>${seg('fog',[['true','On'],['false','Off']],R.fog,lock||!!R.load)}${save}${lock&&!started?'<span class="sub">The host chooses</span>':''}</div>
  <div class="lbar"><span class="sub">${esc(status)}${loose.length?` <span class="choosing">Choosing: ${loose.map(p=>esc(p.name)).join(', ')}</span>`:''}</span>${btn}</div></div>
  <div class="lchat"><div class="lchead">Table chat<button class="btn sm ghost lchatx" data-a="mpchatt">Close</button></div><div class="scroll" id="lchat">${chatHTML(40)}</div><div class="chatin"><input id="lchatin" class="inp" maxlength="240" placeholder="Message the table" autocomplete="off"><button class="btn sm" data-a="mpchat">Send</button></div></div></div></div>`;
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
