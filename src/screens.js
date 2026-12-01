/* ================= SCREENS & MODALS ================= */
let screen='title',choice='kor',sizeChoice='large',mstack=[],pausedFrom=null,howTab='basics';
const modalOpen=()=>!$('#modal').classList.contains('hidden');
function show(id){if(id!=='game')$('#banner').classList.remove('show');for(const s of['title','setup','brief','results','mp','lobby'])$('#'+s).classList.toggle('hidden',s!==id);screen=id;$('#hud').classList.toggle('hidden',!(id==='game'||id==='brief'));$('#tip').classList.add('hidden')}
/* ---------- title ---------- */
function startDemo(){newGame((Date.now()%9999)+7,null,'classic');G.demo=true;G.speed=1;useSim(G);sel=null;hover=null;terr.sig='';resize();fitView(true,{l:W*(H<=500?0.5:0.34),r:W-20,t:20,b:H-20})}
function renderTitle(){const last=latestSave(),fresh=!last&&!tutSeen();
 const tut=`<button class="${fresh?'pri':''}" data-a="tutnew">Tutorial${fresh?'<small>New here? Start with this</small>':''}</button>`;
 $('#title').innerHTML=`<div class="side"><h1 class="logo">Galactic Crisis</h1><p class="tagline">Four powers. One empty throne.</p>
 <nav class="menu" aria-label="Main menu">
  ${fresh?tut:''}
  ${last?`<button class="pri" data-a="continue">Continue<small>${esc(last.meta.name)} · year ${last.meta.year}</small></button>`:''}
  <button class="${last||fresh?'':'pri'}" data-a="single">Singleplayer</button>
  <button data-a="mpmenu">Multiplayer</button>
  <button data-a="leaders">Leaderboard</button>
  ${fresh?'':tut}
 </nav></div><div class="corner"><button class="help" data-a="howto" aria-label="How to play" data-tt="How to play" data-td="Controls and rules on one page">?</button><button class="help" data-a="settings" aria-label="Settings" data-tt="Settings" data-td="Sound, speed, language and more"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button></div><div class="ver">${VERSION} · <span class="lnk" data-a="changes" role="button" tabindex="0">What’s new</span> · <a class="lnk" href="https://discord.gg/SCwhWvbm3h" target="_blank" rel="noopener" data-tt="Discord" data-td="Report bugs, find players, follow updates">Discord</a></div>`;show('title')}
/* ---------- setup ---------- */
function sizeInfo(k){const c=cfgFor(k);let n=0;for(const r in REG0)n+=Math.round(REG0[r].n*c.K);let nc=15;if(c.K!==1){const keep=[REG,CDEF,CSIZE,PLAN,CFG];buildCfg(k);nc=CDEF.length;[REG,CDEF,CSIZE,PLAN,CFG]=keep}return{n,nc,c}}
function tierText(k,c,n){const q=x=>Math.round(x*c.Q),gold=Math.ceil(0.9*n);return{sol:['Hold Sagittarius A* or Sol when the game ends','Imperial Domain '+Math.round(36*c.K)+'+ and hold Sagittarius A*','Imperial Domain '+gold+'+ and hold Sagittarius A*'],kor:['Size '+q(12)+'+ and economy rank 3 or better','Size '+q(24)+'+ and economy rank 2 or better','Size '+q(36)+'+ and economy rank 1'],dex:['Survive the Rising: capital and '+q(10)+' systems at 5:00','Hold Sagittarius A* with 75% Recognition','Dexar Control of '+gold+'+ systems'],rav:['Military rank 2+ and every clan unified','Military rank 1, clans unified, economy rank 2+','Horde Control of '+gold+'+ systems']}[k]}
function renderSetup(){const I=sizeInfo(sizeChoice);const pd=PDEF[PK.indexOf(choice)],D=DESC[choice];const tt=tierText(choice,I.c,I.n);
 const ST=[['eco','Economy'],['mil','Military'],['tech','Tech'],['land','Territory']];const strong=ST.filter(([k])=>D.stats[k]>=3).map(x=>x[1]),weak=ST.filter(([k])=>D.stats[k]<=1).map(x=>x[1]);
 const stars=n=>`<span class="stars" ${tipA('Difficulty',['','Easiest','Easy','Medium','Hard','Hardest'][n])}>${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`;
 const list=PDEF.map(d=>`<button class="pk" data-a="pick" data-k="${d.key}" style="--c:${d.color}" aria-pressed="${choice===d.key}">${emb(d.key,d.color,40)}<span><b>${d.name}</b>${stars(DESC[d.key].stars)}</span></button>`).join('');
 const seg=(a,opts,cur)=>`<div class="seg">${opts.map(([v,t,tip])=>`<button data-a="${a}" ${a==='size'?'data-k':'data-v'}="${v}" aria-pressed="${String(cur)===String(v)}"${tipA(t,tip)}>${t}</button>`).join('')}</div>`;
 const sz=['classic','large','vast'].map(k=>{const x=k===sizeChoice?I:sizeInfo(k);return[k,SIZES[k].label,x.n+' systems, '+(k==='classic'?15:'about '+x.nc)+' minor factions']});
 $('#setup').innerHTML=`<div class="pick" style="--c:${pd.color}">
 <aside class="pklist"><h1>Choose a power</h1>${list}</aside>
 <main class="pkshow"><div>
  <div class="pkname"><h2>${pd.name}</h2><span>${esc(pd.type)}</span></div>
  <p class="pklead">${esc(D.lead)}</p>
  <ul class="pkhow">${D.how.slice(0,3).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <div class="pkfacts"><span><i>Strong</i>${strong.join(', ')||'Nothing'}</span>${weak.length?`<span><i>Weak</i>${weak.join(', ')}</span>`:''}</div>
  <div class="pkwin">${[0,1,2,3].map(k=>`<span${tipA(TIERN[k+1]+(k===3?', total victory':''),k===3?'Control every system in the galaxy.':tt[k])}>${badge(k+1,k===2?26:20)}</span>`).join('')+`<span><b>Gold:</b> ${esc(tt[2])}</span>`+('')}</div>
 </div><div class="pkart">${emb(choice,pd.color,300)}</div></main>
 <footer class="pkbar"><button class="btn" data-a="totitle">‹ Back</button>
  <label>Galaxy</label>${seg('size',sz,sizeChoice)}
  <label>Fog of war</label>${seg('fogopt',[['1','On','You see only what your worlds and armies can sense'],['0','Off','You see the whole galaxy']],SET.fog===false?'0':'1')}
  <button class="btn pri pkgo" data-a="launch">Play as ${esc(pd.name)}</button></footer></div>`;show('setup')}
/* ---------- briefing ---------- */
function renderBrief(){const me=H_(),f=G.fac[me],D=DESC[f.key];const I=sizeInfo(G.size||'classic');const tt=tierText(f.key,I.c,G.sys.length);
 $('#brief').innerHTML=`<div class="bbox glass"><div class="ph cap">Command briefing · ${SIZES[G.size].label} galaxy · ${G.sys.length} systems</div>
 <div class="bhead">${emb(f.key,f.color,72)}<div><h2>${esc(f.name)}</h2><p>${esc(D.lead)}</p></div></div>
 <div class="bgrid"><div><div class="sect">Badges</div>${tt.map((t,k)=>`<div class="tierrow">${badge(k+1,24)}<div><b style="color:${TIERC[k+1]}">${TIERN[k+1]}${k===2?' · wins outright':''}</b>${esc(t)}</div></div>`).join('')}</div>
 <div><div class="sect">First orders</div><ol class="steps">${D.how.slice(0,3).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
 </div></div>
 <div class="bfoot"><span class="sub">Paused until you start.</span><button class="btn pri launch" style="width:auto;margin:0;padding:0 34px" data-a="command">Take command</button></div></div>`;show('brief')}
/* ---------- modals ---------- */
function openModal(kind,arg){const m=$('#modal');if(!modalOpen()){mstack=[];if(screen==='game'&&G&&!G.demo&&!NET.on){pausedFrom=SIMG.speed;SIMG.speed=0;G.speed=0}}mstack.push([kind,arg]);drawModal();m.classList.remove('hidden');m.classList.add('anim');clearTimeout(m._t);m._t=setTimeout(()=>m.classList.remove('anim'),300);AU.play('open')}
function closeModal(all){mstack.pop();if(all)mstack=[];if(mstack.length){drawModal();return}$('#modal').classList.add('hidden');$('#modal').innerHTML='';if(screen==='game'&&G&&pausedFrom!=null&&!NET.on){SIMG.speed=pausedFrom;G.speed=pausedFrom;pausedFrom=null}AU.play('close');if(G&&G.human>=0)renderTop()}
function drawModal(){const[k,arg]=mstack[mstack.length-1];const m=$('#modal');const back=mstack.length>1?`<button class="btn" data-a="mback">‹ Back</button>`:`<button class="btn" data-a="mclose">Close</button>`;let h='';
 if(k==='pause'){h=`<div class="mbox glass"><div class="ph cap">Command menu</div><div class="mbody"><h2>Paused</h2><div class="pmenu">
  <button class="btn pri" data-a="mclose">Resume<kbd style="background:transparent;color:#021422;border-color:rgba(2,20,34,.4)">Esc</kbd></button>
  <button class="btn" data-a="savemenu">Save game<kbd>F5</kbd></button>${NET.on?'':'<button class="btn" data-a="tutorial">Tutorial</button>'}<button class="btn" data-a="loadmenu" ${hasSaves()?'':'disabled'}>Load game<kbd>F9</kbd></button>
  <button class="btn" data-a="settings">Settings</button><button class="btn" data-a="howto">How to play</button>
  <button class="btn warn" data-a="endask">End the game and score</button><button class="btn" data-a="exitask">Main menu</button></div></div></div>`}
 if(k==='settings'){const sl=(id,l,v)=>`<div class="set"><label for="s_${id}">${l}</label><input type="range" id="s_${id}" data-set="${id}" min="0" max="100" value="${Math.round(v*100)}" style="--p:${Math.round(v*100)}%"><output>${Math.round(v*100)}%</output></div>`;
  const sg=(id,l,opts)=>`<div class="set"><label>${l}</label><div class="seg" style="grid-column:2/4">${opts.map(([v,t])=>`<button data-a="setv" data-k="${id}" data-v="${v}" aria-pressed="${String(SET[id])===String(v)}">${t}</button>`).join('')}</div></div>`;
  h=`<div class="mbox glass" style="width:min(640px,92vw)"><div class="ph cap">Settings</div><div class="mbody scroll"><h2>Settings</h2>
  <div class="sect">Audio</div>${sl('master','Master volume',SET.master)}${sl('music','Ambience',SET.music)}${sl('sfx','Effects',SET.sfx)}
  <div class="sect">Display</div><div class="set"><label>Language</label><div class="seg" style="grid-column:2/4"${langLocked()?' data-tt="Language" data-td="Switching language reloads the page. Change it from the title screen."':''}><button data-a="lang" data-v="en" aria-pressed="${LANG==='en'}"${langLocked()?' disabled':''}>English</button><button data-a="lang" data-v="zh" aria-pressed="${LANG==='zh'}"${langLocked()?' disabled':''}>简体中文</button></div></div>${sg('uiScale','Interface size',[[0.9,'90%'],[1,'100%'],[1.15,'115%'],[1.3,'130%']])}
  <div class="sect">Gameplay</div>${sg('edge','Edge scrolling',[[true,'On'],[false,'Off']])}${sg('autosave','Autosave every 3 years',[[true,'On'],[false,'Off']])}
  <div class="mrow">${back}</div></div></div>`}
 if(k==='lbred'){h=`<div class="mbox glass" style="width:min(560px,94vw)"><div class="mbody"><h2>Red medal</h2><p>You control every system. The game goes on.</p>${lbBox()}<div class="mrow">${back}</div></div></div>`}
  if(k==='leaders'){h=`<div class="mbox glass" style="width:min(620px,94vw)"><div class="ph cap">Leaderboard</div><div class="mbody scroll"><h2>Leaderboard</h2>${lbHTML()}<div class="mrow">${back}</div></div></div>`}
 if(k==='changes'){h=`<div class="mbox glass" style="width:min(640px,92vw)"><div class="ph cap">What’s new</div><div class="mbody scroll"><h2>What’s new</h2>${changesHTML()}<div class="mrow">${back}</div></div></div>`}
 if(k==='howto'){h=`<div class="mbox glass howbox"><div class="ph cap">How to play<span class="r">${back}</span></div><div class="mbody how1">
  <div class="hgoal">${badge(1,22)}${badge(2,22)}${badge(3,22)}${badge(4,22)}<span><b>Earn medals: Blue, Purple, Gold.</b> Each is yours the moment you meet it, and play goes on. <b style="color:#ff4d5e">Red</b>, every system, is the top medal.</span></div>
  <div class="hloop"><div><b>1</b>Upgrade colonies</div><i>→</i><div><b>2</b>Earn credits</div><i>→</i><div><b>3</b>Build ships</div><i>→</i><div><b>4</b>Claim and conquer systems</div><i class="back">↺</i></div>
  <div class="hcols"><div class="hscreen"><div class="z t">Resources · Realm · Diplomacy · Goals</div><div class="z g">Goal</div><div class="z m">Map</div><div class="z s">Selected system or army<br><small>its actions sit above it</small></div><div class="z n">Do next<br><small>one click each</small></div></div>
  ${TOUCH?`<div class="keys hk"><span><kbd>Tap</kbd></span><span>Select a system or army</span><span><kbd>Tap</kbd> a destination</span><span>Shows the route; tap <b>Move</b> or tap it again to send the army</span><span><kbd>Drag</kbd></span><span>Pan the map</span><span><kbd>Pinch</kbd></span><span>Zoom</span><span><kbd>Hold</kbd></span><span>Details of a button or number</span></div></div>`:`<div class="keys hk"><span><kbd>Click</kbd></span><span>Select a system or army</span><span><kbd>Right-click</kbd></span><span>Send the selected army there</span><span><kbd>T</kbd></span><span>Territory on / off</span><span><kbd>Drag</kbd> <kbd>Wheel</kbd></span><span>Pan and zoom</span><span><kbd>Space</kbd> <kbd>1</kbd>–<kbd>3</kbd></span><span>Pause, speed</span><span><kbd>Tab</kbd></span><span>Next army</span></div></div>`}
  <p class="hfoot">${TOUCH?'Press and hold anything for details.':'Hover anything for details.'}</p></div></div>`}
 if(k==='saves'){const save=arg==='save';const slots=SLOTS().filter(([id])=>!(save&&AUTOS.includes(id)));
  h=`<div class="mbox glass" style="width:min(680px,92vw)"><div class="ph cap">${save?'Save game':'Load game'}</div><div class="mbody scroll"><h2>${save?'Save game':'Load game'}</h2>${slots.map(([id,l],i)=>{const d=readSave(id);return`<div class="slot"><div><b>${l}</b><div class="sub">${d?`${esc(d.meta.name)} · year ${d.meta.year} · ${esc(d.meta.size)} galaxy · ${new Date(d.meta.date).toLocaleString()}`:'Empty'}</div></div><div class="b2">${save?`<button class="btn sm pri" data-a="dosave" data-k="${id}">${d?'Overwrite':'Save'}</button>`:`<button class="btn sm pri" data-a="doload" data-k="${id}" ${d?'':'disabled'}>Load</button>`}${d?`<button class="btn sm" data-a="dlsave" data-k="${id}">Download</button>`:''}${d&&!AUTOS.includes(id)?`<button class="btn sm warn" data-a="delsave" data-k="${id}">Delete</button>`:''}</div></div>`}).join('')}<div class="mrow">${back}${save?'<button class="btn" data-a="dlgame">Save to a file</button>':'<button class="btn" data-a="loadfile">Load from a file</button>'}</div></div></div>`}
 if(k==='single'){h=`<div class="mbox glass" style="width:min(420px,92vw)"><div class="ph cap">Singleplayer</div><div class="mbody"><h2>Singleplayer</h2><div class="mrow"><button class="btn" data-a="mclose">Close</button><button class="btn" data-a="loadmenu">Load game</button><button class="btn pri" data-a="newgame">New game</button></div></div></div>`}
 if(k==='confirm'){h=`<div class="mbox glass"><div class="ph cap">Confirm</div><div class="mbody"><h2>${esc(arg.title)}</h2><p style="color:var(--ink2)">${esc(arg.text)}</p><div class="mrow"><button class="btn" data-a="mback">Cancel</button><button class="btn ${arg.warn?'warn':'pri'}" data-a="mok">${esc(arg.ok)}</button></div></div></div>`}
 m.innerHTML=h;m.querySelectorAll('input[type=range]').forEach(r=>r.addEventListener('input',()=>{SET[r.dataset.set]=r.value/100;r.style.setProperty('--p',r.value+'%');r.nextElementSibling.textContent=r.value+'%';applySettings();saveSettings()}))}
const HOWTO=[
 ['basics','The basics',`<h3>The basics</h3><p>Galactic Crisis is real-time strategy on a galaxy map. The old empire has fallen; four powers fight over what comes next, and each wins in its own way.</p><h4>Your goal</h4><p>Every faction has three badges: <b style="color:var(--blue)">Blue</b>, <b style="color:var(--purple)">Purple</b> and <b style="color:var(--gold)">Gold</b>. The goal box at the top right shows the badge you would earn if the game ended now and the next thing to reach. Press <kbd>G</kbd> for every condition. Reaching Gold wins the game outright.</p><h4>Time</h4><p>One in-game year passes every 18 seconds at normal speed. There is no time limit. The game moves through three phases at 5:00 and 10:00; Phase III lasts until someone wins or you end the game from the menu.</p><h4>Reading the map</h4><ul><li>Each dot is a system, coloured by its owner. Grey dots are unclaimed. Bigger dots are richer colonies.</li><li>A ring marks a capital; a crown marks the Crown Worlds of the old empire.</li><li>Armies are small badges with their strength. A badge with an arrow is travelling.</li><li>Pulsing red rings are battles; a red arc is a siege.</li><li>Faded systems are outside your sensors (fog of war).</li></ul><h4>The screen</h4><ul><li><b>Bottom left</b>: whatever you selected, with every action for it in the row above.</li><li><b>Bottom right</b>: <b>Do next</b>, the best moves right now. Each has one button that does it.</li><li><b>Top</b>: your resources, and the Realm, Diplomacy, Goals and Log windows.</li></ul>`],
 ['grow','Growing','<h3>Grow your economy</h3><p>The heart of the game is one loop: <b>upgrade a colony, earn more credits, upgrade again.</b></p><h4>Colonies</h4><p>Every system has a colony level from 1 to 5. Higher levels pay more credits each year. Click one of your systems and open its Buildings to upgrade it. Each upgrade shows how much it adds and how many years it takes to pay for itself.</p><h4>The quick way</h4><p>The Realm tab lists every upgrade in your realm, quickest payback first. Do next, top left, always suggests the best one.</p><h4>Other buildings</h4><ul><li><b>Starbase</b>: defends a system against sieges.</li><li><b>Shipyard</b>: lets you build ships. Needs colony level 3.</li></ul><h4>Limits</h4><p>Your admin capacity grows each phase. Holding more systems than it allows cuts all your output by 4% per extra system. Ships cost upkeep every year.</p>'],
 ['fight','Armies and battle','<h3>Armies and battle</h3><h4>Moving</h4><ol><li>Click your army (or press <kbd>Tab</kbd>).</li><li>Click any system. A route appears, with travel time and a battle forecast.</li><li>Press <b>Move</b>, press <kbd>Enter</kbd>, or click the same system again.</li></ol><p>To claim an empty system, select it and press <b>Claim system</b>: your nearest army goes there and founds the outpost on arrival.</p><ol style="display:none"></ol><h4>Ships</h4><ul><li><b>Battleship</b>: the main battle ship. Beats cruisers.</li><li><b>Cruiser</b>: fast and cheap. Beats siege ships, raids well.</li><li><b>Siege ship</b>: takes systems once defenders are gone. Needs an escort.</li></ul><p>Battles resolve on their own. An army retreats after losing half its strength.</p><h4>Taking systems</h4><p>You must be at war with the owner. Siege ships wear down the defense; at zero, the system is yours. Every capture raises your <b>Infamy</b>; at 30, nearby factions form a coalition against you.</p>'],
 ['dip','Diplomacy','<h3>Diplomacy</h3><p>Open the Diplomacy tab (<kbd>E</kbd>) to see every faction: rivals, those at war with you, your neighbours, and the rest. Click one to open its page. Systems owned by someone else also have a <b>Diplomacy with…</b> button.</p><h4>On every page</h4><ul><li><b>Declare war</b> and <b>offer peace</b>, with demands that depend on your War Score.</li><li><b>Send a gift</b> to raise their opinion of you.</li><li>Your faction\'s own tools: Solaris grants titles, Korva signs charters and builds its Union, Dexar demands recognition, the Ravagers demand tribute.</li></ul><p>Actions you cannot take yet stay visible, greyed out, with the reason in red.</p><h4>The Claim</h4><p>Solaris and Dexar each claim the throne. Their Legitimacy decides which cliques back whom, and while Solaris holds 40 or more, attacking a Crown World brings the loyal cliques to war.</p>'],
 ['win','Winning','<h3>Winning</h3><p>Each faction is scored on its own badges, so several factions can do well in one game.</p><ul><li>Medals are kept once earned, and play goes on, even after Red.</li><li>End the game from the menu whenever you like. Every faction then receives the badge it has earned.</li><li>Dexar\'s Blue is judged at 5:00 and then kept.</li></ul><p>The Rivals list shows every rival\'s current badge, so you always know who is pulling ahead.</p>'],
 ['mp','Multiplayer and fog','<h3>Multiplayer</h3><p>Up to four people play one galaxy; the AI runs every faction nobody takes. Open <b>Multiplayer</b> on the title screen.</p><h4>Hosting</h4><p>Run the Galactic Crisis app and choose <b>Host a game</b>. Players on your network see your table automatically. Anyone else needs your address: forward TCP port 7733 on your router, use a virtual network such as Tailscale, or run a dedicated server.</p><h4>At the table</h4><ul><li>Take a faction, mark yourself ready, and the host starts the game.</li><li>Anyone can pause with <kbd>Space</kbd>; only the host changes the speed.</li><li>Press <kbd>Enter</kbd> to chat.</li><li>Peace between two players needs both to agree: offering peace sends the other player a proposal.</li><li>If you drop out, your seat waits for you. After 20 seconds the AI commands your faction until you rejoin from the same browser.</li><li>Late arrivals can take any faction the AI is running.</li></ul><h3>Fog of war</h3><p>You see what your worlds, your subjects and your armies can sense: every system one hyperlane away and anything close by. Everything else shows as it was last seen, under a hatched overlay, with its armies hidden. At the start you hold the old imperial charts, so the map begins as it was when the empire fell.</p><p>In single player, fog can be turned off on the New campaign screen.</p>'],
 ['factions','The factions','<h3>The factions</h3><h4 style="color:#ffd56b">Solaris · imperial court</h4><p>The last emperor, weakest in economy and arms, and the hardest faction. Start Reform I at once. The small factions are your old provinces: each one next to you has a 10% chance a year to attack. Grant it a title, paid in money every year or in land once, and it never attacks you. A lord’s loyalty falls 5 a year; gifts raise it, and it decides whether the lord answers a call to arms.</p><h4 style="color:#3ef0a0">Praxium Korva · commonwealth</h4><p>The richest power. Upgrade colonies, then bind cliques with charters and loans until they join your Union. The easiest faction to learn.</p><h4 style="color:#ff3f6f">Dexar · revolution</h4><p>Elite fleets and a race against the clock: hold your capital and enough systems at 5:00 to bank Blue, then incite uprisings and take the throne.</p><h4 style="color:#ff8a2b">Ravagers · horde</h4><p>The strongest fleet and the poorest economy. Win small fights, plunder, and bring every Nomad Clan under your oath with the Ordu.</p>'],
 ['keys','Controls','<h3>Controls</h3><div class="keys"><span><kbd>Click</kbd></span><span>Select a system or an army</span><span><kbd>Right-click</kbd> with an army selected</span><span>Move it there</span><span><kbd>Enter</kbd></span><span>Move to the target</span><span><kbd>Right-click</kbd></span><span>Cancel the target, then deselect</span><span><kbd>Drag</kbd> / <kbd>W A S D</kbd></span><span>Pan the map</span><span><kbd>Wheel</kbd> <kbd>+</kbd> <kbd>−</kbd></span><span>Zoom</span><span><kbd>Space</kbd></span><span>Pause or resume</span><span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd></span><span>Game speed</span><span><kbd>Tab</kbd></span><span>Select your next army</span><span><kbd>Q</kbd> <kbd>E</kbd> <kbd>G</kbd> <kbd>L</kbd></span><span>Realm, Diplomacy, Goals and Log windows</span><span><kbd>H</kbd> <kbd>F</kbd></span><span>Centre on your capital, show the whole galaxy</span><span><kbd>M</kbd></span><span>Switch map: political or economy</span><span><kbd>F5</kbd> <kbd>F9</kbd></span><span>Quick save, quick load</span><span><kbd>Enter</kbd></span><span>Chat (multiplayer)</span><span><kbd>Esc</kbd></span><span>Cancel, deselect, or open the menu</span></div>']];
/* ---------- saves ---------- */
/* ---------- What's new: player-facing changelog, newest first. Add an entry for every change players can notice. ---------- */
const CHANGES=[
 {d:'2026-11-30',v:'1.3.0',items:[
  'Saves: each game keeps its own autosave (your last three games), the autosave stays after a game ends, and the game saves when you close the page. You can also save a game to a file and load it again.',
  'The red medal no longer ends the game. When you earn it, you are asked to send your time to the leaderboard, and you can play on.',
  'Solaris: the small factions are your old provinces. Each one next to you has a 10% chance a year to attack you. Grant it a title, paid in money every year or in land once, and it never attacks you. Keep lords loyal with gifts and call them to your wars. Edicts are now Reforms, paid with Legitimacy or with your lords’ loyalty. Mediate, Imperial Summons and Restore are gone.',
  'New: a leaderboard of the fastest red medals, one list per galaxy size. Earn the red medal while online to add your name. Open it from the title screen.',
  'Enemy armies now have a red outline and a red number.',
  'After proposing peace to another player, you must wait 5 years before proposing again.',
  'Tutorial: the ring now circles only your army, not the star next to it.',
  'Factions at war with you now have red stripes over their territory on the map.',
  'Peace offers no longer pop up. A green dot on the faction in the At war list shows the offer; accept it in its diplomacy window.',
  'Chinese: taking an empty system is now called 殖民.',
  'The language can be changed on the title screen again after leaving a game.',
  'Ships are now called cruisers, battleships and siege ships.',
  'A fully upgraded colony no longer shows "+0 credits a year".']},
 {d:'2026-11-29',v:'1.3.0',items:[
  'New sounds for the game start, a new phase, war being declared on you, and defeat.',
  'Ravagers now have a capital: the Small Magellanic Cloud.',
  'The language can only be changed from the title screen, since switching reloads the page.',
  'New building, the Chancery: build it in your capital to raise how many systems you can run without penalty. Three tiers, one per phase: 250, 1000 and 4000 credits for +10, +15 and +20. A fourth tier at 20:00 (16000 credits) removes the limit.',
  'The tour no longer tells you the game runs fast while you watch.',
  'In Chinese, the minor factions now have Chinese names too.',
  'In Chinese, every star now has a Chinese name.',
  'In Chinese, the four powers now have Chinese names, and the title line is new.',
  'Chinese: the whole game’s Chinese text has been rewritten to read more naturally.',
  'The imperial Throneworld now starts at level 8 (other colonies stop at 5). Every player sees it fall. If Solaris loses it, Solaris loses all its Legitimacy; Ravagers who take it fill their Dread. Losing Sol costs Solaris 50 Legitimacy.',
  'Fixed: with the game open in two tabs, the connection box no longer flashes on and off. The older tab now says the game is open elsewhere, with a button to play there instead.',
  'Online tables now have a short room code. Friends open Multiplayer, type it and press Join, no link needed.',
  'On iPhone and iPad in the browser, the map is no longer stretched tall when the address bar is showing.',
  'New: a Discord link on the title screen, next to What’s new. Join to report bugs, find players and follow updates.',
 ]},
 {d:'2026-11-28',v:'1.3.0',items:[
  'On smaller screens the goal box at the top right no longer overlaps its own text.',
  'White peace is no longer possible in the first 2 years of a war, unless you are clearly winning (War Score 10+). New: Pay for peace ends a war at once for credits.',
  'Ravager tribute demands now need the faction’s opinion of the Ravagers to be above -30.',
  'After leaving an online game, the players bar no longer stays on screen in a single-player game.',
  'Online tables work wherever you play: on itch.io and in the downloaded game file too. Reloading before you pick a faction keeps your table.',
  'The Ravagers can unify a clan they made their subject: bring the Ordu to its home and hold the Clan oath. The oath button is back on the Ordu’s panel.',
  'Calm unrest: pay 50 credits per colony level to lower a system’s unrest by 25. The button appears on your systems that have unrest.',
  'A new multiplayer screen: open a table in one click and see every open table, with the factions already taken.',
  'Invite friends with a link that takes them straight to your table.',
  'Pick your faction by clicking its card. Table chat sits beside it.',
  'Reloading the page or reopening the tab puts you back at your table, even in the middle of a game.',
  'The host can hand the host role to another player.',
  'A player the host removes can’t come back to that table.',
  'Online play holds up better against players trying to break it.']},
 {d:'2026-11-26',v:'1.3.0',items:[
  'Play on your phone: touch controls, a landscape layout, a side panel on the left and a full screen button.',
  'On phones the side panel only appears when you select something.']},
 {d:'2026-11-25',v:'1.3.0',items:[
  'A new first-game tour: do each step yourself, then watch what it gives you.',
  'A simpler home menu, with settings in the top right corner.',
  'The Realm, Diplomacy and Goals windows no longer cover Do next or the bottom panel.',
  'Easier to read star names, and an early warning before a raid reaches you.']},
 {d:'2026-11-24',v:'1.3.0',items:[
  'Play online at galacticcrisis.com, with several tables at once.',
  'Simplified Chinese.',
  'Real stars, placed by their true distance, with Sagittarius A* at the centre of the galaxy.']},
 {d:'2026-11-24',v:'1.2.0',items:[
  'Play together: up to four players on your network or online. The AI plays every faction nobody takes.',
  'Fog of war: you only see what your systems and armies can sense.',
  'A hands-on tutorial on your first game, and the rules on one page behind the ? button.',
  'Medals instead of a single win: each faction has Blue, Purple and Gold goals. Red is for holding every system.',
  'Armies that meet on a lane fight there. Only part of a huge army fights at once, and very large armies cost triple upkeep.',
  'Right-click sends the selected army. Territory colours on the map (T), and an alarm when anyone declares war on you.']}];
function changesHTML(){const fmt=d=>{try{return new Date(d+'T12:00:00').toLocaleDateString(LANG==='zh'?'zh-CN':'en-GB',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}};
 return CHANGES.map((c,i)=>`<div class="sect">${fmt(c.d)}<span class="cv">${c.v}</span></div><ul class="chg">${c.items.map(t=>`<li>${t}</li>`).join('')}</ul>`).join('')}
const SKEY=id=>'gc.save.'+id;
function readSave(id){try{const s=localStorage.getItem(SKEY(id));return s?JSON.parse(s):null}catch(e){return null}}
const AUTOS=['auto1','auto2','auto3','auto'];
function SLOTS(){return[...AUTOS.filter(id=>readSave(id)).map(id=>[id,'Autosave']).sort((a,b)=>readSave(b[0]).meta.date-readSave(a[0]).meta.date),['quick','Quick save'],['1','Slot 1'],['2','Slot 2'],['3','Slot 3']]}
function hasSaves(){return SLOTS().some(([id])=>{try{return!!localStorage.getItem(SKEY(id))}catch(e){return false}})}
// each game keeps its own autosave; the three newest games are kept
function writeAuto(){const G=SIMG;if(!G||G.demo||NET.on)return false;if(!G.gid)G.gid=Date.now().toString(36)+'-'+G.seed;
 let id=AUTOS.slice(0,3).find(k=>{const d=readSave(k);return d&&d.G&&d.G.gid===G.gid});
 if(!id)id=AUTOS.slice(0,3).find(k=>!readSave(k));
 if(!id)id=AUTOS.slice(0,3).sort((a,b)=>readSave(a).meta.date-readSave(b).meta.date)[0];
 return writeSave(id)}
function latestSave(){let best=null;for(const[id,l]of SLOTS()){const d=readSave(id);if(d&&(!best||d.meta.date>best.meta.date))best={...d,id,label:l}}return best}
function writeSave(id){const G=SIMG;if(NET.on||!G||G.demo||G.over)return false;try{const data=saveData();localStorage.setItem(SKEY(id),JSON.stringify(data));return true}catch(e){console.error(e);return false}}
function saveData(){const G=SIMG;if(!G.gid)G.gid=Date.now().toString(36)+'-'+G.seed;return{meta:{name:G.fac[G.human].name,year:Math.floor(G.t/YEAR),size:SIZES[G.size].label,date:Date.now(),v:2},G:JSON.parse(JSON.stringify(G,(k,v)=>k.startsWith('_')?undefined:v)),cam:{x:cam.x,y:cam.y,z:cam.z}}}
function fileSave(d){const n=('Galactic Crisis '+d.meta.name+' year '+d.meta.year).replace(/[^\w\- ]+/g,'').trim()+'.gcsave';const u=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Saved to your Downloads folder: '+n)}
function pickSaveFile(){const i=document.createElement('input');i.type='file';i.accept='.gcsave,.json';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;f.text().then(t=>{let d=null;try{d=JSON.parse(t)}catch(e){}if(!d||!d.G||!d.meta||!d.G.sys)return toast('That file is not a Galactic Crisis save',true);loadData(d)})};i.click()}
function loadSave(id){const d=readSave(id);if(!d)return toast('That save is empty',true);loadData(d)}
function loadData(d){G=d.G;R=rngMake(G.seed);buildCfg(G.size||'classic');R=rngMake(G.seed+Math.floor(G.t));normalizeG();refresh();economySec();fogSec();const sg=G;sel=null;hover=null;panel={k:'realm'};terr.sig='';lastEvN=G.evn||0;lastPhase=G.phase;seenCards=new Set(G.cards.map(c=>c.id));
 if(modalOpen()){mstack=[];$('#modal').classList.add('hidden');$('#modal').innerHTML='';pausedFrom=null}sg.speed=0;useSim(sg);enterGame();if(d.cam)cam={...d.cam};renderUI();toast('Game loaded: year '+Math.floor(G.t/YEAR)+'. Paused.')}
/* ---------- results ---------- */
/* ---------- leaderboard: fastest red medals, one list per galaxy size, kept on galacticcrisis.com ---------- */
const LBAPI=()=>LS.get('gc.lbapi','')||(location.hostname==='galacticcrisis.com'?'':'https://galacticcrisis.com')+'/api/lb';
const redT=()=>{const me=H_();return(G.medalT&&G.medalT[me]&&G.medalT[me][4])||G.t};const lbYears=()=>Math.round(redT()/YEAR*10)/10;const lbGid=()=>G.seed+'-'+H_()+'-'+Math.round(redT());let LBSENT='';const lbOk=()=>!G.demo&&G.medal&&G.medal[H_()]>=4&&LBSENT!==lbGid();
let LBDATA=null,LBERR=false,LBSIZE='classic';
function lbBox(){const me=H_();return`<div class="lbsend" id="lbsend"><p>Send your time to the leaderboard? <b>${lbYears()} years</b> · ${SIZES[G.size].label} galaxy · ${esc(G.fac[me].name)}</p><div class="lbrow"><input id="lbname" class="inp" maxlength="20" placeholder="Your name" value="${esc(myName())}" autocomplete="off" spellcheck="false"><button class="btn pri" data-a="lbsend">Send</button><button class="btn" data-a="lbskip">No thanks</button></div><p class="lbmsg" id="lbmsg"></p></div>`}
function lbSend(){const el=$('#lbname'),msg=$('#lbmsg');const name=(el&&el.value||'').trim();if(!name){msg.textContent='Type a name first.';el&&el.focus();return}LS.set('gc.name',name);
 const me=H_(),btn=$('[data-a=lbsend]');btn.disabled=true;msg.textContent='Sending…';
 fetch(LBAPI(),{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({name,years:lbYears(),size:G.size,fac:G.fac[me].key,mode:NET.on?'online':'solo',gid:lbGid()})}).then(r=>r.json()).then(r=>{
  if(r.ok){LBSENT=lbGid();LBDATA=null;setH($('#lbsend'),`<p>${r.rank?'Sent. You are number '+r.rank+' on the '+SIZES[G.size].label+' leaderboard.':'Sent. Not in the top 100 this time.'}</p><div class="lbrow"><button class="btn" data-a="leaders" data-v="${G.size}">Show leaderboard</button></div><p class="lbmsg"></p>`)}
  else{btn.disabled=false;msg.textContent=r.why||'Could not send.'}}).catch(()=>{btn.disabled=false;msg.textContent='Can’t reach the leaderboard. You need to be online.'})}
function lbFetch(){LBERR=false;fetch(LBAPI()).then(r=>r.json()).then(r=>{LBDATA=r.sizes||{};if(mstack.length&&mstack[mstack.length-1][0]==='leaders')drawModal()}).catch(()=>{LBERR=true;if(mstack.length&&mstack[mstack.length-1][0]==='leaders')drawModal()})}
function lbHTML(){const tabs=`<div class="seg">${Object.keys(SIZES).map(k=>`<button data-a="lbsize" data-v="${k}" aria-pressed="${k===LBSIZE}">${SIZES[k].label}</button>`).join('')}</div>`;
 let body;if(LBERR)body='<p class="sub">Can’t reach the leaderboard. You need to be online.</p>';else if(!LBDATA)body='<p class="sub">Loading…</p>';else{const L=LBDATA[LBSIZE]||[];
  body=L.length?`<div class="lbt">${L.map((e,i)=>{const P=PDEF[PK.indexOf(e.fac)]||PDEF[0];return`<div class="lbr"><span class="lbn num">${i+1}</span><b class="lbname">${esc(e.name)}</b><span class="lbf" style="color:${P.color}">${emb(P.key,P.color,18)}${esc(P.name)}</span><span class="lby num">${e.years} yrs</span><span class="lbm">${e.mode==='online'?'Online':'Solo'}</span></div>`}).join('')}</div>`:'<p class="sub">No red medals on this size yet. Be the first.</p>'}
 return`<p class="sub">Fewest years to win the red medal: every system in the galaxy.</p><div class="lbtabs">${tabs}</div>${body}`}
function showResults(){if(!G.res)G.res=evalTiers(true);const me=H_();const R_=G.res[me];
 const win=G.winner===me,lost=G.winner>=0&&G.winner!==me,fell=me>=0&&!G.fac[me].alive;
 const head=win?'Total victory':lost?esc(G.fac[G.winner].name)+' controls the galaxy':fell?'Your faction falls':R_.tier?'You finish with '+TIERN[R_.tier]:'No medal';
 const nextT=R_.tier<4?R_.tiers[R_.tier]:null;const miss=nextT?nextT.filter(c=>!c[1]):[];
 const line=win?'Every system is yours.':lost?'They took every system.':miss.length?TIERN[R_.tier+1]+' needed '+miss.map(c=>esc(c[0])+(typeof c[2]==='number'&&c[3]?' ('+c[2]+'/'+c[3]+')':'')).join(' and ')+'.':'';
 const order=[0,1,2,3].sort((a,b)=>G.res[b].tier-G.res[a].tier||ownList(b).length-ownList(a).length);
 const rows=order.map((i,k)=>{const f=G.fac[i],t=G.res[i];return`<div class="rrow ${i===me?'you':''}" style="--c:${f.color};animation-delay:${0.15+k*0.12}s">${emb(f.key,f.color,32)}<b>${esc(f.name)}</b><span class="sub"${tipA(f.name,f.alive?'Economy rank '+t.er+', military rank '+t.mr:'Destroyed')}>${f.alive?ownList(i).length+' systems':'Destroyed'}</span><span class="rt" style="color:${TIERC[t.tier]}">${badge(t.tier,24)}${TIERN[t.tier]}</span></div>`}).join('');
 const btns=NET.on?`<button class="btn pri" data-a="mplobby" ${NET.host?'':'disabled'}${tipA('Lobby',NET.host?'Back to the table with everyone':'Waiting for the host to reopen the lobby')}>Back to the lobby</button><button class="btn" data-a="mpleave">Leave</button>`:`<button class="btn pri" data-a="again">Play again</button><button class="btn" data-a="newgame">New game</button><button class="btn" data-a="totitle">Main menu</button>`;
 $('#results').innerHTML=`<div class="res"><div class="rhead"><small>${Math.floor(G.t/YEAR)} years · ${SIZES[G.size].label} galaxy</small><h1 style="color:${win?'var(--gold)':lost||fell?'var(--bad)':'#fff'}">${head}</h1>${line?`<p>${line}</p>`:''}</div>
 ${lbOk()?lbBox():''}<div class="rbody"><div class="rank">${rows}</div><div class="rchart"><div class="rct">Systems held</div><canvas id="hist"></canvas><div class="legend">${[0,1,2,3].map(i=>`<span><i style="background:${G.fac[i].color}"></i>${esc(G.fac[i].name)}</span>`).join('')}</div></div></div>
 <div class="rbtns">${btns}</div></div>`;
 show('results');$('#hud').classList.add('hidden');
 AU.play(win||(G.winner<0&&R_.tier>0)?'victory':'defeat');requestAnimationFrame(drawHist)}
function drawHist(){const c=$('#hist');if(!c||!G.hist||G.hist.length<2)return;const r=c.getBoundingClientRect(),d=DPR;c.width=r.width*d;c.height=r.height*d;const g=c.getContext('2d');g.scale(d,d);const w=r.width,h=r.height,pl=34,pb=22;
 const tmax=G.hist[G.hist.length-1].t;let vmax=4;for(const p of G.hist)for(const v of p.s)vmax=Math.max(vmax,v);vmax=Math.ceil(vmax/5)*5;
 g.strokeStyle='rgba(150,170,210,.12)';g.fillStyle='#8792ad';g.font='600 11px '+FONTC;g.textAlign='right';g.textBaseline='middle';for(let k=0;k<=4;k++){const y=h-pb-(h-pb-8)*k/4;g.beginPath();g.moveTo(pl,y);g.lineTo(w,y);g.stroke();g.fillText(Math.round(vmax*k/4),pl-6,y)}
 g.textAlign='center';g.textBaseline='top';const yrs=tmax/YEAR;for(let k=0;k<=4;k++){const y=yrs*k/4;g.textAlign=k===4?'right':'center';g.fillText('Year '+(yrs<8?y.toFixed(1):Math.round(y)),pl+(w-pl)*k/4,h-pb+6)}
 for(let i=0;i<4;i++){g.beginPath();G.hist.forEach((p,k)=>{const x=pl+(w-pl)*p.t/tmax,y=h-pb-(h-pb-8)*p.s[i]/vmax;k?g.lineTo(x,y):g.moveTo(x,y)});g.strokeStyle=G.fac[i].color;g.lineWidth=i===H_()?2.6:1.6;g.shadowColor=G.fac[i].color;g.shadowBlur=i===H_()?8:0;g.stroke();g.shadowBlur=0}}

/* ---------- tutorial: runs on a player's first game, skippable, replayable from the menu ---------- */
const TUT_KEY='gc_tut_done';
let TUT=null;// {i, data}
function tutSeen(){try{return localStorage.getItem(TUT_KEY)==='1'}catch(e){return true}}
function tutMark(){try{localStorage.setItem(TUT_KEY,'1')}catch(e){}}
function tutArmy(){const me=H_();return G.fleets.find(f=>f.own===me&&f.role!=='scout'&&!f.mv)||G.fleets.find(f=>f.own===me)}
// nearest unclaimed system, searching outward through your own and empty space
function tutTarget(){const me=H_(),fl=tutArmy();if(!fl)return-1;const st=fl.mv?fl.mv.to:fl.at;const seen=new Set([st]);let q=[st],d=0;
 // nearest empty system; first through your own and empty space, then (Korva is ringed by others) through anyone's
 for(const open of [t=>t.owner===me||t.owner<0,()=>true]){seen.clear();seen.add(st);q=[st];d=0;
  while(q.length&&d<6){d++;const nq=[];for(const i of q)for(const j of G.sys[i].adj){if(seen.has(j))continue;seen.add(j);const t=G.sys[j];if(t.owner<0&&!t.outpost&&!t.fog&&bfs(st,j))return j;if(open(t))nq.push(j)}q=nq}}return-1}
const claimable=id=>id>=0&&G.sys[id]&&G.sys[id].owner<0&&!G.sys[id].outpost
const sysRing=id=>{if(id<0||!G.sys[id])return null;const s=G.sys[id];const[x,y]=toS(s.x,s.y);const r=Math.max(34,sysR(s)+26);return{x:x-r,y:y-r,w:2*r,h:2*r,round:true,map:true}};
const elRing=q=>{const e=$(q);if(!e||e.classList.contains('hidden')||!e.offsetWidth)return null;if(e.closest('#actbar')){const bar=$('#actbar'),eb=e.getBoundingClientRect(),bb=bar.getBoundingClientRect();if(eb.right>bb.right||eb.left<bb.left)bar.scrollLeft+=eb.left-bb.left-8}const b=e.getBoundingClientRect();return{x:b.left-6,y:b.top-6,w:b.width+12,h:b.height+12}};
const TI={cr:'<i class="rI cr"></i>',in:'<i class="rI in"></i>',sy:'<i class="rI sy"></i>',ar:'<i class="rI ar"></i>'};
const tq=(...p)=>`<div class="eq">${p.map(x=>x==='>'?'<b class="ar">→</b>':`<span>${x}</span>`).join('')}</div>`;// one visual line: icon chips joined by arrows
const tmine=()=>G.sys.filter(s=>s.owner===H_());
function tutUpg(){const L=tmine().filter(s=>s.dev<(s.pasture?2:5)&&!s.job&&!(s.occ>G.t)).sort((a,b)=>a.dev-b.dev||a.cap-b.cap);return L.length?L[0].id:-1}
function tutYard(){const L=tmine().filter(s=>s.yard);return L.length?(L.find(s=>s.cap)||L[0]).id:-1}
const devSum=()=>tmine().reduce((a,s)=>a+s.dev+(s.job&&s.job.k==='dev'?1:0),0);
const shipSum=()=>tmine().reduce((a,s)=>a+(s.q?s.q.length:0),0)+G.fleets.filter(f=>f.own===H_()).reduce((a,f)=>a+(f.n.L||0)+(f.n.N||0)+(f.n.S||0),0);
const selRing=(id,btn)=>sel&&sel.k==='sys'&&sel.id===id?(elRing(btn)||sysRing(id)):sysRing(id);
const focus=id=>{const c=G.sys[id];if(c){cam.x=c.x;cam.y=c.y;cam.z=Math.max(cam.z,1.4)}};
// Each step: one instruction on the map (do), then the game runs at 3x until the result happens (watch),
// then a card says what it gave you and points at where to see it (done). Owner, 2026-11-25: a new player
// "learned almost nothing"; the old steps advanced the moment you clicked, with the game paused, so nothing
// visibly happened.
const tsec=end=>Math.max(0,Math.ceil(end-G.t))+' s';// game seconds, the same clock as the bottom panel
const tnet=()=>{const f=G.fac[H_()];return Math.round(f.inc-(f._paid||0)-f.upk)};
const fleetShips=()=>G.fleets.filter(f=>f.own===H_()).reduce((a,f)=>a+(f.n.L||0)+(f.n.N||0)+(f.n.S||0),0);
// rings only the army's badge, not the star next to it (players kept clicking the star)
const armyRing=()=>{const f=tutArmy();if(!f)return null;const b=typeof hits!=='undefined'&&hits.find(h=>h.id===f.id);if(b)return{x:b.x-b.w-8,y:b.y-b.h-8,w:2*b.w+16,h:2*b.h+16,map:true};const at=G.sys[f.mv?f.mv.to:f.at];const[x,y]=toS(at.x,at.y);const r=sysR(at);return{x:x+r-4,y:y-18,w:70,h:36,map:true}};
const onSys=id=>sel&&sel.k==='sys'&&sel.id===id;
const wrongSys=id=>sel&&sel.k==='sys'&&sel.id!==id?`That is ${esc(G.sys[sel.id].name)}. Click <b>${esc(G.sys[id].name)}</b>, inside the bright ring.`:null;
const TSTEPS=[
 {t:()=>'You rule '+esc(G.fac[H_()].name),b:()=>`<p>The empire has fallen and every power wants the galaxy. Your systems have your colour.</p>${tq('Take systems','>','earn '+TI.cr+'credits','>','build ships','>','take more')}<p class="tsm">This short tour plays your first minute with you.</p>`,go:()=>{const f=tutArmy();if(f)focus(f.at>=0?f.at:f.mv.to)}},
 {at:armyRing,t:()=>'Select your army',b:()=>'<p class="big">Click your army: the small box with a number, inside the ring. Not the star next to it.</p><p class="tsm">The number is its strength.</p>',
  hint:()=>sel&&sel.k==='sys'?'That is the star. Your army is the small box with a number, inside the ring.':null,wait:()=>!!selFleet(),
  done:()=>'<p>Selected. The bar at the bottom shows what it is made of.</p>',doneAt:()=>elRing('#info')},
 {at:()=>sysRing(TUT.d.to),t:()=>'Claim an empty system',go:()=>{TUT.d.to=tutTarget()},skip:()=>TUT.d.to<0,
  b:()=>`<p class="big"><b>${TOUCH?'Tap':'Right-click'}</b> <b>${esc(G.sys[TUT.d.to].name)}</b>${TOUCH?' twice':''}, the system in the ring.</p><p class="tsm">Grey systems belong to nobody. Your army flies there and founds an outpost.</p>`,
  hint:()=>!selFleet()?(TOUCH?'Select your army first (tap its badge), then tap the system twice.':'Select your army first (click its badge), then right-click the system.'):null,
  wait:()=>!!G.sys[TUT.d.to].outpost||G.sys[TUT.d.to].owner===H_()||G.fleets.some(f=>f.own===H_()&&(f.claim===TUT.d.to||(f.mv&&f.mv.to===TUT.d.to)||f.path.includes(TUT.d.to))),
  watch:{until:()=>G.sys[TUT.d.to].owner===H_(),msg:()=>{const s=G.sys[TUT.d.to];return s.outpost?`Founding the outpost… ${tsec(s.outpost.end)}`:'Flying there…'},rem:()=>{const s=G.sys[TUT.d.to];return s.outpost?s.outpost.end-G.t:tflight()+27},at:()=>sysRing(TUT.d.to)},
  done:()=>`<p><b>${esc(G.sys[TUT.d.to].name)} is yours.</b> Your systems count went up by one.</p>`,doneAt:()=>elRing('#res .rs:has(.sy)')},
 // Only when no empty system is in reach (Korva starts ringed by others): the same right-click, to one of your own systems.
 {at:()=>sysRing(TUT.d.mt),t:()=>'Move your army',skip:()=>TUT.d.to>=0||TUT.d.mt<0,
  go:()=>{const f=tutArmy();TUT.d.mt=-1;if(!f)return;const st=f.mv?f.mv.to:f.at;const L=tmine().filter(s=>s.id!==st&&bfs(st,s.id)).sort((a,b)=>bfs(st,a.id).length-bfs(st,b.id).length);TUT.d.mt=L.length?L[0].id:-1},
  b:()=>TOUCH?`<p class="big"><b>Tap</b> <b>${esc(G.sys[TUT.d.mt].name)}</b> twice, the system in the ring.</p><p class="tsm">The first tap shows the route, the second sends the army. On a grey, empty system it also claims it.</p>`:`<p class="big"><b>Right-click</b> <b>${esc(G.sys[TUT.d.mt].name)}</b>, the system in the ring.</p><p class="tsm">Right-click sends the selected army. On a grey, empty system it also claims it.</p>`,
  hint:()=>!selFleet()?(TOUCH?'Select your army first (tap its badge), then tap the system twice.':'Select your army first (click its badge), then right-click the system.'):null,
  wait:()=>G.fleets.some(f=>f.own===H_()&&((f.mv&&f.mv.to===TUT.d.mt)||f.path.includes(TUT.d.mt)||(f.at===TUT.d.mt&&!f.mv))),
  watch:{until:()=>G.fleets.some(f=>f.own===H_()&&f.at===TUT.d.mt&&!f.mv&&!f.path.length),msg:()=>'Flying there…',rem:tflight,at:()=>sysRing(TUT.d.mt)},
  done:()=>TOUCH?'<p>Your army arrived. Grey, empty systems are claimed the same way: tap them twice.</p>':'<p>Your army arrived. Grey, empty systems are claimed the same way: right-click them.</p>'},
 {at:()=>elRing('#res .rs:first-child'),t:()=>'Credits',b:()=>{const f=G.fac[H_()];return`<p>Your systems pay ${Math.round(f.inc)} credits a year. Your army costs ${Math.round(f.upk+(f._paid||0))} a year to keep. What is left, ${tnet()} a year, shows next to your credits.</p><p class="tsm">Spend credits on upgrades and ships.</p>`}},
 {at:()=>onSys(TUT.d.up)?(elRing('#actbar [data-x=dev]')||sysRing(TUT.d.up)):sysRing(TUT.d.up),t:()=>'Upgrade a system',skip:()=>TUT.d.up<0,
  go:()=>{if(TOUCH&&selFleet())sel=null;const L=tmine().filter(s=>s.dev<(s.pasture?2:5)&&!s.job&&!(s.occ>G.t));const f=tutArmy();const ref=TUT.d.to>=0?G.sys[TUT.d.to]:f?G.sys[f.at]:null;L.sort((a,b)=>a.dev-b.dev||(ref?Math.hypot(a.x-ref.x,a.y-ref.y)-Math.hypot(b.x-ref.x,b.y-ref.y):0));TUT.d.up=L.length?L[0].id:-1;TUT.d.out0=TUT.d.up>=0?Math.round(sysOut(G.sys[TUT.d.up],H_())):0;TUT.d.dev0=TUT.d.up>=0?G.sys[TUT.d.up].dev:0},
  b:()=>onSys(TUT.d.up)?'<p class="big">Now click <b>Upgrade colony</b> at the bottom.</p><p class="tsm">A bigger colony pays more every year.</p>':`<p class="big">Click <b>${esc(G.sys[TUT.d.up].name)}</b> on the map.</p><p class="tsm">Left-click selects a system.</p>`,
  hint:()=>{const j=G.sys[TUT.d.up].job;if(j&&j.k!=='dev'){const old=G.sys[TUT.d.up].name;TSTEPS[TUT.i].go();sel=null;TUT.d.busy=TUT.d.up>=0?`${esc(old)} is busy building something else. Upgrade <b>${esc(G.sys[TUT.d.up].name)}</b> instead.`:null}return TUT.d.busy&&!onSys(TUT.d.up)?TUT.d.busy:wrongSys(TUT.d.up)},wait:()=>!!(G.sys[TUT.d.up].job&&G.sys[TUT.d.up].job.k==='dev')||G.sys[TUT.d.up].dev>TUT.d.dev0,
  watch:{until:()=>G.sys[TUT.d.up].dev>TUT.d.dev0,msg:()=>{const j=G.sys[TUT.d.up].job;return'Upgrading… '+(j?tsec(j.end):'')},rem:()=>{const j=G.sys[TUT.d.up].job;return j?j.end-G.t:1},at:()=>sysRing(TUT.d.up)},
  done:()=>`<p><b>${esc(G.sys[TUT.d.up].name)} is now level ${G.sys[TUT.d.up].dev}.</b> It now pays ${Math.round(sysOut(G.sys[TUT.d.up],H_()))} credits a year instead of ${TUT.d.out0}.</p>`,doneAt:()=>elRing('#res .rs:first-child')},
 {at:()=>onSys(TUT.d.yd)?(elRing('#actbar [data-a=build][data-x=L]')||sysRing(TUT.d.yd)):sysRing(TUT.d.yd),t:()=>'Build a ship',skip:()=>TUT.d.yd<0,
  go:()=>{TUT.d.yd=tutYard();TUT.d.s0=fleetShips();if(TUT.d.yd>=0)focus(TUT.d.yd)},
  b:()=>onSys(TUT.d.yd)?'<p class="big">Click <b>Cruiser</b> at the bottom to build a cruiser.</p><p class="tsm"><b>Battleships</b> are the strongest. <b>Siege ships</b> capture other powers’ systems.</p>':`<p class="big">Click <b>${esc(G.sys[TUT.d.yd].name)}</b>, which has a shipyard.</p>`,
  hint:()=>wrongSys(TUT.d.yd),wait:()=>(G.sys[TUT.d.yd].q&&G.sys[TUT.d.yd].q.length>0)||fleetShips()>TUT.d.s0,
  watch:{until:()=>fleetShips()>TUT.d.s0,msg:()=>{const q=G.sys[TUT.d.yd].q;return'Building… '+(q&&q[0]&&q[0].end?tsec(q[0].end):'')},rem:()=>{const q=G.sys[TUT.d.yd].q;return q&&q[0]&&q[0].end?q[0].end-G.t:10},at:()=>sysRing(TUT.d.yd)},
  done:()=>'<p>Your new ship is ready at '+esc(G.sys[TUT.d.yd].name)+'. More ships make a stronger army; your total is at the top.</p>',doneAt:()=>elRing('#res .rs:has(.ar)')},
 {at:()=>elRing('#tnav [data-v=diplo]'),t:()=>'Taking other powers’ systems',b:()=>`${tq('<b>Diplomacy</b> <kbd>E</kbd>','>','Declare war','>','send ships, including <b>siege ships</b>')}<p class="tsm">Declaring war costs influence. Systems your army leaves empty can be taken: if anyone attacks, an alarm sounds and they appear in red at the top.</p>`},
 {at:()=>elRing(getComputedStyle($('#next .acts')).position==='absolute'?'#next .acts':'#next'),go:()=>{NEXTOPEN=true;renderNext()},t:()=>'Not sure what to do?',b:()=>'<p>This list always shows good next moves. Each button does it for you in one click.</p>'},
 {at:()=>elRing('#goal')||elRing('#tnav [data-v=goals]'),go:()=>{NEXTOPEN=false;renderNext()},t:()=>'Your score: medals',b:()=>`<p>Reach this goal to earn your next medal.</p>${tq(badge(1,22)+'Blue','>',badge(2,22)+'Purple','>',badge(3,22)+'Gold','>',badge(4,22)+'Red')}<p class="tsm">Click it to see every goal. Red means you hold the whole galaxy.</p>`},
 {t:()=>'Your turn',b:()=>TOUCH?'<p>Press Play and the game runs. The buttons at the top right pause it and speed it up.</p><p class="tsm">Press and hold anything for details. The menu at the top right can replay this tour.</p>':'<p>Press Play and the game runs. <kbd>Space</kbd> pauses. Faster: <kbd>2</kbd> <kbd>3</kbd></p><p class="tsm">Hover anything for details. <kbd>Esc</kbd> opens the menu, where you can replay this tour.</p>'}];
function tutStart(){if(NET.on)return;TUT={i:-1,d:{}};let e=$('#tut');if(!e){e=document.createElement('div');e.id='tut';e.innerHTML='<div class="tring"></div><div class="tcard" role="dialog" aria-live="polite"></div>';document.body.appendChild(e)}e.classList.remove('hidden');setSpeed(0);tutGo(0);requestAnimationFrame(tutLoop)}
function tutEnd(done){tutMark();TUT=null;const e=$('#tut');if(e)e.classList.add('hidden');if(done)setSpeed(1);else{setSpeed(0);toast('Tour skipped. Replay it from the menu (Esc).')}}
// on a touch screen the tour says tap where it says click
function touchText(h){if(!TOUCH)return h;if(matchMedia('(max-height:500px) and (orientation:landscape)').matches)h=h.replace(/The bar at the bottom/g,'The panel on the left').replace(/ at the bottom/g,' on the left');h=h.replace(/Left-click selects a system\./g,'Tap a system to select it.').replace(/Hover anything for details\./g,'Press and hold anything for details.');return LANG!=='zh'?h.replace(/\bClick\b/g,'Tap').replace(/\bclick\b/g,'tap').replace(/\bclicks\b/g,'taps'):h}
function tutCard(){const S=TSTEPS[TUT.i],i=TUT.i,ph=TUT.ph,last=i===TSTEPS.length-1;
 const dots=TSTEPS.map((_,k)=>`<i class="${k<i?'d':k===i?'c':''}"></i>`).join('');
 const hint=ph==='do'&&S.hint?S.hint():null;
 const body=ph==='done'?S.done():ph==='watch'?`<p class="big">${S.watch.msg()}</p>`:S.b()+(hint?`<p class="thint">${hint}</p>`:'');
 const foot=ph==='do'&&S.wait?`<span class="tw">Your move</span><button class="tlink" data-a="tutnext">Skip step</button>`:ph==='watch'?`<span class="tw">Watch</span>`:`<button class="btn pri" data-a="tutnext">${last?'Play':'Next'}</button>`;
 return`<div class="tdots">${dots}</div><h3>${ph==='done'?'<span class="tok">✓</span> ':''}${S.t()}</h3><div class="tbody">${body}</div><div class="tb">${last?'':'<button class="tlink" data-a="tutskip">Skip tour</button>'}${foot}</div>`}
function tutGo(i){if(!TUT)return;if(i>=TSTEPS.length){tutEnd(true);return}TUT.i=i;TUT.ph='do';const S=TSTEPS[i];if(S.wait&&sel&&sel.k==='sys')sel=null;if(S.go)S.go();if(S.skip&&S.skip()){tutGo(i+1);return}
 setSpeed(0);TUT.html='';AU.play('open')}
// Finishing an action moves do -> watch (game runs at 3x) -> done (Next). "Skip step" and "Next" go to the next step.
function tutAdvance(){const S=TSTEPS[TUT.i];if(TUT.ph==='do'&&S.wait&&S.wait()){AU.play('confirm');if(S.watch&&!S.watch.until()){TUT.ph='watch';TUT.w0=performance.now();setSpeed(3)}else TUT.ph=S.done?'done':'next'}
 if(TUT.ph==='watch'&&S.watch.until()){setSpeed(0);TUT.ph=S.done?'done':'next';AU.play('confirm')}
 if(TUT.ph==='next'){tutGo(TUT.i+1);return true}return false}
// Remaining flight time of the player's moving armies, in game seconds.
function tflight(){let r=0;for(const f of G.fleets)if(f.own===H_()&&(f.mv||f.path.length))r=Math.max(r,(f.mv?Math.max(0,f.mv.t0+f.mv.dur-G.t):0)+f.path.length*jumpTime(f));return r}
// Watching never takes more than 3 s (aims for 2.4): the game speeds up to finish in time.
function tutPace(S){if(TUT.ph!=='watch'||!S.watch.rem||NET.on||!SIMG)return;const left=Math.max(0.3,2.4-(performance.now()-TUT.w0)/1000);SIMG.speed=G.speed=clamp(S.watch.rem()/left,3,400)}
function tutLoop(){if(!TUT)return;if(tutAdvance()){requestAnimationFrame(tutLoop);return}const S=TSTEPS[TUT.i];tutPace(S);
 const card=$('#tut .tcard'),h=touchText(tutCard());if(h!==TUT.html){TUT.html=h;card.innerHTML=h}
 const r=TUT.ph==='done'?(S.doneAt?S.doneAt():null):TUT.ph==='watch'?(S.watch.at?S.watch.at():null):S.at?S.at():null,ring=$('#tut .tring');
 if(r){ring.style.cssText=`display:block;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;border-radius:${r.round?'50%':'12px'}`}else ring.style.display='none';
 $('#tut').classList.toggle('dim',!r);
 const cw=card.offsetWidth,ch=card.offsetHeight,vw=innerWidth,vh=innerHeight;let x,y;
 if(!r){x=(vw-cw)/2;y=vh*0.3}else if(r.map){// beside the ring, close enough to read as one thing
  const gap=36;y=clamp(r.y+r.h/2-ch/2,70,vh-ch-24);const R=clamp(r.x+r.w+gap,16,vw-cw-90),L=clamp(r.x-gap-cw,16,vw-cw-90);
  // keep the card off your army's badge, so you can still click it
  const f=tutArmy(),fp=f&&(typeof fleetPos==='function'&&fleetPos(f)||G.sys[f.mv?f.mv.to:f.at]),ap=fp?toS(fp.x,fp.y):null;const hits=X=>ap&&ap[0]>X-40&&ap[0]<X+cw+90&&ap[1]>y-30&&ap[1]<y+ch+30;
  x=r.x+r.w+gap+cw>vw-90?L:R;if(hits(x)&&!hits(x===R?L:R))x=x===R?L:R
  // small screens: if the card would cover the ring, try above or below it; failing that, slide the map once so the ring sits left of the card
  const ov=X=>X<r.x+r.w+8&&X+cw>r.x-8&&y<r.y+r.h+8&&y+ch>r.y-8;
  {const v=viewBox(),mx=r.x+r.w/2,my=r.y+r.h/2,key=TUT.i+TUT.ph+'v';if((mx<v.l||mx>v.r||my<v.t||my>v.b)&&TUT.pan!==key&&!drag&&!pinch){TUT.pan=key;const[wx,wy]=toW(mx,my);focusOn(wx,wy)}}// out of sight (under a panel or off screen): bring it into view once
  if(ov(x)){const cx=clamp(r.x+r.w/2-cw/2,16,vw-cw-90);if(r.y-ch-16>=52){x=cx;y=r.y-ch-16}else if(r.y+r.h+16+ch<=vh-12){x=cx;y=r.y+r.h+16}
   else{const v=viewBox();x=Math.max(16,vw-cw-(v.l>40?56:90));const key=TUT.i+TUT.ph;if(TUT.pan!==key&&!drag&&!pinch){TUT.pan=key;const[wx,wy]=toW(r.x+r.w/2,r.y+r.h/2);focusOn(wx,wy,cam.z,{l:v.l,r:Math.max(v.l+40,x-24),t:v.t,b:v.b})}}}}else{x=clamp(r.x+r.w/2-cw/2,12,vw-cw-12);y=r.y+r.h+16;if(y+ch>vh-12)y=r.y-ch-16;if(y<60&&r.y-ch-8>=44)y=r.y-ch-8;if(y<44){y=clamp(r.y+r.h/2-ch/2,60,vh-ch-12);x=r.x>vw-(r.x+r.w)?r.x-cw-20:r.x+r.w+20;x=clamp(x,12,vw-cw-12)}}
 y=Math.max(44,Math.min(y,vh-ch-8));card.style.left=x+'px';card.style.top=y+'px';requestAnimationFrame(tutLoop)}
