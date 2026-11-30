/* ================= RENDER: star map (prototype style) ================= */
const $=s=>document.querySelector(s);
const cv=$('#map'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1,cam={x:800,y:660,z:0.5},camGo=null,mode='pol',sel=null,hover=null,hits=[],tiers=null;
let bgC=null,terr={sig:'',x0:0,y0:0,w:1,h:1};
const FONT='"GC",Roboto,"Segoe UI","Microsoft YaHei","PingFang SC","Noto Sans SC",system-ui,sans-serif',FONTC=FONT;
const SET={fog:true,master:0.8,music:0.55,sfx:0.75,uiScale:1,fx:'high',scan:false,edge:false,terr:true,autosave:true,speed:1};
const clamp01=v=>v<0?0:v>1?1:v;
const hex2rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255]};
const rgba=(h,a)=>{const[r,g,b]=hex2rgb(h);return`rgba(${r},${g},${b},${a})`};
const fcol=i=>i<0?'#55658d':G.fac[i].color;
const fname=i=>i<0?'Unclaimed':G.fac[i].name;
const H_=()=>G?G.human:-1;
const toS=(x,y)=>[(x-cam.x)*cam.z+W/2,(y-cam.y)*cam.z+H/2];
const toW=(x,y)=>[(x-W/2)/cam.z+cam.x,(y-H/2)/cam.z+cam.y];
const ZMIN=0.14,ZMAX=2.8;
function mix(a,b,k){const A=hex2rgb(a),B=hex2rgb(b);return`rgb(${Math.round(A[0]+(B[0]-A[0])*k)},${Math.round(A[1]+(B[1]-A[1])*k)},${Math.round(A[2]+(B[2]-A[2])*k)})`}
function resize(){W=window.innerWidth;H=window.innerHeight;DPR=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=W+'px';cv.style.height=H+'px';makeBg()}
function makeBg(){bgC=document.createElement('canvas');bgC.width=cv.width;bgC.height=cv.height;const b=bgC.getContext('2d');const w=bgC.width,h=bgC.height;
 b.fillStyle='#050912';b.fillRect(0,0,w,h);
 for(const[x,y,r,c]of[[0.72,0.22,0.55,'rgba(25,70,140,0.35)'],[0.2,0.78,0.5,'rgba(10,95,105,0.28)'],[0.55,0.6,0.35,'rgba(120,55,35,0.14)'],[0.1,0.15,0.4,'rgba(40,60,120,0.22)']]){const g=b.createRadialGradient(x*w,y*h,0,x*w,y*h,r*Math.max(w,h));g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');b.fillStyle=g;b.fillRect(0,0,w,h)}
 const rr=rngMake(7);for(let k=0;k<Math.round(w*h/2600);k++){const x=rr()*w,y=rr()*h,s=rr();b.fillStyle=`rgba(${200+s*55|0},${210+s*45|0},255,${0.12+s*0.55})`;const q=s>0.94?2*DPR:DPR;b.fillRect(x,y,q,q)}}
function terrUpdate(){if(!G)return;let x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;for(const s of G.sys){x1=Math.min(x1,s.x);y1=Math.min(y1,s.y);x2=Math.max(x2,s.x);y2=Math.max(y2,s.y)}terr.x0=x1-60;terr.y0=y1-60;terr.w=x2-x1+120;terr.h=y2-y1+120}
/* ---------- geometry ---------- */
function sysR(s){return Math.max(2.6,(3.2+s.dev*1.3+(s.cap?1.2:0))*Math.min(1.5,Math.max(0.55,cam.z*1.15)))}
function fleetPos(fl){if(fl.mv){const a=G.sys[fl.mv.from],b=G.sys[fl.mv.to];const p=clamp((G.t-fl.mv.t0)/fl.mv.dur,0,1);return{x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,ang:Math.atan2(b.y-a.y,b.x-a.x),p,a,b}}return null}
function sysColor(s){const o=s.owner;if(mode==='eco'){if(o<0)return'#27304a';const v=DEV_OUT[s.dev]*(s.hub?1.25:1);const a=Math.min(1,v/30);return`rgb(${80+a*175|0},${120+a*120|0},${140+a*60|0})`}return fcol(o)}
const cRGB=c=>c[0]==='#'?c:null;
/* ---------- territory overlay: nearest-system regions, rebuilt only when ownership changes ---------- */
let terrC=null,terrSig='',terrMap=null,terrPaths=[];
// nearest-system index per cell depends only on the map, so it is computed once per galaxy
// marching squares over the owner grid: one crisp outline per faction (visible and fogged parts apart)
function terrBorders(M){const{w,h,near,own}=M,cs=2,x0=terr.x0+cs/2,y0=terr.y0+cs/2;const P={};const fogOf=i=>{const n=near[i];return n>=0&&G.sys[n].fog?1:0};
 const T={1:[[3,2]],2:[[2,1]],3:[[3,1]],4:[[0,1]],5:[[3,0],[2,1]],6:[[0,2]],7:[[3,0]],8:[[3,0]],9:[[0,2]],10:[[0,1],[3,2]],11:[[0,1]],12:[[3,1]],13:[[2,1]],14:[[3,2]]};
 for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){const i=x+y*w,a=own[i],b=own[i+1],c=own[i+w+1],d=own[i+w];if(a===b&&b===c&&c===d)continue;
  const X=x0+x*cs,Y=y0+y*cs,E=[[X+cs/2,Y],[X+cs,Y+cs/2],[X+cs/2,Y+cs],[X,Y+cs/2]];
  for(const f of new Set([a,b,c,d])){if(f<0)continue;const k=(a===f?8:0)|(b===f?4:0)|(c===f?2:0)|(d===f?1:0);const segs=T[k];if(!segs)continue;
   const fz=fogOf(a===f?i:b===f?i+1:c===f?i+w+1:i+w);const key=f*2+fz;const p=P[key]||(P[key]=new Path2D());for(const[u,v]of segs){p.moveTo(E[u][0],E[u][1]);p.lineTo(E[v][0],E[v][1])}}}
 return Object.keys(P).map(k=>({f:k>>1,fz:k&1,p:P[k]}))}
const terrKey=()=>G.sys.length+':'+G.sys[0].x+':'+G.sys[G.sys.length-1].y;
function terrBase(){const key=terrKey();if(terrMap&&terrMap.key===key)return terrMap;terrUpdate();const cs=2,R=48,w=Math.ceil(terr.w/cs),h=Math.ceil(terr.h/cs);
 const B=R,gw=Math.ceil(terr.w/B)+1,grid=new Map();for(const s of G.sys){const k=Math.floor((s.x-terr.x0)/B)+Math.floor((s.y-terr.y0)/B)*gw;(grid.get(k)||grid.set(k,[]).get(k)).push(s)}
 const near=new Int16Array(w*h).fill(-1);
 for(let py=0;py<h;py++){const wy=terr.y0+(py+.5)*cs,gy=Math.floor((wy-terr.y0)/B);for(let px=0;px<w;px++){const wx=terr.x0+(px+.5)*cs,gx=Math.floor((wx-terr.x0)/B);let bd=R*R,bs=-1;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const L=grid.get(gx+i+(gy+j)*gw);if(!L)continue;for(const s of L){const d=(s.x-wx)**2+(s.y-wy)**2;if(d<bd){bd=d;bs=s.id}}}
  near[px+py*w]=bs}}
 terrMap={key,w,h,near,own:new Int16Array(w*h),img:new ImageData(w,h)};return terrMap}
function terrLayer(){const me=H_(),foe=G.fac.map(f=>atWar(me,f.id));const sig=G.sys.map(s=>s.owner+(s.fog?'f':'')).join(',')+'|'+foe.map(Number).join('');if(terrC&&sig===terrSig&&terrMap&&terrMap.key===terrKey())return terrC;terrSig=sig;
 const M=terrBase(),{w,h,near,own}=M,D=M.img.data;if(!M.war)M.war=new ImageData(w,h);const WD=M.war.data;terrFoe=foe.some(Boolean);const so=G.sys.map(s=>s.owner),sf=G.sys.map(s=>s.fog?1:0);
 for(let i=0;i<w*h;i++){const n=near[i];own[i]=n<0?-1:so[n]}
 const rgb=G.fac.map(f=>{const n=parseInt(f.color.slice(1),16);return[n>>16,(n>>8)&255,n&255]});const fa=G.fac.map(f=>isP(f.id)?0.17:0.13);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=x+y*w,o=own[i];if(o<0){D[i*4+3]=0;continue}const edge=x===0||y===0||x===w-1||y===h-1||own[i-1]!==o||own[i+1]!==o||own[i-w]!==o||own[i+w]!==o;
  const c=rgb[o],a=fa[o]*(sf[near[i]]?0.5:1);D[i*4]=c[0];D[i*4+1]=c[1];D[i*4+2]=c[2];D[i*4+3]=a*255|0;
  WD[i*4+3]=foe[o]?(sf[near[i]]?130:255):0}
 terrPaths=terrBorders(M);
 if(!terrC)terrC=document.createElement('canvas');if(terrC.width!==w||terrC.height!==h){terrC.width=w;terrC.height=h}terrC.getContext('2d').putImageData(M.img,0,0);
 if(!terrW)terrW=document.createElement('canvas');if(terrW.width!==w||terrW.height!==h){terrW.width=w;terrW.height=h}terrW.getContext('2d').putImageData(M.war,0,0);return terrC}
// red stripes over the land of everyone you are at war with, drawn in screen space so they stay crisp at any zoom
let terrW=null,terrFoe=false,warS=null,warPat=null;
function drawWarStripes(){if(!terrFoe||!terrW)return;const w=Math.round(W*DPR),h=Math.round(H*DPR);if(!warS)warS=document.createElement('canvas');if(warS.width!==w||warS.height!==h){warS.width=w;warS.height=h}
 const g=warS.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.setTransform(DPR,0,0,DPR,0,0);g.imageSmoothingEnabled=true;const[x,y]=toS(terr.x0,terr.y0);g.drawImage(terrW,x,y,terr.w*cam.z,terr.h*cam.z);
 if(!warPat){const p=document.createElement('canvas');p.width=p.height=12;const q=p.getContext('2d');q.strokeStyle='rgba(255,70,70,0.55)';q.lineWidth=3;q.beginPath();for(const o of[-12,0,12]){q.moveTo(o,12);q.lineTo(o+12,0)}q.stroke();warPat=g.createPattern(p,'repeat')}
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=warPat;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(warS,0,0);ctx.restore()}
/* ---------- draw ---------- */
function draw(){if(!bgC||!W)return;const t=performance.now()/1000;
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(bgC,0,0);ctx.setTransform(DPR,0,0,DPR,0,0);if(!G)return;
 if(camGo){const k=0.16;cam.x+=(camGo.x-cam.x)*k;cam.y+=(camGo.y-cam.y)*k;cam.z+=(camGo.z-cam.z)*k;if(Math.abs(camGo.x-cam.x)<0.5&&Math.abs(camGo.y-cam.y)<0.5&&Math.abs(camGo.z-cam.z)<0.002)camGo=null}
 const me=H_();
 // region names
 ctx.textAlign='center';ctx.textBaseline='middle';if('fontStretch' in ctx)ctx.fontStretch='condensed';ctx.font=`700 ${Math.max(14,46*cam.z)}px ${FONT}`;ctx.fillStyle='rgba(150,175,225,0.09)';
 for(const k in REG){const r=REG[k];const[x,y]=toS(r.cx,r.cy-(k==='expanse'?0:r.ry*0.15));ctx.fillText(r.name,x,y)}
 if('fontStretch' in ctx)ctx.fontStretch='normal';
 // territory
 if(SET.terr&&mode==='pol'){const c=terrLayer();const[x,y]=toS(terr.x0,terr.y0);ctx.imageSmoothingEnabled=true;ctx.drawImage(c,x,y,terr.w*cam.z,terr.h*cam.z);drawWarStripes();
  ctx.save();ctx.translate(W/2-cam.x*cam.z,H/2-cam.y*cam.z);ctx.scale(cam.z,cam.z);ctx.lineWidth=1.6/cam.z;ctx.lineCap='round';for(const b of terrPaths){ctx.strokeStyle=G.fac[b.f].color;ctx.globalAlpha=b.fz?0.4:0.85;ctx.stroke(b.p)}ctx.restore();ctx.globalAlpha=1}
 // lanes
 for(const l of G.lanes){const a=G.sys[l[0]],b=G.sys[l[1]];const[x1,y1]=toS(a.x,a.y),[x2,y2]=toS(b.x,b.y);if(Math.max(x1,x2)<-20||Math.min(x1,x2)>W+20||Math.max(y1,y2)<-20||Math.min(y1,y2)>H+20)continue;
  const closed=G.closed[key(l[0],l[1])]>G.t;const fz=a.fog||b.fog;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);
  if(closed){ctx.strokeStyle='rgba(255,90,90,0.6)';ctx.setLineDash([4,4]);ctx.lineWidth=1.4}
  else if(!fz&&a.owner>=0&&a.owner===b.owner&&mode==='pol'){ctx.strokeStyle=fcol(a.owner);ctx.globalAlpha=isP(a.owner)?0.5:0.32;ctx.lineWidth=1.6;ctx.setLineDash([])}
  else{ctx.strokeStyle=l[2]==='rift'?'rgba(255,150,80,0.32)':l[2]?'rgba(170,200,255,0.30)':'rgba(130,155,205,0.2)';ctx.lineWidth=l[2]?1.4:1;ctx.setLineDash(l[2]==='rift'?[6,5]:[]);if(fz)ctx.globalAlpha=0.5}
  ctx.stroke();ctx.globalAlpha=1;ctx.setLineDash([])}
 // routes of your armies
 const sf=selFleet();
 for(const fl of G.fleets){if(fl.own!==me||(!fl.mv&&!fl.path.length))continue;const pts=[];const fp=fleetPos(fl);if(fp){pts.push(toS(fp.x,fp.y));pts.push(toS(fp.b.x,fp.b.y))}else pts.push(toS(G.sys[fl.at].x,G.sys[fl.at].y));for(const id of fl.path)pts.push(toS(G.sys[id].x,G.sys[id].y));
  ctx.beginPath();pts.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=fl===sf?'rgba(255,255,255,0.9)':'rgba(255,255,255,0.35)';ctx.lineWidth=fl===sf?2:1.2;ctx.setLineDash([5,5]);ctx.lineDashOffset=-t*20;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0}
 // the move you are about to order
 const tgt=sf?(sel.to!=null?sel.to:hover&&hover.k==='sys'&&(hover.id!==sf.at||sf.mv)?hover.id:null):null;if(sf&&tgt!=null){const e=eta(sf,tgt);if(e){const ids=[e.from,...e.p];const pts=[];const fp=fleetPos(sf);if(fp)pts.push(toS(fp.x,fp.y));for(const id of ids)pts.push(toS(G.sys[id].x,G.sys[id].y));
   ctx.beginPath();pts.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=G.fac[me].color;ctx.lineWidth=3;ctx.setLineDash([9,6]);ctx.lineDashOffset=-t*30;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0}
  const ts=G.sys[tgt];const[tx,ty]=toS(ts.x,ts.y);ctx.beginPath();ctx.arc(tx,ty,sysR(ts)+12+Math.sin(t*5)*2,0,7);ctx.strokeStyle='#fff';ctx.lineWidth=2.4;ctx.stroke()}
 // systems
 const lab=cam.z>0.78;
 for(const s of G.sys){const[x,y]=toS(s.x,s.y);if(x<-40||y<-40||x>W+40||y>H+40)continue;const r=sysR(s);const c=sysColor(s);const fz=!!s.fog;const A=fz?0.38:1;
  ctx.globalAlpha=A;
  if(!fz&&s.owner>=0&&isP(s.owner)&&mode==='pol'){const g=ctx.createRadialGradient(x,y,0,x,y,r*3.2);g.addColorStop(0,rgba(c,0.4));g.addColorStop(1,rgba(c,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*3.2,0,7);ctx.fill()}
  if(G.battle[s.id]){ctx.beginPath();ctx.arc(x,y,r+7+Math.sin(t*6)*2,0,7);ctx.strokeStyle='rgba(255,85,95,0.9)';ctx.lineWidth=2;ctx.stroke()}
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=s.owner<0?'#55658d':'rgba(0,0,0,0.55)';ctx.stroke();
  if(s.occ>G.t){ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();ctx.strokeStyle='rgba(0,0,0,0.55)';ctx.lineWidth=1.5;for(let k=-r;k<r;k+=3.5){ctx.beginPath();ctx.moveTo(x+k,y-r);ctx.lineTo(x+k+r,y+r);ctx.stroke()}ctx.restore()}
  const o=s.owner>=0?G.fac[s.owner]:null;
  if(o&&o.overlord>=0){ctx.beginPath();ctx.arc(x,y,r+2.5,0,7);ctx.strokeStyle=fcol(o.overlord);ctx.lineWidth=1.6;ctx.stroke()}
  if(o&&o.union){ctx.beginPath();ctx.arc(x,y,r+2.5,0,7);ctx.strokeStyle=fcol(KOR);ctx.setLineDash([2.5,2.5]);ctx.lineWidth=1.6;ctx.stroke();ctx.setLineDash([])}
  if(s.cap){ctx.beginPath();ctx.arc(x,y,r+5,0,7);ctx.strokeStyle=c;ctx.globalAlpha=A*0.85;ctx.lineWidth=1.3;ctx.stroke();ctx.globalAlpha=A}
  if(s.crown){ctx.fillStyle='#f2e6c4';ctx.beginPath();const cy=y-r-9;ctx.moveTo(x-6,cy+5);ctx.lineTo(x-6,cy-1);ctx.lineTo(x-3,cy+2);ctx.lineTo(x,cy-3);ctx.lineTo(x+3,cy+2);ctx.lineTo(x+6,cy-1);ctx.lineTo(x+6,cy+5);ctx.closePath();ctx.fill()}
  if(s.hub){ctx.beginPath();ctx.arc(x,y,r+8,0,7);ctx.strokeStyle='rgba(255,220,140,0.55)';ctx.setLineDash([1.5,3]);ctx.lineWidth=1.2;ctx.stroke();ctx.setLineDash([])}
  if(s.unrest>=50&&s.owner>=0){ctx.fillStyle='#ff5d6c';ctx.beginPath();ctx.arc(x+r*0.8,y+r*0.8,2.6,0,7);ctx.fill()}
  const prog=(a,col,rr)=>{ctx.beginPath();ctx.arc(x,y,r+(rr||4),-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(a,0,1));ctx.strokeStyle=col;ctx.lineWidth=3;ctx.stroke()};
  if(s.def!=null&&G.t-s.siegeT<3)prog(s.def/defMax(s),'#ff5d6c');
  if(s.outpost)prog(1-(s.outpost.end-G.t)/(s.outpost.by===DEX&&G.phase===1?13.5:27),fcol(s.outpost.by));
  if(s.inc)prog(1-(s.inc.end-G.t)/36,fcol(DEX));
  if(s.job&&s.owner===me)prog(1-(s.job.end-G.t)/Math.max(1,(s.job.k==='dev'?DEV_TIME[s.dev+1]*YEAR:36)),'rgba(255,255,255,0.6)',6);
  ctx.globalAlpha=1;
  const isSel=sel&&sel.k==='sys'&&sel.id===s.id,isHov=hover&&hover.k==='sys'&&hover.id===s.id;
  if(isSel||isHov){ctx.beginPath();ctx.arc(x,y,r+7,0,7);ctx.strokeStyle=isSel?'#fff':'rgba(255,255,255,0.5)';ctx.lineWidth=1.5;ctx.stroke()}
  if(lab||s.cap||s.crown||isSel||isHov){const imp=s.cap||s.crown;ctx.font=`${imp?600:500} ${imp?12.5:11.5}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='top';ctx.lineWidth=3;ctx.strokeStyle='rgba(5,9,18,0.9)';ctx.strokeText(s.name,x,y+r+5);
   ctx.fillStyle=fz?'rgba(170,185,215,0.5)':s.owner===me?'#fff':'rgba(220,228,245,0.8)';ctx.fillText(s.name,x,y+r+5)}}
 // armies: badges with strength
 hits=[];const groups={};
 for(const k in G.lbat||{}){const B=G.lbat[k];const a=G.sys[B.a],b=G.sys[B.b];const[x,y]=toS(a.x+(b.x-a.x)*B.s,a.y+(b.y-a.y)*B.s);ctx.beginPath();ctx.arc(x,y,16+Math.sin(t*6)*2,0,7);ctx.strokeStyle='rgba(255,85,95,0.9)';ctx.lineWidth=2;ctx.stroke()}
 const lbi={};for(const fl of G.fleets){const fp=fleetPos(fl);if(fp){let[x,y]=toS(fp.x,fp.y);if(fl.lb){const n=(lbi[fl.lb]=(lbi[fl.lb]||0)+1)-1;const B=G.lbat&&G.lbat[fl.lb],la=B?Math.atan2(G.sys[B.b].y-G.sys[B.a].y,G.sys[B.b].x-G.sys[B.a].x):fp.ang;const side=n%2?1:-1,off=side*(13+18*Math.abs(Math.sin(la))+Math.floor(n/2)*22);x+=-Math.sin(la)*off;y+=Math.cos(la)*off}drawFleet(fl,x,y,fp.ang,fl===sf,true)}else(groups[fl.at]=groups[fl.at]||[]).push(fl)}
 for(const k in groups){const s=G.sys[k];const[x,y]=toS(s.x,s.y);const r=sysR(s);const l=groups[k].sort((a,b)=>(b.own===me)-(a.own===me));l.forEach((fl,i)=>{const sp=19;drawFleet(fl,x+r+8,y-((l.length-1)*sp)/2+i*sp,0,fl===sf,false)})}
}
function rrect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
// An army is a small badge: faction colour, strength, and an arrow while it travels.
function drawFleet(fl,x,y,ang,isSel,moving){const c=fcol(fl.own);const mine=fl.own===H_();const foe=!mine&&atWar(fl.own,H_());const v=Math.round(strF(fl));
 ctx.font=`700 ${mine?12:11}px ${FONT}`;const tw=ctx.measureText(String(v)).width;const h=mine?18:16,cw=h-8;const w=cw+tw+13;
 const bx=moving?x-w/2:x,by=y-h/2;
 if(moving){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.beginPath();ctx.moveTo(w/2+10,0);ctx.lineTo(w/2+3,-5.5);ctx.lineTo(w/2+3,5.5);ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.restore()}
 rrect(bx,by,w,h,4);ctx.fillStyle=mine?'rgba(13,20,36,0.96)':'rgba(13,20,36,0.86)';ctx.fill();ctx.lineWidth=isSel||foe?2:1;ctx.strokeStyle=isSel?'#ffffff':foe?'#ff4d55':mine?c:rgba(c,0.6);ctx.stroke();
 rrect(bx+4,by+4,cw,h-8,2);ctx.fillStyle=c;ctx.fill();if(fl.n.F>0.01){ctx.fillStyle='#050912';ctx.beginPath();ctx.arc(bx+4+cw/2,by+h/2,1.7,0,7);ctx.fill()}
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=mine?'#fff':foe?'#ff8a8f':'rgba(220,228,245,0.85)';ctx.fillText(String(v),bx+cw+8,by+h/2+0.5);
 if(fl.pl){ctx.beginPath();ctx.arc(bx+w/2,by+h/2,w/2+4,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-(fl.pl.end-G.t)/5));ctx.strokeStyle='#ffb547';ctx.lineWidth=2;ctx.stroke()}
 hits.push({id:fl.id,x:bx+w/2,y:by+h/2,w:w/2+3,h:h/2+3})}
function hitTest(x,y,sysFirst){let best=null,bd=1e9;const sysHit=()=>{for(const s of G.sys){const[sx,sy]=toS(s.x,s.y);const d=Math.hypot(sx-x,sy-y);if(d<Math.max(13,sysR(s)+6)+hitPad&&d<bd){bd=d;best={k:'sys',id:s.id}}}};
 if(sysFirst){sysHit();if(best)return best}
 for(const h of hits){if(Math.abs(h.x-x)<=h.w+hitPad&&Math.abs(h.y-y)<=h.h+hitPad){const d=Math.hypot(h.x-x,h.y-y);if(d<bd){bd=d;best={k:'fleet',id:h.id}}}}if(best)return best;sysHit();return best}
/* ---------- minimap ---------- */
const miniC=$('#miniC'),mctx=miniC.getContext('2d');let miniDirty=true,miniBox=null;
function drawMini(){if(!G)return;terrUpdate();const r=miniC.getBoundingClientRect();if(!r.width)return;const d=DPR;if(miniC.width!==Math.round(r.width*d)||miniC.height!==Math.round(r.height*d)){miniC.width=Math.round(r.width*d);miniC.height=Math.round(r.height*d)}
 const w=miniC.width,h=miniC.height;mctx.setTransform(1,0,0,1,0,0);mctx.fillStyle='#070c18';mctx.fillRect(0,0,w,h);
 const sc=Math.min(w/terr.w,h/terr.h);const ox=(w-terr.w*sc)/2,oy=(h-terr.h*sc)/2;miniBox={sc,ox,oy};
 mctx.strokeStyle='rgba(130,155,205,0.16)';mctx.lineWidth=1;mctx.beginPath();for(const l of G.lanes){const a=G.sys[l[0]],b=G.sys[l[1]];mctx.moveTo(ox+(a.x-terr.x0)*sc,oy+(a.y-terr.y0)*sc);mctx.lineTo(ox+(b.x-terr.x0)*sc,oy+(b.y-terr.y0)*sc)}mctx.stroke();
 for(const s of G.sys){const x=ox+(s.x-terr.x0)*sc,y=oy+(s.y-terr.y0)*sc;mctx.globalAlpha=s.fog?0.4:1;mctx.fillStyle=s.owner<0?'#3a4766':sysColor(s);mctx.beginPath();mctx.arc(x,y,(s.cap?2.6:1.7)*d,0,7);mctx.fill()}
 mctx.globalAlpha=1;
 for(const fl of G.fleets){if(fl.own!==H_())continue;const fp=fleetPos(fl);const p=fp||G.sys[fl.at];mctx.fillStyle='#ffffff';mctx.fillRect(ox+(p.x-terr.x0)*sc-1.5*d,oy+(p.y-terr.y0)*sc-1.5*d,3*d,3*d)}
 const[a,b]=toW(0,0),[c2,e]=toW(W,H);mctx.strokeStyle='rgba(255,255,255,0.7)';mctx.lineWidth=1.2*d;mctx.strokeRect(ox+(a-terr.x0)*sc,oy+(b-terr.y0)*sc,(c2-a)*sc,(e-b)*sc)}
function miniToWorld(ev){if(!miniBox)return null;const r=miniC.getBoundingClientRect();const px=(ev.clientX-r.left)/r.width*miniC.width,py=(ev.clientY-r.top)/r.height*miniC.height;return[(px-miniBox.ox)/miniBox.sc+terr.x0,(py-miniBox.oy)/miniBox.sc+terr.y0]}
