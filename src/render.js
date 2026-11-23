/* ================= RENDER: holographic war table ================= */
const $=s=>document.querySelector(s);
const cv=$('#map'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1,cam={x:800,y:660,z:0.5},camGo=null,mode='pol',sel=null,hover=null,hits=[],tiers=null;
let bgC=null,terr={sig:'',c:null,g:null,x0:0,y0:0,cs:5,gw:0,gh:0,t:0},sprites=new Map();
const HOLO='#58d8ff',FONTC='"GC",Roboto,"Arial Narrow",sans-serif';
const SET={fog:true,master:0.8,music:0.55,sfx:0.75,uiScale:1,fx:'high',scan:true,edge:true,autosave:true,speed:1};
const clamp01=v=>v<0?0:v>1?1:v;
const hex2rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255]};
const rgba=(h,a)=>{const[r,g,b]=hex2rgb(h);return`rgba(${r},${g},${b},${a})`};
const fcol=i=>i<0?'#3a4d66':G.fac[i].color;
const fname=i=>i<0?'Unclaimed':G.fac[i].name;
const H_=()=>G?G.human:-1;
const toS=(x,y)=>[(x-cam.x)*cam.z+W/2,(y-cam.y)*cam.z+H/2];
const toW=(x,y)=>[(x-W/2)/cam.z+cam.x,(y-H/2)/cam.z+cam.y];
const ZMIN=0.14,ZMAX=2.8;
function resize(){W=window.innerWidth;H=window.innerHeight;DPR=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);makeBg()}
function sprite(col){let s=sprites.get(col);if(s)return s;s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d');const[r,gg,b]=hex2rgb(col);const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,`rgba(255,255,255,0.95)`);gr.addColorStop(0.12,`rgba(${r},${gg},${b},0.85)`);gr.addColorStop(0.35,`rgba(${r},${gg},${b},0.28)`);gr.addColorStop(1,`rgba(${r},${gg},${b},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64);sprites.set(col,s);return s}
function makeBg(){bgC=document.createElement('canvas');bgC.width=cv.width;bgC.height=cv.height;const b=bgC.getContext('2d');const w=bgC.width,h=bgC.height;
 b.fillStyle='#02060c';b.fillRect(0,0,w,h);
 let g=b.createRadialGradient(w*0.5,h*0.52,0,w*0.5,h*0.52,Math.max(w,h)*0.75);g.addColorStop(0,'#071a2c');g.addColorStop(0.55,'#040e1a');g.addColorStop(1,'#010307');b.fillStyle=g;b.fillRect(0,0,w,h);
 for(const[x,y,r,c]of[[0.78,0.2,0.45,'rgba(40,120,200,0.10)'],[0.18,0.8,0.42,'rgba(20,160,170,0.07)'],[0.5,0.55,0.32,'rgba(120,80,220,0.05)']]){g=b.createRadialGradient(x*w,y*h,0,x*w,y*h,r*Math.max(w,h));g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');b.fillStyle=g;b.fillRect(0,0,w,h)}
 // table surface: fine dot lattice that fades to the edges
 const step=26*DPR;for(let y=step/2;y<h;y+=step)for(let x=step/2;x<w;x+=step){const dx=(x-w/2)/(w/2),dy=(y-h/2)/(h/2);const a=0.10*(1-Math.min(1,Math.hypot(dx,dy)*0.85));if(a<=0.005)continue;b.fillStyle=`rgba(88,216,255,${a})`;b.fillRect(x,y,DPR,DPR)}
 const rr=rngMake(11);for(let k=0;k<420;k++){const x=rr()*w,y=rr()*h,s=rr();b.fillStyle=`rgba(${190+s*65|0},${220+s*35|0},255,${0.08+s*0.35})`;b.fillRect(x,y,s>0.94?2*DPR:DPR,s>0.94?2*DPR:DPR)}
 // table edge rings
 b.strokeStyle='rgba(88,216,255,0.05)';b.lineWidth=DPR;for(const k of[0.62,0.78]){b.beginPath();b.ellipse(w/2,h/2,w*k*0.62,h*k*0.62,0,0,7);b.stroke()}}
/* ---------- territory: vector cells (circle clipped by neighbour bisectors) ---------- */
let cellCache={key:'',cells:null};
function cellsFor(){const k=G.seed+':'+G.sys.length;if(cellCache.key===k)return cellCache.cells;const R=64,N=44;const cells=[];
 for(const a of G.sys){let poly=[];for(let i=0;i<N;i++){const t=i/N*Math.PI*2;poly.push({x:a.x+Math.cos(t)*R,y:a.y+Math.sin(t)*R,l:-1})}
  for(const b of G.sys){if(b===a)continue;const dx=b.x-a.x,dy=b.y-a.y;if(dx*dx+dy*dy>4*R*R)continue;const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;const out=[];const n=poly.length;
   for(let i=0;i<n;i++){const A=poly[i],B=poly[(i+1)%n];const da=(A.x-mx)*dx+(A.y-my)*dy,db=(B.x-mx)*dx+(B.y-my)*dy;
    if(da<=0){out.push(A);if(db>0){const t=da/(da-db);out.push({x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t,l:b.id})}}
    else if(db<=0){const t=da/(da-db);out.push({x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t,l:A.l})}}
   poly=out;if(poly.length<3)break}
  cells.push(poly)}
 cellCache={key:k,cells};return cells}
function terrSig(){let s=mode;for(const y of G.sys)s+=','+y.owner+(y.fog?'f':'')+(mode==='eco'?':'+y.dev+(y.hub?'h':''):'');return s}
function buildTerr(){const cells=cellsFor();const groups=new Map();const gk=s=>mode==='eco'?'e'+s.id:(s.owner<0?'u':String(s.owner));
 for(const s of G.sys){const k=gk(s);if(!groups.has(k))groups.set(k,{fill:new Path2D(),edge:new Path2D(),col:null,P:false,un:false});const g=groups.get(k);const poly=cells[s.id];if(poly.length<3)continue;
  g.col=mode==='eco'?(s.owner<0?'#4a6a8a':sysColor(s)):(s.owner<0?'#5a7898':G.fac[s.owner].color);g.P=s.owner>=0&&isP(s.owner);g.un=s.owner<0;
  g.fill.moveTo(poly[0].x,poly[0].y);for(let i=1;i<poly.length;i++)g.fill.lineTo(poly[i].x,poly[i].y);g.fill.closePath();
  const n=poly.length;let pen=false;for(let i=0;i<n;i++){const A=poly[i],B=poly[(i+1)%n];const other=A.l<0?null:G.sys[A.l];const border=!other||(mode==='eco'?other.owner!==s.owner:gk(other)!==k);if(border){if(!pen)g.edge.moveTo(A.x,A.y);g.edge.lineTo(B.x,B.y);pen=true}else pen=false}}
 // fog of war: every system outside your sensors, plus the sensor-range edge
 const fog=new Path2D(),fedge=new Path2D();let anyFog=false;
 for(const s of G.sys){if(!s.fog)continue;const poly=cells[s.id];if(poly.length<3)continue;anyFog=true;fog.moveTo(poly[0].x,poly[0].y);for(let i=1;i<poly.length;i++)fog.lineTo(poly[i].x,poly[i].y);fog.closePath();
  const n=poly.length;let pen=false;for(let i=0;i<n;i++){const A=poly[i],B=poly[(i+1)%n];const other=A.l<0?null:G.sys[A.l];if(other&&!other.fog){if(!pen)fedge.moveTo(A.x,A.y);fedge.lineTo(B.x,B.y);pen=true}else pen=false}}
 let x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;for(const s of G.sys){x1=Math.min(x1,s.x);y1=Math.min(y1,s.y);x2=Math.max(x2,s.x);y2=Math.max(y2,s.y)}
 terr={sig:terr.sig,fog:anyFog?fog:null,fedge,groups:[...groups.values()],x0:x1-70,y0:y1-70,w:x2-x1+140,h:y2-y1+140,c:true}}
function terrUpdate(force){const s=terrSig();if(force||s!==terr.sig){terr.sig=s;buildTerr();miniDirty=true}}
function drawTerr(c,z,ox,oy,d,hi,mini){// c: context; world->device: scale z, offset ox,oy (device px)
 c.save();c.setTransform(z,0,0,z,ox,oy);c.lineJoin='round';
 for(const g of terr.groups){const P=g.P,un=g.un;if(un&&mode!=='eco'){c.fillStyle='rgba(90,120,152,0.035)';c.fill(g.fill);continue}
  c.fillStyle=rgba(g.col,mode==='eco'?0.22:P?0.15:0.075);c.fill(g.fill);
  c.save();c.clip(g.fill);
  if(hi||mini){c.strokeStyle=rgba(g.col,P?0.22:0.12);c.lineWidth=(mini?10:16)*d/z;c.stroke(g.edge);c.strokeStyle=rgba(g.col,P?0.35:0.18);c.lineWidth=(mini?4:7)*d/z;c.stroke(g.edge)}
  c.strokeStyle=rgba(g.col,P?0.95:0.6);c.lineWidth=(P?2.2:1.4)*d/z*(mini?0.8:1);c.stroke(g.edge);c.restore()}
 if(terr.fog){c.fillStyle=mini?'rgba(1,4,9,0.55)':'rgba(1,4,9,0.5)';c.fill(terr.fog);if(!mini){c.save();c.clip(terr.fog);c.fillStyle=fogPat(c);c.fill(terr.fog);c.restore();
   c.strokeStyle='rgba(88,216,255,0.10)';c.lineWidth=7*d/z;c.stroke(terr.fedge);c.strokeStyle='rgba(140,225,255,0.55)';c.lineWidth=1.1*d/z;c.setLineDash([5*d/z,4*d/z]);c.stroke(terr.fedge);c.setLineDash([])}}
 c.restore()}
let fogP=null;function fogPat(c){if(fogP)return fogP;const p=document.createElement('canvas');p.width=p.height=12;const g=p.getContext('2d');g.strokeStyle='rgba(88,216,255,0.07)';g.lineWidth=1;g.beginPath();g.moveTo(0,12);g.lineTo(12,0);g.moveTo(-6,6);g.lineTo(6,-6);g.moveTo(6,18);g.lineTo(18,6);g.stroke();fogP=c.createPattern(p,'repeat');return fogP}
/* ---------- system and fleet geometry ---------- */
function sysR(s){return(2.6+s.dev*1.05+(s.cap?1.6:0))*Math.min(1.45,Math.max(0.6,cam.z*1.1))}
function fleetPos(fl,t){if(fl.mv){const a=G.sys[fl.mv.from],b=G.sys[fl.mv.to];const p=clamp((G.t-fl.mv.t0)/fl.mv.dur,0,1);return{x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,ang:Math.atan2(b.y-a.y,b.x-a.x),mv:true,p,a,b}}return null}
/* ---------- main draw ---------- */
let lastTerrCheck=0;
function draw(){if(!bgC||!W)return;const now=performance.now(),t=now/1000;const hi=SET.fx==='high';
 ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.drawImage(bgC,0,0);ctx.setTransform(DPR,0,0,DPR,0,0);if(!G)return;if('fontStretch' in ctx)ctx.fontStretch='condensed';
 if(now-lastTerrCheck>400){lastTerrCheck=now;terrUpdate(false)}
 // camera easing
 if(camGo){const k=0.14;cam.x+=(camGo.x-cam.x)*k;cam.y+=(camGo.y-cam.y)*k;cam.z+=(camGo.z-cam.z)*k;if(Math.abs(camGo.x-cam.x)<0.5&&Math.abs(camGo.y-cam.y)<0.5&&Math.abs(camGo.z-cam.z)<0.002)camGo=null}
 const me=H_();
 // world grid projected on the table
 {const gs=100;const[wx1,wy1]=toW(0,0),[wx2,wy2]=toW(W,H);ctx.lineWidth=1;for(let x=Math.floor(wx1/gs)*gs;x<=wx2;x+=gs){const sx=(x-cam.x)*cam.z+W/2;ctx.strokeStyle=x%500===0?'rgba(88,216,255,0.075)':'rgba(88,216,255,0.03)';ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx,H);ctx.stroke()}
  for(let y=Math.floor(wy1/gs)*gs;y<=wy2;y+=gs){const sy=(y-cam.y)*cam.z+H/2;ctx.strokeStyle=y%500===0?'rgba(88,216,255,0.075)':'rgba(88,216,255,0.03)';ctx.beginPath();ctx.moveTo(0,sy);ctx.lineTo(W,sy);ctx.stroke()}}
 // territory light
 if(terr.c)drawTerr(ctx,cam.z*DPR,DPR*(W/2-cam.x*cam.z),DPR*(H/2-cam.y*cam.z),DPR,hi,false);
 // radar sweep
 if(hi&&ctx.createConicGradient){const s=CFG.s||1;const[cx,cy]=toS(800*s,560*s);const R=Math.max(W,H)*1.2;const a=(t*0.18)%(Math.PI*2);const cg=ctx.createConicGradient(a,cx,cy);cg.addColorStop(0,'rgba(88,216,255,0.07)');cg.addColorStop(0.06,'rgba(88,216,255,0)');cg.addColorStop(1,'rgba(88,216,255,0)');ctx.fillStyle=cg;ctx.globalCompositeOperation='lighter';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'}
 // region names
 if(ctx.letterSpacing!==undefined)ctx.letterSpacing=`${Math.max(4,22*cam.z)}px`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${Math.max(13,40*cam.z)}px ${FONTC}`;ctx.fillStyle='rgba(120,200,255,0.08)';for(const k in REG){const r=REG[k];const[x,y]=toS(r.cx,r.cy-(k==='expanse'?0:r.ry*0.15));ctx.fillText(r.name.toUpperCase(),x,y)}if(ctx.letterSpacing!==undefined)ctx.letterSpacing='0px';
 // lanes
 ctx.lineCap='round';
 for(const l of G.lanes){const a=G.sys[l[0]],b=G.sys[l[1]];const[x1,y1]=toS(a.x,a.y),[x2,y2]=toS(b.x,b.y);if(Math.max(x1,x2)<-20||Math.min(x1,x2)>W+20||Math.max(y1,y2)<-20||Math.min(y1,y2)>H+20)continue;const closed=G.closed[key(l[0],l[1])]>G.t;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
  if(closed){ctx.strokeStyle='rgba(255,77,106,0.7)';ctx.setLineDash([4,5]);ctx.lineWidth=1.4;ctx.stroke();ctx.setLineDash([]);continue}
  const same=a.owner>=0&&a.owner===b.owner&&mode==='pol';const fz=a.fog&&b.fog;if(fz){ctx.strokeStyle=l[2]==='rift'?'rgba(255,170,90,0.16)':'rgba(110,180,230,0.10)';ctx.lineWidth=1;ctx.stroke();continue}
  if(l[2]==='rift'){ctx.strokeStyle='rgba(255,170,90,0.35)';ctx.setLineDash([6,6]);ctx.lineWidth=1.2;ctx.stroke();ctx.setLineDash([]);continue}
  if(hi){ctx.strokeStyle=same?rgba(fcol(a.owner),0.10):'rgba(88,216,255,0.05)';ctx.lineWidth=5;ctx.stroke()}
  ctx.strokeStyle=same?rgba(fcol(a.owner),isP(a.owner)?0.55:0.38):l[2]?'rgba(150,220,255,0.30)':'rgba(110,180,230,0.20)';ctx.lineWidth=same?1.3:1;ctx.stroke()}
 // army routes
 const sf=selFleet();
 for(const fl of G.fleets){if(fl.own!==me||(!fl.mv&&!fl.path.length))continue;const pts=[];const fp=fleetPos(fl);if(fp){pts.push(toS(fp.x,fp.y));pts.push(toS(fp.b.x,fp.b.y))}else pts.push(toS(G.sys[fl.at].x,G.sys[fl.at].y));for(const id of fl.path)pts.push(toS(G.sys[id].x,G.sys[id].y));
  ctx.beginPath();pts.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=rgba(G.fac[me].color,fl===sf?0.9:0.45);ctx.lineWidth=fl===sf?2:1.3;ctx.setLineDash([2,7]);ctx.lineDashOffset=-t*24;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;const end=pts[pts.length-1];ctx.beginPath();ctx.arc(end[0],end[1],5,0,7);ctx.strokeStyle=rgba(G.fac[me].color,0.7);ctx.lineWidth=1.2;ctx.stroke()}
 // pending move preview
 if(sf&&sel.to!=null){const e=eta(sf,sel.to);const col=G.fac[me].color;if(e){const ids=[e.from,...e.p];const pts=[];const fp=fleetPos(sf);if(fp)pts.push(toS(fp.x,fp.y));for(const id of ids)pts.push(toS(G.sys[id].x,G.sys[id].y));
   ctx.beginPath();pts.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));if(hi){ctx.strokeStyle=rgba(col,0.18);ctx.lineWidth=9;ctx.stroke()}ctx.strokeStyle=col;ctx.lineWidth=2.4;ctx.setLineDash([10,7]);ctx.lineDashOffset=-t*40;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
   for(let k=1;k<pts.length-1;k++){ctx.fillStyle=col;ctx.beginPath();ctx.arc(pts[k][0],pts[k][1],2.5,0,7);ctx.fill()}}
  const ts=G.sys[sel.to];const[tx,ty]=toS(ts.x,ts.y);reticle(tx,ty,sysR(ts)+13+Math.sin(t*5)*2,'#ffffff',t*1.6,2)}
 // systems
 const lab=cam.z>0.72;
 ctx.globalCompositeOperation='lighter';
 for(const s of G.sys){const[x,y]=toS(s.x,s.y);if(x<-40||y<-40||x>W+40||y>H+40)continue;const r=sysR(s);const c=sysColor(s);const P=s.owner>=0&&isP(s.owner);const gs=r*(P?6.5:4.6)*(s.owner<0?0.8:1)*(s.fog?0.7:1);ctx.globalAlpha=(s.owner<0?0.35:P?0.95:0.6)*(s.fog?0.3:1);ctx.drawImage(sprite(c),x-gs,y-gs,gs*2,gs*2)}
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 for(const s of G.sys){const[x,y]=toS(s.x,s.y);if(x<-40||y<-40||x>W+40||y>H+40)continue;const r=sysR(s);const c=sysColor(s);const o=s.owner>=0?G.fac[s.owner]:null;
  if(G.battle[s.id]){for(let k=0;k<3;k++){const ph=((t*0.9+k/3)%1);ctx.beginPath();ctx.arc(x,y,r+4+ph*26,0,7);ctx.strokeStyle=`rgba(255,77,106,${0.7*(1-ph)})`;ctx.lineWidth=1.6;ctx.stroke()}
   ctx.fillStyle='#ffd0d8';for(let k=0;k<6;k++){const a=(k*1.7+t*3.1)%(Math.PI*2),d=r+6+((t*37+k*13)%14);if(((t*7+k)|0)%3===0)ctx.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,1.6,1.6)}}
  // core
  if(s.fog)ctx.globalAlpha=0.5;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=s.owner<0?'rgba(30,45,65,0.9)':rgba(c,0.35);ctx.fill();ctx.lineWidth=1.3;ctx.strokeStyle=s.owner<0?'rgba(120,160,200,0.55)':c;ctx.stroke();
  ctx.beginPath();ctx.arc(x,y,Math.max(1.2,r*0.42),0,7);ctx.fillStyle=s.owner<0?'rgba(170,200,230,0.6)':s.fog?'rgba(200,220,240,0.7)':'#ffffff';ctx.fill();ctx.globalAlpha=1;
  if(s.occ>G.t){ctx.beginPath();ctx.arc(x,y,r+2.5,0,7);ctx.strokeStyle=`rgba(255,77,106,${0.45+0.35*Math.sin(t*6)})`;ctx.lineWidth=1.2;ctx.setLineDash([2,3]);ctx.stroke();ctx.setLineDash([])}
  if(o&&o.overlord>=0){ctx.beginPath();ctx.arc(x,y,r+3,0,7);ctx.strokeStyle=rgba(fcol(o.overlord),0.9);ctx.lineWidth=1.4;ctx.stroke()}
  if(o&&o.union){ctx.beginPath();ctx.arc(x,y,r+3,0,7);ctx.strokeStyle=rgba(fcol(KOR),0.9);ctx.setLineDash([3,2.5]);ctx.lineWidth=1.4;ctx.stroke();ctx.setLineDash([])}
  if(s.cap){ctx.save();ctx.translate(x,y);ctx.rotate(t*0.35);ctx.beginPath();ctx.arc(0,0,r+6,0,7);ctx.strokeStyle=rgba(c,0.8);ctx.lineWidth=1.2;ctx.setLineDash([7,5]);ctx.stroke();ctx.rotate(-t*0.8);ctx.beginPath();ctx.arc(0,0,r+10,0,7);ctx.strokeStyle=rgba(c,0.35);ctx.setLineDash([2,6]);ctx.stroke();ctx.setLineDash([]);ctx.restore()}
  if(s.crown){ctx.fillStyle='#ffe6a0';ctx.beginPath();const cy=y-r-(s.cap?15:9);ctx.moveTo(x-6,cy+4);ctx.lineTo(x-6,cy-2);ctx.lineTo(x-3,cy+1);ctx.lineTo(x,cy-4);ctx.lineTo(x+3,cy+1);ctx.lineTo(x+6,cy-2);ctx.lineTo(x+6,cy+4);ctx.closePath();ctx.fill()}
  if(s.hub){ctx.beginPath();ctx.arc(x,y,r+(s.cap?14:7),0,7);ctx.strokeStyle='rgba(255,214,120,0.6)';ctx.setLineDash([1.5,3.5]);ctx.lineWidth=1.2;ctx.stroke();ctx.setLineDash([])}
  if(s.unrest>=50&&s.owner>=0){ctx.fillStyle='#ff4d6a';ctx.beginPath();ctx.moveTo(x+r,y+r-5);ctx.lineTo(x+r+4,y+r+2);ctx.lineTo(x+r-4,y+r+2);ctx.closePath();ctx.fill()}
  const prog=(a,col,rr)=>{ctx.beginPath();ctx.arc(x,y,r+(rr||5),-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(a,0,1));ctx.strokeStyle=col;ctx.lineWidth=2.6;ctx.stroke()};
  if(s.def!=null&&G.t-s.siegeT<3){ctx.beginPath();ctx.arc(x,y,r+5,0,7);ctx.strokeStyle='rgba(255,77,106,0.2)';ctx.lineWidth=2.6;ctx.stroke();prog(s.def/defMax(s),'#ff4d6a')}
  if(s.outpost)prog(1-(s.outpost.end-G.t)/(s.outpost.by===DEX&&G.phase===1?13.5:27),fcol(s.outpost.by));
  if(s.inc)prog(1-(s.inc.end-G.t)/36,fcol(DEX));
  if(s.job&&s.owner===me)prog(1-(s.job.end-G.t)/Math.max(1,(s.job.k==='dev'?DEV_TIME[s.dev+1]*YEAR:36)),'rgba(168,236,255,0.8)',8);
  const isSel=sel&&sel.k==='sys'&&sel.id===s.id,isHov=hover&&hover.k==='sys'&&hover.id===s.id;
  if(isSel)reticle(x,y,r+11,'#a8ecff',t*0.9,1.6);else if(isHov){ctx.beginPath();ctx.arc(x,y,r+8,0,7);ctx.strokeStyle='rgba(168,236,255,0.55)';ctx.lineWidth=1;ctx.stroke()}
  if(lab||s.cap||s.crown||isSel||isHov){const own=me>=0&&s.owner===me;const imp=s.cap||s.crown;ctx.font=`${imp||own?700:600} ${imp?12.5:11.5}px ${FONTC}`;if(ctx.letterSpacing!==undefined)ctx.letterSpacing='1.2px';ctx.textAlign='center';ctx.textBaseline='top';const ly=y+r+(s.cap?12:6);ctx.lineWidth=3.5;ctx.strokeStyle='rgba(2,6,12,0.92)';const nm=s.name.toUpperCase();ctx.strokeText(nm,x,ly);ctx.fillStyle=s.fog?'rgba(150,175,200,0.45)':own?mix(G.fac[me].color,'#ffffff',0.45):s.owner>=0&&isP(s.owner)?mix(c,'#ffffff',0.35):'rgba(200,225,245,0.72)';ctx.fillText(nm,x,ly);if(ctx.letterSpacing!==undefined)ctx.letterSpacing='0px'}}
 // fleets
 hits=[];const groups={};
 for(const fl of G.fleets){const fp=fleetPos(fl);if(fp){const[x,y]=toS(fp.x,fp.y);const[bx,by]=toS(fp.a.x,fp.a.y);drawTrail(fl,x,y,bx,by);drawFleet(fl,x,y,fp.ang,fl===sf)}else(groups[fl.at]=groups[fl.at]||[]).push(fl)}
 for(const k in groups){const s=G.sys[k];const[x,y]=toS(s.x,s.y);const r=sysR(s);const l=groups[k].sort((a,b)=>(b.own===me)-(a.own===me));l.forEach((fl,i)=>{const sp=15;const fx=x+r+13,fy=y-((l.length-1)*sp)/2+i*sp+Math.sin(t*1.5+fl.id)*0.8;drawFleet(fl,fx,fy,0,fl===sf)})}
}
function mix(a,b,k){const A=hex2rgb(a),B=hex2rgb(b);return`rgb(${Math.round(A[0]+(B[0]-A[0])*k)},${Math.round(A[1]+(B[1]-A[1])*k)},${Math.round(A[2]+(B[2]-A[2])*k)})`}
function reticle(x,y,r,col,rot,w){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.strokeStyle=col;ctx.lineWidth=w||1.6;for(let k=0;k<4;k++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.arc(0,0,r,-0.42,0.42);ctx.stroke()}ctx.restore();ctx.save();ctx.translate(x,y);ctx.rotate(-rot*0.6);ctx.strokeStyle=col;ctx.globalAlpha=0.5;ctx.lineWidth=1;for(let k=0;k<4;k++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(r+3,0);ctx.lineTo(r+8,0);ctx.stroke()}ctx.restore()}
function sysColor(s){const o=s.owner;if(mode==='eco'){if(o<0)return'#4a6a8a';const v=DEV_OUT[s.dev]*(s.hub?1.25:1);const a=clamp01(v/32);return`#${[40+a*215,150+a*60-a*a*80,255-a*200].map(n=>Math.round(n).toString(16).padStart(2,'0')).join('')}`}return o<0?'#6d89a8':fcol(o)}
function drawTrail(fl,x,y,bx,by){const c=fcol(fl.own);const dx=bx-x,dy=by-y,d=Math.hypot(dx,dy);if(d<2)return;const L=Math.min(d,46);const ex=x+dx/d*L,ey=y+dy/d*L;const g=ctx.createLinearGradient(x,y,ex,ey);g.addColorStop(0,rgba(c,0.75));g.addColorStop(1,rgba(c,0));ctx.strokeStyle=g;ctx.lineWidth=fl.n.F>0.01?3:2.2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke()}
function drawFleet(fl,x,y,ang,isSel){const c=fcol(fl.own);const big=fl.n.F>0.01;const s=big?8.5:6.8;const me=fl.own===H_();
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=me?0.9:0.6;const gs=s*3.2;ctx.drawImage(sprite(c),x-gs,y-gs,gs*2,gs*2);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.beginPath();ctx.moveTo(s,0);ctx.lineTo(-s*0.85,-s*0.78);ctx.lineTo(-s*0.3,0);ctx.lineTo(-s*0.85,s*0.78);ctx.closePath();ctx.fillStyle=mix(c,'#ffffff',0.25);ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='rgba(2,6,12,0.8)';ctx.stroke();if(big){ctx.beginPath();ctx.arc(-1,0,1.9,0,7);ctx.fillStyle='#02060c';ctx.fill()}ctx.restore();
 if(isSel)reticle(x,y,s+7,'#ffffff',performance.now()/600,1.5);
 if(me||cam.z>0.6||isSel){const v=Math.round(strF(fl));ctx.font=`700 ${me?12:11}px ${FONTC}`;ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(2,6,12,0.9)';ctx.strokeText(v,x+s+4,y);ctx.fillStyle=me?'#ffffff':'rgba(215,235,250,0.75)';ctx.fillText(v,x+s+4,y)}
 if(fl.pl){ctx.beginPath();ctx.arc(x,y,s+5,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-(fl.pl.end-G.t)/5));ctx.strokeStyle='#ffb648';ctx.lineWidth=2;ctx.stroke()}
 hits.push({id:fl.id,x,y})}
function hitTest(x,y,sysFirst){let best=null,bd=1e9;const sysHit=()=>{for(const s of G.sys){const[sx,sy]=toS(s.x,s.y);const d=Math.hypot(sx-x,sy-y);if(d<Math.max(13,sysR(s)+6)&&d<bd){bd=d;best={k:'sys',id:s.id}}}};
 if(sysFirst){sysHit();if(best)return best}for(const h of hits){const d=Math.hypot(h.x-x,h.y-y);if(d<12&&d<bd){bd=d;best={k:'fleet',id:h.id}}}if(best)return best;sysHit();return best}
/* ---------- minimap ---------- */
const miniC=$('#miniC'),mctx=miniC.getContext('2d');let miniDirty=true,miniT=0,miniBox=null;
function drawMini(){if(!G||!terr.c)return;const r=miniC.getBoundingClientRect();if(!r.width)return;const d=DPR;if(miniC.width!==Math.round(r.width*d)||miniC.height!==Math.round(r.height*d)){miniC.width=Math.round(r.width*d);miniC.height=Math.round(r.height*d)}
 const w=miniC.width,h=miniC.height;mctx.setTransform(1,0,0,1,0,0);mctx.fillStyle='rgba(1,6,12,0.6)';mctx.fillRect(0,0,w,h);
 const ww=terr.w,wh=terr.h;const sc=Math.min(w/ww,h/wh)*0.96;const ox=(w-ww*sc)/2,oy=(h-wh*sc)/2;miniBox={sc,ox,oy,d};
 drawTerr(mctx,sc,ox-terr.x0*sc,oy-terr.y0*sc,d*0.5,false,true);
 for(const s of G.sys){const x=ox+(s.x-terr.x0)*sc,y=oy+(s.y-terr.y0)*sc;mctx.globalAlpha=s.fog?0.4:1;mctx.fillStyle=s.owner<0?'rgba(140,170,200,0.5)':sysColor(s);const q=(s.cap?2.6:1.5)*d;mctx.fillRect(x-q/2,y-q/2,q,q)}
mctx.globalAlpha=1;
 for(const fl of G.fleets){if(fl.own!==H_()&&!(fl.n.F>0.01&&isP(fl.own)))continue;const fp=fleetPos(fl);const p=fp||G.sys[fl.at];const x=ox+(p.x-terr.x0)*sc,y=oy+(p.y-terr.y0)*sc;mctx.fillStyle=fl.own===H_()?'#ffffff':fcol(fl.own);mctx.beginPath();mctx.arc(x,y,2*d,0,7);mctx.fill()}
 const[a,b]=toW(0,0),[c2,e]=toW(W,H);mctx.strokeStyle=HOLO;mctx.lineWidth=1.2*d;mctx.strokeRect(ox+(a-terr.x0)*sc,oy+(b-terr.y0)*sc,(c2-a)*sc,(e-b)*sc)}
function miniToWorld(ev){if(!miniBox)return null;const r=miniC.getBoundingClientRect();const px=(ev.clientX-r.left)/r.width*miniC.width,py=(ev.clientY-r.top)/r.height*miniC.height;return[(px-miniBox.ox)/miniBox.sc+terr.x0,(py-miniBox.oy)/miniBox.sc+terr.y0]}
