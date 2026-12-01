/* ================= MAIN: input, loop, boot ================= */
let lastThr=0,TOUCH=false,hitPad=0,acc=0,last=0,uiT=0,miniT2=0,lastPhase=1,lastSpd=1,drag=null,mouse={x:-1,y:-1,in:false},keys=new Set(),seenCards=new Set(),histT=0,autoT=0;
/* ---------- settings ---------- */
function loadSettings(){try{const s=JSON.parse(localStorage.getItem('gc.settings')||'{}');Object.assign(SET,s)}catch(e){}applySettings()}
function saveSettings(){try{localStorage.setItem('gc.settings',JSON.stringify(SET))}catch(e){}}
function applySettings(){document.documentElement.style.setProperty('--uis',SET.uiScale);document.body.classList.toggle('noscan',!SET.scan);AU.vol();syncTerr()}
/* ---------- camera helpers ---------- */
function viewBox(){if(screen!=='game'&&screen!=='brief')return{l:0,r:W,t:0,b:H};const T=$('#top').getBoundingClientRect(),D=$('#dock').getBoundingClientRect(),Wn=$('#win');const r=Wn.classList.contains('hidden')?W-12:Wn.getBoundingClientRect().left-8;const side=D.height>H*0.5;return{l:side?D.right+8:12,r,t:T.bottom+8,b:side?H-8:(D.top||H)-8}}
function focusOn(wx,wy,z,box){const v=box||viewBox();z=clamp(z||cam.z,ZMIN,ZMAX);camGo={x:wx-((v.l+v.r)/2-W/2)/z,y:wy-((v.t+v.b)/2-H/2)/z,z}}
function fitView(instant,box){if(!G)return;let x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;for(const s of G.sys){x1=Math.min(x1,s.x);y1=Math.min(y1,s.y);x2=Math.max(x2,s.x);y2=Math.max(y2,s.y)}const v=box||viewBox();const z=clamp(Math.min((v.r-v.l)/(x2-x1+120),(v.b-v.t)/(y2-y1+120)),ZMIN,ZMAX);focusOn((x1+x2)/2,(y1+y2)/2,z,v);if(instant){cam={...camGo};camGo=null}}
function homeView(instant){const f=G.fac[H_()];let id=f.cap>=0&&G.sys[f.cap].owner===H_()?f.cap:ownList(H_())[0];if(id==null){const o=G.fleets.find(x=>x.own===H_());if(o)id=o.at}if(id==null)return fitView(instant);const s=G.sys[id];focusOn(s.x,s.y,Math.max(cam.z,0.85));if(instant){cam={...camGo};camGo=null}}
function focusSys(id){const s=G.sys[id];const v=viewBox();const[x,y]=toS(s.x,s.y);if(x<v.l+40||x>v.r-40||y<v.t+40||y>v.b-40||cam.z<0.55)focusOn(s.x,s.y,Math.max(cam.z,0.8))}
/* ---------- map input ---------- */
// Touch: tap selects; with your army selected, the first tap on a system shows the route and the second tap sends it.
// One finger drags the map, two fingers pinch to zoom.
const ptrs=new Map();let pinch=null;
function setTouch(on){if(TOUCH===on)return;TOUCH=on;hitPad=on?12:0;document.body.classList.toggle('touch',on);if(G&&screen==='game')renderUI()}
cv.addEventListener('pointerdown',e=>{AU.resume();setTouch(e.pointerType==='touch');if(screen!=='game')return;cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});camGo=null;
 if(ptrs.size===2){const[p,q]=[...ptrs.values()];const mx=(p.x+q.x)/2,my=(p.y+q.y)/2;pinch={d:Math.hypot(p.x-q.x,p.y-q.y)||1,z:cam.z,w:toW(mx,my)};if(drag)drag.moved=true;$('#tip').classList.add('hidden');return}
 if(ptrs.size>2)return;drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,moved:false,btn:e.button,touch:e.pointerType==='touch'}});
cv.addEventListener('pointermove',e=>{const pt=ptrs.get(e.pointerId);if(pt){pt.x=e.clientX;pt.y=e.clientY}
 if(e.pointerType!=='touch'){mouse.x=e.clientX;mouse.y=e.clientY;mouse.in=true}if(screen!=='game'||!G)return;
 if(pinch&&ptrs.size>=2){const[p,q]=[...ptrs.values()];const mx=(p.x+q.x)/2,my=(p.y+q.y)/2;cam.z=clamp(pinch.z*Math.hypot(p.x-q.x,p.y-q.y)/pinch.d,ZMIN,ZMAX);const[nx,ny]=toW(mx,my);cam.x+=pinch.w[0]-nx;cam.y+=pinch.w[1]-ny;return}
 if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>(drag.touch?10:5))drag.moved=true;if(drag.moved){cv.classList.add('drag');cam.x=drag.cx-dx/cam.z;cam.y=drag.cy-dy/cam.z;$('#tip').classList.add('hidden');return}}
 if(e.pointerType==='touch')return;
 const h=hitTest(e.clientX,e.clientY,!!selFleet());if((h&&h.k)!==(hover&&hover.k)||(h&&h.id)!==(hover&&hover.id)){hover=h;if(h)AU.play('hover')}showTip(e.clientX,e.clientY)});
const ptrEnd=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2&&pinch){pinch=null;if(ptrs.size===1){const[p]=[...ptrs.values()];drag={x:p.x,y:p.y,cx:cam.x,cy:cam.y,moved:true,btn:0,touch:true}}else drag=null;return}
 cv.classList.remove('drag');if(e.type==='pointerup'&&drag&&!drag.moved&&screen==='game'&&G){if(drag.touch)tap(e.clientX,e.clientY);else if(drag.btn===2)rclick(e.clientX,e.clientY);else if(drag.btn===0)click(e.clientX,e.clientY)}if(!ptrs.size)drag=null};
cv.addEventListener('pointerup',ptrEnd);cv.addEventListener('pointercancel',ptrEnd);
function tap(x,y){hover=null;const fl=selFleet();if(!fl||fl.own!==H_())return click(x,y);
 const h=hitTest(x,y,true);let to=null;if(h&&h.k==='sys')to=h.id;else if(h&&h.k==='fleet'){const f2=G.fleets.find(f=>f.id===h.id);if(f2&&f2.own===H_()){if(f2===fl){sel=null;AU.play('close')}else{sel={k:'fleet',id:f2.id,to:null};AU.play('select')}renderUI();return}to=f2.mv?f2.mv.to:f2.at}
 if(to==null){if(sel.to!=null)sel.to=null;else sel=null;AU.play('close');renderUI();return}
 if(to===fl.at&&!fl.mv&&!(G.sys[to].owner<0&&!G.sys[to].outpost)){sel={k:'sys',id:to};AU.play('click');renderUI();return}// the army's own system: select it
 if(sel.to===to||to===fl.at){sel.to=null;sendArmy(fl,to);renderUI();return}
 hover={k:'sys',id:to};setTarget(to);renderUI()}
cv.addEventListener('pointerleave',()=>{hover=null;mouse.in=false;$('#tip').classList.add('hidden')});
document.addEventListener('mouseleave',()=>{mouse.in=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();if(screen!=='game')return;camGo=null;const[wx,wy]=toW(e.clientX,e.clientY);const dy=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1);cam.z=clamp(cam.z*Math.exp(-clamp(dy,-300,300)*(e.ctrlKey?0.012:0.0032)),ZMIN,ZMAX);const[nx,ny]=toW(e.clientX,e.clientY);cam.x+=wx-nx;cam.y+=wy-ny},{passive:false});
miniC.addEventListener('pointerdown',e=>{const w=miniToWorld(e);if(w){focusOn(w[0],w[1]);AU.play('click')}const mv=ev=>{const p=miniToWorld(ev);if(p){camGo=null;const v=viewBox();cam.x=p[0]-((v.l+v.r)/2-W/2)/cam.z;cam.y=p[1]-((v.t+v.b)/2-H/2)/cam.z}};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
function click(x,y){const h=hitTest(x,y,false);
 if(!h){if(sel){sel=null;AU.play('close')}renderUI();return}
 if(h.k==='fleet'){const f2=G.fleets.find(f=>f.id===h.id);if(f2){sel={k:'fleet',id:f2.id,to:null};AU.play('select');renderUI();return}}
 sel={k:'sys',id:h.id};AU.play('click');renderUI()}
// right-click: with your army selected, send it there (and claim it if unowned); otherwise deselect
function rclick(x,y){const me=H_();const fl=selFleet();if(!fl){if(sel){sel=null;AU.play('close')}renderUI();return}
 const h=hitTest(x,y,true);let to=null;if(h&&h.k==='sys')to=h.id;else if(h&&h.k==='fleet'){const f2=G.fleets.find(f=>f.id===h.id);if(f2&&f2.own!==me)to=f2.mv?f2.mv.to:f2.at}
 if(to==null){sel=null;AU.play('close');renderUI();return}sendArmy(fl,to)}
function sendArmy(fl,to){const s=G.sys[to];const e=eta(fl,to);
 if(to===fl.at&&!fl.mv){if(s.owner<0&&!s.outpost)cmd({a:'claim',sid:to,fid:fl.id},r=>{toast(r.ok?r.msg:r.why,!r.ok);if(r.ok)AU.play('confirm');renderUI()});return}
 if(s.owner<0&&!s.outpost){cmd({a:'claim',sid:to,fid:fl.id},r=>{if(r.ok){AU.play('confirm');toast('Moving to claim '+s.name+(e?' · arrives in '+Math.ceil(e.t)+' s':''))}else toast(r.why,true);renderUI()});return}
 cmd({a:'move',id:fl.id,to},r=>{if(r.ok){toast('Army moving to '+s.name+(e?' · arrives in '+Math.ceil(e.t)+' s':''));AU.play('confirm')}else toast(r.why||'No route to that system',true);renderUI()})}
function toggleTerr(){SET.terr=!SET.terr;saveSettings();syncTerr();AU.play('click');toast(SET.terr?'Territory shown':'Territory hidden')}
function syncTerr(){const b=$('#terrBtn');if(b)b.setAttribute('aria-pressed',SET.terr?'true':'false')}
function layoutVars(){const n=$('#next'),d=$('#dock');const st=document.documentElement.style;st.setProperty('--nexth',(n.offsetHeight+10)+'px');st.setProperty('--dockh',(d.offsetHeight+10)+'px')}
function cycleArmy(){const mine=G.fleets.filter(f=>f.own===H_());if(!mine.length){toast('You have no armies',true);return}const i=sel&&sel.k==='fleet'?mine.findIndex(f=>f.id===sel.id):-1;const fl=mine[(i+1)%mine.length];sel={k:'fleet',id:fl.id,to:null};AU.play('select');renderUI();const fp=fleetPos(fl);const s=fp||G.sys[fl.at];focusOn(s.x,s.y,Math.max(cam.z,0.8))}
function setTarget(id){sel.to=id;AU.play('target')}
function confirmMove(){const fl=selFleet();if(!fl||sel.to==null)return;const to=sel.to;const e=eta(fl,to);cmd({a:'move',id:fl.id,to},r=>{if(r.ok){toast('Army moving to '+G.sys[to].name+(e?' · arrives in '+Math.ceil(e.t)+' s':''));AU.play('confirm')}else toast(r.why||'No route to that system',true);renderUI()});sel=null;renderUI()}
/* ---------- hover tooltips for interface elements: details live here, not on screen ---------- */
{let tipEl=null;const ut=$('#uitip');const hide=()=>{tipEl=null;ut.classList.add('hidden')};
 const showFor=el=>{tipEl=el;const d=el.dataset;
  ut.innerHTML=(d.tt?`<b>${esc(d.tt)}</b>`:'')+(d.td?`<div>${esc(d.td)}</div>`:'')+(d.tw?`<div class="w">${esc(d.tw)}</div>`:'');ut.classList.remove('hidden');
  const r=el.getBoundingClientRect(),z=SET.uiScale;const tw=ut.offsetWidth*z,th=ut.offsetHeight*z;let x=r.left+r.width/2-tw/2,y=r.top-th-8;if(y<6)y=r.bottom+8;x=Math.max(6,Math.min(innerWidth-tw-6,x));ut.style.left=x/z+'px';ut.style.top=y/z+'px'};
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const el=e.target.closest('[data-td],[data-tw]');if(el===tipEl)return;if(!el){hide();return}showFor(el)});
 // touch: press and hold anything with details to read them; the press then does not count as a tap
 let lp=null,lpFired=false;const lpEnd=()=>{clearTimeout(lp);lp=null};
 document.addEventListener('pointerdown',e=>{hide();lpEnd();lpFired=false;if(e.pointerType!=='touch')return;setTouch(true);const el=e.target.closest('[data-td],[data-tw]');if(!el)return;const x=e.clientX,y=e.clientY;
  lp=setTimeout(()=>{lpFired=true;showFor(el);if(navigator.vibrate)try{navigator.vibrate(10)}catch(_){}},450);el.addEventListener('pointermove',function mv(ev){if(Math.hypot(ev.clientX-x,ev.clientY-y)>10){lpEnd();el.removeEventListener('pointermove',mv)}})},true);
 document.addEventListener('pointerup',lpEnd,true);document.addEventListener('pointercancel',lpEnd,true);
 document.addEventListener('click',e=>{if(lpFired){lpFired=false;e.preventDefault();e.stopPropagation()}},true);
 document.addEventListener('contextmenu',e=>{if(TOUCH)e.preventDefault()});
 document.addEventListener('scroll',hide,true)}
/* ---------- buttons ---------- */
document.addEventListener('pointerover',e=>{const b=e.target.closest('.btn,.act,.menu button,.frow,.riv,.fcard,.tabs button,.sizes button,.hownav button,.seg button,#tools button,.spd button');if(b&&!b.disabled&&!b.contains(e.relatedTarget))AU.play('hover')});
for(const id of['#dock','#next','#win','#goal','#cards','#log','#top','#tools'])$(id).addEventListener('pointerdown',()=>{uiHold=true});document.addEventListener('pointerup',()=>{if(uiHold)setTimeout(()=>{uiHold=false},80)});
// phones: any menu tap goes full screen and turns sideways where the browser allows it (Android; iPhone Safari cannot)
function toggleFull(){const d=document.documentElement;if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}if(!d.requestFullscreen)return;d.requestFullscreen({navigationUI:'hide'}).then(()=>{try{window.screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}
try{if(document.documentElement.requestFullscreen)document.body.classList.add('canfs')}catch(_){}
function phoneFull(){const d=document.documentElement;if(!TOUCH||Math.min(innerWidth,innerHeight)>500||document.fullscreenElement||!d.requestFullscreen)return;d.requestFullscreen({navigationUI:'hide'}).then(()=>{try{window.screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}
document.addEventListener('click',e=>{AU.resume();const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const a=el.dataset.a;if(screen!=='game')phoneFull();if(NEXTOPEN&&a!=='nexttog'&&el.closest('#next'))NEXTOPEN=false;const me=G&&G.human>=0?G.human:-1;let r=null;
 const quiet=['noop','mode'];if(!quiet.includes(a)&&!['fconfirm','command','launch','job','build','buildordu','act','peace','loan','card'].includes(a))AU.play('click');
 // front end
 if(a==='single'){if(hasSaves())openModal('single');else renderSetup();return}
 if(a==='newgame'){if(modalOpen())closeModal(true);if(screen==='results'||(G&&!G.demo))startDemo();renderSetup();return}
 if(a==='pick'){choice=el.dataset.k;renderSetup();return}
 if(a==='size'){sizeChoice=el.dataset.k;renderSetup();return}
 if(a==='fogopt'){SET.fog=el.dataset.v==='1';saveSettings();renderSetup();return}
 if(a==='totitle'){mpAddrOpen=false;NET.browseFail=false;if(NET.on)netClose();if(!G||!G.demo)startDemo();renderTitle();return}
 if(a==='mpmenu'){renderMPScreen();return}
 if(a==='mphost'){mpHost();return}
 if(a==='mpjoin'){mpJoin($('#mpaddr').value);return}
 if(a==='mponline'){mpJoin(srvHost());return}
 if(a==='lang'){if(el.dataset.v!==LANG&&!langLocked())setLang(el.dataset.v);return}
 if(a==='mprecent'||a==='mplanjoin'){if(a==='mprecent'){$('#mpaddr').value=el.dataset.x;return}mpJoin(el.dataset.x);return}
 if(a==='mpseat'){netSend({t:'seat',k:el.dataset.k||null});return}
 if(a==='mpmkhost'){const p=NET.room&&NET.room.players.find(x=>x.pid===+el.dataset.x);openModal('confirm',{title:'Make '+(p?p.name:'this player')+' the host?',text:'They choose the galaxy, start the game and can remove players. Only they can hand it back.',ok:'Make host',fn:()=>netSend({t:'host',pid:+el.dataset.x})});return}
 if(a==='mpkick'){const p=NET.room&&NET.room.players.find(x=>x.pid===+el.dataset.x);openModal('confirm',{title:'Remove '+(p?p.name:'this player')+'?',text:'They leave the table and cannot come back to it. If a game is running, the AI takes command of their faction.',ok:'Remove',warn:true,fn:()=>netSend({t:'kick',pid:+el.dataset.x})});return}
 if(a==='mpopt'){const k=el.dataset.k,v=el.dataset.v;netSend(k==='fog'?{t:'opt',fog:v==='true'}:{t:'opt',[k]:v});return}
 if(a==='mpstart'){netSend({t:'start'});AU.play('confirm');return}
 if(a==='mpready'){netSend({t:'ready',v:el.dataset.v==='1'});return}
 if(a==='mpchat'){sendChat($('#lchatin'));return}
 if(a==='mpenter'){if(G&&!G.demo&&NET.entered){show('game');renderUI();renderPlayers();renderChat()}return}
 if(a==='mptable'){renderLobby();return}
 if(a==='nethere'){showNetLost(false);if(NET.on&&!NET.ws){NET.state='lost';NET.retry=0;openWS()}return}
 if(a==='mpsit'){sitAt(el.dataset.x);return}
 if(a==='mpcode'){const v=(($('#mpcode')||{}).value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(!v){toast('Enter the room code',true);return}mpCodeV='';sitAt(v);return}
 if(a==='mpnew'){sitAt('new');return}
 if(a==='mplobby'){netSend({t:'lobby'});return}
 if(a==='mpleave'){dropRejoin();if(NET.on&&NET.room&&NET.room.dedicated){netSend({t:'leave'});NET.room=null;NET.pid=null;lchatOn=false;running=false;if(!G||!G.demo)startDemo();renderMPScreen(false)}else if(NET.on)leaveNet();return}
 if(a==='mpcopy'){copyInvite();return}
 if(a==='mpchatt'){lchatOn=!lchatOn;const l=$('.lobx');if(l)l.classList.toggle('chaton',lchatOn);if(lchatOn){const i=$('#lchatin');if(i&&!TOUCH)i.focus()}return}
 if(a==='mpaddr'){mpAddrOpen=true;renderMPScreen(false);const i=$('#mpaddr');if(i)i.focus();return}
 if(a==='mpretry'){NET.browseFail=false;renderMPScreen(false);return}
 if(a==='launch'){begin(choice);return}
 if(a==='tutnew'){tutForce=true;begin(choice);return}
 if(a==='again'){if(NET.on){leaveNet();return}begin(PK[G.human]);return}
 if(a==='command'){show('game');setSpeed(SET.speed||1);lastSpd=SET.speed||1;AU.play('start');banner(G.fac[H_()].name,DESC[PK[H_()]].lead);renderUI();return}
 if(a==='continue'){const l=latestSave();if(l)loadSave(l.id);return}
 if(a==='loadmenu'){openModal('saves','load');return}
 if(a==='savemenu'){openModal('saves','save');return}
 if(a==='settings'){openModal('settings');return}
 if(a==='leaders'){if(el.dataset.v)LBSIZE=el.dataset.v;LBDATA=null;lbFetch();openModal('leaders');return}if(a==='lbsize'){LBSIZE=el.dataset.v;drawModal();return}if(a==='lbsend'){lbSend();return}if(a==='lbskip'){LBSENT=lbGid();if(mstack.length&&mstack[mstack.length-1][0]==='lbred'){closeModal(true);return}const b=$('#lbsend');if(b)b.remove();return}if(a==='howto'){openModal('howto');return}if(a==='changes'){openModal('changes');return}
 if(a==='howtab'){howTab=el.dataset.k;drawModal();return}
 if(a==='mclose'){closeModal(true);return}
 if(a==='mback'){closeModal();return}
 if(a==='mok'){const f=mstack[mstack.length-1][1].fn;closeModal(true);f();return}
 if(a==='setv'){let v=el.dataset.v;v=v==='true'?true:v==='false'?false:isNaN(+v)?v:+v;SET[el.dataset.k]=v;applySettings();saveSettings();drawModal();if(el.dataset.k==='uiScale'){resize();terr.sig=''}return}
 if(a==='dosave'){if(writeSave(el.dataset.k)){toast('Game saved');AU.play('build');drawModal()}else toast('Could not save: browser storage is full or blocked',true);return}
 if(a==='doload'){loadSave(el.dataset.k);return}
 if(a==='dlsave'){const d=readSave(el.dataset.k);if(d)fileSave(d);return}
 if(a==='dlgame'){if(NET.on||!SIMG||SIMG.demo)return;fileSave(saveData());return}
 if(a==='loadfile'){pickSaveFile();return}
 if(a==='delsave'){const id=el.dataset.k;openModal('confirm',{title:'Delete this save?',text:'This cannot be undone.',ok:'Delete',warn:true,fn:()=>{try{localStorage.removeItem(SKEY(id))}catch(e){}openModal('saves',screen==='game'?'save':'load')}});return}
 if(a==='pausemenu'){openModal('pause');return}
 if(a==='resume'){setSpeed(lastSpd||SET.speed||1);AU.play('click');renderUI();return}
 if(a==='endask'){openModal('confirm',{title:'End the game now?',text:'Every faction is scored on the badge it holds right now.',ok:'End and score',warn:true,fn:()=>{if(NET.on){netSend({t:'end'});return}simRun(()=>endGame());rebuildView();running=false;showResults()}});return}
 if(a==='exitask'){if(NET.on){openModal('confirm',{title:'Leave this multiplayer game?',text:'The AI takes command of your faction. You can rejoin from the same browser while the game runs.',ok:'Leave',fn:()=>leaveNet()});return}openModal('confirm',{title:'Exit to the title screen?',text:'Your game is autosaved first, so you can continue it later.',ok:'Exit',fn:()=>{writeAuto();startDemo();renderTitle()}});return}
 if(!G||me<0)return;
 // game
 if(a==='speed'){const s=+el.dataset.s;if(NET.on&&s>0&&!NET.host&&!NET.paused){toast('Only the host changes the game speed',true);return}setSpeed(s);return}
 if(a==='view'){const v=el.dataset.v;panel=panel.k===v&&!el.closest('#win')?{k:'none'}:{k:v};renderUI();$('#winB').scrollTop=0;return}
 if(a==='wclose'){panel={k:'none'};renderUI();return}
 if(a==='nextarmy'){cycleArmy();return}
 if(a==='claim'){cmd({a:'claim',sid:+el.dataset.id},r=>{if(r.ok){AU.play('confirm');toast(r.msg||'Army sent');if(r.id)sel={k:'fleet',id:r.id,to:null}}else toast(r.why,true);renderUI()});return}
 if(a==='nexttog'){NEXTOPEN=!NEXTOPEN;renderNext();return}
 if(a==='fclaim'){const fl=selFleet();cmd({a:'claim',sid:+el.dataset.id},r=>{if(r.ok){AU.play('confirm');toast(r.msg||'Army sent')}else toast(r.why,true);renderUI()});sel=null;renderUI();return}
 if(a==='terr'){toggleTerr();return}
 if(a==='tutnext'){if(TUT)tutGo(TUT.i+1);return}if(a==='tutskip'){if(TUT)tutEnd(TUT.i===TSTEPS.length-1);return}if(a==='tutorial'){closeModal(true);tutStart();return}
 if(a==='fac'){const same=panel.k==='fac'&&panel.id===+el.dataset.id;panel={k:'fac',id:+el.dataset.id};HL=el.dataset.hl?{n:el.dataset.hl,t0:performance.now()}:null;if(!same||!HL)$('#winB').scrollTop=0;renderUI();return}
 if(a==='noop')return;
 if(a==='fcancel'){sel=null;renderUI();return}
 if(a==='fretarget'){if(sel)sel.to=null;renderUI();return}
 if(a==='fconfirm'){confirmMove();return}
 if(a==='home'){homeView();return}
 if(a==='fullscreen'){toggleFull();return}
 if(a==='mode'){mode=el.dataset.m;syncModes();AU.play('click');return}
 if(a==='zoom'){const z=+el.dataset.z;if(z===0)fitView();else{const v=viewBox();const[cx,cy]=toW((v.l+v.r)/2,(v.t+v.b)/2);focusOn(cx,cy,cam.z*(z>0?1.6:0.625))}return}
 if(a==='selfleet'){sel={k:'fleet',id:+el.dataset.id,to:null};const fl=G.fleets.find(f=>f.id===sel.id);AU.play('select');renderUI();if(fl)focusSys(fl.mv?fl.mv.to:fl.at);return}
 if(a==='goto'){const id=+el.dataset.id;if(id>=0){sel={k:'sys',id};renderUI();focusSys(id)}return}
 const done=(r,okMsg)=>{if(r.ok){AU.play(r.snd||'confirm');const m=r.msg||okMsg;if(m)toast(m)}else toast(r.why||'Not possible',true);renderUI()};
 const num=v=>v!=null&&/^-?\d+$/.test(v)?+v:v;const d=el.dataset;
 if(a==='act'){const lbl=el.querySelector('b')?el.querySelector('b').textContent:'Done';cmd({a:'act',n:d.n,x:num(d.x)},r=>done(r,lbl+': done'));return}
 if(a==='peace'){cmd({a:'peace',t:+d.x,dem:d.d},r=>done(r));return}
 if(a==='arms'){cmd({a:'arms',t:+d.x,e:+d.e},r=>done(r));return}
 if(a==='loan'){cmd({a:'loan',t:+d.x},r=>done(r));return}
 if(a==='build'){cmd({a:'build',id:+d.id,x:d.x},r=>done(r));return}
 if(a==='buildordu'){cmd({a:'build',id:'ordu',x:d.c},r=>done(r));return}
 if(a==='job'){cmd({a:'job',id:+d.id,x:d.x},r=>done(r));return}if(a==='calm'){cmd({a:'calm',id:+d.id},r=>done(r));return}
 if(a==='split'){cmd({a:'split',id:+d.id},r=>{if(r.ok&&r.id){sel={k:'fleet',id:r.id,to:null}}done(r)});return}
 if(a==='merge'){cmd({a:'merge',id:+d.id},r=>done(r));return}
 if(a==='stop'){cmd({a:'stop',id:+d.id},r=>done(r));return}
 if(a==='card'){const c=G.cards.find(k=>k.id===+d.id);if(c){cmd({a:'card',id:c.id,o:d.o===''?null:+d.o},r=>{if(!r.ok)toast(r.why,true);renderUI()});AU.play(c.kind==='info'?'close':'confirm');G.cards=G.cards.filter(k=>k!==c);renderCards()}return}
 renderUI()});
function syncModes(){document.querySelectorAll('#modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===mode)));terr.sig='';$('#miniT').innerHTML=mode==='eco'?'Output <span style="color:#4fa0ff">low</span> → <span style="color:#ff9a3a">high</span>':'Galaxy'}
/* ---------- keyboard ---------- */
document.addEventListener('keydown',e=>{AU.resume();if(e.target.closest&&e.target.closest('input,textarea'))return;const k=e.key;
 if(k==='F5'||k==='F9')e.preventDefault();
 if(modalOpen()){if(k==='Escape'){e.preventDefault();closeModal()}return}
 if(screen==='brief'&&(k==='Enter'||k===' ')){e.preventDefault();$('#brief [data-a=command]').click();return}
 if(screen!=='game'||!G||G.human<0){if(k==='Escape'&&screen==='setup'){$('#setup [data-a=totitle]').click()}return}
 keys.add(k.toLowerCase());
 if(k==='Enter'&&NET.on&&!(selFleet()&&sel.to!=null)){e.preventDefault();openChat();return}
 if(k===' '){e.preventDefault();if(NET.on)setSpeed(gamePaused()?(lastSpd||1):0);else if(G.speed){lastSpd=G.speed;setSpeed(0)}else setSpeed(lastSpd||1);AU.play('click')}
 else if(k==='1'||k==='2'||k==='3'){if(NET.on&&!NET.host){toast('Only the host changes the game speed',true);return}lastSpd=+k;setSpeed(+k);AU.play('click')}
 else if(k==='Escape'){if(selFleet()&&sel.to!=null){sel.to=null}else if(sel){sel=null}else if(panel.k!=='none'){panel={k:'none'}}else{openModal('pause');return}renderUI()}
 else if(k==='Enter'){if(selFleet()&&sel.to!=null)confirmMove()}
 else if(k==='Tab'){e.preventDefault();cycleArmy()}
 else if(k==='h'||k==='H'){homeView()}else if(k==='t'||k==='T'){toggleTerr()}else if(k==='f'||k==='F'){fitView()}
 else if(k==='q'||k==='Q'||k==='r'||k==='R'){panel=panel.k==='realm'?{k:'none'}:{k:'realm'};renderUI();AU.play('click')}else if(k==='e'||k==='E'){panel=panel.k==='diplo'||panel.k==='fac'?{k:'none'}:{k:'diplo'};renderUI();AU.play('click')}else if(k==='g'||k==='G'){panel=panel.k==='goals'?{k:'none'}:{k:'goals'};renderUI();AU.play('click')}else if(k==='l'||k==='L'){panel=panel.k==='log'?{k:'none'}:{k:'log'};renderUI();AU.play('click')}
 else if(k==='m'||k==='M'){mode=mode==='pol'?'eco':'pol';syncModes();AU.play('click')}
 else if(k==='+'||k==='='){$('#tools [data-z="1"]').click()}else if(k==='-'||k==='_'){$('#tools [data-z="-1"]').click()}
 else if(k==='F5'){if(NET.on){if(NET.host){netSend({t:'save'})}else toast('Only the host can save a multiplayer game',true)}else if(writeSave('quick')){toast('Quick saved');AU.play('build')}}else if(k==='F9'){if(NET.on)toast('Loading is done from the lobby in multiplayer',true);else if(readSave('quick'))loadSave('quick');else toast('No quick save yet',true)}});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
/* ---------- game start ---------- */
let tutForce=false;
function begin(k){const seed=(Date.now()%100000)+1;newGame(seed,k,sizeChoice,{fog:SET.fog!==false});refresh();economySec();G.speed=0;useSim(G);sel=null;hover=null;panel={k:'none'};endArm=0;acc=0;lastPhase=1;lastEvN=G.evn||0;seenCards=new Set();histT=0;autoT=0;mode='pol';syncModes();terr.sig='';
 enterGame();homeView(true);AU.play('start');if(tutForce||(!tutSeen()&&!/#autotest/.test(location.hash))){tutForce=false;tutStart()}else banner(G.fac[H_()].name,'Paused. Press Resume when you are ready.');renderUI()}
// Buttons you should press use your colour, except a red one (Dexar): red reads as "can't afford" or danger,
// so red factions get a light tint of their colour instead.
function actColor(hex){const n=parseInt(hex.slice(1),16),r=(n>>16)/255,g=((n>>8)&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),d=mx-Math.min(r,g,b);if(!d)return hex;let h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;return(h<15||h>320)&&d>0.4?tint(hex,0.62):hex}
function throneFall(){const F=G.thrFall||{},B=G.fac[F.by];if(!B)return;const fromSol=F.prev===SOL;
 AU.play('throne');banner(fromSol?'The Throne has fallen':'The Throne changes hands','The Throneworld falls to '+B.name+'.'+(fromSol?' Solaris loses all Legitimacy.':'')+(F.by===RAV?' The Ravagers’ Dread is full.':''),'throne')}
function enterGame(){lastThr=G.thrN||0;const f=G.fac[G.human];document.documentElement.style.setProperty('--me',f.color);document.documentElement.style.setProperty('--act',actColor(f.color));$('#meEmb').innerHTML=EMB[f.key].replace(/C/g,f.color);$('#meName').textContent=f.name;$('#meType').textContent=PDEF[G.human].type;running=true;show('game');resize();terrUpdate(true);renderUI();renderPlayers();layoutVars()}
let running=false;
// language switching reloads the page, so it is locked only while a real game is open (not the title-screen demo)
function langLocked(){return running&&G&&!G.demo}
/* ---------- events to sound ---------- */
function eventSounds(){const me=H_();let snd=null,msg=null,bad=false;for(const e of G.ev){if(!e.n||e.n<=lastEvN)continue;if(e.k==='phase')continue;const mine=e.who.includes(me);if(!mine&&e.k!=='crit')continue;
  if(e.k==='good'){snd=/captures|joins|swears|Union|outpost|founded/i.test(e.txt)?'capture':(snd||'good');msg=e.txt}else if(e.k==='bad'||e.k==='crit'){snd='bad';msg=e.txt;bad=true}else if(e.k==='war'&&!snd)snd='battle'}
 lastEvN=G.evn||lastEvN;if(snd)AU.play(snd);if(msg&&snd!=='battle')toast(msg,false);
 for(const c of G.cards)if(!seenCards.has(c.id)){seenCards.add(c.id);if(quietCard(c)){const w=G.war[key(c.from,c.to)],k=c.from+':'+(w?w.t0:0);if(!seenPeace.has(k)){seenPeace.add(k);toast(G.fac[c.from].name+' offers peace. See At war at the top.')}}else if(c.kind!=='info'||c.title!=='Quick start')AU.play('card')}}
const seenPeace=new Set();
function saveOnLeave(){if(SET.autosave&&running&&screen==='game'&&SIMG&&!SIMG.over&&!SIMG.demo&&!NET.on)writeAuto()}
addEventListener('pagehide',saveOnLeave);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveOnLeave()});let redAsked='';
function redCheck(){if(!G||G.demo||screen!=='game'||G.over||!lbOk())return;const k=lbGid();if(redAsked===k||modalOpen())return;redAsked=k;openModal('lbred')}
/* ---------- loop ---------- */
function frame(ts){try{frameBody(ts)}catch(err){console.error(err)}requestAnimationFrame(frame)}
function frameBody(ts){const dt=Math.min(0.25,last?(ts-last)/1000:0);last=ts;
 if(NET.on&&G&&!G.demo){if(screen==='game'&&!G.over&&!gamePaused()){const lim=NET.snapT?(performance.now()-NET.snapT)/1000*Math.max(1,G.speed)+0.5:0;if(lim<3)G.t+=dt*G.speed}
  if(running&&G&&screen==='game'){eventSounds();redCheck();if((G.thrN||0)!==lastThr){lastThr=G.thrN||0;throneFall()}if(G.phase!==lastPhase){lastPhase=G.phase;AU.play('phase');banner(['','','Phase II · The Contest','Phase III · The Reckoning'][G.phase],G.phase===2?'Every faction gains a tech level. Dexar’s Rising is judged.':'Capital defences halve. Reach Gold to win, or end the game while you are ahead.')}}}
 else if(G&&G.demo&&screen!=='game'){acc+=dt*1.5;let n=0;while(acc>=0.1&&n<40){step(0.1);acc-=0.1;n++}if(G.over||G.t>840)startDemo();cam.x+=Math.sin(ts/9000)*0.15;cam.y+=Math.cos(ts/11000)*0.1}
 else if(running&&SIMG&&!SIMG.over&&screen==='game'&&!modalOpen()&&SIMG.speed>0){acc+=dt*SIMG.speed;let n=0;G=SIMG;while(acc>=0.1&&n<80){step(0.1);acc-=0.1;n++}
  if(VIEW||SIMG.fog){if(!VIEW||performance.now()-viewT>=90||SIMG.over)rebuildView();else G=VIEW}if(G!==SIMG)G.t=SIMG.t+acc;
  autoT+=dt*SIMG.speed;if(SET.autosave&&autoT>=54){autoT=0;writeAuto()}
  eventSounds();redCheck();
  if((G.thrN||0)!==lastThr){lastThr=G.thrN||0;throneFall()}if(G.phase!==lastPhase){lastPhase=G.phase;AU.play('phase');banner(['','','Phase II · The Contest','Phase III · The Reckoning'][G.phase],G.phase===2?'Every faction gains a tech level. Dexar’s Rising is judged.':'Capital defences halve. Reach Gold to win, or end the game while you are ahead.')}
  if(G.over){running=false;setTimeout(showResults,1200)}}
 if(running&&G&&G.over&&screen==='game'&&!G.demo){running=false;setTimeout(showResults,1200)}
 // keyboard and edge panning
 if(screen==='game'&&!modalOpen()&&G){const sp=900*dt/cam.z;let mx=0,my=0;if(keys.has('w')||keys.has('arrowup'))my-=1;if(keys.has('s')||keys.has('arrowdown'))my+=1;if(keys.has('a')||keys.has('arrowleft'))mx-=1;if(keys.has('arrowright'))mx+=1;if(keys.has('d'))mx+=1;
  if(SET.edge&&mouse.in&&!drag&&document.hasFocus()){const m=6;if(mouse.x<=m)mx-=1;if(mouse.x>=W-m)mx+=1;if(mouse.y<=m)my-=1;if(mouse.y>=H-m)my+=1}
  if(mx||my){camGo=null;cam.x+=mx*sp;cam.y+=my*sp}
  if((mx||my||camGo)&&hover){hover=null;$('#tip').classList.add('hidden')}}
 if(G)draw();
 uiT+=dt;if(uiT>0.25&&screen==='game'&&!uiHold&&G&&G.human>=0){uiT=0;renderUI();layoutVars();if(NET.on){renderPlayers();if(!chatOpen)renderChat()}}
 miniT2+=dt;if(miniT2>0.2&&screen==='game'){miniT2=0;drawMini()}}
/* ---------- boot ---------- */
addEventListener('resize',()=>{resize();if(screen==='title')fitView(true,{l:W*(H<=500?0.5:0.34),r:W-20,t:20,b:H-20})});
loadSettings();resize();startDemo();renderTitle();syncModes();requestAnimationFrame(frame);
{const t=/^#t=([0-9a-z]{4,16})$/i.exec(location.hash);if(t){NET.invite=t[1];try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}}
const RJ=NET.invite?null:getRejoin();
detectApp().then(()=>{if(NET.invite&&NET.app&&NET.app.dedicated&&screen==='title'){renderMPScreen(false);return}NET.invite=null;
 if(RJ&&screen==='title'){const here=RJ.a===srvHost()&&NET.app;if(here&&NET.app.dedicated){NET.invite=RJ.t||null;if(NET.invite){renderMPScreen(false);return}}
  else if(here&&RJ.c){renderMPScreen(false);mpHost();return}
  else{renderMPScreen(false);NET.browseFail=false;netConnect(RJ.a);NET.table=RJ.t||null;return}}if(screen==='title')renderTitle();if(screen==='mp')renderMPScreen(false)});
{const ci=$('#chatin');ci.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();sendChat(ci);closeChat()}else if(e.key==='Escape'){e.preventDefault();closeChat()}});ci.addEventListener('blur',()=>setTimeout(()=>{if(chatOpen&&document.activeElement!==ci)closeChat()},150))}
if(location.hash==='#autotest')window.__gc={AU,i18nMiss:I18N_MISS,scanAll(){const seen=new Set();const go=v=>{if(typeof v==='string'){if(/[a-z]{2}/.test(v))trHTML(v.includes('<')?v:'<i>'+v+'</i>')}else if(v&&typeof v==='object'&&!seen.has(v)){seen.add(v);for(const k in v)go(v[k])}};go([TSTEPS,DESC,ACT,CRISES,PDEF,REG0,ARCH]);for(const k of PK)for(const z of ['classic','large','vast']){const I=sizeInfo(z);go(tierText(k,I.c,I.n))}},get G(){return G},get S(){return SIMG},step:dt=>{simRun(()=>step(dt));rebuildView()},cmd,NET,renderUI,showResults,act,begin,toS:(x,y)=>toS(x,y),tut:()=>tutStart(),tutGo:i=>tutGo(i),tutTitles:()=>TSTEPS.map(s=>{try{return s.t()}catch(e){return ""}}),tutArmy:()=>tutArmy(),tutState:()=>TUT&&{i:TUT.i,ph:TUT.ph,d:TUT.d,target:tutTarget()},get tutStep(){return TUT?TUT.i:-1},terrBench(){let t0=performance.now();terrMap=null;terrSig='';terrLayer();const base=performance.now()-t0;t0=performance.now();for(let i=0;i<5;i++){terrSig='';terrLayer()}return[base,(performance.now()-t0)/5,terrC.width,terrC.height]},get cam(){return cam},set sizeChoice(k){sizeChoice=k},get screen(){return screen},writeSave,loadSave,endGame,get hits(){return hits},get sel(){return sel},get touch(){return TOUCH}};
