/* ================= HUD: glass instrument panels ================= */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const TIERN=['No medal','Blue','Purple','Gold','Red'],TIERC=['#5d7790','#4f8dff','#b072ff','#ffcf4a','#ff4d5e'];
const ADESC={warlord:'Aggressive; preys on the weak',merchant:'Rich and peaceful; easily made dependent',loyalist:'Devoted to the throne',reformist:'Favours Dexar; distrusts the throne',zealot:'Hates factions with high Infamy',nomad:'Raiders of the Outer Expanse',free:'An independent system'};
const DESC={
 sol:{lead:'The last emperor. Weak, decayed, but the throne still commands respect.',how:['Start Edict I at once to end Imperial Decay','Grow slowly: your output is cut and ships cost 25% more','Keep Legitimacy at 40+ to grant titles and win subjects','Every capture costs you 50% more Infamy'],stars:5,stats:{eco:1,mil:1,tech:0,land:4}},
 kor:{lead:'A rich commonwealth that conquers with contracts, not fleets.',how:['Upgrade colonies: your economy is the strongest','Sign Trade Charters and extend Credit Lines','At 50 Dependence, invite cliques into the Union','From Phase II, integrate members at 80 Dependence'],stars:2,stats:{eco:4,mil:3,tech:2,land:2}},
 dex:{lead:'A revolution with elite fleets that claims it is the true empire.',how:['Found outposts on the empty Rim Frontier fast','Hold your capital and enough systems at 5:00 to bank Blue','Incite uprisings and demand Recognition','Take Sagittarius A* when Solaris is weak'],stars:3,stats:{eco:3,mil:2,tech:4,land:1}},
 rav:{lead:'Nomads beyond the borders. Strike where others are weak.',how:['Win small fights; avoid battles above about 22 ships','Plunder enemy systems for credits and Dread','Break each Nomad Clan’s warband, then hold the oath with the Ordu','Stay a top-2 military'],stars:3,stats:{eco:1,mil:4,tech:2,land:1}}};
const EMB={sol:'<circle cx="20" cy="20" r="7.5" fill="C"/><g stroke="C" stroke-width="2.2" stroke-linecap="round"><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5L32 32M32 8l-3.5 3.5M11.5 28.5L8 32"/></g>',kor:'<path d="M20 4l14 8v16l-14 8-14-8V12z" fill="none" stroke="C" stroke-width="2.6"/><circle cx="20" cy="20" r="5.5" fill="C"/>',dex:'<path d="M20 4l5 11h-3v8h6l-8 13-8-13h6v-8h-3z" fill="C"/>',rav:'<path d="M31 9a14 14 0 1 0 0 22a11 11 0 1 1 0-22z" fill="C"/><path d="M27 16l6-2-3 6z" fill="C"/>'};
const emb=(k,c,s)=>`<svg class="em" viewBox="0 0 40 40" width="${s||32}" height="${s||32}" style="--c:${c}">${EMB[k].replace(/C/g,c)}</svg>`;
const ICR=`<svg class="ic" viewBox="0 0 12 12"><path d="M6 .8l4.5 2.6v5.2L6 11.2 1.5 8.6V3.4z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="6" cy="6" r="1.6" fill="currentColor"/></svg>`;
const ICI=`<svg class="ic" viewBox="0 0 12 12"><path d="M6 1l4.5 5L6 11 1.5 6z" fill="currentColor"/></svg>`;
function badge(t,s){s=s||28;const c=TIERC[t];const glow=t?`filter:drop-shadow(0 0 6px ${c})`:'';if(t===1)return`<svg width="${s}" height="${s}" viewBox="0 0 32 32" style="${glow}"><path d="M16 2l12 4v9c0 8-5.5 13-12 15C9.5 28 4 23 4 15V6z" fill="${c}"/><path d="M16 6l8 3v6c0 5.5-3.6 9-8 10.6" fill="#fff" opacity=".25"/></svg>`;
 if(t===2)return`<svg width="${s}" height="${s}" viewBox="0 0 32 32" style="${glow}"><path d="M16 2l4.2 8.6 9.4 1.4-6.8 6.6 1.6 9.4L16 23.6 7.6 28l1.6-9.4L2.4 12l9.4-1.4z" fill="${c}"/></svg>`;
 if(t===3)return`<svg width="${s}" height="${s}" viewBox="0 0 32 32" style="${glow}"><path d="M3 10l7 6 6-11 6 11 7-6-3 16H6z" fill="${c}"/><rect x="6" y="26" width="20" height="3" fill="${c}"/></svg>`;
 if(t===4)return`<svg width="${s}" height="${s}" viewBox="0 0 32 32" style="${glow}"><circle cx="16" cy="16" r="13" fill="none" stroke="${c}" stroke-width="2.5"/><path d="M16 6l2.9 6.4 7 .7-5.2 4.7 1.5 6.9L16 21.2l-6.2 3.5 1.5-6.9-5.2-4.7 7-.7z" fill="${c}"/></svg>`;
 return`<svg width="${s}" height="${s}" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="4 3"/></svg>`}
let uiHold=false;const setH=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h}};
let panel={k:'none'},endArm=0,toastTimer=0,lastEvN=0;
function selFleet(){if(!G||!sel||sel.k!=='fleet')return null;const fl=G.fleets.find(f=>f.id===sel.id);return fl&&fl.own===H_()?fl:null}
function eta(fl,sid){const from=fl.mv?fl.mv.to:fl.at;let p=[];if(from!==sid){p=bfs(from,sid);if(!p)return null}const jt=jumpTime(fl);let t=p.length*jt;let j=p.length;if(fl.mv){t+=Math.max(0,fl.mv.t0+fl.mv.dur-G.t);j++}return{j,t,p,from}}
function comp(fl){const p=[];if(fl.n.F>0.01)p.push(FLAG[G.fac[fl.own].key]?FLAG[G.fac[fl.own].key].name:'Flagship');for(const c of['N','L','S'])if(fl.n[c]>0.05)p.push(Math.ceil(fl.n[c])+' '+SHIP[c].name);return p.join(' · ')||'Empty'}
function forecast(fl,sid){const s=G.sys[sid];const units=[];const clone=u=>({own:u.own,n:Object.assign({},u.n),sid:u.sid,sbu:u.sbu,dis:0});for(const u of unitsAt(sid))units.push(clone(u));if(s.sb>0&&s.sbF>0&&s.owner>=0&&!units.some(u=>u.sbu))units.push({sbu:true,own:s.owner,sid,n:{B:s.sbF},dis:0});
 const me=clone(fl);units.push(me);if(!hostilePairs(units))return s.owner>=0&&atWar(s.owner,fl.own)?{t:'Undefended',c:'var(--good)'}:null;const st0=strF(me);const en0=units.filter(u=>atWar(u.own,fl.own)).reduce((a,u)=>a+tot(u),0);
 for(let k=0;k<120&&hostilePairs(units.filter(u=>tot(u)>0.01));k++)fightStep(units.filter(u=>tot(u)>0.01),{crown:s.crown,el:k,owner:s.owner});
 const loss=1-strF(me)/Math.max(1,st0);const en1=units.filter(u=>atWar(u.own,fl.own)).reduce((a,u)=>a+tot(u),0);const enLoss=1-en1/Math.max(0.01,en0);
 if(tot(me)>0.01&&en1<0.02)return loss<0.25?{t:'Decisive victory',c:'var(--good)'}:loss<0.5?{t:'Victory',c:'var(--good)'}:{t:'Costly victory',c:'var(--warn)'};return enLoss>=0.25?{t:'Defeat',c:'var(--bad)'}:{t:'Rout',c:'var(--bad)'}}
function toast(t,bad){const e=$('#toast');e.textContent=t;e.className='show'+(bad?' bad':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),2600);if(bad)AU.play('error')}
function banner(a,b,war){const e=$('#banner');e.classList.toggle('war',war===true);e.classList.toggle('throne',war==='throne');e.querySelector('b').textContent=a;e.querySelector('span').textContent=b||'';e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
/* ---------- top bar ---------- */
/* ---------- left: directives, ambition, rivals ---------- */
/* ---------- right: tabs + content ---------- */
function actBtn(label,sub,r,da,extra){const ok=r&&r.ok;let em='';if(r&&r.score!=null&&r.why&&!ok)em=`<em class="no">${r.score}</em>`;else if(r&&r.score!=null)em=`<em class="${ok?'ok':'no'}">${r.score>0&&da!=='plunder'?'+':''}${r.score}</em>`;else if(r&&r.cost)em=`<em>${esc(r.cost)}</em>`;
 if(!em&&!ok)em='<em class="lock">✕</em>';
 return`<button class="act" ${ok?'':'disabled'} data-a="${da}" ${extra||''}${tipA(label,sub,!ok&&r&&r.why?r.why:'')}><span><b>${esc(label)}</b></span>${em}</button>`}
const tipA=(t,d,w)=>(t?` data-tt="${esc(t)}"`:'')+(d?` data-td="${esc(d)}"`:'')+(w?` data-tw="${esc(w)}"`:'');
function Acts(){const L=[],Off=[];return{add(label,sub,r,da,extra){(r&&r.ok?L:Off).push(actBtn(label,sub,r,da,extra))},raw(h){L.push(h)},get n(){return L.length+Off.length},get ok(){return L.length},html(empty,fold){const on=fold?L:L.concat(Off);let h=on.length?'<div class="acts">'+on.join('')+'</div>':`<div class="sub">${empty||'Nothing here.'}</div>`;if(fold&&Off.length)h+=`<details class="more"><summary>${Off.length} not available now</summary><div class="acts">${Off.join('')}</div></details>`;return h}}}
function devGain(s,i){if(s.dev>=devMax(s))return 0;const m=(s.hub?1.25:1)*(i===SOL?(G.fac[SOL].edicts<1?0.5:0.85):1)*(i===DEX&&G.phase===1?1.5:1);return(DEV_OUT[s.dev+1]-DEV_OUT[s.dev])*m}
function realmPanel(){const me=H_(),f=G.fac[me];const cap=adminCap(me),use=ownList(me).length;const net=f.inc-(f._paid||0)-f.upk;
 let h=`<div class="facts"><span${tipA('Net income','Income '+Math.round(f.inc)+' minus upkeep '+Math.round(f.upk)+' a year')}><b style="color:${net<0?'var(--bad)':'var(--good)'}">${net>=0?'+':''}${Math.round(net)}</b> net /yr</span><span${tipA('Systems','Systems you hold / how many you can run without penalty')}><b style="color:${use>cap?'var(--bad)':'inherit'}">${use}/${cap}</b> systems</span><span${tipA('Infamy','Rises with every capture. At 30, nearby factions form a coalition against you.')}><b style="color:${f.infamy>=25?'var(--bad)':'inherit'}">${Math.round(f.infamy)}/30</b> infamy</span><span${tipA('Force limit','Army strength / force limit. Strength above the limit costs 3× upkeep. Grows with the development of your systems.')}><b style="color:${f.mil>(f.fl||0)?'var(--bad)':'inherit'}">${fmtN(f.mil)}/${fmtN(f.fl||forceLimit(me))}</b> army</span></div>`;
 if(use>cap)h+=`<div class="hint bad">You hold more systems than your admin capacity (${cap}). Each extra system costs 4% of all output.</div>`;
 let up='';const pb=s=>s.dev>=devMax(s)?1e9:DEV_COST[s.dev+1]/Math.max(0.1,devGain(s,me));const mine=ownList(me).map(i=>G.sys[i]).sort((a,b)=>pb(a)-pb(b)||a.name.localeCompare(b.name));
 const ups=[];for(const s of mine){if(s.job){const left=Math.ceil(s.job.end-G.t);ups.push(`<button class="act" data-a="goto" data-id="${s.id}"><span><b>${esc(s.name)} · building</b></span><em class="busy">${left} s</em></button>`);continue}
  if(s.dev>=devMax(s))continue;const r=buildJob(me,s.id,'dev');const g=devGain(s,me);ups.push(actBtn(s.name+' '+s.dev+(s.dev<devMax(s)?' → '+(s.dev+1):''),s.dev>=devMax(s)?'Maximum level':'+'+(Math.round(g*10)/10)+' credits a year'+(r.cost?' · pays back in '+Math.ceil(parseInt(r.cost)/Math.max(0.1,g))+' yrs':''),r,'job" data-id="'+s.id+'" data-x="dev'))}
 up='<div class="sect"'+tipA('Upgrade colonies','Sorted by how fast each upgrade pays for itself')+'>Upgrade colonies</div>'+(ups.length?'<div class="acts">'+ups.slice(0,3).join('')+'</div>'+(ups.length>3?`<details class="more"><summary>${ups.length-3} more</summary><div class="acts">${ups.slice(3).join('')}</div></details>`:''):'<div class="sub">All colonies at maximum.</div>');
 let ah='<div class="sect">Armies</div><div class="flist">';const arm=G.fleets.filter(x=>x.own===me);if(!arm.length)ah+='<div class="sub">No armies. Build ships at a shipyard.</div>';for(const fl of arm){ah+=`<button class="frow" data-a="selfleet" data-id="${fl.id}"${tipA('Army',comp(fl))}><span class="dot" style="background:${f.color}"></span><span><b>${fl.mv?'→ '+esc(G.sys[(fl.path.length?fl.path[fl.path.length-1]:fl.mv.to)].name):esc(G.sys[fl.at].name)}</b>${G.battle[fl.at]&&!fl.mv?' <span style="color:var(--bad)">· battle</span>':''}</span><span class="num">${Math.round(strF(fl))}</span></button>`}ah+='</div>';
 const A=Acts();
 if(me===SOL){const r=act(me,'edict',null,true);A.add(['Edict I: Administration','Edict II: Fleet Reform','Edict III: Industrial Renewal','All edicts complete'][f.edicts]+(f.job&&f.job.k==='edict'?' (in progress)':''),['Ends Imperial Decay (output ×0.5 → ×0.85). −4 Legitimacy','+1 tech level. −4 Legitimacy','Cheaper colony upgrades; Crown Worlds +1 level','—'][f.edicts],r,'act" data-n="edict')}
 if(me===DEX)A.add('Manifesto','+5 Legitimacy; Neutral cliques warm to you',act(me,'manifesto',null,true),'act" data-n="manifesto');
 if(me===KOR||me===RAV){for(const s of['L','N','R'])A.add(({L:'Back the Throne',N:'Stay neutral in the Claim',R:'Recognise Dexar'})[s]+(f.stance===s?' (current)':''),'Your stance on who should rule',f.stance===s?{ok:false,why:'Already your stance'}:act(me,'stance',s,true),'act" data-n="stance" data-x="'+s)}
 if(me===RAV){for(const c of['L','N','S'])A.add('Ordu: build '+SHIP[c].name,c==='L'?'The Ordu is your shipyard':'Queue '+f.oq.length,buildShip(me,'ordu',c),'buildordu" data-c="'+c)}
 if(A.n)h+='<div class="sect">'+esc(f.name)+'</div>'+A.html('',true);
 return h+up+ah}
function advisor(){const me=H_(),f=G.fac[me];const out=[];const cl=G.fac.filter(c=>c.kind==='clique'&&c.alive);const mine=ownList(me).map(i=>G.sys[i]);
 const item=(sc,txt,sub,btn,attrs)=>out.push([sc,`<button class="act do" ${attrs}${tipA(txt,sub)}><span><b>${esc(txt)}</b></span><em class="go">${esc(btn)}</em></button>`]);
 const go=(sc,txt,sub,sid)=>item(sc,txt,sub,'Show',`data-a="goto" data-id="${sid}"`);
 const dip=(sc,txt,sub,id,n)=>item(sc,txt,sub,'Open',`data-a="fac" data-id="${id}" data-hl="${n}"`);
 for(const s of mine)if(s.def!=null&&G.t-s.siegeT<3&&s.siegeBy!=null)go(500+(s.cap?100:0),'Defend '+s.name,'Under siege by the '+fname(s.siegeBy),s.id);
 // warn while an enemy army is still on its way, not only once the siege has started (blind playtest, 2026-11-25)
 for(const e of G.fleets){if(e.own===me||!atWar(e.own,me)||!e.mv)continue;const t=G.sys[e.mv.to];if(!t||t.owner!==me)continue;const held=(G._at[t.id]||[]).some(x=>x.own===me);
  if(!held){go(450+(t.cap?100:0),'Enemy heading to '+t.name,'The '+fname(e.own)+' army ('+Math.round(strF(e))+') will take it if nothing defends it',t.id);
   const k=e.id+':'+t.id;if(!WARNED||WARNED.g!==G){WARNED=new Set();WARNED.g=G}if(!WARNED.has(k)){WARNED.add(k);toast('Enemy army heading to '+t.name,true)}}}
 if(f.unpaid)item(320,'Upkeep unpaid','Your ships fight 10% weaker. Upgrade colonies or build fewer ships.','Realm','data-a="view" data-v="realm"');
 const dv=mine.filter(s=>!s.job&&s.dev<devMax(s)&&s.occ<=G.t).map(s=>({s,r:buildJob(me,s.id,'dev'),g:devGain(s,me)})).filter(x=>x.r.ok).sort((a,b)=>parseInt(a.r.cost)/a.g-parseInt(b.r.cost)/b.g)[0];
 if(dv)item(110,'Upgrade '+dv.s.name+' to level '+(dv.s.dev+1),'+'+Math.round(dv.g*10)/10+'/yr for '+dv.r.cost+' · best payback','Upgrade',`data-a="job" data-id="${dv.s.id}" data-x="dev"`);
 if(me===SOL){if(f.edicts<3&&!(f.job&&f.job.k==='edict')){const r=act(me,'edict',null,true);if(r.ok)item(f.edicts<1?260:90,['Start Edict I','Start Edict II','Start Edict III'][f.edicts],['Ends Imperial Decay','+1 tech level','Cheaper colony upgrades'][f.edicts],'Do it','data-a="act" data-n="edict"')}
  for(const c of cl){const r=act(me,'title',c.id,true);if(r.ok)dip(50+r.score,'Grant the '+c.name+' a title','They would accept now',c.id,'title')}}
 if(me===KOR){for(const c of cl){if(act(me,'invite',c.id,true).ok)dip(200,'The '+c.name+' can join the Union','Dependence '+Math.floor(c.dep),c.id,'invite');else if(act(me,'integ',c.id,true).ok)dip(180,'The '+c.name+' can be integrated','Their systems become yours',c.id,'integ');else if(act(me,'charter',c.id,true).ok&&c.arch==='merchant')dip(60,'Offer a charter to the '+c.name,'Merchants grow dependent fast',c.id,'charter')}}
 if(me===DEX){for(const s of G.sys){if(s.owner<0&&!s.outpost&&ownList(me).some(x=>G.sys[x].adj.includes(s.id))){const here=(G._at[s.id]||[]).some(x=>x.own===me&&!x.mv);if(here)item(160,'Found an outpost at '+s.name,'Your army is there','Do it',`data-a="act" data-n="outpost" data-x="${s.id}"`);else if(G.fleets.some(x=>x.own===me))item(100,'Claim '+s.name,'Your nearest army goes and founds an outpost','Send army',`data-a="claim" data-id="${s.id}"`);else go(100,'Claim '+s.name,'Build an army first',s.id)}}
  const rm=act(me,'manifesto',null,true);if(rm.ok&&f.inf>=60)item(70,'Issue the Manifesto','+5 Legitimacy','Do it','data-a="act" data-n="manifesto"')}
 if(me===RAV){for(const c of cl.filter(c=>c.arch==='nomad'&&!c.sworn))go(c.chal>G.t||c.overlord===RAV?300:90,'Unify the '+c.name,c.chal>G.t?'Warband broken: bring the Ordu there now':c.overlord===RAV?'Your subject: bring the Ordu there for their oath':'Break their warband, then hold the Ordu there',c.cap)}
 const yard=mine.filter(s=>s.yard&&s.q.length<2&&s.occ<=G.t).sort((a,b)=>b.cap-a.cap)[0];
 if(me!==RAV&&yard&&f.cr>=300&&!f.unpaid&&!dv)item(65,'Build ships at '+yard.name,'Credits are piling up','Show',`data-a="goto" data-id="${yard.id}"`);
 out.sort((a,b)=>b[0]-a[0]);return out}
// Do next keeps three fixed slots. A suggestion stays in its slot while it is still valid, so clicking one never
// reshuffles the others (owner: a click changes only what was clicked). A freed slot takes the best new
// suggestion; an urgent one (score 300+) may replace the least important in place.
let NEXT=[null,null,null],WARNED=null;
function nextSlots(){const c=advisor(),key=x=>(x[1].match(/data-a="[^"]*"(?: data-(?:id|x|n|v|hl)="[^"]*")*/)||[x[1]])[0];if(NEXT.g!==G){NEXT=[null,null,null];NEXT.g=G}const by=new Map(c.map(x=>[key(x),x]));
 NEXT=Object.assign(NEXT.map(k=>k&&by.has(k)?k:null),{g:G});const shown=new Set(NEXT.filter(Boolean));
 for(const x of c){const k=key(x);if(shown.has(k))continue;const free=NEXT.indexOf(null);if(free>=0){NEXT[free]=k;shown.add(k);continue}
  if(x[0]>=300){let lo=-1,ls=1e9;NEXT.forEach((q,i)=>{const sc=by.get(q)[0];if(sc<ls){ls=sc;lo=i}});if(ls<300){shown.delete(NEXT[lo]);NEXT[lo]=k;shown.add(k)}}}
 if(!NEXT.some(Boolean))return'<div class="sub nslot">Nothing urgent. Save up for the next upgrade, or pick a target for your army.</div><div class="act nslot empty"></div><div class="act nslot empty"></div>';
 return NEXT.map(k=>k?by.get(k)[1]:'<div class="act empty"></div>').join('')}
function fleetPanel(fl){const me=H_(),mine=fl.own===me;const f=G.fac[fl.own];let h=`<div class="head"><span class="dot" style="background:${f.color};color:${f.color}"></span><div><h2>${esc(mine?'Your army':f.name+' army')}</h2><div class="sub">${fl.mv?'Moving to '+esc(G.sys[fl.mv.to].name)+(fl.path.length?', then '+fl.path.length+' more':''):'At '+esc(G.sys[fl.at].name)}${!fl.mv&&G.battle[fl.at]?' · in battle':''}${fl.dis?' · retreating':''}</div></div></div>`;
 if(mine)h+=TOUCH?`<div class="hint"><b>Tap</b> a system twice to move there.</div>`:`<div class="hint"><b>Right-click</b> a system to move there.</div>`;
 h+=`<div class="comp"><div><b>${fl.n.F>0.01?1:0}</b><span>Flagship</span></div><div><b>${Math.ceil(fl.n.N-0.05)}</b><span>Line</span></div><div><b>${Math.ceil(fl.n.L-0.05)}</b><span>Light</span></div><div><b>${Math.ceil(fl.n.S-0.05)}</b><span>Siege</span></div></div><div class="kv"><div><span>Strength</span><b>${Math.round(strF(fl))}</b></div><div><span>Siege rate</span><b>${siegeOf(fl).toFixed(1)}/s</b></div><div><span>Per jump</span><b>${jumpTime(fl).toFixed(1)} s</b></div></div>`;
 if(!mine)return h;
 const A=Acts();const s=G.sys[fl.mv?fl.mv.to:fl.at];
 A.add('Found an outpost here','Claims an unclaimed system',fl.mv?{ok:false,why:'Army is moving'}:act(me,'outpost',s.id,true),'act" data-n="outpost" data-x="'+s.id);
 if(me===RAV){A.add('Plunder this system','Takes 5 s; costs the system 1 level',act(me,'plunder',fl.id,true),'act" data-n="plunder" data-x="'+fl.id);if(fl.n.F>0.01){const c=G.fac.find(c=>c.arch==='nomad'&&c.alive&&!c.sworn&&c.cap===fl.at);A.add('Begin a clan oath here','The Ordu must hold at a clan capital for 1 year',c?act(me,'oath',c.id,true):{ok:false,why:'Not at an unsworn clan capital'},'act" data-n="oath" data-x="'+(c?c.id:-1));if(G.fac[RAV].oath)A.raw(`<div class="hint">Oath ceremony: ${Math.max(0,Math.ceil(G.fac[RAV].oath.end-G.t))} s left. Do not move the Ordu.</div>`)}}
 const tt=tot(fl);A.add('Split off half','Make a second army here',tt<2?{ok:false,why:'Too few ships'}:fl.mv?{ok:false,why:'Army is moving'}:{ok:true},'split" data-id="'+fl.id);
 const others=fl.mv?[]:G.fleets.filter(x=>x!==fl&&x.own===me&&x.at===fl.at&&!x.mv);A.add('Merge armies here',others.length+' other arm'+(others.length===1?'y':'ies')+' here',others.length?{ok:true}:{ok:false,why:'No other army here'},'merge" data-id="'+fl.id);
 A.add('Stop after this jump','Cancel the current route',fl.path.length?{ok:true}:{ok:false,why:'No route to cancel'},'stop" data-id="'+fl.id);
 h+='<div class="sect">Orders</div>'+A.html();return h}
function pips(n,max){let h='<span class="pips">';for(let i=1;i<=max;i++)h+=`<i class="${i<=n?'on':''}"></i>`;return h+'</span>'}
function bld(name,lvl,max,desc,r,da,busy){return`<div class="bld"><div class="bh"><b>${esc(name)}</b>${pips(lvl,max)}</div><div class="sub">${esc(desc)}</div>${busy?`<div class="busybar"><span style="width:${busy.p*100}%"></span></div><div class="sub">${esc(busy.t)}</div>`:r.done?`<div class="done">✓ ${esc(r.done)}</div>`:actBtn(r.label,r.sub,r,da)}</div>`}
function lastSeen(s,short){if(s.seen==null||s.seen<=0.5)return short?'imperial charts':'Known only from the old imperial charts';const y=Math.floor((G.t-s.seen)/YEAR);const t=y<1?'under a year ago':y===1?'1 year ago':y+' years ago';return short?'seen '+t:'Last seen '+t}
function sysPanel(s){const me=H_(),f=G.fac[me],o=s.owner,O=o>=0?G.fac[o]:null;const out=Math.round(o>=0?sysOut(s,o):DEV_OUT[s.dev]);
 let h=`<div class="head"><span class="dot" style="background:${fcol(o)};color:${fcol(o)}"></span><div><h2>${esc(s.name)}</h2><div class="sub"><span style="color:${fcol(o)}">${esc(fname(o))}</span>${O&&!isP(o)?' · '+ARCH[O.arch].label:''} · ${esc(REG[s.reg].name)}</div></div></div>`;
 const tg=[];if(o>=0&&o!==me&&atWar(o,me))tg.push(['At war with you','bad']);if(s.cap)tg.push(['Capital']);if(s.throne)tg.push(['Imperial throne']);else if(s.crown)tg.push(['Crown World']);if(s.hub)tg.push(['Trade Hub +25%']);if(s.pasture)tg.push(['Pasture']);if(s.occ>G.t)tg.push(['Occupied '+Math.ceil(s.occ-G.t)+' s','bad']);if(O&&O.overlord>=0)tg.push([({sol:'Subject of Solaris',dex:'Client of Dexar',rav:'Tributary of the Horde'})[G.fac[O.overlord].key]||'Subject']);if(O&&O.union)tg.push(['Union member']);
 if(s.fog)tg.unshift(['Out of sensor range','fog']);if(tg.length)h+=`<div class="tags">${tg.map(([t,c])=>`<span class="tag ${c||''}">${esc(t)}</span>`).join('')}</div>`;
 if(s.inc)h+=`<div class="hint">Uprising: strength ${s.inc.str}, resolves in ${Math.ceil(s.inc.end-G.t)} s</div>`;if(s.outpost)h+=`<div class="hint">Outpost being founded by ${esc(fname(s.outpost.by))}: ${Math.ceil(s.outpost.end-G.t)} s</div>`;
 if(s.fog)h+=`<div class="hint fogh">${lastSeen(s)}. Owner, colony level and defenses are what your charts showed then; armies here are hidden. Move a ship next to it to see it again.</div>`;
 h+=`<div class="kv"><div><span>Colony level</span><b>${s.dev} / 5${s.fog?'?':''}</b></div><div><span>Output /yr</span><b>${out}</b></div><div><span>Defense</span><b>${Math.round(s.def!=null?s.def:defMax(s))}</b></div></div>`;
 if(o>=0&&o!==me)h+=`<button class="btn dipbtn" data-a="fac" data-id="${o}"><span class="dot" style="background:${fcol(o)};color:${fcol(o)}"></span>Diplomacy with ${esc(isP(o)?G.fac[o].name:'the '+O.name)}<span style="margin-left:auto">›</span></button>`;
 if(o===me){
  h+='<div class="sect">Buildings</div><div class="blds">';
  const jb=s.job,busy=k=>jb&&jb.k===k?{p:clamp(1-(jb.end-G.t)/((jb.k==='dev'?DEV_TIME[s.dev+1]*YEAR:36)||1),0,1),t:'Under construction · '+Math.ceil(jb.end-G.t)+' s left'}:null;const other=k=>jb&&jb.k!==k?{ok:false,why:'Another building is under construction here'}:null;
  {const r=other('dev')||buildJob(me,s.id,'dev');const g=devGain(s,me);if(s.dev>=devMax(s))r.done='Fully upgraded';r.label='Upgrade to level '+(s.dev+1);r.sub='+'+Math.round(g*10)/10+' credits a year · '+(DEV_TIME[s.dev+1]||0)*YEAR+' s'+(r.cost?' · pays back in '+Math.ceil(parseInt(r.cost)/Math.max(0.1,g))+' yrs':'');h+=bld('Colony',s.dev,5,'Produces '+out+' credits a year. Each level adds income.',r,'job" data-id="'+s.id+'" data-x="dev',busy('dev'))}
  {const r=other('sb')||buildJob(me,s.id,'sb');if(s.sb>=2)r.done='Fully upgraded';r.label='Build Starbase '+(s.sb?'II':'I');r.sub='+'+(SB[s.sb+1]?SB[s.sb+1].def:0)+' defense · fires on attackers';h+=bld('Starbase',s.sb,2,'Defends the system against sieges.',r,'job" data-id="'+s.id+'" data-x="sb',busy('sb'))}
  {const r=other('yard')||buildJob(me,s.id,'yard');if(s.yard)r.done='Ready: build ships below';r.label='Build a Shipyard';r.sub='Lets you build ships here';h+=bld('Shipyard',s.yard?1:0,1,'Needed to build ships. Requires colony level 3.',r,'job" data-id="'+s.id+'" data-x="yard',busy('yard'))}
  if(f.flagLost&&s.cap){const r=other('flag')||buildJob(me,s.id,'flag');r.label='Rebuild '+FLAG[f.key].name;r.sub='5 yrs';h+=bld('Flagship dock',0,1,'Your flagship can be rebuilt at the capital.',r,'job" data-id="'+s.id+'" data-x="flag',busy('flag'))}
  h+='</div><div class="sect">Build ships</div>';const A=Acts();for(const c of['L','N','S'])A.add(SHIP[c].name,({L:'Fast raider; beats Siege',N:'Main battle ship; beats Light',S:'Takes systems; needs an escort'})[c]+' · '+SHIP[c].build/YEAR+' yr',buildShip(me,s.id,c),'build" data-id="'+s.id+'" data-x="'+c);h+=A.html();if(s.q.length)h+=`<div class="sub" style="margin-top:6px">Queue: ${s.q.map(q=>SHIP[q.c].name+(q.end?' ('+Math.max(0,Math.ceil(q.end-G.t))+' s)':'')).join(', ')}</div>`}
 else{const A=Acts();
  A.add('Found an outpost','Needs one of your armies here and no owner',act(me,'outpost',s.id,true),'act" data-n="outpost" data-x="'+s.id);
  if(me===DEX)A.add('Incite an uprising','Strength 60+ flips an ungarrisoned system to you',o<0?{ok:false,why:'Unclaimed'}:act(me,'incite',s.id,true),'act" data-n="incite" data-x="'+s.id);
  h+='<div class="sect">Actions here</div>'+A.html()}
 const fl=G.fleets.filter(x=>x.at===s.id&&!x.mv);if(fl.length){h+='<div class="sect">Armies here</div><div class="flist">'+fl.map(x=>`<button class="frow" data-a="${x.own===me?'selfleet':'noop'}" data-id="${x.id}"><span class="dot" style="background:${fcol(x.own)};color:${fcol(x.own)}"></span><span><b>${esc(x.own===me?'Your army':fname(x.own))}</b><span class="sub" style="display:block">${esc(comp(x))}</span></span><span class="num">${Math.round(strF(x))}</span></button>`).join('')+'</div>'}
 return h}
function relTag(o){const me=H_(),O=G.fac[o];if(!O.alive)return['Destroyed','var(--dim)'];if(atWar(o,me))return['At war','var(--bad)'];if(O.overlord===me)return['Your subject','var(--good)'];if(O.union&&me===KOR)return['Union','var(--good)'];if((G.truce[key(me,o)]||0)>G.t)return['Truce','var(--warn)'];if(O.charter&&me===KOR)return['Charter','#a8ecff'];return['Peace','var(--mute)']}
function diploPanel(){const me=H_();let h=``;
 const row=o=>{const O=G.fac[o];const[t,c]=relTag(o);return`<button class="frow" data-a="fac" data-id="${o}"${tipA(O.name,(isP(o)?PDEF[o].type:ARCH[O.arch].label)+' · '+ownList(o).length+' systems'+(!isP(o)?' · opinion of you '+opinion(o,me):''))}>${isP(o)?emb(O.key,O.color,22):`<span class="dot" style="background:${O.color};color:${O.color}"></span>`}<span><b>${esc(O.name)}</b></span><span class="rel" style="color:${c}">${t}</span></button>`};
 h+='<div class="sect">Rival powers</div><div class="flist">'+[0,1,2,3].filter(i=>i!==me).sort((a,b)=>atWar(b,me)-atWar(a,me)).map(row).join('')+'</div>';
 const cl=G.fac.filter(c=>c.kind==='clique'&&c.alive).map(c=>c.id);
 const war=cl.filter(o=>atWar(o,me)),nb=cl.filter(o=>!atWar(o,me)&&G._border[key(me,o)]),rest=cl.filter(o=>!war.includes(o)&&!nb.includes(o)).sort((a,b)=>ownList(b).length-ownList(a).length);
 if(war.length)h+='<div class="sect">At war with you</div><div class="flist">'+war.map(row).join('')+'</div>';
 if(nb.length)h+='<div class="sect">Your neighbours</div><div class="flist">'+nb.map(row).join('')+'</div>';
 if(rest.length)h+='<div class="sect">Other factions</div><div class="flist">'+rest.map(row).join('')+'</div>';
 return h}
function facPanel(o){const me=H_(),O=G.fac[o],P=isP(o);const war=atWar(me,o);const[t,c]=relTag(o);const tr=(G.truce[key(me,o)]||0)>G.t;
 const desc=P?PDEF[o].type:ARCH[O.arch].label+'. '+(ADESC[O.arch]||'');
 const st=[];if(O.overlord>=0)st.push(({sol:'Subject of Solaris',dex:'Client of Dexar',rav:'Tributary of the Horde'})[G.fac[O.overlord].key]||'Subject');if(O.union&&me!==KOR)st.push('Korva Union');if(!P&&O.stance)st.push(({L:'Loyal to Solaris',R:'Recognises Dexar',N:'Neutral',O:'Outsider'})[O.stance]);
 let h=`<button class="back" data-a="view" data-v="diplo">‹ All factions</button><div class="head"${tipA(O.name,desc)}>${P?emb(O.key,O.color,34):`<span class="dot" style="background:${O.color};color:${O.color}"></span>`}<div style="flex:1;min-width:0"><h2 style="color:${O.color}">${esc(O.name)}</h2><div class="sub"><b style="color:${c}">${t}${tr?' · '+Math.ceil((G.truce[key(me,o)]-G.t)/YEAR)+' yrs':''}</b>${st.length?' · '+esc(st.join(' · ')):''}</div></div>${O.cap>=0?`<button class="ib" data-a="goto" data-id="${O.cap}"${tipA('Show their capital')}>⌖</button>`:''}</div>`;
 const f=(k,v,d)=>`<span${tipA(k,d)}><b>${v}</b> ${k}</span>`;
 h+=`<div class="facts">${f('systems',ownList(o).length,'Systems they hold')}${f('army',Math.round(O.mil),'Total strength of their armies')}${P?f('infamy',Math.round(O.infamy),'At 30, a coalition forms against them'):f('opinion',(opinion(o,me)>0?'+':'')+opinion(o,me),'How they feel about you. Higher makes deals easier.')}${war?f('war score',warScore(me,o),'Peace demands need a high War Score'):''}${me===KOR&&!P?f('dependence',Math.floor(O.dep),'Union at 50, integration at 80'):''}</div>`;
 const A=Acts();
 if(war){A.add('Offer white peace','Both sides keep what they hold. Not in the first 2 years unless your War Score is 10+',act(me,'peace',{t:o,dem:'white'},true),'peace" data-x="'+o+'" data-d="white');
  if(!(P&&isH(o)))A.add('Pay for peace','They take your credits and end the war now',act(me,'peace',{t:o,dem:'buy'},true),'peace" data-x="'+o+'" data-d="buy');
  if(!P){if(me===KOR)A.add('Demand they join the Union','Needs War Score 50+ and Dependence 30+',act(me,'peace',{t:o,dem:'union'},true),'peace" data-x="'+o+'" data-d="union');else A.add('Demand submission','Needs War Score 80+: they become your subject',act(me,'peace',{t:o,dem:'subject'},true),'peace" data-x="'+o+'" data-d="subject');if(me===DEX)A.add('Demand recognition','Needs War Score 20+',act(me,'peace',{t:o,dem:'recog'},true),'peace" data-x="'+o+'" data-d="recog')}}
 if(!P){A.add('Send a gift','+5 opinion',act(me,'gift',o,true),'act" data-n="gift" data-x="'+o);
  if(me===SOL){A.add('Grant an imperial title','They become your subject',act(me,'title',o,true),'act" data-n="title" data-x="'+o);A.add('Mediate their wars','Ends their wars with other cliques; +3 Legitimacy',act(me,'mediate',o,true),'act" data-n="mediate" data-x="'+o);A.add('Restore the province','Annex a loyal subject of 5+ years',act(me,'restore',o,true),'act" data-n="restore" data-x="'+o)}
  if(me===KOR){A.add('Offer a trade charter','Dependence +2/yr; you earn 5% of their output',act(me,'charter',o,true),'act" data-n="charter" data-x="'+o);A.add('Credit line (200)','Dependence +22; repaid at 120%',act(me,'loan',{t:o,amt:200},true),'loan" data-x="'+o);A.add('Security guarantee','You join their defensive wars',act(me,'guar',o,true),'act" data-n="guar" data-x="'+o);A.add('Invite to the Union','At Dependence 50: counts for your Size and joins your wars',act(me,'invite',o,true),'act" data-n="invite" data-x="'+o);A.add('Integrate','At Dependence 80: their systems become yours (3 yrs)',act(me,'integ',o,true),'act" data-n="integ" data-x="'+o)}
  if(me===DEX)A.add('Demand recognition','Locks them to Recognise Dexar for 10 yrs',act(me,'recog',o,true),'act" data-n="recog" data-x="'+o);
  if(me===RAV)A.add('Demand tribute','They become your Tributary. Needs their opinion of you above -30',act(me,'tribute',o,true),'act" data-n="tribute" data-x="'+o)}
 if(!war)A.add('Declare war','Opens sieges and raids'+(O.overlord>=0||O.union?'; their partner joins in':''),act(me,'war',o,true),'act" data-n="war" data-x="'+o);
 h+='<div class="sect">Actions</div>'+A.html('Nothing you can do with them right now.',true);return h}
/* ---------- log, cards, order bar, tooltip ---------- */
function renderCards(){const h=G.cards.map(c=>{const left=Math.max(0,c.end-G.t),full=c.dur||25;let t='',p='',b='',k='Alert',cls='';
 if(c.kind==='crisis'){const C=CRISES[c.ci];k='Court crisis';t=C.title;p=C.text(c.tg);b=C.opts.map((o,j)=>`<button class="btn ${j===C.opts.length-1?'':'pri'}" data-a="card" data-id="${c.id}" data-o="${j}">${esc(o[0])}</button>`).join('')}
 if(c.kind==='plea'){k='Plea';t='The '+G.fac[c.victim].name+' asks for help';p=G.fac[c.attacker].name+' has attacked them. Answer for +3 Legitimacy, or lose 2 by refusing.';b=`<button class="btn pri" data-a="card" data-id="${c.id}" data-o="0">Send 50 credits</button><button class="btn pri" data-a="card" data-id="${c.id}" data-o="1">Join their war</button><button class="btn" data-a="card" data-id="${c.id}" data-o="2">Refuse</button>`}
 if(c.kind==='peace'){k='Diplomacy';t='Peace offer';const F_=G.fac[c.from];p=(F_.kind==='player'&&c.from!==RAV?'':'The ')+F_.name+' offers peace. Both sides keep what they hold now.';b=`<button class="btn" data-a="card" data-id="${c.id}" data-o="0">Accept peace</button><button class="btn" data-a="card" data-id="${c.id}" data-o="1">Fight on</button>`}
 if(c.kind==='succession'){k='Court crisis';t='The Succession';p='Name an Heir-Protector: it becomes a loyal subject and you gain 10 Legitimacy.';b=c.cands.map((id,j)=>`<button class="btn pri" data-a="card" data-id="${c.id}" data-o="${j}">${esc(G.fac[id].name)}</button>`).join('')+`<button class="btn" data-a="card" data-id="${c.id}" data-o="">Decline</button>`}
 if(c.kind==='info'){k='Intelligence';cls='info';t=c.title;p=c.text;b=`<button class="btn pri" data-a="goto" data-id="${c.sid}">Show me</button><button class="btn" data-a="card" data-id="${c.id}" data-o="">Dismiss</button>`}
 return{id:c.id,left,full,body:`<div class="ph cap">${k}<span class="r num" style="color:var(--mute)"></span></div><div class="timer"><span></span></div><h4>${esc(t)}</h4><p>${esc(p)}</p><div class="row">${b}</div>`,cls}});
 // Keyed: each card is built once and only its countdown changes, so it doesn't flash or lose the hover on every update.
 const box=$('#cards'),keep=new Set(h.map(x=>String(x.id)));for(const el of [...box.children])if(!keep.has(el.dataset.cid))el.remove();
 h.forEach((x,i)=>{let el=box.querySelector(`[data-cid="${x.id}"]`);if(!el){el=document.createElement('div');el.dataset.cid=x.id}
  el.className='ecard glass '+x.cls;setH(el,x.body);if(box.children[i]!==el)box.insertBefore(el,box.children[i]||null);
  const sec=Math.ceil(x.left)+' s',n=el.querySelector('.ph .num');if(n.textContent!==sec)n.textContent=sec;el.querySelector('.timer span').style.width=(x.left/x.full*100)+'%'})}
function showTip(x,y){const tip=$('#tip');if(!hover||!G||G.human<0){tip.classList.add('hidden');return}let h='';const me=H_();
 if(hover.k==='sys'){const s=G.sys[hover.id];const o=s.owner;const O=o>=0?G.fac[o]:null;h=`<b class="t">${esc(s.name)}</b><div class="sub" style="color:${fcol(o)}">${esc(fname(o))}${O&&!isP(o)?' · '+ARCH[O.arch].label:''}</div>${s.fog?`<div class="fogt">Out of sensor range · ${lastSeen(s,1)}</div>`:''}<div class="l"><span>Colony level</span><span class="num">${s.dev} / ${devMax(s)}</span></div><div class="l"><span>Output</span><span class="num">${Math.round(DEV_OUT[s.dev]*(s.hub?1.25:1))} /yr</span></div>${s.sb?`<div class="l"><span>Starbase</span><span class="num">${['','I','II'][s.sb]}</span></div>`:''}`;
  if(o>=0&&o!==me&&atWar(o,me))h+=`<div style="color:var(--bad);margin-top:4px">At war with you</div>`;
  const fl=selFleet();if(fl&&fl.own===me&&(hover.id!==fl.at||fl.mv||(o<0&&!s.outpost))){const e=eta(fl,hover.id);const war=(o>=0&&o!==me&&atWar(o,me))||(G._at[s.id]||[]).some(x=>x.own!==me&&atWar(x.own,me));const fc=war&&!s.fog?forecast(fl,hover.id):null;if(fc)h+=`<div style="color:${fc.c};font-weight:700;margin-top:4px">${fc.t}</div>`;h+=`<div class="k">${e?e.j+' jump'+(e.j===1?'':'s')+' · '+Math.ceil(e.t)+' s · ':''}${hover.id===fl.at&&!fl.mv?'':e||hover.id===fl.at?'':'No route · '}Right-click to ${o<0&&!s.outpost?'move and claim':'move here'}</div>`}else h+=`<div class="k">Click to select</div>`}
 else{const fl=G.fleets.find(f=>f.id===hover.id);if(!fl){tip.classList.add('hidden');return}h=`<b class="t" style="color:${fcol(fl.own)}">${esc(fl.own===me?'Your army':fname(fl.own)+' army')}</b><div>${esc(comp(fl))}</div><div class="l"><span>Strength</span><span class="num">${Math.round(strF(fl))}</span></div>${fl.mv?`<div class="l"><span>Heading to</span><span>${esc(G.sys[fl.mv.to].name)}</span></div>`:''}${fl.own===me?'<div class="k">Click to select</div>':''}`}
 setH(tip,h);tip.classList.remove('hidden');const z=SET.uiScale;const tw=tip.offsetWidth*z,th=tip.offsetHeight*z;const px=Math.min(W-tw-10,x+18),py=Math.min(H-th-10,y+18);tip.style.left=px/z+'px';tip.style.top=py/z+'px'}
/* ================= LAYOUT: full-screen map, thin top bar, selection dock, Do next ================= */
// panel = the optional window on the right: none | realm | diplo | fac | goals | log
function renderUI(){if(!G||G.human<0)return;tiers=evalTiers(false);renderTop();renderWars();renderGoal();renderNext();renderDock();renderWin();renderFeed();renderCards()}
const fmtN=n=>Math.abs(n)>=10000?(n/1000).toFixed(1)+'k':String(Math.round(n));
function renderTop(){const me=H_(),f=G.fac[me];const net=f.inc-(f._paid||0)-f.upk;const cap=adminCap(me),use=ownList(me).length;
 let meter='';if(f.key==='sol'||f.key==='dex')meter=['Legitimacy',Math.round(f.leg)+'<i>/100</i>','How accepted your rule is. Higher legitimacy brings more influence and sways minor factions to your side.'];if(f.key==='rav')meter=['Dread',Math.round(f.dread),'Fear of the Horde. Higher Dread makes cliques submit.'];if(f.key==='kor')meter=['Union',G.fac.filter(c=>c.alive&&c.union).length,'Factions in the Korva Union'];
 const army=G.fleets.filter(x=>x.own===me).reduce((a,x)=>a+strF(x),0);
 const r=(cls,ic,k,v,d,tip)=>`<div class="rs ${cls}"${tipA(k,tip)}>${ic}<b>${v}${d?`<i class="${d[0]==='-'?'dn':'up'}">${d}</i>`:''}</b></div>`;
 setH($('#res'),r(f.unpaid?'alert':'','<i class="rI cr"></i>','Credits',Math.floor(f.cr),(net>=0?'+':'')+Math.round(net),'Pay for buildings and ships. The small number is your profit per year.')
  +r('','<i class="rI in"></i>','Influence',Math.floor(f.inf),'+'+(f.infInc||0).toFixed(1),'Pays for diplomacy and faction actions. Small number: gain per year.')
  +(meter?r('','<i class="rI mt"></i>',meter[0],meter[1],'',meter[2]):'')
  +r(use>cap?'alert':'','<i class="rI sy"></i>','Systems',use+`<i>/${cap}</i>`,'',use>cap?'Over your limit: every extra system cuts all output by 4%.':'Systems you hold / how many you can run without penalty.')
  +(()=>{const L=f.fl||forceLimit(me),over=army>L;return r(over?'alert':'','<i class="rI ar"></i>','Army',fmtN(army)+`<i>/${fmtN(L)}</i>`,'',over?`Over your force limit of ${fmtN(L)}. The extra ${fmtN(army-L)} strength costs 3× upkeep. Raise the limit by developing systems.`:`Army strength / force limit. Above the limit, extra strength costs 3× upkeep. The limit grows with development (at least ${fmtN(FL_MIN*tlm(me))}).`)})());
 document.querySelectorAll('#tnav [data-v]').forEach(b=>b.setAttribute('aria-pressed',String(panel.k===b.dataset.v||(b.dataset.v==='diplo'&&panel.k==='fac'))));
 setH($('#yr'),'Year '+Math.floor(G.t/YEAR));setH($('#phn'),'Phase '+['I','II','III'][G.phase-1]);
 const hostOnly=NET.on&&!NET.host;document.querySelectorAll('.spd button').forEach(b=>{b.setAttribute('aria-pressed',String(+b.dataset.s===G.speed));b.classList.toggle('lockd',hostOnly&&+b.dataset.s>0)});
 const pz=$('#paused');pz.classList.toggle('hidden',!!(NET.on?!gamePaused()||G.over:(G.speed!==0||modalOpen()||TUT)));setH(pz,(NET.on&&NET.paused?'Paused by '+esc(NET.paused):'Paused')+'<button data-a="resume">▶ Resume <kbd>Space</kbd></button>')}
/* goal: where you stand and the very next thing to reach */
function nextGoal(){const T=tiers[H_()];const k=T.tier;if(k>=4)return null;const cs=T.tiers[k];const open=cs.filter(c=>!c[1]);return{k:k+1,cs,open}}
function renderGoal(){const T=tiers[H_()];const n=nextGoal();let h=`<div class="gw-now">${badge(T.tier,22)}<b style="color:${TIERC[T.tier]}">${TIERN[T.tier]}</b>`;let tip='Your best medal so far. Medals are kept once earned.';
 if(n){const c=n.open[0]||n.cs[0];const pct=c[3]?clamp(c[2]/c[3],0,1):(c[1]?1:0);h+=`<span class="gw-to">→ ${badge(n.k,16)}</span><span class="gw-c">${esc(c[0])}</span><b class="gw-v">${typeof c[2]==='number'&&c[3]?c[2]+'/'+c[3]:esc(c[2])}</b></div>${c[3]?`<div class="bar"><span style="width:${pct*100}%;background:${TIERC[n.k]}"></span></div>`:''}`;tip+=' Next: '+TIERN[n.k]+(n.k===4?' (ends the game in total victory)':'')+'. Still needed: '+n.open.map(x=>x[0]).join('; ')+'. Click for all goals.'}
 else h+='</div>';
 setH($('#goal'),`<button class="gw" data-a="view" data-v="goals"${tipA('Goal',tip)}>${h}</button>`)}
function goalsPanel(){const me=H_();const T=tiers[me];let h=`<p class="lead">Meet every condition once to earn a medal. You keep it, and the game goes on.</p>`;
 T.tiers.forEach((cs,k)=>{const got=T.tier>k,at=T.at[k+1];h+=`<div class="tier${got?' got':''}"><div class="th">${badge(k+1,20)}<span style="color:${TIERC[k+1]}">${TIERN[k+1]}</span>${k===3?'<span class="sub">total victory</span>':''}<small>${got?'✓ Earned'+(at!=null?' at '+Math.floor(at/60)+':'+String(Math.floor(at%60)).padStart(2,'0'):''):''}</small></div>`;if(!got)for(const c of cs){const pct=c[3]?clamp(c[2]/c[3],0,1):(c[1]?1:0);h+=`<div class="cond"><span>${esc(c[0])}</span><span class="v ${c[1]?'ok':'no'}">${typeof c[2]==='number'&&c[3]?c[2]+' / '+c[3]:esc(c[2])}</span>${c[3]?`<div class="bar"><span style="width:${pct*100}%;background:${c[1]?TIERC[k+1]:'#3a4a70'}"></span></div>`:''}</div>`}h+='</div>'});
 h+=`<div class="sect">Rivals</div>`;for(let i=0;i<4;i++){if(i===me)continue;const f=G.fac[i],t=tiers[i];h+=`<button class="riv" data-a="fac" data-id="${i}">${emb(f.key,f.color,26)}<span><b style="color:${f.color}">${esc(f.name)}</b><span class="sub" style="display:block">${f.alive?ownList(i).length+' systems'+(atWar(i,me)?' · <span style="color:var(--bad)">at war with you</span>':''):'Destroyed'}</span></span>${badge(t.tier,22)}</button>`}
 h+=`<button class="btn warn" data-a="endask" style="width:100%;margin-top:16px">${NET.on&&!NET.host?'Only the host can end the game':'End the game and score'}</button>`;return h}
/* ---------- wars: who you are fighting, and an alarm when war comes ---------- */
let warSeen=null,warSig='',warPulse=0;
function renderWars(){const me=H_();const en=G.fac.filter(f=>f.alive&&atWar(me,f.id)).sort((a,b)=>isP(b.id)-isP(a.id)||ownList(b.id).length-ownList(a.id).length);const now=new Set(en.map(f=>f.id));
 const sig=me+':'+G.seed;
 if(sig!==warSig||!warSeen||G.t<warSeen.t){warSig=sig;warSeen={ids:now,t:G.t}}
 else{const nu=en.filter(f=>!warSeen.ids.has(f.id)),gone=[...warSeen.ids].filter(i=>!now.has(i));
  const att=nu.filter(f=>{const w=G.war[key(me,f.id)];return!w||w.a!==me});
  if(att.length){banner('War',att[0].name+(att.length>1?' and '+(att.length-1)+' more declare':' declares')+' war on you',true);AU.play('alert');warPulse=performance.now()+9000}
  else if(nu.length)toast('At war with '+nu.map(f=>f.name).join(', '));
  for(const i of gone)if(G.fac[i].alive)toast('Peace with '+G.fac[i].name);
  warSeen={ids:now,t:G.t}}
 const el=$('#wars');if(!el)return;if(!en.length){el.classList.add('hidden');setH(el,'');return}el.classList.remove('hidden');el.classList.toggle('pulse',performance.now()<warPulse);
 const chip=f=>{const w=G.war[key(me,f.id)]||{};return`<button class="wc" data-a="fac" data-id="${f.id}"${tipA(f.name,(w.a===me?'You declared this war.':'They declared war on you.')+(isP(me)?' War Score '+warScore(me,f.id)+'.':'')+' Click for diplomacy.')}>${isP(f.id)?emb(f.key,f.color,20):`<span class="dot" style="background:${f.color};color:${f.color}"></span>`}</button>`};
 setH(el,`<span class="wl">At war</span>`+en.slice(0,5).map(chip).join('')+(en.length>5?`<button class="wc more" data-a="view" data-v="diplo"${tipA(en.length-5+' more wars',en.slice(5).map(f=>f.name).join(', '))}>+${en.length-5}</button>`:''))}
/* Do next: the three things most worth doing right now */
function renderNext(){const a=nextSlots();setH($('#next'),`<div class="nh"><button data-a="nexttog" aria-expanded="${NEXTOPEN}">Do next<span class="nc">${NEXT.filter(Boolean).length||''}</span></button></div><div class="acts">${a}</div>`);$('#next').classList.toggle('open',NEXTOPEN)}
let NEXTOPEN=false;
/* the right-hand window, opened on demand */
function renderWin(){const el=$('#win');let h='',t='';const k=panel.k;
 if(k==='fac'){const F=G.fac[panel.id];if(!F||!F.alive&&!isP(panel.id))panel={k:'diplo'};else{t='Diplomacy';h=facPanel(panel.id)}}
 if(panel.k==='diplo'){t='Diplomacy';h=diploPanel()}if(panel.k==='realm'){t='Realm';h=realmPanel()}if(panel.k==='goals'){t='Goals';h=goalsPanel()}if(panel.k==='log'){t='Event log';h=logPanel()}
 if(!h){el.classList.add('hidden');return}el.classList.remove('hidden');setH($('#winT'),t);setH($('#winB'),h);applyHL()}
let HL=null;// {n,t0}: the action a suggestion points at
function applyHL(){if(!HL)return;const B=$('#winB');const el=B.querySelector(`[data-n="${HL.n}"],[data-a="${HL.n}"]`);const age=performance.now()-HL.t0;if(!el||age>1800){HL=null;return}
 if(el.closest('details'))el.closest('details').open=true;if(!HL.scrolled){HL.scrolled=1;const top=el.offsetTop-B.clientHeight/2+el.offsetHeight/2;B.scrollTo({top:Math.max(0,top),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
 if(!el.classList.contains('hl')){el.classList.add('hl');el.style.animationDelay=-age+'ms'}}
function logPanel(){const me=H_();const ev=G.ev.filter(e=>e.k==='phase'||e.k==='crit'||e.who.includes(me)||e.who.some(isP)).slice(-120).reverse();return`<div class="flist">${ev.map(e=>`<div class="ev ${e.who.includes(me)&&e.k==='info'?'pol':e.k}" data-a="goto" data-id="${e.sid}"><time>${fmtT(e.t)}</time><span>${esc(e.txt)}</span></div>`).join('')}</div>`}
function renderFeed(){const me=H_();const ev=G.ev.filter(e=>e.k==='phase'||e.k==='crit'||e.who.includes(me)||e.who.some(isP)).slice(-4).reverse();
 setH($('#feed'),ev.map((e,i)=>`<div class="ev ${e.who.includes(me)&&e.k==='info'?'pol':e.k}${(e.n||0)>lastEvN-3&&G.t-e.t<4?' fresh':''}" data-a="goto" data-id="${e.sid}" style="opacity:${1-i*0.18}"><time>${fmtT(e.t)}</time><span>${esc(e.txt)}</span></div>`).join(''))}
/* ---------- the dock: what you selected, and everything you can do with it ---------- */
function ab(label,sub,r,attrs,pri,cost){const ok=r&&r.ok;const why=!ok&&r&&r.why?r.why:'';return`<button class="ab ${pri&&ok?'pri':''}" ${ok?'':'disabled'} ${attrs}${tipA(label,sub,why)}><b>${esc(label)}</b>${cost&&ok?`<small>${esc(cost)}</small>`:''}</button>`}
function renderDock(){const me=H_();const fl=selFleet();let info='',acts='';
 if(fl){[info,acts]=dockFleet(fl)}
 else if(sel&&sel.k==='fleet'){const f2=G.fleets.find(x=>x.id===sel.id);if(f2)[info,acts]=dockEnemy(f2);else sel=null}
 if(!info&&sel&&sel.k==='sys'&&G.sys[sel.id])[info,acts]=dockSys(G.sys[sel.id]);
 const none=!info;$('#dock').classList.toggle('none',none);if(none)[info,acts]=dockNone();
 setH($('#info'),info);setH($('#actbar'),acts);actMore()}
// phones: fade the right edge of the action row when more buttons are off to the side
function actMore(){for(const b of[$('#actbar'),$('#info')])b.classList.toggle('more',b.scrollWidth>b.clientWidth+b.scrollLeft+4||b.scrollHeight>b.clientHeight+b.scrollTop+4)}
$('#actbar').addEventListener('scroll',actMore,{passive:true});$('#info').addEventListener('scroll',actMore,{passive:true});addEventListener('resize',()=>setTimeout(actMore,50));
function stat(k,v,tip,cls){return`<span class="st ${cls||''}"${tipA(k,tip)}><i>${k}</i><b>${v}</b></span>`}
function dockNone(){const me=H_(),f=G.fac[me];
 return[`<div class="ih">${emb(f.key,f.color,28)}<h2 style="color:${f.color}">${esc(f.name)}</h2></div><p class="ihint">Select a system or an army.</p>`,'']}
let calmSid=null;
function dockSys(s){const me=H_(),f=G.fac[me],o=s.owner,O=o>=0?G.fac[o]:null;const out=Math.round(o>=0?sysOut(s,o):DEV_OUT[s.dev]);
 const tg=[];if(s.fog)tg.push(['Last seen','fog',lastSeen(s)+'. Armies there are hidden.']);if(o>=0&&o!==me&&atWar(o,me))tg.push(['At war','bad','You are at war with the owner']);if(s.cap)tg.push(['Capital','','The owner’s capital']);if(s.throne)tg.push(['Imperial throne','','Seat of the old empire']);else if(s.crown)tg.push(['Crown World','','A world of the old empire']);if(s.hub)tg.push(['Trade Hub','','+25% output']);if(s.occ>G.t)tg.push(['Occupied','bad','No output for '+Math.ceil(s.occ-G.t)+' s']);if(O&&O.overlord>=0)tg.push(['Subject','','Subject of '+G.fac[O.overlord].name]);if(O&&O.union)tg.push(['Union','','Member of the Korva Union']);
 let info=`<div class="ih"><span class="dot" style="background:${fcol(o)}"></span><h2>${esc(s.name)}</h2><span class="own" style="color:${fcol(o)}">${esc(fname(o))}</span>${tg.map(([t,c,d])=>`<span class="tag ${c||''}"${tipA(t,d)}>${esc(t)}</span>`).join('')}</div>`;
 info+=`<div class="sts">${stat('Colony',s.dev+'/'+devMax(s),'Level of the colony. Each level adds output.')}${stat('Output',out,'Credits per year')}${stat('Defense',Math.round(s.def!=null?s.def:defMax(s)),'How long a siege takes')}${s.sb?stat('Starbase',['','I','II'][s.sb],'Fires on attackers and adds defense'):''}${s.yard?stat('Shipyard','✓','Ships can be built here'):''}${o>=0&&s.unrest>=20?stat('Unrest',Math.round(s.unrest),'At 50 output is halved, at 80 nothing can be built, at 100 the system revolts. It falls over time, faster with your army there.',s.unrest>=50?'bad':''):''}</div>`;
 const notes=[];if(s.job&&o===me){const L={dev:'Colony level '+(s.dev+1),sb:'Starbase',yard:'Shipyard',flag:'Flagship'}[s.job.k];notes.push(`Building ${L} · ${Math.ceil(s.job.end-G.t)} s`)}if(s.q.length&&o===me)notes.push('Queue: '+s.q.map(q=>SHIP[q.c].name+(q.end?' '+Math.max(0,Math.ceil(q.end-G.t))+' s':'')).join(', '));if(s.inc)notes.push('Uprising · '+Math.ceil(s.inc.end-G.t)+' s');if(s.outpost)notes.push('Outpost by '+fname(s.outpost.by)+' · '+Math.ceil(s.outpost.end-G.t)+' s');
 const here=G.fleets.filter(x=>x.at===s.id&&!x.mv);
 if(notes.length||here.length)info+=`<div class="inotes">${notes.map(n=>`<span>${esc(n)}</span>`).join('')}${here.map(x=>`<button class="chipb" data-a="${x.own===me?'selfleet':'noop'}" data-id="${x.id}"${tipA(x.own===me?'Your army':fname(x.own)+' army',comp(x)+(x.own===me?'. Click to select.':''))}><i style="background:${fcol(x.own)}"></i>${Math.round(strF(x))}</button>`).join('')}</div>`;
 let acts='';
 if(o===me){const jb=s.job;const other=k=>jb?{ok:false,why:jb.k===k?'Under construction: '+Math.ceil(jb.end-G.t)+' s':'Another building is under construction here'}:null;
  {const r=s.dev>=devMax(s)?{ok:false,why:'Fully upgraded'}:other('dev')||buildJob(me,s.id,'dev');const g=devGain(s,me);acts+=ab('Upgrade colony','+'+Math.round(g*10)/10+' credits a year'+(r.cost?', pays back in '+Math.ceil(parseInt(r.cost)/Math.max(0.1,g))+' years':''),r,`data-a="job" data-id="${s.id}" data-x="dev"`,true,r.cost)}
  {const r=s.sb>=2?{ok:false,why:'Fully upgraded'}:other('sb')||buildJob(me,s.id,'sb');acts+=ab('Starbase '+(s.sb?'II':'I'),'Adds defense and fires on attackers',r,`data-a="job" data-id="${s.id}" data-x="sb"`,false,r.cost)}
  {const r=s.yard?{ok:false,why:'Already built'}:other('yard')||buildJob(me,s.id,'yard');acts+=ab('Shipyard','Lets you build ships here',r,`data-a="job" data-id="${s.id}" data-x="yard"`,false,r.cost)}
  if(f.flagLost&&s.cap){const r=other('flag')||buildJob(me,s.id,'flag');acts+=ab('Flagship','Rebuild your flagship',r,`data-a="job" data-id="${s.id}" data-x="flag"`,false,r.cost)}
  // Shown while the system has unrest; stays (disabled) after a click brings it to 0, so nothing moves until you select something else.
  if(s.unrest>=1)calmSid=s.id;else if(calmSid!==s.id)calmSid=null;
  if(calmSid===s.id){const r=calmUnrest(me,s.id);acts+=ab('Calm unrest','Lowers unrest by 25 (now '+Math.round(s.unrest)+')',r,`data-a="calm" data-id="${s.id}"`,false,r.cost)}
  acts+='<span class="sep"></span>';
  for(const c of['L','N','S']){const r=buildShip(me,s.id,c);acts+=ab(SHIP[c].name,({L:'Fast and cheap. Beats Siege.',N:'Main battle ship. Beats Light.',S:'Takes systems. Needs an escort.'})[c]+' Ready in '+SHIP[c].build/YEAR+' yr.',r,`data-a="build" data-id="${s.id}" data-x="${c}"`,false,r.cost||SHIP[c].cost+' ₵')}}
 else{if(o>=0)acts+=ab('Diplomacy','War, peace and treaties with '+fname(o),{ok:true},`data-a="fac" data-id="${o}"`,true);
  const claimR=o>=0?{ok:false,why:'Owned by '+fname(o)}:s.outpost?{ok:false,why:'An outpost is already being founded'}:G.fleets.some(x=>x.own===me)?{ok:true}:{ok:false,why:'You have no army'};
  acts+=ab('Claim','Your nearest army flies here and founds an outpost',claimR,`data-a="claim" data-id="${s.id}"`,o<0);
  if(me===DEX)acts+=ab('Incite','An uprising of strength 60+ flips an ungarrisoned system to you',o<0?{ok:false,why:'Unclaimed'}:act(me,'incite',s.id,true),`data-a="act" data-n="incite" data-x="${s.id}"`)}
 return[info,acts]}
function fleetStats(fl){return`<div class="sts">${stat('Strength',Math.round(strF(fl)),'Overall fighting power')}${fl.n.F>0.01?stat('Flagship','1','Your faction’s flagship'):''}${stat('Line',Math.ceil(fl.n.N-0.05),'Main battle ships. Beat Light.')}${stat('Light',Math.ceil(fl.n.L-0.05),'Fast raiders. Beat Siege.')}${stat('Siege',Math.ceil(fl.n.S-0.05),'Take systems once defenders are gone')}</div>`}
// siege power beyond what the minimum siege time can use is wasted
function siegeWaste(fl){const me=fl.own;const sid=fl.at>=0&&!fl.mv?fl.at:fl.path.length?fl.path[fl.path.length-1]:fl.mv?fl.mv.to:-1;if(sid<0)return null;const s=G.sys[sid];
 if(s.owner<0||s.fog||!atWar(me,s.owner))return null;let rate=siegeOf(fl);for(const o of G._at[sid]||[])if(o!==fl&&(o.own===me||allied(o.own,me))&&!o.dis)rate+=siegeOf(o);
 const cap=siegeCap(s);return rate>cap*1.05?{s,rate,cap,min:minSiege(s)}:null}
function siegeNote(w){return`<span class="warnnote"${tipA('Over siege limit',`A siege at ${esc(w.s.name)} takes at least ${w.min} s, however big the army. You bring ${Math.round(w.rate)} siege power; ${Math.ceil(w.cap)} is enough. Split off the rest to besiege another system.`)}>⚠ Over siege limit</span>`}
function dockFleet(fl){const me=H_();const f=G.fac[me];const dest=fl.path.length?fl.path[fl.path.length-1]:fl.mv?fl.mv.to:null;const where=dest!=null?'→ '+G.sys[dest].name:'at '+G.sys[fl.at].name;
 let info=`<div class="ih"><span class="dot" style="background:${f.color}"></span><h2>Your army</h2><span class="own">${esc(where)}${fl.claim!=null?' · claiming '+esc(G.sys[fl.claim].name):''}</span></div>`+fleetStats(fl);
 {const w=siegeWaste(fl);const notes=[];if(me===RAV&&fl.n.F>0.01&&G.fac[RAV].oath)notes.push(`<span>Oath ceremony · ${Math.max(0,Math.ceil(G.fac[RAV].oath.end-G.t))} s · do not move the Ordu</span>`);if(fl.lb)notes.push('<span class="warnnote">⚔ Fighting on the lane</span>');if(w)notes.push(siegeNote(w));{const st=strF(fl),bw=bWidth(fl.own);if(st>bw*1.05)notes.push(`<span class="warnnote"${tipA('Over battle width',`Only ${fmtN(bw)} strength of yours fights at once in a battle; the rest waits in reserve. This army is ${fmtN(st)}. Split it to fight in more places.`)}>⚠ Over battle width</span>`)}if(notes.length)info+=`<div class="inotes">${notes.join('')}</div>`}
 let acts='';
 if(sel.to!=null){const s=G.sys[sel.to];const e=eta(fl,sel.to);const o=s.owner;const hostile=o>=0&&o!==me&&atWar(o,me);const fc=hostile||(G._at[s.id]||[]).some(x=>x.own!==me&&atWar(x.own,me))?forecast(fl,sel.to):null;
  info+=`<div class="inotes"><span class="tgt">→ <b>${esc(s.name)}</b>${e?' · '+Math.ceil(e.t)+' s':''}${fc?' · <b style="color:'+fc.c+'">'+fc.t+'</b>':o>=0&&o!==me&&!hostile?' · at peace, no battle':''}</span></div>`;
  acts=ab('Move','Go to '+s.name+' (Enter)',e?{ok:true}:{ok:false,why:'No route'},'data-a="fconfirm"',true);
  if(o<0&&!s.outpost)acts+=ab('Move and claim','Founds an outpost on arrival',e?{ok:true}:{ok:false,why:'No route'},`data-a="fclaim" data-id="${s.id}"`);
  acts+=ab('Cancel','Pick another target (Esc or right-click)',{ok:true},'data-a="fretarget"')}
 else{if(dest==null)info+=`<div class="inotes"><span class="tgt pulse">${TOUCH?'Tap a destination':'Right-click a destination'}</span></div>`;
  const s=G.sys[fl.mv?fl.mv.to:fl.at];
  acts+=ab('Found outpost','Claim this unowned system',fl.mv?{ok:false,why:'Army is moving'}:act(me,'outpost',s.id,true),`data-a="act" data-n="outpost" data-x="${s.id}"`);
  if(me===RAV)acts+=ab('Plunder','Take credits; the system loses a level',act(me,'plunder',fl.id,true),`data-a="act" data-n="plunder" data-x="${fl.id}"`);
  if(me===RAV&&fl.n.F>0.01){const c=fl.mv?null:G.fac.find(c=>c.arch==='nomad'&&c.alive&&!c.sworn&&c.cap===fl.at);const R=G.fac[RAV];
   acts+=ab('Clan oath','The Ordu stays at a clan’s home for 1 year, then the clan joins the Horde',R.oath?{ok:false,why:'Oath under way: '+Math.max(0,Math.ceil(R.oath.end-G.t))+' s left'}:c?act(me,'oath',c.id,true):{ok:false,why:'Not at the home of an unsworn clan'},`data-a="act" data-n="oath" data-x="${c?c.id:-1}"`)}
  const tt=tot(fl);acts+=ab('Split','Divide into two armies',tt<2?{ok:false,why:'Too few ships'}:fl.mv?{ok:false,why:'Army is moving'}:{ok:true},`data-a="split" data-id="${fl.id}"`);
  const others=fl.mv?[]:G.fleets.filter(x=>x!==fl&&x.own===me&&x.at===fl.at&&!x.mv);acts+=ab('Merge','Join your other armies here',others.length?{ok:true}:{ok:false,why:'No other army here'},`data-a="merge" data-id="${fl.id}"`);
  acts+=ab('Stop','Cancel the current route',fl.path.length||fl.claim!=null?{ok:true}:{ok:false,why:'No route to cancel'},`data-a="stop" data-id="${fl.id}"`)}
 return[info,acts]}
function dockEnemy(fl){const me=H_();const o=fl.own;const where=fl.mv?'→ '+G.sys[fl.mv.to].name:'at '+G.sys[fl.at].name;
 const info=`<div class="ih"><span class="dot" style="background:${fcol(o)}"></span><h2 style="color:${fcol(o)}">${esc(fname(o))}</h2><span class="own">${esc(where)}</span>${atWar(o,me)?'<span class="tag bad">At war</span>':''}</div>`+fleetStats(fl);
 return[info,ab('Diplomacy','War, peace and treaties with '+fname(o),{ok:true},`data-a="fac" data-id="${o}"`,true)]}
