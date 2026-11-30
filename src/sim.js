//@SIM-BEGIN
const YEAR=18,MATCH=900;
const SOL=0,KOR=1,DEX=2,RAV=3;
const PK=['sol','kor','dex','rav'];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function rngMake(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
let G=null,R=Math.random;
const pick=a=>a[Math.floor(R()*a.length)];
const SHIP={L:{name:'Cruiser',pl:'Cruisers',cost:40,atk:4,hull:25,jump:4,siege:0,build:18},N:{name:'Battleship',pl:'Battleships',cost:90,atk:8,hull:70,jump:6,siege:0.5,build:36},S:{name:'Siege ship',pl:'Siege ships',cost:70,atk:2,hull:35,jump:7,siege:4,build:36}};
const FLAG={sol:{name:'Throne Aegis',atk:20,hull:400,jump:7,value:300},kor:{name:'Concord Carrier',atk:12,hull:350,jump:6,value:300},dex:{name:'Vanguard',atk:30,hull:300,jump:6,value:300},rav:{name:'The Ordu',atk:15,hull:600,jump:6,value:400}};
const SB=[null,{atk:15,hull:250,def:100,up:5,cost:150},{atk:30,hull:500,def:200,up:10,cost:200}];
const TLM=[0.85,1,1.15,1.3];
const DEV_OUT=[0,4,9,15,22,30,39,49,60],DEV_COST=[0,0,35,70,120,180,260,350,450],DEV_TIME=[0,0,1,1.5,2,2.5,3,3.5,4]
// Colonies reach level 5; the imperial Throneworld goes to 8.
const devMax=s=>s.throne?8:5;;
const PDEF=[
 {key:'sol',name:'Solaris',type:'Imperial court',color:'#ffd56b',meter:'Legitimacy'},
 {key:'kor',name:'Praxium Korva',type:'Commonwealth',color:'#3ef0a0',meter:'Union'},
 {key:'dex',name:'Dexar',type:'Revolution',color:'#ff3f6f',meter:'Legitimacy'},
 {key:'rav',name:'Ravagers',type:'Horde',color:'#ff8a2b',meter:'Dread'}];
const ARCH={
 warlord:{label:'Warlord',color:'#8f9bc0',bias:-10,thr:1.2,fleet:{N:4,L:2,S:1},dev:[1,3]},
 merchant:{label:'Merchant',color:'#7fb8e8',bias:0,thr:99,fleet:{N:1,L:2},dev:[3,4]},
 loyalist:{label:'Loyalist',color:'#c9b48a',bias:40,thr:1.8,fleet:{N:3,L:2},dev:[2,3]},
 reformist:{label:'Reformist',color:'#c98fb8',bias:-30,thr:1.6,fleet:{N:2,L:3,S:1},dev:[2,4]},
 zealot:{label:'Zealot',color:'#a08cf0',bias:15,thr:1.4,fleet:{N:4,L:1},dev:[2,2]},
 nomad:{label:'Nomad Clan',color:'#b98a5e',bias:0,thr:1.0,fleet:{L:5,N:1},dev:[1,1]},
 free:{label:'Free System',color:'#7d879c',bias:0,thr:99,fleet:{L:2},dev:[1,1]}};
const CDEF0=[['Aurelian Marches','loyalist'],['Choir of Vesh','zealot'],['Orion Legion','loyalist'],['Lumen Syndicate','merchant'],['Cassiel Exchange','merchant'],['Marrow Consortium','merchant'],['Hadrak Clique','warlord'],['Kepler Directorate','reformist'],['Halcyon Republic','reformist'],['Iskand Pact','warlord'],['Vorne Clique','warlord'],['Ember Synod','zealot'],['Khadar Clan','nomad'],['Ulvane Clan','nomad'],['Shrike Clan','nomad']];
const CSIZE0=[6,6,6,5,5,5,7,5,5,7,7,6,3,3,3];
const REG0={core:{cx:800,cy:520,rx:165,ry:118,n:17,md:44,name:'The Core'},orion:{cx:420,cy:215,rx:250,ry:135,n:16,md:52,name:'Orion Arm'},perseus:{cx:1185,cy:215,rx:265,ry:140,n:21,md:47,name:'Perseus Arm'},scutum:{cx:420,cy:835,rx:280,ry:150,n:25,md:44,name:'Scutum Arm'},norma:{cx:1185,cy:835,rx:245,ry:140,n:15,md:52,name:'Norma Arm'},expanse:{cx:800,cy:1105,rx:560,ry:58,n:14,md:56,name:'Outer Expanse'}};
const PLAN0={core:[['sol',5,'center'],['c0'],['c1']],orion:[['sol2',3,'center'],['c2'],['c3']],perseus:[['kor',4,'outer'],['c4'],['c5'],['c6']],scutum:[['dex',3,'outer'],['frontier',5,'near'],['c7'],['c8'],['c9']],norma:[['c10'],['c11']],expanse:[['rav',3,'center'],['c12'],['c13'],['c14']]};
let CDEF=CDEF0,CSIZE=CSIZE0,REG=REG0,PLAN=PLAN0,CFG={K:1,Q:1,D:1,s:1,JF:1,key:'classic'};
const SIZES={classic:{K:1,label:'Classic'},large:{K:1.6,label:'Large'},vast:{K:2.2,label:'Vast'}};
const SUF={loyalist:['Marches','Legion','Palatinate','Margraviate','Wardens','Crownguard'],zealot:['Synod','Choir','Covenant','Cantorate','Order'],merchant:['Syndicate','Exchange','Consortium','Guild','Compact','Freeport'],warlord:['Clique','Pact','Junta','Dominion','Hegemony','Warhost'],reformist:['Directorate','Republic','Assembly','Council','Collective'],nomad:['Clan']};
const REGPOOL={core:['loyalist','zealot','loyalist'],orion:['loyalist','merchant','warlord'],perseus:['merchant','warlord','merchant','reformist'],scutum:['reformist','warlord','reformist','zealot'],norma:['warlord','zealot','merchant','reformist']};
const ASIZE={loyalist:6,zealot:6,merchant:5,warlord:7,reformist:5};
function cfgFor(key){const K=(SIZES[key]||SIZES.classic).K;return{K,Q:Math.sqrt(K),D:Math.pow(K,0.75),s:Math.sqrt(K),JF:Math.pow(K,-0.35),key}}
function buildCfg(key){CFG=cfgFor(key);const{K,Q,s}=CFG;if(K===1){CDEF=CDEF0;CSIZE=CSIZE0;REG=REG0;PLAN=PLAN0;return}
 REG={};for(const k in REG0){const r=REG0[k];REG[k]=Object.assign({},r,{cx:r.cx*s,cy:r.cy*s,rx:r.rx*s,ry:r.ry*s,n:Math.round(r.n*K)})}
 const pl={core:[['sol',5,'center']],orion:[['sol2',3,'center']],perseus:[['kor',4,'outer']],scutum:[['dex',3,'outer'],['frontier',5,'near']],norma:[],expanse:[['rav',3,'center']]};
 const classic={};CDEF0.forEach(c=>(classic[c[1]]=classic[c[1]]||[]).push(c[0]));const used=new Set();
 const nameFor=a=>{if(classic[a]&&classic[a].length){const n=classic[a].shift();used.add(n);return n}for(let k=0;k<200;k++){const b=pick(SYL1)+pick(SYL2)+pick(SYL3);const n=b+' '+pick(SUF[a]);if(!used.has(n)&&!used.has(b)){used.add(n);used.add(b);return n}}return 'Clique '+used.size};
 CDEF=[];CSIZE=[];PLAN={};
 for(const rk in REG){const r=REG[rk];const P=pl[rk].map(([t,c,a])=>[t,Math.round(c*Q),a]);PLAN[rk]=P.slice();let cap=Math.floor(r.n*(rk==='core'?0.94:0.88))-P.reduce((a,p)=>a+p[1],0);
  if(rk==='expanse'){const nn=K>=2?4:3,sz=Math.round(3*Q);for(let i=0;i<nn;i++){const j=CDEF.length;CDEF.push([nameFor('nomad'),'nomad']);CSIZE.push(sz);PLAN[rk].push(['c'+j])}continue}
  let i=0;const pool=REGPOOL[rk];while(cap>=4){const a=pool[i++%pool.length];const sz=Math.min(cap,ASIZE[a]+(R()<0.35?1:0)-(R()<0.25?1:0));const j=CDEF.length;CDEF.push([nameFor(a),a]);CSIZE.push(sz);PLAN[rk].push(['c'+j]);cap-=sz}}}
// minor-faction palette: picked to be far apart in OKLab and from the four powers' colours
const CPAL=['#5b8cff','#b07cff','#68f3f3','#f368c9','#a7c464','#e8ecf4','#c49e64','#dd39ef','#68c9f3','#d28997','#b8ef39','#eba2eb','#e0bdae'];
function oklab(hex){const L=c=>{c/=255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4};const n=parseInt(hex.slice(1),16);const r=L(n>>16),g=L((n>>8)&255),b=L(n&255);const l=Math.cbrt(0.4122*r+0.5363*g+0.0514*b),m=Math.cbrt(0.2119*r+0.6807*g+0.1074*b),q=Math.cbrt(0.0883*r+0.2817*g+0.6300*b);return[0.2105*l+0.7936*m-0.0041*q,1.978*l-2.4286*m+0.4506*q,0.0259*l+0.7828*m-0.8087*q]}
function colorCliques(){// neighbours (sharing a lane) and nearby factions get the most different colours
 const N=G.fac.length,adj=G.fac.map(()=>new Float32Array(N));for(const l of G.lanes){const a=G.sys[l[0]].owner,b=G.sys[l[1]].owner;if(a>=0&&b>=0&&a!==b){adj[a][b]++;adj[b][a]++}}
 const ctr=G.fac.map(f=>{const S=G.sys.filter(s=>s.owner===f.id);if(!S.length)return null;return[S.reduce((t,s)=>t+s.x,0)/S.length,S.reduce((t,s)=>t+s.y,0)/S.length]});
 const W=(a,b)=>{if(!ctr[a]||!ctr[b])return 0.05;const d=Math.hypot(ctr[a][0]-ctr[b][0],ctr[a][1]-ctr[b][1]);return(adj[a][b]?6:0)+1/(1+(d/260)**2)};
 const done=G.fac.filter(f=>f.kind!=='clique').map(f=>f.id);const lab=G.fac.map(f=>f.kind!=='clique'?oklab(f.color):null);const P=CPAL.map(oklab),used=new Array(CPAL.length).fill(0);
 const order=G.fac.filter(f=>f.kind==='clique').sort((a,b)=>adj[b.id].reduce((t,v)=>t+v,0)-adj[a.id].reduce((t,v)=>t+v,0)||a.id-b.id);
 for(const f of order){let bi=0,bc=1e9;P.forEach((c,k)=>{let cost=used[k]*0.6;for(const g of done){const o=lab[g];const de=Math.hypot(c[0]-o[0],c[1]-o[1],c[2]-o[2]);cost+=W(f.id,g)*Math.exp(-de/0.07)}if(cost<bc){bc=cost;bi=k}});
  f.color=CPAL[bi];lab[f.id]=P[bi];used[bi]++;done.push(f.id)}}
function tint(hex,a){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const t=a>0?255:0,m=Math.abs(a);r=Math.round(r+(t-r)*m);g=Math.round(g+(t-g)*m);b=Math.round(b+(t-b)*m);return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
// Real names with distances in light-years (from the Sun; in the Core, from Sagittarius A*), sorted nearest first.
// Sources: Reid et al. 2019 BeSSeL maser parallaxes for the arms (G-names are galactic coordinates), Gillessen et al. 2017
// and Peissker et al. 2020 for the S-stars, Paumard et al. 2006 for IRS offsets, Wikipedia for named stars, clusters and dwarfs.
const STARS={"core":[["S4711",0.0099],["S62",0.0119],["S4714",0.0135],["S55",0.0142],["S2",0.0165],["S38",0.0186],["S21",0.0288],["S18",0.0313],["S13",0.0347],["S14",0.0377],["S12",0.0393],["S17",0.0468],["S39",0.0487],["S60",0.051],["S8",0.0532],["S29",0.0563],["S31",0.0591],["S19",0.0684],["S1",0.0783],["S33",0.0864],["IRS 16",0.107],["S24",0.1242],["IRS 29",0.128],["IRS 33",0.183],["IRS 13",0.441],["IRS 34",0.47],["IRS 3",0.503],["IRS 1W",0.542],["IRS 9",0.569],["IRS 7",0.586],["IRS 15",0.874],["Sgr A West",3.3],["Sgr A East",8.2],["Circumnuclear Disk",9.8],["Arches Cluster",88],["Quintuplet Cluster",102],["Pistol Star",102],["The Brick",148],["Sgr C",244],["Sgr B2",340],["Sgr D",557]],
 "orion":[["Proxima Centauri",4.25],["Alpha Centauri",4.34],["Barnard’s Star",5.96],["Wolf 359",7.86],["Lalande 21185",8.3],["Sirius",8.61],["Luyten 726-8",8.77],["Ross 154",9.71],["Epsilon Eridani",10.47],["Ross 128",11.01],["EZ Aquarii",11.11],["61 Cygni",11.4],["Procyon",11.46],["Groombridge 34",11.62],["Epsilon Indi",11.87],["Tau Ceti",11.91],["Luyten’s Star",12.35],["Teegarden’s Star",12.5],["Kapteyn’s Star",12.83],["Altair",16.73],["Gliese 581",20.5],["Vega",25],["Fomalhaut",25.1],["Groombridge 1830",29.9],["Pollux",33.8],["Arcturus",36.7],["TRAPPIST-1",40.7],["Capella",43.5],["Aldebaran",66.6],["Regulus",79.3],["Gacrux",88.6],["Algol",94],["Achernar",139],["Kaus Australis",143],["Alphard",177],["Peacock",179],["HD 140283",200],["Schedar",228],["Nunki",228],["Spica",250],["Bellatrix",252],["Canopus",309],["Acrux",322],["Rasalgethi",360],["Pleiades",444],["Polaris",446],["Mirfak",506],["Suhail",545],["Betelgeuse",548],["Antares",554],["Shaula",571],["Avior",605],["Rigel",848],["Mintaka",1250],["Alnilam",1250],["Alnitak",1260],["Orion Nebula",1350],["Deneb",2030]],
 "perseus":[["G192.16-3.81",4940],["G183.72-3.66",5180],["Sharpless 255",5430],["G173.48+2.44",5490],["G170.65-0.24",6130],["W3",6370],["Crab Nebula",6500],["G188.79+1.03",6580],["Sharpless 252",6850],["G136.84+1.16",6940],["G174.20-0.07",6980],["G122.01-7.08",7090],["Bubble Nebula",7100],["Double Cluster",7500],["Heart Nebula",7500],["Soul Nebula",7500],["S Persei",7900],["NGC 457",7920],["G108.59+0.49",8050],["G108.42+0.89",8150],["NGC 7380",8500],["NGC 7538",8630],["NGC 663",8800],["G98.03+1.44",8910],["PZ Cassiopeiae",9160],["Rho Cassiopeiae",9160],["Pacman Nebula",9190],["G236.81+1.98",10000],["G110.19+2.47",10400],["G108.47-2.81",10600],["G111.23-1.23",10900],["Cassiopeia A",11000],["G100.37-3.57",11300],["G111.25-0.76",11600],["G108.20+0.58",14400],["G94.60-1.79",14800],["G229.57+0.15",15000],["G95.29-0.93",15800],["G70.18+1.74",20900],["G49.41+0.32",24700],["G60.57-0.18",27000],["G49.26+0.31",28900],["G32.79+0.19",31700],["G48.60+0.02",35100],["G43.16+0.01",36200],["G40.62-0.13",40800],["G40.42+0.70",41800],["G31.24-0.11",42900],["G42.03+0.19",45900]],
 "scutum":[["G339.88-1.25",6800],["G12.68-0.18",7840],["G12.90-0.24",7990],["G12.88+0.48",8070],["G12.90-0.26",8240],["G359.61-0.24",8700],["G19.36-0.03",9270],["G10.32-0.15",9510],["G12.81-0.19",9510],["G0.31-0.20",9540],["G5.88-0.39",9760],["G30.74-0.04",10000],["G30.81-0.05",10200],["G23.65-0.12",10400],["G9.21-0.20",10800],["G348.70-1.04",11000],["G11.91-0.61",11000],["G18.87+0.05",11000],["G30.97-0.14",11100],["G30.22-0.18",11500],["G16.58-0.05",11700],["G31.41+0.30",12200],["G13.87+0.28",12800],["G30.41-0.23",12900],["G305.20+0.01",13000],["G11.10-0.11",13300],["G24.63-0.32",13500],["G28.39+0.08",14100],["G28.30-0.38",14800],["G29.86-0.04",14800],["G30.19-0.16",15400],["G31.28+0.06",15500],["G29.95-0.01",15800],["G28.83-0.25",16300],["G32.04+0.05",16500],["G31.58+0.07",17800],["Stephenson 2",19000],["G23.25-0.24",19300],["Alicante 10",19600],["Alicante 8",20000],["G28.14-0.00",20600],["G29.98+0.10",20900],["G30.70-0.06",21300],["RSGC1",21500],["RSGC3",22000],["G30.78+0.20",23300],["G33.09-0.07",24300],["G27.36-0.16",26100],["G33.39+0.00",28900],["G25.70+0.04",33300]],
 "norma":[["G10.62-0.33",9010],["G6.79-0.25",11300],["G13.71-0.08",12400],["G19.00-0.02",13200],["G23.20-0.37",13600],["G22.35+0.06",14100],["G15.66-0.49",14800],["G23.38+0.18",15700],["G23.00-0.41",15900],["G10.62-0.38",16100],["G1.14-0.12",16800],["G9.62+0.19",16800],["G24.85+0.08",18500],["G23.43-0.18",19200],["G23.70-0.19",20300],["G24.78+0.08",21700],["G0.37+0.03",26100],["G12.02-0.03",30800]],
 "expanse":[["Messier 4",6030],["NGC 6397",7800],["Messier 22",10600],["NGC 6752",13000],["Messier 10",14300],["47 Tucanae",14500],["Omega Centauri",15800],["Messier 12",16400],["Messier 55",17600],["Messier 28",18300],["Messier 62",21500],["Messier 13",24100],["Messier 5",24500],["Messier 92",26700],["S5-HVS1",28100],["Messier 80",32600],["Messier 56",32900],["Messier 68",33600],["Messier 3",33900],["Messier 15",35700],["Messier 2",38100],["NGC 1851",39500],["Messier 79",42100],["Messier 53",58000],["NGC 4147",60300],["US 708",60300],["Draco II",70100],["Segue 1",75000],["Palomar 5",76000],["Sagittarius Dwarf",80400],["Ursa Major II",98000],["Reticulum II",103000],["Segue 2",114000],["Willman 1",126000],["Coma Berenices Dwarf",143000],["Large Magellanic Cloud",163000],["Boötes I",197000],["Ursa Minor Dwarf",200000],["Small Magellanic Cloud",204000],["Palomar 14",244000],["Draco Dwarf",260000],["NGC 2419",275000],["Sculptor Dwarf",290000],["Sextans Dwarf",290000],["Palomar 4",326000],["Carina Dwarf",330000],["Crater II",383000],["Antlia 2",405000],["Fornax Dwarf",466000],["Hercules Dwarf",479000],["Leo II",690000],["Leo I",820000],["Leo T",1330000],["Andromeda Galaxy",2450000],["Triangulum Galaxy",2880000]]};
// Most recognisable Local Arm names first: a small map takes these before lesser neighbours.
const FAMOUS=['Proxima Centauri','Alpha Centauri','Sirius','Barnard’s Star','Vega','Betelgeuse','Rigel','Polaris','Arcturus','Deneb','Tau Ceti','Altair','Aldebaran','Antares','Canopus','Pleiades','Procyon','Epsilon Eridani','Capella','Spica','Wolf 359','TRAPPIST-1','61 Cygni','Fomalhaut','Regulus','Pollux','Kapteyn’s Star','Algol','Achernar','Bellatrix'];
const SYL1=['Ar','Bel','Cor','Dra','El','Fen','Gal','Hel','Ix','Jor','Kael','Lyr','Mar','Nev','Or','Pra','Quel','Ry','Sel','Tor','Ul','Vey','Wex','Xan','Yr','Zan','Ast','Cyr','Nyx','Vol','Tal','Sar','Om','Kes','Bry'];
const SYL2=['a','e','i','o','ae','ia','or','an','is','us','on','ex','ar','en','ul','y'];
const SYL3=['ra','ne','tis','dor','mir','lon','vos','thea','gard','phi','kos','rin','dar','nus','vel','x','ce','th','mos'];
const key=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const isP=i=>i>=0&&i<4;
const isH=i=>!!G.humans&&G.humans.includes(i);
const tn=(g,b,d)=>'tn:'+g+':'+b+':'+(d||'info');
const F=i=>G.fac[i];
const tlm=i=>TLM[G.fac[i].tl];
// battle width: per faction, only this much strength fights at once; the rest waits in reserve
const BWIDTH=1500;const bWidth=i=>BWIDTH*tlm(i);
// force limit grows with development; every faction gets at least FL_MIN. Army above it costs 3x upkeep.
const FL_MIN=800,FL_DEV=40;function forceLimit(i){let d=0;for(const s of G.sys)if(s.owner===i)d+=s.dev;return(FL_MIN+FL_DEV*d)*(i===RAV||G.fac[i].arch==='nomad'?2:1)*tlm(i)}
const atWar=(a,b)=>a!==b&&a>=0&&b>=0&&!!G.war[key(a,b)];
const fmtT=t=>{t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function log(txt,k,sid,who,priv){G.evn=(G.evn||0)+1;sid=sid==null?-1:sid;const e={n:G.evn,t:G.t,txt,k:k||'info',sid,who:who||[]};if(priv)e.priv=1;if(sid>=0&&G.fog&&G._vis)e.vs=(G.humans||[]).filter(h=>!G._vis[h]||G._vis[h][sid]);G.ev.push(e);if(G.ev.length>220)G.ev.splice(0,40);}

/* ---------- map ---------- */
function segX(p1,p2,p3,p4){const d=(a,b,c)=>(c.x-a.x)*(b.y-a.y)-(b.x-a.x)*(c.y-a.y);const d1=d(p3,p4,p1),d2=d(p3,p4,p2),d3=d(p1,p2,p3),d4=d(p1,p2,p4);return((d1>0)!==(d2>0))&&((d3>0)!==(d4>0));}
function genMap(){
 const sys=[],used=new Set(),lanes=[];
 const regs=Object.keys(REG);
 for(const rk of regs){const r=REG[rk];let md=r.md,made=0,tries=0;
  while(made<r.n){if(tries++>2500){md*=0.93;tries=0}
   const a=R()*Math.PI*2,rr=Math.sqrt(R());const x=r.cx+Math.cos(a)*r.rx*rr,y=r.cy+Math.sin(a)*r.ry*rr;
   let ok=true;for(const s of sys){const d=Math.hypot(s.x-x,s.y-y);if(d<(s.reg===rk?md:58)){ok=false;break}}
   if(!ok)continue;sys.push({id:sys.length,x,y,reg:rk,name:'',adj:[]});made++;}}
 const dist=(a,b)=>Math.hypot(sys[a].x-sys[b].x,sys[a].y-sys[b].y);
 const addLane=(a,b,kind)=>{if(a===b||sys[a].adj.includes(b))return false;sys[a].adj.push(b);sys[b].adj.push(a);lanes.push([a,b,kind||'']);return true};
 const crosses=(a,b)=>{for(const[c,d]of lanes){if(c===a||c===b||d===a||d===b)continue;if(segX(sys[a],sys[b],sys[c],sys[d]))return true}return false};
 const regIds=rk=>sys.filter(s=>s.reg===rk).map(s=>s.id);
 for(const rk of regs){const ids=regIds(rk);const inT=new Set([ids[0]]);
  while(inT.size<ids.length){let best=null,bd=1e9;for(const a of inT)for(const b of ids){if(inT.has(b))continue;const d=dist(a,b);if(d<bd){bd=d;best=[a,b]}}addLane(best[0],best[1]);inT.add(best[1])}
  for(const a of ids){const near=ids.filter(b=>b!==a).sort((p,q)=>dist(a,p)-dist(a,q)).slice(0,3);
   for(const b of near){if(sys[a].adj.length>=4||sys[b].adj.length>=4||sys[a].adj.includes(b))continue;if(dist(a,b)>REG[rk].md*2.2)continue;if(crosses(a,b))continue;if(R()<0.62)addLane(a,b)}}}
 const pairs=(ra,rb,k,fa,fb)=>{let A=regIds(ra),B=regIds(rb);if(fa)A=fa(A);if(fb)B=fb(B);const ps=[];for(const a of A)for(const b of B)ps.push([dist(a,b),a,b]);ps.sort((p,q)=>p[0]-q[0]);const out=[],ua=new Set(),ub=new Set();for(const[,a,b]of ps){if(ua.has(a)||ub.has(b))continue;out.push([a,b]);ua.add(a);ub.add(b);if(out.length>=k)break}return out};
 for(const arm of ['orion','perseus','scutum','norma'])for(const[a,b]of pairs('core',arm,Math.round(2*CFG.Q)))addLane(a,b,'core');
 const top=A=>A.filter(i=>sys[i].y<230*CFG.s),bot=A=>A.filter(i=>sys[i].y>800*CFG.s);
 for(const[a,b]of pairs('orion','perseus',1,top,top))addLane(a,b,'touch');
 for(const[a,b]of pairs('scutum','norma',1,bot,bot))addLane(a,b,'touch');
 for(const[a,b]of pairs('expanse','scutum',1))addLane(a,b,'rift');
 for(const[a,b]of pairs('expanse','norma',1))addLane(a,b,'rift');
 {const E=regIds('expanse').sort((p,q)=>sys[q].x-sys[p].x)[0];const P=regIds('perseus').sort((p,q)=>sys[q].x-sys[p].x)[0];addLane(E,P,'rift')}
 // territory
 for(const s of sys)s.owner=undefined;
 const caps={};const groups={};
 for(const rk of regs){const ids=regIds(rk);const r=REG[rk];
  for(const[tag,cnt0,anchor]of PLAN[rk]){
   const cnt=cnt0||CSIZE[+tag.slice(1)];const free=ids.filter(i=>sys[i].owner===undefined);if(!free.length)break;let seed;
   if(anchor==='center')seed=free.sort((p,q)=>Math.hypot(sys[p].x-r.cx,sys[p].y-r.cy)-Math.hypot(sys[q].x-r.cx,sys[q].y-r.cy))[0];
   else if(anchor==='outer')seed=free.sort((p,q)=>Math.hypot(sys[q].x-800*CFG.s,sys[q].y-520*CFG.s)-Math.hypot(sys[p].x-800*CFG.s,sys[p].y-520*CFG.s))[0];
   else if(anchor==='near')seed=free.sort((p,q)=>dist(p,caps.dex)-dist(q,caps.dex))[0];
   else{const asg=ids.filter(i=>sys[i].owner!==undefined);seed=free.sort((p,q)=>{const m=x=>asg.length?Math.min(...asg.map(a=>dist(a,x))):-Math.hypot(sys[x].x-r.cx,sys[x].y-r.cy);return m(q)-m(p)})[0]}
   const grp=[seed];sys[seed].owner=tag;
   while(grp.length<cnt){let best=-1,bd=1e9;for(const g of grp)for(const b of sys[g].adj){if(sys[b].reg!==rk||sys[b].owner!==undefined)continue;const d=dist(seed,b);if(d<bd){bd=d;best=b}}
    if(best<0)for(const b of ids){if(sys[b].owner!==undefined)continue;const d=dist(seed,b);if(d<bd){bd=d;best=b}}
    if(best<0)break;sys[best].owner=tag;grp.push(best)}
   caps[tag]=seed;groups[tag]=grp}}
 return{sys,lanes,caps,groups};
}

// Real names by true distance: in each region the systems nearest Sol on the map get the objects nearest the Sun
// (in the Core, nearest Sagittarius A*). Only names a player can read are used (PLAIN): catalogue codes such as
// "G13.71-0.08" or "S4711" mean nothing to players (owner, 2026-11-25), so other systems get invented names.
// Real names are spread evenly over the region in distance order; invented names fill the gaps.
const KEEPNUM=new Set(['Wolf 359','61 Cygni','TRAPPIST-1','47 Tucanae']);
const RENAME={'Messier 13':'Hercules Cluster','HD 140283':'Methuselah','Sgr A West':'Sagittarius A West','Sgr A East':'Sagittarius A East','Sgr C':'Sagittarius C','Sgr D':'Sagittarius D'};
const PLAIN=n=>KEEPNUM.has(n)||!(/\d/.test(n)||/ (I|II|III|IV)$/.test(n));
const STA=['Ca','Ve','Ta','Ori','Ly','Me','Sa','Ka','No','Ae','Ze','Ri','Tho','Ira','Su','Al','Ny','Ce','Da','Ele','Va','Is','Pe','Co','Ar','Hal','Mo','Te'],STM=['ra','li','ne','va','ro','te','si','la','mi','do','','','',''],STE=['n','s','r','th','ra','ris','nus','tar','lon','vel','mir','des','ion','na','is','ce','phe','ra','sa'];
function inventName(used){for(let k=0;k<400;k++){const w=pick(STA)+pick(STM)+pick(STE);if(w.length>=4&&w.length<=9&&!/(.)\1|[aeiou]{3}|iio/i.test(w)&&!used.has(w)){used.add(w);return w}}return 'Nameless '+used.size}
function nameStars(fixed){const keep=new Set(fixed),used=new Set(fixed.map(i=>G.sys[i].name));
 for(const f of G.fac)used.add(f.name.split(' ')[0]);
 const sol=G.sys[fixed[1]],thr=G.sys[fixed[0]];
 const spread=(L,n)=>L.length<=n?L.slice():Array.from({length:n},(_,i)=>L[n>1?Math.round(i*(L.length-1)/(n-1)):0]);
 for(const rk in REG){const ref=rk==='core'?thr:sol;const d=s=>Math.hypot(s.x-ref.x,s.y-ref.y);
  const ids=G.sys.filter(s=>s.reg===rk&&!keep.has(s.id)).sort((a,b)=>d(a)-d(b)||a.id-b.id);
  const L=(STARS[rk]||[]).map(e=>[RENAME[e[0]]||e[0],e[1]]).filter(e=>PLAIN(e[0])&&!used.has(e[0])),n=ids.length;
  let pk=L.length<=n?L:rk==='orion'?FAMOUS.map(f=>L.find(e=>e[0]===f)).filter(Boolean).concat(L.filter(e=>!FAMOUS.includes(e[0]))).slice(0,n):spread(L,n);
  pk=pk.slice().sort((a,b)=>a[1]-b[1]);const m=pk.length,slot=new Map();
  pk.forEach((e,i)=>slot.set(m>1?Math.round(i*(n-1)/(m-1)):0,e[0]));
  ids.forEach((s,i)=>{let nm=slot.get(i);if(nm)used.add(nm);else nm=inventName(used);s.name=nm})}}
/* ---------- setup ---------- */
function mkFac(id,key,name,kind,arch,color){return{id,key,name,kind,arch,color,cr:0,inf:0,tl:1,leg:0,dread:0,infamy:0,stance:'N',alive:true,cap:-1,overlord:-1,loyal:60,lord:false,stip:0,subT:0,union:false,unionT:0,dep:0,secT:0,charter:false,loan:null,guar:false,gift:{},med:{},grudge:{},subdued:-1,banked:false,edicts:0,job:null,sworn:false,scat:0,coal:[],inc:0,eco:0,upk:0,mil:0,unpaid:false,oathT:0,sanct:{},recLock:0,cool:{},startCap:-1,chal:0,plog:[],flagLost:false,oq:[],ai:{t:0,tgt:-1},sysN:0,lent:0,stanceT:-99,chalBy:-1}}
function newGame(seed,humanKey,sizeKey,opts){
 opts=opts||{};R=rngMake(seed);const hk=humanKey==null?[]:Array.isArray(humanKey)?humanKey:[humanKey];buildCfg(sizeKey||'classic');
 const m=genMap();const NC=CDEF.length,Q=CFG.Q,q=v=>Math.max(1,Math.round(v*Q)),qf=o=>{const r={};for(const k in o)r[k]=k==='F'?o[k]:q(o[k]);return r};
 G={seed,size:CFG.key,K:CFG.K,Q:CFG.Q,D:CFG.D,JF:CFG.JF,NC,gold:Math.ceil(0.9*m.sys.length),t:0,speed:1,human:hk.length?PK.indexOf(hk[0]):-1,humans:hk.map(k=>PK.indexOf(k)),fog:opts.fog!==false,names:opts.names||{},hist:[],sys:m.sys,lanes:m.lanes,fac:[],fleets:[],lbat:{},medal:[0,0,0,0],medalT:[[],[],[],[]],war:{},truce:{},ev:[],cards:[],nf:1,nc:1,phase:1,samp:[],res:null,lock:false,closed:{},battle:{},pret:-1,mid:pick(['storm','panic','migration']),midArm:pick(['orion','perseus','scutum','norma']),deck:[],lastSec:-1,events:{},stats:{peak:{}}};
 PDEF.forEach((d,i)=>G.fac.push(mkFac(i,d.key,d.name,'player',null,d.color)));
 CDEF.forEach((c,j)=>G.fac.push(mkFac(4+j,'c'+j,c[0],'clique',c[1],(R(),ARCH[c[1]].color))));
 const own={sol:SOL,sol2:SOL,kor:KOR,dex:DEX,rav:RAV,frontier:-1};
 for(const s of G.sys){const tg=s.owner;s.owner=tg===undefined?-1:(tg in own?own[tg]:4+(+tg.slice(1)));s.frontier=s.owner<0;
  Object.assign(s,{dev:1,hub:false,yard:false,sb:0,sbF:0,unrest:0,occ:0,cap:false,crown:false,throne:false,pasture:false,plT:0,q:[],job:null,def:null,siegeT:-99,siegeStart:-99,clan:-1,inc:null,outpost:null,prev:-1})}
 const C=m.caps,Gr=m.groups,S=id=>G.sys[id];
 Gr.sol.forEach(i=>S(i).dev=2);S(C.sol).dev=8;Object.assign(S(C.sol),{cap:true,crown:true,throne:true,yard:true,sb:2,sbF:1,name:'Sagittarius A*'});
 Gr.sol2.forEach(i=>S(i).dev=1);Object.assign(S(C.sol2),{dev:3,crown:true,sb:1,sbF:1,yard:true,name:'Sol'});
 Gr.kor.forEach(i=>S(i).dev=3);Object.assign(S(C.kor),{dev:4,cap:true,yard:true,sb:1,sbF:1,name:'Praxium'});S(Gr.kor[1]).hub=true;
 Gr.dex.forEach(i=>S(i).dev=2);Object.assign(S(C.dex),{dev:3,cap:true,yard:true,sb:1,sbF:1,name:'Dexar'});
 // Ravagers' capital (owner 2026-11-29): their home system, the Small Magellanic Cloud.
 Object.assign(S(C.rav),{cap:true,name:'Small Magellanic Cloud'});
 nameStars([C.sol,C.sol2,C.kor,C.dex,C.rav]);
 Gr.rav.forEach(i=>Object.assign(S(i),{dev:1,pasture:true}));
 for(let j=0;j<NC;j++){const g=Gr['c'+j]||[];const a=ARCH[CDEF[j][1]];g.forEach(i=>{S(i).dev=a.dev[0]+Math.floor(R()*(a.dev[1]-a.dev[0]+1));if(a===ARCH.nomad){S(i).pasture=true;S(i).clan=4+j}});
  if(C['c'+j]!=null){const c=S(C['c'+j]);c.cap=true;c.yard=true;c.dev=a.dev[1];G.fac[4+j].cap=c.id;G.fac[4+j].startCap=c.id}}
 if(NC===15){for(const j of [3,4,5])if(C['c'+j]!=null)S(C['c'+j]).hub=true;
 for(const j of [0,10,7,2]){const g=(Gr['c'+j]||[]).filter(i=>!S(i).cap);if(g.length)S(pick(g)).hub=true}}
 else{const nh=[];for(let j=0;j<NC;j++){if(CDEF[j][1]==='merchant'&&C['c'+j]!=null)S(C['c'+j]).hub=true;else if(CDEF[j][1]!=='nomad')nh.push(j)}shuffle(nh);for(const j of nh.slice(0,Math.round(4*CFG.K))){const g=(Gr['c'+j]||[]).filter(i=>!S(i).cap);if(g.length)S(pick(g)).hub=true}}
 for(const s of G.sys)if(s.dev>=3&&s.owner>=0&&!s.pasture)s.yard=s.yard||s.cap;
 const P=(i,o)=>Object.assign(G.fac[i],o);
 P(SOL,{cr:q(180),inf:30,tl:0,leg:60,cap:C.sol,startCap:C.sol,solSys:C.sol2});
 P(KOR,{cr:q(500),inf:30,tl:1,cap:C.kor,startCap:C.kor});
 P(DEX,{cr:q(300),inf:30,tl:2,leg:15,cap:C.dex,startCap:C.dex});
 P(RAV,{cr:q(250),inf:30,tl:1,dread:30,cap:C.rav,startCap:C.rav,home:C.rav});
 G.throne=C.sol;G.solW=C.sol2;
 mkFleet(SOL,C.sol,qf({F:1,N:3,L:3}),'army');mkFleet(KOR,C.kor,qf({F:1,N:4,L:5,S:1}),'army');mkFleet(DEX,C.dex,qf({F:1,N:3,L:2,S:1}),'army');
 const o=mkFleet(RAV,C.rav,qf({F:1,N:4,L:12,S:2}),'army');G.fac[RAV].ordu=o.id;
 for(let j=0;j<NC;j++){const f=G.fac[4+j];f.cr=120;if(f.cap>=0){const fl=mkFleet(f.id,f.cap,Object.assign({},ARCH[f.arch].fleet),'home');fl.role='home';f.start=strF(fl)}else f.alive=false}
 refresh();colorCliques();for(const f of G.fac)if(f.kind==='clique'&&f.alive)f.stance=stanceCalc(f,true);
 // starting wars between neighbouring cliques
 const pairsW=[];for(let a=4;a<4+NC;a++)for(let b=a+1;b<4+NC;b++){if(G._border[key(a,b)]&&F(a).arch!=='merchant'&&F(b).arch!=='merchant')pairsW.push([a,b])}
 for(let k=0;k<Math.round(2*CFG.K)&&pairsW.length;k++){const p=pairsW.splice(Math.floor(R()*pairsW.length),1)[0];declareWar(p[0],p[1],true)}
 G.deck=shuffle([0,1,2,3,4,5,6,7]);
 log('The empire has fallen. The crisis begins.','phase');
 fogInit();return G;
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function mkFleet(own,at,n,role){const fl={id:G.nf++,own,at,mv:null,path:[],n:Object.assign({L:0,N:0,S:0,F:0},n),stance:'E',bStart:0,dis:0,ret:false,role:role||'home',pl:null};G.fleets.push(fl);return fl}

/* ---------- queries ---------- */
const tot=fl=>(fl.n.L||0)+(fl.n.N||0)+(fl.n.S||0)+(fl.n.F||0)+(fl.n.B||0);
function atkOf(u,c){if(c==='B')return SB[G.sys[u.sid].sb||1].atk;if(c==='F')return FLAG[G.fac[u.own].key].atk;return SHIP[c].atk}
function hullOf(u,c){if(c==='B')return SB[G.sys[u.sid].sb||1].hull;if(c==='F')return FLAG[G.fac[u.own].key].hull;return SHIP[c].hull}
function valOf(u,c){if(c==='B')return 150;if(c==='F')return FLAG[G.fac[u.own].key].value;return SHIP[c].cost}
function strF(fl){let v=0;for(const c in fl.n){if(c==="B"||!fl.n[c])continue;v+=fl.n[c]*(c==='F'?FLAG[G.fac[fl.own].key].value:SHIP[c].cost)}return v*tlm(fl.own)}
function siegeOf(fl){return((fl.n.S||0)*4+(fl.n.N||0)*0.5+(fl.n.F||0)*2)*tlm(fl.own)}
const bonus=(c,tc)=>(c==='L'&&tc==='S')?2:(c==='N'&&tc==='L')?1.5:(c==='S'&&tc==='B')?3:1;
const doctrine=S=>S<=8?1.3:S>=32?0.8:1.3-0.5*(S-8)/24;
const ownList=i=>G._own[i]||[];
const allied=(a,b)=>{if(a===b)return true;if(a<0||b<0)return false;const A=G.fac[a],B=G.fac[b];if(A.overlord===b||B.overlord===a)return true;if(a===KOR&&B.union||b===KOR&&A.union)return true;return false};
function hostileArmed(sid,own){for(const fl of G.fleets){if(fl.at!==sid||fl.mv||tot(fl)<0.01)continue;if(atWar(fl.own,own))return true}const s=G.sys[sid];return s.sb>0&&s.sbF>0&&atWar(s.owner,own)}
function friendArmed(sid,own){for(const fl of G.fleets){if(fl.at===sid&&!fl.mv&&tot(fl)>0.01&&(fl.own===own||allied(fl.own,own)))return true}return false}
function bfs(from,to,maxD){if(from===to)return[];const prev=new Map([[from,-1]]);const q=[from];while(q.length){const a=q.shift();for(const b of G.sys[a].adj){if(prev.has(b))continue;if(G.closed[key(a,b)]>G.t)continue;prev.set(b,a);if(b===to){const p=[];let c=b;while(c!==from){p.unshift(c);c=prev.get(c)}return p}q.push(b)}}return null}
function bfsFind(from,pred,maxD){const d=new Map([[from,0]]),prev=new Map();const q=[from];while(q.length){const a=q.shift();if(a!==from&&pred(a)){const p=[];let c=a;while(c!==from){p.unshift(c);c=prev.get(c)}return{id:a,path:p,d:d.get(a)}}if(d.get(a)>=(maxD||99))continue;for(const b of G.sys[a].adj){if(d.has(b))continue;if(G.closed[key(a,b)]>G.t)continue;d.set(b,d.get(a)+1);prev.set(b,a);q.push(b)}}return null}
function within(from,maxD){const d=new Map([[from,0]]);const q=[from];while(q.length){const a=q.shift();if(d.get(a)>=maxD)continue;for(const b of G.sys[a].adj){if(!d.has(b)){d.set(b,d.get(a)+1);q.push(b)}}}return d}
function nearFac(i,j,maxD){const mine=ownList(i);for(const s of mine){const d=within(s,maxD);for(const k of d.keys())if(G.sys[k].owner===j)return true}return false}
// Chancery (owner 2026-11-29): capital-only building, 3 tiers unlocked by phase; only the one in your own capital counts.
// Tier IV (unlocks at 20:00 game time) removes the limit altogether.
const ADM=[null,{cost:250,add:10},{cost:1000,add:15},{cost:4000,add:20},{cost:16000,add:Infinity}];
const admBonus=(i,lv)=>{let a=0;for(let k=1;k<=lv;k++)a+=ADM[k].add;return a};
function adminCap(i){const f=G.fac[i];let c=Math.round([10,15,20][G.phase-1]*(G.Q||1));if(f.cap>=0&&G.sys[f.cap]&&G.sys[f.cap].owner===i)c+=admBonus(i,G.sys[f.cap].adm||0);if(f.key==='sol')c+=4;if(f.key==='kor')c+=2;if(f.key==='dex')c+=Math.floor(f.leg/20);if(f.key==='rav')c-=2;return c}
function adminUse(i){let n=0;for(const s of ownList(i))n+=(i===RAV&&G.sys[s].pasture)?0.5:1;return n}
function legOf(i){const f=G.fac[i];return f.alive?f.leg:0}
function opinion(ci,p){const c=G.fac[ci],P=G.fac[p];let o=0;
 if(G._border[key(ci,p)])o-=10;if(atWar(ci,p))o-=50;o-=Math.min(50,P.infamy);
 if((c.stance==='L'&&p===SOL)||(c.stance==='R'&&p===DEX))o+=15;if((c.stance==='L'&&p===DEX)||(c.stance==='R'&&p===SOL))o-=15;
 o+=(c.gift[p]||0)+(c.med[p]||0)+(c.grudge[p]||0);if(p===KOR&&c.charter)o+=15;if(p===KOR&&c.guar)o+=20;if(c.overlord===p||(p===KOR&&c.union))o+=20;if(p===RAV&&c.arch!=='nomad')o-=20;if(P.oathT>G.t)o-=25;return clamp(Math.round(o),-100,100)}
function stanceCalc(c,force){if(c.arch==='nomad')return'O';if(c.overlord>=0){const o=G.fac[c.overlord];return o.key==='sol'?'L':o.key==='dex'?'R':(o.stance==='O'?'N':o.stance)}if(c.union)return G.fac[KOR].stance;if(c.recLock>G.t)return'R';
 const bias=ARCH[c.arch].bias*(G.fac[SOL].leg<20&&c.arch==='loyalist'?0.5:1);const sc=0.5*(legOf(SOL)-legOf(DEX))+bias+(opinion(c.id,SOL)-opinion(c.id,DEX))/4;
 if(force)return sc>=15?'L':sc<=-15?'R':'N';const cur=c.stance;if(cur==='L')return sc<10?(sc<=-15?'R':'N'):'L';if(cur==='R')return sc>-10?(sc>=15?'L':'N'):'R';return sc>=20?'L':sc<=-20?'R':'N'}
function stanceOfFac(i){const f=G.fac[i];if(i===SOL||i===DEX)return null;if(isP(i)&&f.subdued>=0){const h=f.subdued;return h===DEX?'R':h===SOL?'L':G.fac[h].stance}return f.stance}
function ranks(metric){const v=[0,1,2,3].map(i=>G.fac[i].alive?metric(i):0);return v.map(x=>1+v.filter(y=>y>x+1e-9).length)}

/* ---------- war & peace ---------- */
function declareWar(a,b,silent,noAllies){if(a===b||a<0||b<0||atWar(a,b))return false;const A=G.fac[a],B=G.fac[b];if(!A.alive||!B.alive)return false;if(b===SOL&&A.lord)return false;if(a===SOL&&B.lord)endTitle(B,'loses its title: Solaris attacked it');if((G.truce[key(a,b)]||0)>G.t)return false;
 G.war[key(a,b)]={t0:G.t,a,b,took:{[a]:0,[b]:0},kill:{[a]:0,[b]:0},n:{[a]:ownList(a).length,[b]:ownList(b).length},cap:{[a]:A.cap,[b]:B.cap},str:{[a]:A.mil||1,[b]:B.mil||1}};
 if(isP(a)&&A.oathT<=G.t){}
 if(!silent&&(isP(a)||isP(b)))log(A.name+' declares war on '+B.name+'.','war',B.cap>=0?B.cap:-1,[a,b]);
 if(!noAllies){
  if(B.overlord>=0&&B.overlord!==a)declareWar(a,B.overlord,true,true);
  if(B.union&&a!==KOR)declareWar(a,KOR,true,true);
  if(B.guar&&a!==KOR)declareWar(KOR,a,true,true);
  for(const f of G.fac){if(f.alive&&f.overlord===b&&f.id!==a)declareWar(f.id,a,true,true);if(b===KOR&&f.union&&f.id!==a)declareWar(f.id,a,true,true)}
  if(isP(a)&&A.coal.includes(b))for(const m of A.coal)if(m!==b)declareWar(m,a,true,true);
  if(isP(a)&&b>=4){const c=B;if(a===DEX&&(c.stance==='L'||c.overlord===SOL))plea(SOL,a,b);if(a===SOL&&(c.stance==='R'||c.overlord===DEX))plea(DEX,a,b)}
  if(a===SOL&&b>=4&&B.stance==='L'){A.leg=clamp(A.leg-5,0,100)}
 }
 return true}
function makePeace(a,b,silent){if(!atWar(a,b))return;delete G.war[key(a,b)];G.truce[key(a,b)]=G.t+90;if(!silent&&(isP(a)||isP(b)))log(G.fac[a].name+' and '+G.fac[b].name+' make peace.','peace',-1,[a,b])}
// Paying for peace: 100 credits, +10 per system they hold, +10 per War Score point you are behind.
function peacePrice(i,t){return 100+10*ownList(t).length+10*Math.max(0,-warScore(i,t))}
function warScore(p,c){const w=G.war[key(p,c)];if(!w)return 0;let s=60*w.took[p]/Math.max(1,w.n[c])-60*w.took[c]/Math.max(1,w.n[p]);
 if(w.cap[c]>=0&&G.sys[w.cap[c]].owner===p)s+=25;if(w.cap[p]>=0&&G.sys[w.cap[p]].owner===c)s-=25;
 s+=15*clamp((w.kill[p]-w.kill[c])/Math.max(150,Math.min(w.str[p],w.str[c])),-1,1);return clamp(Math.round(s),-100,100)}
function enemiesOf(i){const out=[];for(const k in G.war){const w=G.war[k];if(w.a===i)out.push(w.b);else if(w.b===i)out.push(w.a)}return out}
function makeSubject(c,o,how){const C=G.fac[c];if(!C.alive)return;for(const e of enemiesOf(c))if(e!==o&&!atWar(e,o))makePeace(c,e,true);makePeace(c,o,true);C.overlord=o;C.loyal=60;C.subT=G.t;C.union=false;C.stance=stanceCalc(C);
 if(isP(o))log(C.name+' becomes '+(o===RAV?'a tributary':o===DEX?'a client republic':'a subject')+' of '+G.fac[o].name+(how?' ('+how+')':'')+'.','pol',C.cap,[o])}
function freeSubject(C,why){const o=C.overlord;C.overlord=-1;if(o>=0)G.truce[key(C.id,o)]=G.t+90;C.stance=stanceCalc(C,true);if(isP(o))log(C.name+' breaks free of '+G.fac[o].name+(why?' ('+why+')':'')+'.','pol',C.cap,[o])}
/* ---------- Solaris lords (owner's design, 2026-11-30): a province with a title never attacks Solaris.
   Paid in money (a quarter of its colonies' output, fixed at the grant, every year) or in land (Solaris stars touching it, once). ---------- */
const isProv=c=>!!c&&c.alive&&c.kind==='clique'&&c.arch!=='nomad';
function provOut(t){let v=0;for(const id of ownList(t)){const s=G.sys[id];v+=DEV_OUT[s.dev]*(s.hub?1.25:1)}return v}
function stipendOf(t){return Math.max(1,Math.round(provOut(t)/4))}
function titleLand(t){const out=new Set();for(const id of ownList(t))for(const b of G.sys[id].adj){const s=G.sys[b];if(s.owner===SOL&&b!==G.throne&&b!==G.solW&&b!==G.fac[SOL].cap)out.add(b)}return[...out].sort((a,b)=>a-b)}
function loyBand(c){return c.loyal>=60?'Loyal':c.loyal>=30?'Wavering':'Restless'}
function stipends(){let n=0;for(const g of G.fac)if(g.alive&&g.lord)n+=g.stip||0;return n}
function endTitle(C,why){C.lord=false;C.stip=0;log(C.name+' '+why+'.','pol',C.cap,[SOL])}
function grantTitle(C,stip,land){const f=G.fac[SOL];if(atWar(SOL,C.id))makePeace(SOL,C.id,true);C.lord=true;C.loyal=70;C.stip=stip;
 for(const id of land){const s=G.sys[id];s.prev=SOL;s.owner=C.id;s.job=null;s.unrest=0;s.cap=false}if(land.length)refreshOwn();
 f.leg=clamp(f.leg+5,0,100);log(C.name+' becomes a lord of the Empire'+(land.length?' and receives '+land.map(id=>G.sys[id].name).join(', '):' for '+stip+' credits a year')+'.','pol',C.cap,[SOL])}
function callToArms(t,e){const T=G.fac[t];if(!T||!T.alive||!T.lord)return no('Not your lord');if(!atWar(SOL,e))return no('You are not at war with them');if(t===e||atWar(t,e))return no('Already at war with them');if((G.truce[key(t,e)]||0)>G.t)return no('They have a truce with them');if(G.lock)return no('Locked');
 const b=loyBand(T);return{ok:true,band:b,cost:b==='Loyal'?'Joins':b==='Wavering'?'50% joins':'Breaks away',run(){if(b==='Loyal'||(b==='Wavering'&&R()<0.5)){declareWar(t,e,true,true);T.loyal=Math.max(0,T.loyal-20);log(T.name+' answers the call to arms against '+G.fac[e].name+'.','pol',T.cap,[SOL]);return true}endTitle(T,'refuses the call to arms and breaks away from the Empire');return false}}}
// each province next to Solaris has a 10% chance a year to declare war on it; lords lose 5 loyalty a year
function provSec(){const S=G.fac[SOL];if(!S.alive)return;
 if(!G.lock)for(const c of G.fac){if(!isProv(c)||c.lord||c.overlord>=0||c.union||atWar(c.id,SOL)||!G._border[key(SOL,c.id)])continue;if(R()<0.1/YEAR)declareWar(c.id,SOL)}
 for(const c of G.fac)if(c.alive&&c.lord)c.loyal=Math.max(0,c.loyal-5/YEAR)}
function plea(claimant,attacker,victim){const f=G.fac[claimant];if(!f.alive)return;if(isH(claimant)){addCard({kind:'plea',to:claimant,victim,attacker,dur:20})}else{if(f.cr>=50){f.cr-=50;f.leg=clamp(f.leg+3,0,100);G.fac[victim].gift[claimant]=Math.min(30,(G.fac[victim].gift[claimant]||0)+20)}else f.leg=clamp(f.leg-2,0,100)}}
function addCard(c){if(G.lock&&c.kind!=='info')return;c.id=G.nc++;c.end=G.t+(c.dur||25);G.cards.push(c)}

/* ---------- per-second refresh ---------- */
function refresh(){
 G._own={};G._at={};G._border={};
 for(const s of G.sys){if(s.owner>=0)(G._own[s.owner]=G._own[s.owner]||[]).push(s.id)}
 for(const fl of G.fleets)if(!fl.mv&&fl.at>=0)(G._at[fl.at]=G._at[fl.at]||[]).push(fl);
 for(const s of G.sys){if(s.owner<0)continue;for(const b of s.adj){const o=G.sys[b].owner;if(o>=0&&o!==s.owner)G._border[key(s.owner,o)]=1}}
 for(const f of G.fac){f.mil=0;f.sysN=ownList(f.id).length}
 for(const fl of G.fleets)G.fac[fl.own].mil+=strF(fl);
 // connectivity
 G._con={};
 for(const f of G.fac){if(!f.alive)continue;const i=f.id;const con=new Set();
  if(i===RAV){for(const s of ownList(i))con.add(s)}
  else{let start=f.cap;if(i===SOL&&f.subdued>=0)start=G.sys[G.solW].owner===SOL?G.solW:-1;if(isP(i)&&f.subdued>=0&&i!==SOL)start=seatOf(i);
   if(start>=0&&G.sys[start].owner===i&&!blockaded(start,i)){const q=[start];con.add(start);const seen=new Set([start]);
    while(q.length){const a=q.shift();for(const b of G.sys[a].adj){if(seen.has(b))continue;seen.add(b);const o=G.sys[b].owner;if(o>=0&&atWar(o,i))continue;if(blockaded(b,i))continue;if(o===i)con.add(b);q.push(b)}}}}
  G._con[i]=con}
}
function blockaded(sid,i){let h=false;for(const fl of (G._at[sid]||[])){if(tot(fl)<0.01)continue;if(fl.own===i||allied(fl.own,i))return false;if(atWar(fl.own,i))h=true}return h}
function seatOf(i){let best=-1,bd=-1;for(const s of ownList(i)){if(G.sys[s].dev>bd){bd=G.sys[s].dev;best=s}}return best}

/* ---------- economy ---------- */
function sysOut(s,i,phaseFervor){let v=DEV_OUT[s.dev]*(s.hub?1.25:1);if(s.unrest>=50)v*=0.5;if(s.occ>G.t)v=0;if(G._con[i]&&!G._con[i].has(s.id))v*=0.5;if(i===SOL)v*=G.fac[SOL].edicts<1?0.5:0.85;if(i===DEX&&G.phase===1)v*=1.5;const f=G.fac[i];if(f.arch==='merchant'&&G.panicT>G.t)v*=0.7;return v}
function economySec(){
 const out={};
 for(const f of G.fac){if(!f.alive)continue;const i=f.id;const ex=Math.max(0,adminUse(i)-adminCap(i));const over=Math.max(0.4,1-0.04*ex);f.over=ex;let v=0,hubV=0;
  for(const sid of ownList(i)){const s=G.sys[sid];const o=sysOut(s,i)*over;v+=o;if(s.hub)hubV+=o}
  out[i]={v,hubV};}
 for(const f of G.fac){if(!f.alive){f.inc=f.eco=f.upk=0;continue}const i=f.id;let inc=out[i].v,paid=0;
  // capital bonus
  if(i===RAV){if(!f.scat||f.scat<=G.t)inc+=ordu()?15:0}else if(f.cap>=0&&G.sys[f.cap].owner===i)inc+=10;else if(isP(i)&&f.subdued>=0&&ownList(i).length)inc+=10;
  if(f.charter&&G.fac[KOR].alive){}
  if(f.overlord>=0){paid+=out[i].v*0.15}
  if(isP(i)&&f.subdued>=0)paid+=out[i].v*0.2;
  if(i===SOL)paid+=stipends();
  f._paid=paid;f._inc=inc}
 for(const f of G.fac){if(!f.alive)continue;const i=f.id;let tin=0;
  if(f.lord&&f.stip&&G.fac[SOL].alive)tin+=f.stip;
  for(const g of G.fac){if(!g.alive)continue;if(g.overlord===i)tin+=out[g.id].v*0.15;if(isP(g.id)&&g.subdued===i)tin+=out[g.id].v*0.2}
  if(i===KOR){for(const g of G.fac){if(!g.alive||g.kind!=='clique')continue;const routeOk=g.cap>=0&&G._con[KOR]&&routeTo(g);if(g.union&&routeOk)tin+=0.1*(out[g.id].v+out[g.id].hubV);else if(g.charter&&routeOk)tin+=0.05*(out[g.id].v+out[g.id].hubV)}
   for(const g of G.fac)if(g.loan&&g.loan.until>G.t&&g.alive)tin+=g.loan.pay}
  f.plog=f.plog.filter(p=>p[0]>G.t-54);const pr=f.plog.reduce((a,p)=>a+p[1],0)/3;
  f.inc=f._inc+tin+pr;f.eco=f.inc-f._paid;
  let up=0;for(const fl of G.fleets){if(fl.own!==i)continue;for(const c of['L','N','S'])up+=fl.n[c]*SHIP[c].cost*0.05}
  {const fl=forceLimit(i);f.fl=fl;const over=f.mil>fl?(f.mil-fl)/f.mil:0;f.flOver=over;up*=1+2*over}
  for(const sid of ownList(i)){const s=G.sys[sid];if(s.sb&&!s.cap)up+=SB[s.sb].up}
  if(i===RAV)up*=0.5;f.upk=up;
  const net=(f.inc-f._paid-up)/YEAR;f.cr+=net;
  if(f.loan&&f.loan.until>G.t&&f.kind==='clique'){f.cr-=f.loan.pay/YEAR}
  if(f.cr<0){f.cr=0;f.unpaid=true}else if(f.cr>1)f.unpaid=false;
  if(isP(i)){let ii=5;if(i===SOL)ii+=f.leg/20+0.5*G.fac.filter(g=>g.alive&&(g.overlord===SOL||g.lord)).length;if(i===KOR)ii+=G.fac.filter(g=>g.alive&&g.union).length+0.5*G.fac.filter(g=>g.alive&&g.charter).length;
   if(i===DEX){ii+=0.5*Math.floor(f.leg/10);if(G.phase===1)ii+=2}if(i===RAV){ii=3+(ordu()?2:0)+f.dread/25}
   if(f.subdued>=0)ii+=3;if(f.intrigue>G.t)ii*=0.5;if(f.oathT>G.t)ii*=0.5;if(f.cap>=0&&G.sys[f.cap].owner!==i&&i!==RAV&&f.subdued<0)ii-=2;f.infInc=ii;f.inf=Math.min(150,f.inf+ii/YEAR)}}
}
function routeTo(g){const p=bfsPath(G.fac[KOR].cap,g.cap,s=>!blockaded(s,KOR));return!!p}
function bfsPath(from,to,ok){if(from<0||to<0)return null;if(from===to)return[];const prev=new Map([[from,-1]]);const q=[from];while(q.length){const a=q.shift();for(const b of G.sys[a].adj){if(prev.has(b)||!ok(b))continue;prev.set(b,a);if(b===to)return true;q.push(b)}}return null}
function ordu(){const f=G.fac[RAV];for(const fl of G.fleets)if(fl.own===RAV&&fl.n.F>0.01)return fl;return null}

/* ---------- combat ---------- */
function unitsAt(sid){const s=G.sys[sid];const u=[];for(const fl of (G._at[sid]||[]))if(tot(fl)>0.01)u.push(fl);if(s.sb>0&&s.sbF>0&&s.owner>=0)u.push({sbu:true,own:s.owner,sid,n:{B:s.sbF},dis:0});return u}
function fightStep(units,ctx,credit){
 let S=0;for(const u of units){const n=u.n;S+=(n.L||0)+(n.N||0)+(n.S||0)+((n.F||0)>0.01?4:0)+((n.B||0)>0.01?4:0)}
 const dmg=units.map(()=>({}));let any=false;const aura={},shock={};const sideS={};for(const u of units)if(!u.sbu)sideS[u.own]=(sideS[u.own]||0)+strF(u);
 for(const u of units){if((u.n.F||0)>0.01){const k=G.fac[u.own].key;if(k==='sol')aura[u.own]=1;if(k==='dex')shock[u.own]=1}}
 for(let a=0;a<units.length;a++){const A=units[a];if(A.dis)continue;const en=[];let tt=0;
  for(let b=0;b<units.length;b++){const B=units[b];if(!atWar(A.own,B.own))continue;for(const c in B.n){if(!(B.n[c]>0))continue;const h=B.n[c]*hullOf(B,c)*tlm(B.own);if(h>0.01){en.push([b,c,h]);tt+=h}}}
  if(tt<=0)continue;any=true;const fa=G.fac[A.own];let m=tlm(A.own);if(fa.unpaid)m*=0.9;if(fa.key==='rav'||fa.arch==='nomad')m*=doctrine(S);if(shock[A.own]&&ctx.el<5)m*=1.25;if(aura[A.own])m*=ctx.crown?1.25:1.15;if(isP(A.own)&&fa.subdued>=0&&ctx.owner===A.own)m*=1.25;if(!A.sbu&&sideS[A.own]>bWidth(A.own))m*=bWidth(A.own)/sideS[A.own];
  for(const c in A.n){const nc=A.n[c];if(nc<=0.001)continue;const atk=nc*atkOf(A,c)*m;for(const[b,tc,h]of en){const d=atk*h/tt*bonus(c,tc);dmg[b][tc]=(dmg[b][tc]||0)+d;if(credit)credit(A.own,units[b].own,d/hullOf(units[b],tc)*valOf(units[b],tc))}}}
 for(let b=0;b<units.length;b++){const B=units[b];for(const tc in dmg[b]){B.n[tc]=Math.max(0,B.n[tc]-dmg[b][tc]/(hullOf(B,tc)*tlm(B.own)));if(B.n[tc]<0.02)B.n[tc]=0}}
 return any}
function hostilePairs(units){for(let a=0;a<units.length;a++)for(let b=a+1;b<units.length;b++)if(atWar(units[a].own,units[b].own))return true;return false}
function combatSec(){
 for(const sk in G._at){const sid=+sk,s=G.sys[sid];const units=unitsAt(sid);
  if(!hostilePairs(units)){if(G.battle[sid])endBattle(sid);continue}
  let B=G.battle[sid];if(!B){B=G.battle[sid]={t0:G.t,loss:{},parts:{}};}
  for(const u of units){if(!u.sbu&&!u.bStart)u.bStart=strF(u);B.parts[u.own]=1}
  fightStep(units,{crown:s.crown,el:G.t-B.t0,owner:s.owner},(a,b,v)=>{B.loss[b]=(B.loss[b]||0)+v;const w=G.war[key(a,b)];if(w)w.kill[a]+=v});
  for(const u of units){if(u.sbu){s.sbF=u.n.B;if(s.sbF<=0){s.sb=0;s.sbF=0;if(isP(s.owner))log('The starbase at '+s.name+' is destroyed.','war',sid,[s.owner])}}}
  for(const fl of G._at[sk]){if(tot(fl)<0.01)continue;if(fl.dis){if(G.t>=fl.dis)startRetreat(fl);continue}
   const lossF=1-strF(fl)/Math.max(1,fl.bStart);let th=fl.stance==='H'?2:fl.stance==='V'?0.25:0.5;
   const f=G.fac[fl.own];if(f.kind==='clique'&&G.fac[RAV].dread>=60&&units.some(u=>u.own===RAV))th=Math.min(th,0.35);
   if(lossF>=th){fl.dis=G.t+(fl.own===RAV||f.arch==='nomad'?1:3)}}
 }
 laneSec();
 // remove dead
 for(const fl of G.fleets){if(tot(fl)<0.01&&!fl.dead){fl.dead=true}}
 const dead=G.fleets.filter(f=>f.dead);if(dead.length){for(const fl of dead){if(fl.n.F===0&&fl._hadF)onFlagLost(fl.own)}G.fleets=G.fleets.filter(f=>!f.dead)}
 for(const fl of G.fleets){if(fl._hadF&&fl.n.F<0.01){fl._hadF=false;onFlagLost(fl.own)}if(fl.n.F>0.01)fl._hadF=true}
 for(const sk in G.battle){if(!G._at[sk]||!hostilePairs(unitsAt(+sk)))endBattle(+sk)}
}
function onFlagLost(i){const f=G.fac[i];if(!isP(i))return;if(i===RAV){f.scat=G.t+90;f.dread=clamp(f.dread-30,0,100);log('The Ordu is destroyed. The horde scatters.','crit',-1,[RAV]);if(f.dread<30)for(const c of G.fac)if(c.sworn&&c.alive!==false)breakOath(c,'the Ordu fell')}else{f.flagLost=true;log(f.name+' loses its flagship, the '+FLAG[f.key].name+'.','war',-1,[i])}}
function startRetreat(fl){fl.dis=0;fl.bStart=0;const own=fl.own;const r=bfsFind(fl.at,id=>{const s=G.sys[id];return(s.owner===own||allied(s.owner,own))&&!hostileArmed(id,own)},8)||bfsFind(fl.at,id=>!hostileArmed(id,own),3);if(r){fl.path=r.path;fl.ret=true;depart(fl)}}
function endBattle(sid){const B=G.battle[sid];delete G.battle[sid];if(!B)return;const present=new Set((G._at[sid]||[]).filter(f=>tot(f)>0.01&&!f.mv).map(f=>f.own));
 for(const fl of (G._at[sid]||[]))fl.bStart=0;
 const losers=Object.keys(B.loss).map(Number).filter(i=>B.loss[i]>=150&&!present.has(i));battleOutcome(losers,[...present],sid,'at ')}
function battleOutcome(losers,winners,sid,at){
 for(const L of losers)for(const W of winners){if(!atWar(L,W))continue;
  if(W===DEX&&(L===SOL||G.fac[L].stance==='L'))G.fac[DEX].leg=clamp(G.fac[DEX].leg+3,0,100);
  if(W===SOL&&L===DEX){G.fac[SOL].leg=clamp(G.fac[SOL].leg+3,0,100)}
  if(L===SOL&&W===DEX)G.fac[SOL].leg=clamp(G.fac[SOL].leg-3,0,100);if(L===DEX&&(W===SOL||G.fac[W].stance==='L'))G.fac[DEX].leg=clamp(G.fac[DEX].leg-3,0,100);
  if(W===RAV)G.fac[RAV].dread=clamp(G.fac[RAV].dread+5,0,100);if(L===RAV)G.fac[RAV].dread=clamp(G.fac[RAV].dread-5,0,100);
  if(W===RAV&&G.fac[L].arch==='nomad'){G.fac[L].chal=G.t+54;if(isH(RAV))log('Warband of the '+G.fac[L].name+' broken. Bring the Ordu to their home within 3 years to take their oath.','good',G.fac[L].cap,[RAV])}
  if(isP(W)||isP(L))log((isP(W)?G.fac[W].name:G.fac[W].name)+' wins the battle '+at+G.sys[sid].name+'.',tn(W,-9,'war'),sid,[W,L])}}

/* ---------- movement ---------- */
function jumpTime(fl){let t=0;for(const c of['L','N','S'])if(fl.n[c]>0.001)t=Math.max(t,SHIP[c].jump);if(fl.n.F>0.001)t=Math.max(t,FLAG[G.fac[fl.own].key].jump);if(fl.own===RAV)t/=1.5;return(t||4)*(G.JF||1)}
function depart(fl){if(!fl.path.length)return;const nx=fl.path[0];if(G.closed[key(fl.at,nx)]>G.t){fl.path=[];return}fl.mv={from:fl.at,to:nx,t0:G.t,dur:jumpTime(fl)};fl._ls=undefined;fl.at=-1;fl.path.shift();fl.pl=null;fl.bStart=0}
function arrive(fl){const to=fl.mv.to;fl.at=to;fl.mv=null;fl.ret=false;const lightOnly=fl.own===RAV&&fl.n.N<0.01&&fl.n.S<0.01&&fl.n.F<0.01;
 if(fl.path.length&&hostileArmed(to,fl.own)&&!lightOnly){fl.path=[];if(isH(fl.own))log('Fleet stopped at '+G.sys[to].name+' by enemy forces.','war',to,[fl.own],1)}
 }
function moveTick(dt){for(const fl of G.fleets){if(fl.mv){if(fl.lb){fl.mv.t0+=dt||0;continue}if(G.t>=fl.mv.t0+fl.mv.dur)arrive(fl)}else if(fl.path.length&&!fl.dis){if(fl.ret||!inBattle(fl))depart(fl)}}}
function inBattle(fl){return!!G.battle[fl.at]&&(G._at[fl.at]||[]).some(o=>o!==fl&&atWar(o.own,fl.own))||(G.sys[fl.at].sb>0&&atWar(G.sys[fl.at].owner,fl.own)&&!!G.battle[fl.at])}
function orderMove(fl,dest){if(fl.lb){if(!fl.dis)fl.dis=G.t+(fl.own===RAV?1:3);fl._retTo=dest;return true}if(fl.at===dest&&!fl.mv){fl.path=[];return true}const from=fl.mv?fl.mv.to:fl.at;const p=bfs(from,dest);if(!p&&from!==dest)return false;fl.path=p||[];fl.pl=null;if(!fl.mv&&inBattle(fl)&&!fl.dis){fl.dis=G.t+(fl.own===RAV?1:3);fl._retTo=dest}return true}

/* ---------- lane interception: hostile armies meeting on a lane fight there ---------- */
function lanePos(fl){const p=clamp((G.t-fl.mv.t0)/fl.mv.dur,0,1);return fl.mv.from<fl.mv.to?p:1-p}// 0 at the lower-id end
function laneCheck(){if(!G.lbat)G.lbat={};const by={};
 for(const fl of G.fleets){if(!fl.mv||tot(fl)<0.01)continue;fl._lc=lanePos(fl);if(fl.lb||fl.ret)continue;const k=key(fl.mv.from,fl.mv.to);(by[k]=by[k]||[]).push(fl)}
 for(const k in by){const L=by[k];
  for(const F of L){if(F.lb)continue;// run into a battle already on this lane
   for(const id in G.lbat){const B=G.lbat[id];if(B.k!==k)continue;const U=G.fleets.filter(x=>x.lb===+id);if(!U.some(x=>atWar(x.own,F.own))&&!U.some(x=>allied(x.own,F.own)&&U.some(y=>atWar(y.own,x.own))))continue;
    const pv=F._ls==null?F._lc:F._ls;if((pv-B.s)*(F._lc-B.s)<=0||Math.abs(F._lc-B.s)<0.02){joinLane(B,F);break}}}
  for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++){const A=L[a],C=L[b];if(A.lb||C.lb||!atWar(A.own,C.own))continue;
   const ua=A.mv.from<A.mv.to,uc=C.mv.from<C.mv.to;let meet;
   if(ua!==uc){const up=ua?A._lc:C._lc,dn=ua?C._lc:A._lc;meet=up>=dn}
   else{const pa=A._ls==null?A._lc:A._ls,pc=C._ls==null?C._lc:C._ls;meet=(pa-pc)*(A._lc-C._lc)<0}
   if(meet){const B=newLane(k,(A._lc+C._lc)/2);joinLane(B,A);joinLane(B,C)}}}
 for(const fl of G.fleets)if(fl.mv)fl._ls=fl._lc}
function newLane(k,s){G.lbN=(G.lbN||0)+1;const[a,b]=k.split('|').map(Number);const B={id:G.lbN,k,a,b,s,t0:G.t,loss:{}};G.lbat[B.id]=B;
 return B}
function joinLane(B,fl){fl.lb=B.id;fl.bStart=strF(fl);const p=fl.mv.from<fl.mv.to?B.s:1-B.s;fl.mv.t0=G.t-p*fl.mv.dur;fl._lc=fl._ls=B.s;
 if(isH(fl.own))log('Battle on the lane '+G.sys[fl.mv.from].name+' – '+G.sys[fl.mv.to].name+'.','war',fl.mv.to,[fl.own],1)}
function laneRetreat(fl){const m=fl.mv,p=clamp((G.t-m.t0)/m.dur,0,1);fl.mv={from:m.to,to:m.from,t0:G.t-(1-p)*m.dur,dur:m.dur};fl.lb=0;fl.dis=0;fl.bStart=0;fl.ret=true;fl.path=[];fl._ls=undefined;
 if(fl._retTo!=null){fl.path=bfs(fl.mv.to,fl._retTo)||[];fl._retTo=undefined}}
function laneSec(){if(!G.lbat)return;for(const id in G.lbat){const B=G.lbat[id];let U=G.fleets.filter(f=>f.lb===+id&&tot(f)>0.01);
  if(hostilePairs(U)){fightStep(U,{crown:false,el:G.t-B.t0,owner:-1},(a,b,v)=>{B.loss[b]=(B.loss[b]||0)+v;const w=G.war[key(a,b)];if(w)w.kill[a]+=v});
   for(const fl of U){if(tot(fl)<0.01)continue;if(fl.dis){if(G.t>=fl.dis)laneRetreat(fl);continue}
    const lossF=1-strF(fl)/Math.max(1,fl.bStart);let th=fl.stance==='H'?2:fl.stance==='V'?0.25:0.5;if(lossF>=th)fl.dis=G.t+(fl.own===RAV||G.fac[fl.own].arch==='nomad'?1:3)}
   U=G.fleets.filter(f=>f.lb===+id&&tot(f)>0.01)}
  if(!hostilePairs(U))endLane(B,U)}}
function endLane(B,U){delete G.lbat[B.id];for(const fl of G.fleets)if(fl.lb===B.id){fl.lb=0;fl.bStart=0;fl.dis=0}
 const present=new Set(U.map(f=>f.own));const losers=Object.keys(B.loss).map(Number).filter(i=>B.loss[i]>=150&&!present.has(i));
 battleOutcome(losers,[...present],B.s<0.5?B.a:B.b,'near ')}

/* ---------- siege & capture ---------- */
// sieges can't finish faster than this, however big the army
const MINSIEGE={sys:10,cap:30};
function minSiege(s){return s.cap||s.crown?MINSIEGE.cap:MINSIEGE.sys}
function siegeCap(s){return defMax(s)/minSiege(s)}
function defMax(s){let d=25*s.dev+(s.sb?SB[s.sb].def:0);if(s.cap&&s.owner>=0)d+=G.phase===3?150:300;return d}
function siegeSec(){
 for(const sk in G._at){const sid=+sk,s=G.sys[sid];if(G.battle[sid])continue;
  if(s.outpost){const fl=(G._at[sk]).find(f=>f.own===s.outpost.by);if(!fl||s.owner>=0)s.outpost=null;else if(G.t>=s.outpost.end){s.owner=s.outpost.by;s.dev=1;s.frontier=false;s.outpost=null;s.unrest=0;if(isP(s.owner))log(G.fac[s.owner].name+' founds an outpost at '+s.name+'.',tn(s.owner,-9),sid,[s.owner])}}
  if(s.owner<0)continue;let rate=0,by=-1,bv=0;
  for(const fl of G._at[sk]){if(fl.dis||!atWar(fl.own,s.owner))continue;const r=siegeOf(fl);if(r>0){rate+=r;if(r>bv){bv=r;by=fl.own}}}
  if(rate<=0)continue;const dm=defMax(s);if(s.def==null||G.t-s.siegeT>10){s.def=dm;s.siegeStart=G.t}
  if(G.t-s.siegeT>10)onSiegeStart(s,by);
  rate=Math.min(rate,dm/minSiege(s));
  s.def-=rate;s.siegeT=G.t;s.siegeBy=by;if(s.def<=0)capture(s,by)}
 for(const s of G.sys)if(s.def!=null&&G.t-s.siegeT>10)s.def=null;
}
function onSiegeStart(s,by){const o=s.owner;if((s.cap&&isP(o))||s.crown){if(isH(o))addCard({kind:'info',to:o,title:'Siege on '+s.name,text:G.fac[by].name+' is besieging '+s.name+'. Break the siege before its defences fall.',sid:s.id,dur:10})}
 if(s.crown&&o===SOL&&G.fac[SOL].leg>=40&&(G.fac[by].sanct[SOL]||-999)<G.t-180&&by!==SOL){G.fac[by].sanct[SOL]=G.t;if(isP(by))G.fac[by].infamy+=20;const d=within(s.id,6);let n=0;for(const c of G.fac){if(c.kind==='clique'&&c.alive&&c.stance==='L'&&c.id!==by&&ownList(c.id).some(x=>d.has(x))){if(declareWar(c.id,by,true,true))n++}}log('Sanctity: '+G.fac[by].name+' attacks a Crown World. '+n+' loyal cliques declare war.','crit',s.id,[by,SOL])}}
function capture(s,by){const prev=s.owner;const P=G.fac[prev],B=G.fac[by];s.owner=by;s.prev=prev;s.unrest=Math.max(s.unrest,40);s.occ=G.t+54;s.def=null;s.job=null;s.q=[];s.inc=null;s.sb=0;s.sbF=0;
 const w=G.war[key(by,prev)];if(w)w.took[by]++;
 if(isP(by)){let inf=2;if(by===SOL&&P.stance!=='L')inf=1;if(by===DEX&&(prev===SOL||P.overlord===SOL||P.stance==='L'))inf=1;B.infamy+=inf/(G.Q||1)*(B.id===SOL?1.5:1)}
 if(by===SOL&&(prev===DEX||stanceOfFac(prev)==='R'||P.overlord===DEX))B.leg=clamp(B.leg+2,0,100);
 if(by===DEX&&(prev===SOL||P.overlord===SOL||P.stance==='L'))B.leg=clamp(B.leg+2,0,100);
 if(prev===SOL||prev===DEX)P.leg=clamp(P.leg-2,0,100);
 if(s.id===G.solW&&prev===SOL)P.leg=clamp(P.leg-50,0,100);
 // The fall of the Throneworld is the biggest moment of the game: every screen shows it (G.thrN / G.thrFall, read by the client).
 if(s.throne){G.thrN=(G.thrN||0)+1;G.thrFall={by,prev};if(by===RAV)B.dread=100;if(prev!==SOL&&prev>=0)log('The Throneworld passes to '+B.name+'.','crit',s.id,[by,prev])}
 if(s.throne&&prev===SOL){P.leg=0;if(by===DEX)B.leg=clamp(B.leg+30,0,100);log('The Throneworld falls to '+B.name+'!','crit',s.id,[by,SOL])}
 if(s.cap&&by===RAV)B.dread=clamp(B.dread+10,0,100);
 if(s.cap&&!isP(prev)&&prev>=4){s.cap=false;const nc=ownList(prev).filter(x=>x!==s.id).sort((a,b)=>G.sys[b].dev-G.sys[a].dev)[0];if(nc!=null){G.sys[nc].cap=true;G.sys[nc].yard=true;P.cap=nc}else P.cap=-1;s.cap=false;if(G.pret===prev&&(by===SOL||by===DEX))B.leg=clamp(B.leg+5,0,100)}
 if(prev===KOR||P.union){}
 if(isP(by)||isP(prev))log(B.name+' captures '+s.name+' from '+P.name+'.',tn(by,prev),s.id,[by,prev]);
 G._own[prev]=(G._own[prev]||[]).filter(x=>x!==s.id);(G._own[by]=G._own[by]||[]).push(s.id);
 checkElim(prev)}
function checkElim(i){const f=G.fac[i];if(!f.alive)return;if(ownList(i).length>0)return;if(i===RAV&&ordu())return;if(f.kind==='clique'&&f.sworn)return;
 f.alive=false;G.fleets=G.fleets.filter(fl=>fl.own!==i);for(const k in G.war){const w=G.war[k];if(w.a===i||w.b===i)delete G.war[k]}for(const g of G.fac){if(g.overlord===i)freeSubject(g,'its overlord fell');if(i===KOR&&g.union)g.union=false}
 log(f.name+' is destroyed.',isP(i)?'crit':'info',-1,[i])}

/* ---------- politics per second ---------- */
function politicsSec(){
 const t=G.t,yr=1/YEAR;
 for(const s of G.sys){if(s.owner<0){continue}const i=s.owner,f=G.fac[i];
  if(s.cap&&(f.cap===s.id)){s.unrest=0}else{let d=-3;if((G._at[s.id]||[]).some(fl=>fl.own===i&&tot(fl)>0.01))d-=3;if(f.over>0)d+=2+3;s.unrest=clamp(s.unrest+d*yr,i===SOL&&f.edicts<1?20:0,100)}
  if(s.inc&&t>=s.inc.end){const by=s.inc.by,str=s.inc.str;s.inc=null;if(str>=60&&!friendArmed(s.id,i)&&G.fac[by].alive){const pv=i;if(G.fac[pv].union)G.fac[pv].dep=Math.max(0,G.fac[pv].dep-10);s.owner=by;s.unrest=30;s.occ=0;s.prev=pv;if(G.fac[pv].kind==='clique'){G.fac[pv].grudge[by]=(G.fac[pv].grudge[by]||0)-30;if(s.cap){s.cap=false;const nc=ownList(pv).filter(x=>x!==s.id)[0];if(nc!=null){G.sys[nc].cap=true;G.fac[pv].cap=nc}}}
    G.fac[by].leg=clamp(G.fac[by].leg+3,0,100);G.fac[by].infamy+=1;log('Uprising! '+s.name+' rises and joins Dexar.',tn(by,pv),s.id,[by,pv]);refreshOwn();checkElim(pv);continue}
   else{G.fac[by].leg=clamp(G.fac[by].leg-3,0,100);if(isH(by))log('The uprising at '+s.name+' fails.','bad',s.id,[by],1)}}
  if(s.unrest>=100){const pv=s.owner;let to=-1;if(s.prev>=4&&G.fac[s.prev].alive&&s.adj.some(b=>G.sys[b].owner===s.prev))to=s.prev;
   if(to<0){const nf=mkFac(G.fac.length,'free'+G.fac.length,s.name+' Free State','clique','free',ARCH.free.color);G.fac.push(nf);nf.cap=s.id;nf.cr=40;nf.stance='N';to=nf.id;mkFleet(nf.id,s.id,{L:2},'home');s.cap=true;nf.start=80}
   s.owner=to;s.unrest=20;s.occ=0;log(s.name+' revolts against '+G.fac[pv].name+'.',tn(-9,pv),s.id,[pv]);refreshOwn();checkElim(pv)}
  // build jobs
  if(s.job&&t>=s.job.end){const j=s.job;s.job=null;if(j.k==='dev'){s.dev=Math.min(devMax(s),s.dev+1)}else if(j.k==='sb'){s.sb=j.lv;s.sbF=1}else if(j.k==='yard'){s.yard=true}else if(j.k==='adm'){s.adm=j.lv}if(isH(i))log((j.k==='dev'?'Development '+s.dev:j.k==='sb'?'Starbase '+['','I','II'][j.lv]:j.k==='adm'?'Chancery '+['','I','II','III','IV'][j.lv]:'Shipyard')+' complete at '+s.name+'.','good',s.id,[i],1)}
  if(s.q.length){const par=s.cap?2:1;for(let k=0;k<par&&k<s.q.length;k++){if(s.q[k].end==null)s.q[k].end=t+SHIP[s.q[k].c].build}
   for(let k=Math.min(par,s.q.length)-1;k>=0;k--){if(t>=s.q[k].end){spawn(i,s.id,s.q[k].c);s.q.splice(k,1)}}}
 }
 // Ordu queue
 {const f=G.fac[RAV],o=ordu();if(o&&!o.mv&&!G.battle[o.at]&&f.oq.length&&!(f.scat>t)){for(let k=0;k<2&&k<f.oq.length;k++)if(f.oq[k].end==null)f.oq[k].end=t+SHIP[f.oq[k].c].build;for(let k=Math.min(2,f.oq.length)-1;k>=0;k--)if(t>=f.oq[k].end){o.n[f.oq[k].c]+=1;f.oq.splice(k,1)}}
  if(f.alive&&!o&&f.scat&&t>=f.scat){f.scat=0;let at=ownList(RAV)[0];if(at==null)at=G.lanes.find(l=>l[2]==='rift')[0];const nf=mkFleet(RAV,at,{F:1},'army');f.ordu=nf.id;log('The Ordu rises again.','info',at,[RAV])}}
 for(const f of G.fac){if(!f.alive)continue;const i=f.id;
  // jobs
  if(f.job&&t>=f.job.end){const j=f.job;f.job=null;doJob(f,j)}
  // decays
  for(const o of[f.gift,f.med,f.grudge])for(const k in o){o[k]=o[k]>0?Math.max(0,o[k]-yr):Math.min(0,o[k]+yr)}
  if(isP(i)){f.infamy=Math.max(0,f.infamy-(enemiesOf(i).length?0.5:1)*yr);if(i===RAV)f.dread=Math.max(0,f.dread-yr)}
  // subject loyalty
  if(f.overlord>=0){const o=G.fac[f.overlord];const meter=o.key==='rav'?o.dread:o.leg;if(meter>=40)f.loyal=Math.min(100,f.loyal+2*yr);else if(meter<20)f.loyal-=3*yr;
   if(!o.alive||(isP(o.id)&&o.subdued>=0))freeSubject(f,'overlord fell');else if(f.loyal<=0&&!G.lock)freeSubject(f,'loyalty collapsed')}
  // dependence
  if(f.kind==='clique'&&f.arch!=='nomad'){const am=f.arch==='merchant'?1.5:(f.arch==='warlord'||f.arch==='zealot')?0.5:1;let d=0;if(f.charter){if(routeTo(f))d+=2*am;if(atWar(f.id,KOR))f.charter=false}if(f.guar)d+=1*am;if(!f.charter&&!f.guar&&!(f.loan&&f.loan.until>t))d-=1;f.dep=clamp(f.dep+d*yr,0,100);
   if(f.union){if(f.dep<30)f.secT+=1;else f.secT=0;if(f.secT>=36&&!G.lock){f.union=false;f.stance=stanceCalc(f,true);log(f.name+' secedes from the Commonwealth Union.',tn(-9,KOR),f.cap,[KOR])}}}
  // subdued
  if(isP(i)&&i!==RAV){const c=f.cap;const ow=c>=0?G.sys[c].owner:-1;const was=f.subdued;f.subdued=(ow>=0&&ow!==i&&atWar(ow,i))?ow:-1;if(was<0&&f.subdued>=0){log(f.name+' is Subdued by '+G.fac[ow].name+'.','crit',c,[i,ow]);for(const g of G.fac)if(g.overlord===i)freeSubject(g,'overlord subdued')}if(was>=0&&f.subdued<0)log(f.name+' is no longer Subdued.','info',c,[i])}
  f.leg=clamp(f.leg,0,100)}
 // oath ceremony
 {const f=G.fac[RAV];if(f.oath){const o=ordu();const c=G.fac[f.oath.clan];if(!o||o.at!==f.oath.home||o.mv||G.battle[o.at]){f.oath=null;if(isH(RAV))log('The oath ceremony is interrupted.','bad',-1,[RAV],1)}else if(t>=f.oath.end){swearClan(c);f.oath=null}}}
 // korva integration jobs on cliques
 for(const c of G.fac){if(c.kind!=='clique'||!c.alive)continue;if(c.integ&&t>=c.integ){c.integ=0;absorb(c,KOR,'integrates into the Commonwealth')}if(c.restore&&t>=c.restore){c.restore=0;absorb(c,SOL,'is restored to direct imperial rule')}}
 // stances every 2 yrs
 if(Math.floor(t)%36===0&&!G.lock){for(const c of G.fac)if(c.kind==='clique'&&c.alive)c.stance=stanceCalc(c)}else{for(const c of G.fac)if(c.kind==='clique'&&c.alive&&(c.overlord>=0||c.union))c.stance=stanceCalc(c)}
 // coalitions
 if(Math.floor(t)%36===5){for(let i=0;i<4;i++){const f=G.fac[i];if(!f.alive)continue;if(f.infamy>=30){const prev=f.coal.length;f.coal=G.fac.filter(c=>c.kind==='clique'&&c.alive&&c.overlord!==i&&!(i===KOR&&c.union)&&!c.sworn&&opinion(c.id,i)<=10&&nearFac(i,c.id,4)).map(c=>c.id);if(!prev&&f.coal.length)log('A coalition of '+f.coal.length+' cliques forms against '+f.name+'.','crit',-1,[i])}else if(f.infamy<20)f.coal=[]}}
 for(let i=0;i<4;i++){const f=G.fac[i];if(f.coal.length&&f.coal.some(c=>atWar(c,i)))for(const c of f.coal)if(G.fac[c].alive&&!atWar(c,i))declareWar(c,i,true,true)}
 // zealot crusade
 if(Math.floor(t)%18===9)for(const c of G.fac){if(c.arch!=='zealot'||!c.alive||c.overlord>=0)continue;for(let i=0;i<4;i++)if(G.fac[i].infamy>=20&&!atWar(c.id,i)&&nearFac(c.id,i,4)&&!G.lock){if(declareWar(c.id,i,true))log(c.name+' launches a crusade against '+G.fac[i].name+'.',tn(-9,i),c.cap,[i]);break}}
}
function refreshOwn(){G._own={};for(const s of G.sys)if(s.owner>=0)(G._own[s.owner]=G._own[s.owner]||[]).push(s.id)}
function absorb(c,to,txt){for(const sid of ownList(c.id)){const s=G.sys[sid];s.owner=to;s.unrest=Math.min(100,s.unrest+10);if(s.cap){s.cap=false}}for(const fl of G.fleets)if(fl.own===c.id){fl.own=to;fl.role='home'}c.alive=false;c.union=false;c.overlord=-1;for(const k in G.war){const w=G.war[k];if(w.a===c.id||w.b===c.id){const e=w.a===c.id?w.b:w.a;delete G.war[k];if(!atWar(e,to)&&e!==to)declareWar(e,to,true,true)}}
 log(c.name+' '+txt+'.',tn(to,-9),-1,[to]);refreshOwn()}
function swearClan(c){c.sworn=true;c.overlord=-1;for(const sid of ownList(c.id)){const s=G.sys[sid];s.owner=RAV;s.pasture=true;s.cap=false}for(const fl of G.fleets)if(fl.own===c.id){const o=ordu();if(o){for(const k of['L','N','S'])o.n[k]+=fl.n[k]}fl.dead=true}G.fleets=G.fleets.filter(f=>!f.dead);makePeace(c.id,RAV,true);for(const k in G.war){const w=G.war[k];if(w.a===c.id||w.b===c.id)delete G.war[k]}
 log('The '+c.name+' swears its oath to the Horde.',tn(RAV,-9),-1,[RAV]);refreshOwn()}
function breakOath(c,why){if(!c.sworn)return;c.sworn=false;c.alive=true;let first=-1;for(const s of G.sys){if(s.clan===c.id&&s.owner===RAV){s.owner=c.id;if(first<0){first=s.id;s.cap=true;c.cap=s.id}}}if(first>=0)mkFleet(c.id,first,{L:3},'home');G.truce[key(c.id,RAV)]=G.t+90;log('The '+c.name+' breaks its oath ('+why+').',tn(-9,RAV),first,[RAV]);refreshOwn()}
function spawn(i,sid,c){let fl=G.fleets.find(f=>f.own===i&&f.at===sid&&!f.mv&&!f.dis&&(isH(i)||f.role==='home'||f.role==='army'));if(!fl)fl=mkFleet(i,sid,{},'home');fl.n[c]+=1}
function doJob(f,j){if(j.k==='edict'){f.edicts=j.n;if(j.n===2)f.tl=Math.min(3,f.tl+1);if(j.n===3){for(const id of[G.throne,G.solW])if(G.sys[id].owner===SOL)G.sys[id].dev=Math.min(devMax(G.sys[id]),G.sys[id].dev+1)}log('Edict '+['','I: Administration','II: Fleet Reform','III: Industrial Renewal'][j.n]+' completes.',tn(f.id,-9),-1,[f.id])}
 if(j.k==='flag'){f.flagLost=false;const at=f.cap>=0&&G.sys[f.cap].owner===f.id?f.cap:ownList(f.id)[0];if(at!=null){mkFleet(f.id,at,{F:1},'army');log('The '+FLAG[f.key].name+' is rebuilt.',tn(f.id,-9),at,[f.id])}}}

/* ---------- phases & events ---------- */
const CRISIS_T=[90,180,270,360,450,540,720,810];
function phaseSec(){const t=G.t;const np=t<300?1:t<600?2:3;
 if(np!==G.phase){G.phase=np;for(const f of G.fac)f.tl=Math.min(3,f.tl+1);
  if(np===2){const d=G.fac[DEX];d.banked=d.alive&&G.sys[d.startCap].owner===DEX&&ownList(DEX).length>=Math.round(10*(G.Q||1));log('Phase II: the Contest. All factions gain a tech level. '+(d.banked?'Dexar survives the Rising and banks Blue.':'Dexar failed to survive the Rising.'),'phase',-1,[DEX]);
   const ws=G.fac.filter(c=>c.alive&&c.arch==='warlord'&&c.overlord<0);const neu=ws.filter(c=>c.stance==='N');const pr=(neu.length?neu:ws).sort((a,b)=>ownList(b.id).length-ownList(a.id).length)[0];if(pr){G.pret=pr.id;pr.grudge[SOL]=(pr.grudge[SOL]||0)-30;pr.grudge[DEX]=(pr.grudge[DEX]||0)-30;log(pr.name+' proclaims itself emperor: the Pretender.','pol',pr.cap,[SOL,DEX])}
   log('Midgame event at 7:30: '+({storm:'Hyperlane Storm in the '+REG[G.midArm].name,panic:'Merchant Panic',migration:'Great Migration'})[G.mid]+'.','phase')}
  if(np===3)log('Phase III: the Reckoning. Capital Bastions halve.','phase')}
 if(Math.abs(t-450)<0.05){if(G.mid==='storm'){for(const l of G.lanes){const a=G.sys[l[0]],b=G.sys[l[1]];if(l[2]==='core'&&(a.reg===G.midArm||b.reg===G.midArm))G.closed[key(l[0],l[1])]=t+90}log('A Hyperlane Storm closes the Core Gates of the '+REG[G.midArm].name+' for 5 years.','phase')}
  if(G.mid==='panic'){G.panicT=t+90;for(const c of G.fac)if(c.arch==='merchant'&&c.charter)c.dep=Math.min(100,c.dep+10);log('Merchant Panic: Merchant output falls for 5 years.','phase')}
  if(G.mid==='migration'){let all=true;for(const c of G.fac)if(c.arch==='nomad'&&c.alive&&!c.sworn){all=false;const fl=G.fleets.find(f=>f.own===c.id);if(fl)fl.n.L+=4;else if(c.cap>=0)mkFleet(c.id,c.cap,{L:4})}if(all){const o=ordu();if(o)o.n.L+=6}log('The Great Migration swells the nomad warbands.','phase')}}
 const rt=Math.round(t);if(rt>=90&&rt%90===0&&Math.abs(t-rt)<0.05&&G.lastCr!==rt){G.lastCr=rt;drawCrisis()}
 if(Math.abs(t-630)<0.05)lastCrisis();
}
const CRISES=[
 {title:'Pretender’s Envoy',text:c=>'The '+F(c).name+' demands a dukedom and threatens to claim the throne.',cond:()=>G.fac.find(c=>c.alive&&c.arch==='warlord'&&c.stance==='N'&&c.overlord<0),opts:[['Bestow a dukedom (30 ◆)','duke'],['Denounce them','denounce'],['Ignore (−6 Legitimacy)','ignore6']]},
 {title:'Tax Revolt',text:c=>'Taxpayers at '+G.sys[c].name+' riot against the decayed court.',cond:()=>{const l=ownList(SOL).filter(s=>!G.sys[s].cap);return l.length?{sid:pick(l)}:null},opts:[['Remit taxes (output lost 3 yrs)','remit'],['Ignore (Unrest +40, −2)','revolt']]},
 {title:'Loyalist Petition',text:c=>'The '+F(c).name+' begs gold for its war.',cond:()=>G.fac.find(c=>c.alive&&c.stance==='L'&&enemiesOf(c.id).length),opts:[['Send gold (60 ₵)','gold'],['Decline (−3 Legitimacy)','decline3']]},
 {title:'Court Intrigue',text:()=>'Ministers are selling offices. Pay them off, or purge the court.',cond:()=>true,opts:[['Pay the ministers (80 ₵)','pay80'],['Purge the court (−3 Legitimacy)','purge'],['Ignore (Influence halved 3 yrs)','intrigue']]},
 {title:'Imperial Jubilee',text:()=>'The court proposes a jubilee to remind the galaxy who rules.',cond:()=>true,opts:[['Celebrate (100 ₵, +6 Legitimacy)','jubilee'],['Decline','none']]},
 {title:'Revolutionary Pamphlets',text:()=>'Dexar pamphlets flood the Core worlds.',cond:()=>G.fac[DEX].alive&&G.fac[DEX].leg>=30,opts:[['Counter-propaganda (25 ◆)','counter'],['Ignore (−3, Dexar +3)','pamph']]},
 {title:'Envoy from the Rim',text:c=>'The '+F(c).name+' offers fealty in exchange for autonomy.',cond:()=>G.fac.find(c=>c.alive&&(c.arch==='reformist'||c.arch==='warlord')&&c.stance==='N'&&c.overlord<0&&!c.union&&!atWar(c.id,SOL)),opts:[['Accept fealty (+2 Legitimacy)','fealty'],['Refuse','none']]},
 {title:'Old Debts',text:()=>'Merchant creditors call in the empire’s debts.',cond:()=>true,opts:[['Repay (120 ₵)','repay'],['Default (−2 Legitimacy)','default']]}];
function drawCrisis(){const f=G.fac[SOL];if(!f.alive)return;while(G.deck.length){const k=G.deck.shift();const C=CRISES[k];const r=C.cond();if(!r)continue;const tg=typeof r==='object'?(r.sid!=null?r.sid:r.id):null;
  if(isH(SOL))addCard({kind:'crisis',to:SOL,ci:k,tg,dur:25});else{const opts=C.opts.map(o=>o[1]);const pref=['denounce','remit','gold','pay80','jubilee','counter','fealty','repay'];let ch=opts[opts.length-1];for(const o of opts)if(pref.includes(o)&&canCrisis(o)){ch=o;break}resolveCrisis(ch,tg)}return}}
function canCrisis(o){const f=G.fac[SOL];return({duke:f.inf>=30,gold:f.cr>=60,pay80:f.cr>=80,jubilee:f.cr>=100,counter:f.inf>=25,repay:f.cr>=120})[o]!==false}
function resolveCrisis(o,tg){const f=G.fac[SOL];const L=v=>f.leg=clamp(f.leg+v,0,100);
 switch(o){case'duke':if(f.inf>=30){f.inf-=30;F(tg).gift[SOL]=30;L(-2)}else L(-6);break;case'denounce':F(tg).grudge[SOL]=(F(tg).grudge[SOL]||0)-40;for(const c of G.fac)if(c.stance==='L')c.gift[SOL]=Math.min(30,(c.gift[SOL]||0)+10);L(1);break;case'ignore6':L(-6);break;
  case'remit':G.sys[tg].occ=Math.max(G.sys[tg].occ,G.t+54);G.sys[tg].unrest=Math.max(0,G.sys[tg].unrest-30);break;case'revolt':G.sys[tg].unrest=Math.min(100,G.sys[tg].unrest+40);L(-2);break;
  case'gold':if(f.cr>=60){f.cr-=60;F(tg).gift[SOL]=Math.min(30,(F(tg).gift[SOL]||0)+25);L(2)}else L(-3);break;case'decline3':F(tg).grudge[SOL]=(F(tg).grudge[SOL]||0)-20;L(-3);break;
  case'pay80':if(f.cr>=80)f.cr-=80;else f.oathT=Math.max(f.oathT,0);break;case'purge':L(-3);break;case'intrigue':f.intrigue=G.t+54;break;
  case'jubilee':if(f.cr>=100){f.cr-=100;L(6);for(const c of G.fac)if(c.stance==='L')c.gift[SOL]=Math.min(30,(c.gift[SOL]||0)+10)}break;
  case'counter':if(f.inf>=25){f.inf-=25;G.fac[DEX].leg=clamp(G.fac[DEX].leg-4,0,100)}break;case'pamph':L(-3);G.fac[DEX].leg=clamp(G.fac[DEX].leg+3,0,100);break;
  case'fealty':if(F(tg).alive&&F(tg).overlord<0&&!F(tg).lord){grantTitle(F(tg),0,[]);L(2)}break;case'repay':if(f.cr>=120){f.cr-=120;for(const c of G.fac)if(c.arch==='merchant')c.gift[SOL]=Math.min(30,(c.gift[SOL]||0)+15)}break;case'default':L(-2);for(const c of G.fac)if(c.arch==='merchant')c.grudge[SOL]=(c.grudge[SOL]||0)-25;break}}
function lastCrisis(){const f=G.fac[SOL];if(!f.alive)return;const cands=G.fac.filter(c=>c.alive&&c.kind==='clique'&&(c.overlord===SOL||c.lord||c.stance==='L')).sort((a,b)=>ownList(b.id).length-ownList(a.id).length);if(!cands.length)return;
 if(isH(SOL))addCard({kind:'succession',to:SOL,cands:cands.slice(0,3).map(c=>c.id),dur:25});else heir(cands[0].id)}
function heir(id){const c=F(id);if(!c.alive)return;if(c.overlord!==SOL&&!c.lord){if(atWar(SOL,id))makePeace(SOL,id,true);c.lord=true;c.stip=0}c.loyal=100;c.heir=true;G.fac[SOL].leg=clamp(G.fac[SOL].leg+10,0,100);log('The court names the '+c.name+' Heir-Protector.','pol',c.cap,[SOL])}

/* ---------- actions (shared by human and AI) ---------- */
const COST={war:20,warC:15,charter:25,guar:20,invite:20,integ:40,incite:30,manifesto:40,recog:20,tribute:20,agitate:30,stance:10};
function act(i,name,arg,dry){const f=G.fac[i];const r=ACT[name](f,arg);if(!r.ok||dry)return r;r.run();return r}
const no=why=>({ok:false,why});
// Calm unrest: pay 50 credits per colony level to lower a system's unrest by 25 (owner's rule, 2026-11-28).
function calmUnrest(i,sid){const f=G.fac[i],s=G.sys[sid];if(!s||s.owner!==i)return no('Not yours');const lo=i===SOL&&f.edicts<1?20:0;if(s.unrest<lo+1)return no(lo?'Stays at 20 until Reform I':'No unrest here');const cost=50*s.dev;if(f.cr<cost)return no('Needs '+cost+' ₵');return{ok:true,cost:cost+' ₵',run(){f.cr-=cost;s.unrest=Math.max(lo,s.unrest-25)}}}
function titleOk(f,t){if(f.id!==SOL)return no('');const T=G.fac[t];if(!isProv(T))return no('Not a province');if(T.lord)return no('Already your lord');if(T.overlord>=0||T.union)return no('Bound to another power');if(G.lock)return no('Locked');return null}
const ACT={
 war(f,t){const T=G.fac[t];if(!T||!T.alive||t===f.id)return no('No target');if(atWar(f.id,t))return no('Already at war');if(G.lock)return no('Diplomacy is locked');if((G.truce[key(f.id,t)]||0)>G.t)return no('Truce for '+Math.ceil((G.truce[key(f.id,t)]-G.t)/YEAR)+' yrs');if(T.overlord===f.id||(f.id===KOR&&T.union))return no('Your own subject');if(T.sworn)return no('Sworn to the Horde');
  const c=isP(t)?COST.war:G._border[key(f.id,t)]?COST.warC:25;if(f.inf<c)return no('Needs '+c+' ◆');return{ok:true,cost:c+' ◆',run(){f.inf-=c;declareWar(f.id,t)}}},
 peace(f,arg){const t=arg.t,dem=arg.dem||'white';if(!atWar(f.id,t))return no('Not at war');if(G.lock)return no('Diplomacy is locked');const T=G.fac[t];const sc=warScore(f.id,t);const age=G.t-G.war[key(f.id,t)].t0;
  // Owner's rules 2026-11-28: no white peace in a war's first 2 years unless War Score 10+; paying for peace works any time.
  if(dem==='buy'){const price=peacePrice(f.id,t);if(f.cr<price)return no('Needs '+price+' ₵');return{ok:true,cost:price+' ₵',run(){f.cr-=price;T.cr+=price;makePeace(f.id,t)}}}
  if(dem==='white'&&age<2*YEAR&&sc<10)return no('Too early: '+Math.ceil(2*YEAR-age)+' s left, or War Score 10+');
  if(isP(t)){const ok=sc>=5||age>=108;if(!ok)return no(T.name+' refuses (score '+sc+')');return{ok:true,score:sc,run(){makePeace(f.id,t)}}}
  const costD={white:0,subject:80,union:50,recog:20,tribute:30}[dem];if(dem==='union'&&f.id!==KOR)return no('Korva only');if(dem==='subject'&&f.id===KOR)return no('Korva takes members, not subjects');if(dem==='recog'&&f.id!==DEX)return no('Dexar only');if(dem==='union'&&T.dep<30)return no('Dependence below 30');
  const acc=dem==='white'?(sc>=0||(sc>=-10&&age>=54)):sc-costD>=0;if(!acc)return no('Refused: War Score '+sc+(costD?' (needs '+costD+')':''));
  return{ok:true,score:sc,run(){makePeace(f.id,t);if(dem==='subject'){makeSubject(t,f.id,'by treaty');if(isP(f.id))f.infamy+=5}if(dem==='union'){T.union=true;T.unionT=G.t;T.dep=Math.max(T.dep,50);log(T.name+' joins the Commonwealth Union.','good',T.cap,[KOR])}if(dem==='recog'){T.recLock=G.t+180;T.stance='R'}}}},
 gift(f,t){const T=G.fac[t];if(T.kind!=='clique')return no('Cliques only');if(f.cr<50)return no('Needs 50 ₵');return{ok:true,cost:'50 ₵',run(){f.cr-=50;T.gift[f.id]=Math.min(30,(T.gift[f.id]||0)+5)}}},
 agitate(f,t){const T=G.fac[t];if(G.lock)return no('Locked');const owner=T.overlord>=0?T.overlord:T.union?KOR:T.sworn?RAV:-1;if(owner<0||owner===f.id||!isP(owner))return no('Not bound to a rival');if((T.agT||0)>G.t)return no('Agitated recently');if(f.inf<COST.agitate)return no('Needs 30 ◆');
  return{ok:true,cost:'30 ◆',run(){f.inf-=30;T.agT=G.t+90;if(T.overlord>=0)T.loyal-=20;else if(T.union)T.dep=Math.max(0,T.dep-15);else if(T.sworn&&G.fac[RAV].dread<30)breakOath(T,'agitated by '+f.name);log(f.name+' agitates the '+T.name+'.','pol',T.cap,[f.id,owner])}}},
 stance(f,s){if(f.id!==KOR&&f.id!==RAV)return no('Korva and Ravagers only');if(s!=='L'&&s!=='N'&&s!=='R')return no('Not possible');if(G.lock)return no('Locked');if(f.inf<10)return no('Needs 10 ◆');if(G.t-f.stanceT<54)return no('Cooldown');return{ok:true,run(){f.inf-=10;f.stance=s;f.stanceT=G.t;if(s==='R'&&!f.recDone){f.recDone=true;G.fac[DEX].leg=clamp(G.fac[DEX].leg+8,0,100)}log(f.name+' now '+({L:'backs the Throne',N:'stays neutral in the Claim',R:'recognises Dexar'})[s]+'.','pol',-1,[f.id])}}},
 // Solaris
 titleM(f,t){const e=titleOk(f,t);if(e)return e;const st=stipendOf(t);return{ok:true,cost:st+' ₵ a year',run(){grantTitle(G.fac[t],st,[])}}},
 titleL(f,t){const e=titleOk(f,t);if(e)return e;const L=titleLand(t);if(!L.length)return no('None of your stars touch them');return{ok:true,cost:L.map(id=>G.sys[id].name).join(' + '),run(){grantTitle(G.fac[t],0,L)}}},
 bestow(f,t){if(f.id!==SOL)return no('');const T=G.fac[t];if(!T||!T.alive||!T.lord)return no('Not your lord');if(T.loyal>=100)return no('Loyalty is full');const c=30*ownList(t).length;if(f.cr<c)return no('Needs '+c+' ₵');return{ok:true,cost:c+' ₵',run(){f.cr-=c;T.loyal=Math.min(100,T.loyal+25)}}},
 edict(f,pay){if(f.id!==SOL)return no('');if(f.edicts>=3)return no('All reforms done');if(f.job)return no('Reform in progress');const n=f.edicts+1;const c=[0,[200,20],[300,25],[400,30]][n];if(n===3&&G.phase<2)return no('Phase II or later');if(f.cr<c[0]||f.inf<c[1])return no('Needs '+c[0]+' ₵ + '+c[1]+' ◆');
  const lds=G.fac.filter(g=>g.alive&&g.lord);if(pay==='loy'&&!lds.length)return no('You have no lords');if(pay!=='loy'&&f.leg<10)return no('Needs 10 Legitimacy');
  return{ok:true,cost:c[0]+' ₵ + '+c[1]+' ◆',run(){f.cr-=c[0];f.inf-=c[1];if(pay==='loy')for(const g of lds)g.loyal=Math.max(0,g.loyal-20);else f.leg=clamp(f.leg-10,0,100);f.job={k:'edict',n,end:G.t+(n===3?72:54)}}}},
 // Korva
 charter(f,t){if(f.id!==KOR)return no('');const T=G.fac[t];if(T.kind!=='clique'||!T.alive||T.arch==='nomad')return no('Not eligible');if(T.charter)return no('Already chartered');if(atWar(KOR,t))return no('At war');if(G.fac.filter(c=>c.charter&&c.alive).length>=6)return no('6 charters max');if(!routeTo(T))return no('No open trade route');if(f.inf<25)return no('Needs 25 ◆');if(G.lock)return no('Locked');
  return{ok:true,cost:'25 ◆',run(){f.inf-=25;T.charter=true;log('Trade Charter signed with the '+T.name+'.',tn(KOR,-9),T.cap,[KOR])}}},
 loan(f,arg){if(f.id!==KOR)return no('');const T=G.fac[arg.t],amt=arg.amt||200;if(T.kind!=='clique'||!T.alive||T.arch==='nomad')return no('Not eligible');if(T.loan&&T.loan.until>G.t)return no('Loan outstanding');if(atWar(KOR,arg.t))return no('At war');if(f.cr<amt)return no('Needs '+amt+' ₵');if(G.lock)return no('Locked');
  return{ok:true,cost:amt+' ₵',run(){f.cr-=amt;T.cr+=amt;T.dep=Math.min(100,T.dep+({100:12,200:22,300:30})[amt]*(T.arch==='merchant'?1.5:T.arch==='warlord'||T.arch==='zealot'?0.5:1));T.loan={pay:amt*1.2/10,until:G.t+180};log('Korva extends a '+amt+' ₵ credit line to the '+T.name+'.',tn(KOR,-9),T.cap,[KOR])}}},
 guar(f,t){if(f.id!==KOR)return no('');const T=G.fac[t];if(T.kind!=='clique'||!T.alive||T.arch==='nomad')return no('Not eligible');if(T.guar)return no('Already guaranteed');if(atWar(KOR,t))return no('At war');if(f.inf<20)return no('Needs 20 ◆');if(G.lock)return no('Locked');
  return{ok:true,cost:'20 ◆',run(){f.inf-=20;T.guar=true;T.dep=Math.min(100,T.dep+10);log('Korva guarantees the '+T.name+'’s security.',tn(KOR,-9),T.cap,[KOR])}}},
 invite(f,t){if(f.id!==KOR)return no('');const T=G.fac[t];if(T.kind!=='clique'||!T.alive||T.arch==='nomad')return no('Not eligible');if(T.union)return no('Already a member');if(T.overlord>=0)return no('Bound to another');if(T.dep<50)return no('Dependence '+Math.floor(T.dep)+'/50');if(f.coal.includes(t))return no('In a coalition against you');if(f.inf<20)return no('Needs 20 ◆');if(G.lock)return no('Locked');
  const sc=Math.round(T.dep-50+opinion(t,KOR)/2);return{ok:sc>=0,score:sc,cost:'20 ◆',why:sc<0?'Would refuse (score '+sc+')':'',run(){f.inf-=20;T.union=true;T.unionT=G.t;for(const e of enemiesOf(t))if(e!==KOR&&!atWar(e,KOR))declareWar(e,KOR,true,true);log('The '+T.name+' joins the Commonwealth Union.',tn(KOR,-9),T.cap,[KOR])}}},
 integ(f,t){if(f.id!==KOR)return no('');const T=G.fac[t];if(!T.union)return no('Not a member');if(G.phase<2)return no('Phase II or later');if(G.t-T.unionT<54)return no('Member for 3 yrs first');if(T.dep<80)return no('Dependence '+Math.floor(T.dep)+'/80');if(T.integ)return no('Under way');if(f.inf<40)return no('Needs 40 ◆');if(G.lock)return no('Locked');
  return{ok:true,cost:'40 ◆',run(){f.inf-=40;T.integ=G.t+54;log('Korva begins integrating the '+T.name+'.',tn(KOR,-9),T.cap,[KOR])}}},
 // Dexar
 incite(f,sid){if(f.id!==DEX)return no('');const s=G.sys[sid];if(s.owner<0||s.owner===DEX||s.cap)return no('Not a valid target');const o=G.fac[s.owner];if(o.kind!=='clique'&&s.owner!==SOL)return no('Cliques and Solaris only');if(o.arch==='loyalist')return no('Loyalists cannot be incited');if(s.inc)return no('Already inciting');
  if(friendArmed(sid,s.owner))return no('Garrisoned');let near=false;const d=within(sid,3);for(const k of d.keys())if(G.sys[k].owner===DEX){near=true;break}if(!near)return no('More than 3 jumps from Dexar');if(G.sys.filter(x=>x.inc&&x.inc.by===DEX).length>=2)return no('2 uprisings at once max');
  const cost=G.phase===1?20:30;const st=s.owner===SOL?null:o.stance;const str=Math.round(40+s.unrest+(st==='R'?20:st==='N'?10:0)+(s.owner===SOL&&G.fac[SOL].edicts<1?20:0)+f.leg/5);
  if(f.inf<cost)return{ok:false,why:'Needs '+cost+' ◆',score:str};if(G.lock)return no('Locked');return{ok:true,score:str,cost:cost+' ◆',run(){f.inf-=cost;s.unrest=Math.min(100,s.unrest+40);s.inc={by:DEX,end:G.t+36,str};log('Dexar agents incite an uprising at '+s.name+' (strength '+str+').',tn(DEX,s.owner),sid,[DEX,s.owner])}}},
 manifesto(f){if(f.id!==DEX)return no('');if((f.cool.man||0)>G.t)return no('Cooldown');if(f.inf<40)return no('Needs 40 ◆');if(G.lock)return no('Locked');return{ok:true,cost:'40 ◆',run(){f.inf-=40;f.cool.man=G.t+90;f.leg=clamp(f.leg+5,0,100);for(const c of G.fac){if(c.kind!=='clique'||!c.alive||!nearFac(DEX,c.id,5))continue;if(c.stance==='N')c.gift[DEX]=Math.min(30,(c.gift[DEX]||0)+10);if(c.stance==='L')c.grudge[DEX]=(c.grudge[DEX]||0)-10}log('Dexar publishes its Manifesto.','pol',-1,[DEX])}}},
 recog(f,t){if(f.id!==DEX)return no('');const T=G.fac[t];if(T.kind!=='clique'||!T.alive||T.arch==='nomad')return no('Not eligible');if(T.stance==='L')return no('Loyal to the throne');if(T.stance==='R'&&T.recLock>G.t)return no('Already recognises you');if(T.overlord>=0||T.union)return no('Follows its partner');if(f.inf<20)return no('Needs 20 ◆');if(G.lock)return no('Locked');
  const sc=Math.round((f.leg-legOf(SOL))/2+opinion(t,DEX)/2+clamp(20*(f.mil/Math.max(50,T.mil)-1),-30,30)+(G._border[key(DEX,t)]?10:0));return{ok:sc>=0,score:sc,cost:'20 ◆',why:sc<0?'Would refuse (score '+sc+')':'',run(){f.inf-=20;T.recLock=G.t+180;T.stance='R';f.leg=clamp(f.leg+2,0,100);log('The '+T.name+' recognises Dexar’s claim.',tn(DEX,-9),T.cap,[DEX])}}},
 outpost(f,sid){const s=G.sys[sid];if(s.owner>=0)return no('Already owned');if(s.outpost)return no('Under way');const here=(G._at[sid]||[]).some(fl=>fl.own===f.id&&!fl.mv);if(!here)return no('Needs one of your ships here');if(hostileArmed(sid,f.id))return no('Enemies present');const c=f.id===DEX&&G.phase===1?40:80;if(f.cr<c)return no('Needs '+c+' ₵');
  return{ok:true,cost:c+' ₵',run(){f.cr-=c;s.outpost={by:f.id,end:G.t+(f.id===DEX&&G.phase===1?13.5:27)}}}},
 // Ravagers
 plunder(f,flid){if(f.id!==RAV)return no('');const fl=G.fleets.find(x=>x.id===flid);if(!fl||fl.own!==f.id||fl.mv)return no('Fleet must be stationary');const s=G.sys[fl.at];if(s.owner<0||!atWar(RAV,s.owner))return no('Must be at war with the owner');if(hostileArmed(s.id,RAV))return no('Enemy forces present');if(s.plT>G.t)return no('Plundered recently');if(fl.pl)return no('Already plundering');const amt=Math.round(4*DEV_OUT[s.dev]*(s.hub?1.25:1));
  return{ok:true,score:amt,cost:'+'+amt+' ₵',run(){fl.pl={sid:s.id,end:G.t+5,amt}}}},
 tribute(f,t){if(f.id!==RAV)return no('');const T=G.fac[t];if(T.kind!=='clique'||!T.alive||T.arch==='nomad')return no('Not eligible');if(atWar(RAV,t))return no('At war: win it instead');if(T.overlord>=0||T.union)return no('Already bound');if(!nearFac(RAV,t,3)&&!G.fleets.some(fl=>fl.own===RAV&&fl.at>=0&&ownList(t).some(x=>within(fl.at,3).has(x))))return no('No Ravager force within 3 jumps');if(f.inf<20)return no('Needs 20 ◆');if(G.lock)return no('Locked');
  const op=opinion(t,RAV);if(op<=-30)return no('Their opinion of you is '+op+': needs above -30');
  const sc=Math.round(f.dread-30+clamp(20*(f.mil/Math.max(50,T.mil)-1),-40,40));return{ok:sc>=0,score:sc,cost:'20 ◆',why:sc<0?'Would refuse (score '+sc+')':'',run(){f.inf-=20;makeSubject(t,RAV,'tribute')}}},
 oath(f,t){if(f.id!==RAV)return no('');const T=G.fac[t];if(T.arch!=='nomad'||!T.alive||T.sworn)return no('Not an unsworn clan');const o=ordu();if(!o)return no('The Ordu is gone');if(f.oath)return no('A ceremony is under way');const home=T.cap;if(o.at!==home||o.mv)return no('The Ordu must be at the clan home');if(hostileArmed(home,RAV)&&!atWar(RAV,t))return no('Enemies present');
  const chal=T.chal>G.t,subj=T.overlord===RAV;const gift=f.dread>=40&&f.cr>=150;if(!chal&&!subj&&!gift)return no(f.dread<40?'Break their warband first, or reach Dread 40':'Needs 150 ₵ for gifts');if(G.lock)return no('Locked');
  return{ok:true,cost:chal?'Challenge won':subj?'Your subject':'150 ₵',run(){if(!chal&&!subj)f.cr-=150;makePeace(RAV,t,true);f.oath={clan:t,home,end:G.t+18};log('The oath ceremony of the '+T.name+' begins (1 year).',tn(RAV,-9),home,[RAV])}}},
};
function plunderSec(){for(const fl of G.fleets){if(!fl.pl)continue;const s=G.sys[fl.pl.sid];if(fl.at!==s.id||fl.mv||hostileArmed(s.id,fl.own)){fl.pl=null;continue}if(G.t>=fl.pl.end){const amt=Math.round(4*DEV_OUT[s.dev]*(s.hub?1.25:1));const f=G.fac[fl.own];f.cr+=amt;if(fl.own===RAV){f.dread=clamp(f.dread+3,0,100);f.infamy+=0.5;f.plog.push([G.t,amt])}s.dev=Math.max(1,s.dev-1);s.unrest=Math.min(100,s.unrest+10);s.plT=G.t+90;const ow=G.fac[s.owner];if(ow.union)ow.dep=Math.max(0,ow.dep-5);if(isP(fl.own)||isP(s.owner))log(f.name+' plunders '+s.name+' for '+amt+' ₵.',tn(fl.own,s.owner),s.id,[fl.own,s.owner]);fl.pl=null}}}
// human-side helpers
function buildShip(i,sid,c){const f=G.fac[i],s=G.sys[sid];const cost=Math.round(SHIP[c].cost*(i===SOL?1.25:1));if(sid==='ordu'){if(i!==RAV||!ordu())return no('No Ordu');if(f.scat>G.t)return no('Scattered');if(f.cr<cost)return no('Needs '+cost+' ₵');if(f.oq.length>=10)return no('Queue full');return{ok:true,run(){f.cr-=cost;f.oq.push({c})}}}
 if(s.owner!==i)return no('Not yours');if(!s.yard)return no('No shipyard');if(s.unrest>=80)return no('Unrest too high');if(s.occ>G.t)return no('Occupied');if(G._con[i]&&!G._con[i].has(sid)&&i!==RAV)return no('Isolated');if(f.cr<cost)return no('Needs '+cost+' ₵');if(s.q.length>=10)return no('Queue full');return{ok:true,cost:cost+' ₵',run(){f.cr-=cost;s.q.push({c})}}}
function buildJob(i,sid,k){const f=G.fac[i],s=G.sys[sid];if(s.owner!==i)return no('Not yours');if(s.job)return no('Busy: '+s.job.k);if(s.occ>G.t)return no('Occupied');if(s.unrest>=80)return no('Unrest too high');
 if(k==='dev'){if(s.dev>=devMax(s))return no('Max Development');if(s.pasture&&s.dev>=2)return no('Pastures max Dev 2');let c=DEV_COST[s.dev+1]*(i===RAV?2:1)*(i===SOL&&f.edicts>=3?0.7:1);c=Math.round(c);if(f.cr<c)return no('Needs '+c+' ₵');return{ok:true,cost:c+' ₵',run(){f.cr-=c;s.job={k:'dev',end:G.t+DEV_TIME[s.dev+1]*YEAR}}}}
 if(k==='sb'){const lv=s.sb+1;if(lv>2)return no('Max starbase');if(lv===2&&G.phase<2)return no('Phase II for Starbase II');const c=SB[lv].cost;if(f.cr<c)return no('Needs '+c+' ₵');return{ok:true,cost:c+' ₵',run(){f.cr-=c;s.job={k:'sb',lv,end:G.t+36}}}}
 if(k==='yard'){if(s.yard)return no('Has a shipyard');if(s.dev<3)return no('Needs Dev 3');if(f.cr<100)return no('Needs 100 ₵');return{ok:true,cost:'100 ₵',run(){f.cr-=100;s.job={k:'yard',end:G.t+36}}}}
 if(k==='adm'){if(f.cap!==sid)return no('Capital only');const lv=(s.adm||0)+1;if(lv>4)return no('Fully upgraded');if(lv===4&&G.t<1200)return no('Chancery IV unlocks at 20:00');if(lv<4&&G.phase<lv)return no('Phase '+['','I','II','III'][lv]+' for Chancery '+['','I','II','III'][lv]);const c=ADM[lv].cost;if(f.cr<c)return no('Needs '+c+' ₵');return{ok:true,cost:c+' ₵',run(){f.cr-=c;s.job={k:'adm',lv,end:G.t+36}}}}
 if(k==='flag'){if(!f.flagLost||i===RAV)return no('Flagship intact');if(!s.cap)return no('Capital only');if(f.job)return no('Busy');if(f.cr<300)return no('Needs 300 ₵');return{ok:true,cost:'300 ₵',run(){f.cr-=300;f.flagLost=false;f.job={k:'flag',end:G.t+90}}}}
 return no('')}

/* ---------- victory ---------- */
function domain(i){let n=ownList(i).length;for(const g of G.fac){if(!g.alive)continue;if(g.overlord===i||(i===SOL&&g.lord))n+=ownList(g.id).length;if(isP(g.id)&&g.subdued===i)n+=ownList(g.id).length}return n}
function recogShare(){let tot=0,rec=0;for(const s of G.sys){if(s.owner<0||s.owner===DEX)continue;tot++;const o=G.fac[s.owner];let r=false;if(o.kind==='clique')r=o.stance==='R'||o.overlord===DEX||(o.union&&G.fac[KOR].stance==='R');else if(s.owner===SOL)r=o.subdued===DEX;else{const st=stanceOfFac(s.owner);r=st==='R'||o.subdued===DEX}if(r)rec++}return tot?rec/tot:0}
function unified(){return G.fac.filter(c=>c.arch==='nomad').every(c=>!c.alive||c.sworn)}
function evalTiers(final){
 let eco,mil;if(final&&G.samp.length){eco=[0,1,2,3].map(i=>G.samp.reduce((a,s)=>a+s[i][0],0)/G.samp.length);mil=[0,1,2,3].map(i=>G.samp.reduce((a,s)=>a+s[i][1],0)/G.samp.length)}else{eco=[0,1,2,3].map(i=>G.fac[i].alive?G.fac[i].eco:0);mil=[0,1,2,3].map(i=>G.fac[i].alive?G.fac[i].mil:0)}
 const er=ranks(i=>eco[i]),mr=ranks(i=>mil[i]);const out=[];const own=id=>G.sys[id].owner;
 const sol=G.fac[SOL],dex=G.fac[DEX],kor=G.fac[KOR],rav=G.fac[RAV];
 const dm=domain(SOL),th=own(G.throne)===SOL,sw=own(G.solW)===SOL;const sd=x=>Math.round(x*(G.D||1)),sq=x=>Math.round(x*(G.Q||1)),GD=G.gold||98;
 out[SOL]=[[['Hold Sagittarius A* or Sol',th||sw,(th?1:0)+(sw?1:0)+' / 2 held',null]],[['Imperial Domain ≥ '+Math.round(36*(G.K||1)),dm>=Math.round(36*(G.K||1)),dm,Math.round(36*(G.K||1))],['Hold Sagittarius A*',th,th?'held':'lost',null]],[['Imperial Domain ≥ '+GD,dm>=GD,dm,GD],['Hold Sagittarius A*',th,th?'held':'lost',null]]];
 const size=ownList(KOR).length+G.fac.filter(g=>g.alive&&g.union).reduce((a,g)=>a+ownList(g.id).length,0);
 out[KOR]=[[['Size ≥ '+sq(12),size>=sq(12),size,sq(12)],['Economy rank ≤ 3',er[KOR]<=3,'rank '+er[KOR],null]],[['Size ≥ '+sq(24),size>=sq(24),size,sq(24)],['Economy rank ≤ 2',er[KOR]<=2,'rank '+er[KOR],null]],[['Size ≥ '+sq(36),size>=sq(36),size,sq(36)],['Economy rank 1',er[KOR]===1,'rank '+er[KOR],null]]];
 const dn=ownList(DEX).length,dcap=own(dex.startCap)===DEX,rs=recogShare(),dc=domain(DEX);
 const blueD=G.t>=300?[['Survived the Rising (checked 5:00)',dex.banked,dex.banked?'banked':'failed',null]]:[['Hold Dexar at 5:00',dcap,dcap?'held':'lost',null],['≥ '+sq(10)+' systems at 5:00',dn>=sq(10),dn,sq(10)]];
 out[DEX]=[blueD,[['Hold Sagittarius A*',own(G.throne)===DEX,own(G.throne)===DEX?'held':'not held',null],['Recognition ≥ 75%',rs>=0.75,Math.round(rs*100)+'%',null]],[['Dexar Control ≥ '+GD,dc>=GD,dc,GD]]];
 const clans=G.fac.filter(c=>c.arch==='nomad');const nu=clans.filter(c=>!c.alive||c.sworn).length,hc=domain(RAV);
 const N=G.sys.length,ctl=[dm,size,dc,hc],red=i=>[['Control every system',ctl[i]>=N,ctl[i],N]];
 out[RAV]=[[['Military rank ≤ 2',mr[RAV]<=2,'rank '+mr[RAV],null],['Clans unified',unified(),nu+' / '+clans.length,null]],[['Military rank 1',mr[RAV]===1,'rank '+mr[RAV],null],['Clans unified',unified(),nu+' / '+clans.length,null],['Economy rank ≤ 2',er[RAV]<=2,'rank '+er[RAV],null]],[['Horde Control ≥ '+GD,hc>=GD,hc,GD]]];
 for(let i=0;i<4;i++)out[i].push(red(i));
 return out.map((tiers,i)=>{let cur=0;tiers.forEach((c,k)=>{if(c.every(x=>x[1]))cur=Math.max(cur,k+1)});if(!G.fac[i].alive){cur=i===DEX&&dex.banked?1:0}if(i!==RAV&&G.fac[i].subdued>=0&&cur===3)cur=2;
  const won=(G.medal&&G.medal[i])||0;return{tier:Math.max(won,cur),cur,tiers,at:(G.medalT&&G.medalT[i])||[],eco:eco[i],mil:mil[i],er:er[i],mr:mr[i]}})}
const MEDAL=['','Blue','Purple','Gold','Red'];
function medalSec(){if(!G.medal){G.medal=[0,0,0,0];G.medalT=[[],[],[],[]]}const T=evalTiers(false);
 for(let i=0;i<4;i++){const c=T[i].cur;if(c<=G.medal[i])continue;for(let k=G.medal[i]+1;k<=c;k++)G.medalT[i][k]=G.t;G.medal[i]=c;
  log(G.fac[i].name+' earns '+MEDAL[c]+(c===4?': total control of the galaxy.':'.'),tn(i,-9,'phase'),-1,[i]);
  if(c===4&&!G.res){G.res=evalTiers(true);G.over=true;G.winner=i}}}

/* ---------- AI ---------- */
function canSiege(fl){return siegeOf(fl)>0.4}
function enemyStrAt(sid,own){let v=0;for(const fl of G.fleets)if(fl.at===sid&&!fl.mv&&atWar(fl.own,own))v+=strF(fl);const s=G.sys[sid];if(s.sb&&atWar(s.owner,own))v+=SB[s.sb].hull*s.sbF*0.9;return v}
function armyOf(i){let best=null;for(const fl of G.fleets)if(fl.own===i&&fl.role!=='raid'&&fl.role!=='scout'){if(!best||strF(fl)>strF(best))best=fl}if(best)best.role='army';return best}
function mergeAt(i){const by={};for(const fl of G.fleets){if(fl.own!==i||fl.mv||fl.dis||fl.role==='raid'||fl.role==='scout'||G.battle[fl.at])continue;(by[fl.at]=by[fl.at]||[]).push(fl)}
 for(const k in by){const l=by[k];if(l.length<2)continue;l.sort((a,b)=>strF(b)-strF(a));const m=l[0];for(const o of l.slice(1)){for(const c in o.n)m.n[c]=(m.n[c]||0)+o.n[c];o.dead=true}m.path=m.path.length?m.path:[]}G.fleets=G.fleets.filter(f=>!f.dead)}
function steer(fl,i,enemies,opts){if(!fl||fl.mv||fl.dis||fl.pl||G.battle[fl.at])return;opts=opts||{};const s=G.sys[fl.at];const my=strF(fl);
 // defend
 const thr=bfsFind(fl.at,id=>{const x=G.sys[id];return(x.owner===i||allied(x.owner,i))&&G.t-x.siegeT<3&&enemyStrAt(id,i)<my*0.9},opts.defR||5);
 if(thr){fl.path=thr.path;return}
 if(s.owner>=0&&atWar(i,s.owner)&&canSiege(fl))return;
 if(fl.path.length)return;
 if(!enemies.length||!canSiege(fl)){if(opts.home!=null&&fl.at!==opts.home){const p=bfs(fl.at,opts.home);if(p)fl.path=p}return}
 const r=bfsFind(fl.at,id=>{const x=G.sys[id];if(x.owner<0||!enemies.includes(x.owner))return false;if(opts.noPlayerCap&&x.cap&&isP(x.owner))return false;return enemyStrAt(id,i)<my*0.7},opts.range||10);
 if(r)fl.path=r.path;else if(opts.home!=null&&fl.at!==opts.home){const p=bfs(fl.at,opts.home);if(p)fl.path=p}}
function aiBuild(f,target,mix){const i=f.id;if(f.mil>=target)return;const yards=ownList(i).filter(s=>G.sys[s].yard&&G.sys[s].q.length<2&&G.sys[s].occ<=G.t&&G.sys[s].unrest<80&&(i===RAV||!G._con[i]||G._con[i].has(s))).sort((a,b)=>(G.sys[b].cap?1:0)-(G.sys[a].cap?1:0));
 for(let k=0;k<3;k++){const c=mix[Math.floor(R()*mix.length)];if(f.cr<SHIP[c].cost+20)break;if(i===RAV&&ordu()&&f.oq.length<3&&!(f.scat>G.t)){f.cr-=SHIP[c].cost;f.oq.push({c});continue}const y=yards[k%Math.max(1,yards.length)];if(y==null)break;f.cr-=SHIP[c].cost;G.sys[y].q.push({c})}}
function aiDev(f,reserve){const i=f.id;if(f.cr<reserve)return;if(isP(i)&&f.cap>=0&&adminUse(i)>=adminCap(i)-1){const r=buildJob(i,f.cap,'adm');if(r.ok&&f.cr-parseInt(r.cost)>=reserve*0.5){r.run();return}}const c=ownList(i).map(id=>G.sys[id]).filter(s=>!s.job&&s.dev<devMax(s)&&!(s.pasture&&s.dev>=2)&&s.occ<=G.t&&s.unrest<50).sort((a,b)=>(b.hub+b.cap*2+b.dev*0.1)-(a.hub+a.cap*2+a.dev*0.1));for(const s of c){const r=buildJob(i,s.id,'dev');if(r.ok&&f.cr-parseInt(r.cost)>=reserve*0.5){r.run();return}}}
function aiPlayer(f){const i=f.id;if(!f.alive)return;const t=G.t;mergeAt(i);
 const army=armyOf(i);const target=[1150,1900,2700][G.phase-1]*(G.Q||1)*(i===RAV?1.6:i===DEX?1.1:i===SOL?0.7:1);
 const mix=i===RAV?['L','L','L','N','S']:i===DEX?['N','N','L','S']:['N','N','L','S','L'];
 if(i===SOL&&!f.job&&f.edicts<3){const r=act(i,'edict',f.leg>=40||!G.fac.some(g=>g.alive&&g.lord&&g.loyal>=60)?'leg':'loy',true);if(r.ok)r.run()}
 aiBuild(f,f.cr>650?target*1.35:target,mix);aiDev(f,i===RAV?400:i===KOR?220:260);
 if(f.flagLost&&i!==RAV&&f.cap>=0&&G.sys[f.cap].owner===i){const r=buildJob(i,f.cap,'flag');if(r.ok)r.run()}
 const cl=G.fac.filter(c=>c.kind==='clique'&&c.alive);
 // signature
 if(i===SOL){
  // buy peace from an attacking province while the stipends stay small; keep lords loyal; call loyal lords against the powers
  for(const e of enemiesOf(i)){const c=G.fac[e];if(!isProv(c))continue;if(c.mil>f.mil*0.25&&stipends()+stipendOf(e)<=0.15*Math.max(30,f.inc)){const r=act(i,'titleM',e,true);if(r.ok){r.run();break}}}
  for(const c of cl)if(c.lord&&c.loyal<35){const r=act(i,'bestow',c.id,true);if(r.ok&&f.cr-parseInt(r.cost)>=150){r.run();break}}
  for(const e of enemiesOf(i))if(isP(e)){let done=false;for(const c of cl)if(c.lord&&c.loyal>=60&&G._border[key(c.id,e)]){const r=callToArms(c.id,e);if(r.ok){r.run();done=true;break}}if(done)break}}
 if(i===KOR){const cand=cl.filter(c=>c.arch!=='nomad'&&c.overlord<0).sort((a,b)=>b.dep-a.dep+(b.arch==='merchant')-(a.arch==='merchant'));
  for(const c of cand){if(!c.union){const r=act(i,'invite',c.id,true);if(r.ok){r.run();break}}}
  for(const c of cand.slice(0,8)){if(!c.charter){const r=act(i,'charter',c.id,true);if(r.ok){r.run();break}}}
  if(f.cr>280)for(const c of cand){if(!c.union&&c.dep<50){const r=act(i,'loan',{t:c.id,amt:200},true);if(r.ok){r.run();break}}}
  for(const c of cand)if(c.union&&!c.guar){const r=act(i,'guar',c.id,true);if(r.ok){r.run();break}}
  for(const c of cand)if(c.union){const r=act(i,'integ',c.id,true);if(r.ok&&adminUse(i)+ownList(c.id).length<=adminCap(i)){r.run();break}}}
 if(i===DEX){// outposts
  for(const s of G.sys){if(s.owner>=0||s.outpost)continue;const r=act(i,'outpost',s.id,true);if(r.ok){r.run()}}
  const fr=G.sys.filter(s=>s.owner<0&&!s.outpost&&ownList(i).some(x=>within(x,2).has(s.id)));
  const sc=G.fleets.find(fl=>fl.own===i&&fl.role==='scout');if(fr.length&&f.cr>60){if(!sc){const a=army;if(a&&a.n.L>=1&&!a.mv&&!G.battle[a.at]){a.n.L-=1;const n=mkFleet(i,a.at,{L:1},'scout');const p=bfs(a.at,fr[0].id);if(p)n.path=p}}else if(!sc.mv&&!sc.path.length){const here=G.sys[sc.at];if(!(here.owner<0&&here.outpost)){const nx=fr.filter(x=>!x.outpost).sort((a,b)=>(bfs(sc.at,a.id)||[]).length-(bfs(sc.at,b.id)||[]).length)[0];if(nx&&nx.id!==sc.at){const p=bfs(sc.at,nx.id);if(p)sc.path=p}}}}
  if(!fr.length&&sc&&!sc.mv)sc.role='home';
  const resv=enemiesOf(i).length?0:30;let best=null;if(f.inf>=resv+20)for(const s of G.sys){if(s.owner<0||s.owner===DEX)continue;const r=act(i,'incite',s.id,true);if(r.score>=62&&r.ok&&(!best||r.score>best.score))best=Object.assign(r,{})}if(best)best.run();
  if(G.t>120){const r=act(i,'manifesto',null,true);if(r.ok&&f.inf>70)r.run()}
  if(f.inf>=resv+20)for(const c of cl){const r=act(i,'recog',c.id,true);if(r.ok){r.run();break}}}
 if(i===RAV){// plunder with all fleets that can
  for(const fl of G.fleets){if(fl.own!==i||fl.mv||fl.pl)continue;const r=act(i,'plunder',fl.id,true);if(r.ok)r.run()}
  for(const c of cl){if(c.arch==='nomad'&&!c.sworn){const r=act(i,'oath',c.id,true);if(r.ok){r.run();break}}}
  if(f.inf>40)for(const c of cl){const r=act(i,'tribute',c.id,true);if(r.ok){r.run();break}}}
 // war decisions
 if(!G.lock){const en=enemiesOf(i);
  for(const e of en){const E=G.fac[e];const sc=warScore(i,e);const age=t-G.war[key(i,e)].t0;
   if(!isP(e)){let dem=null;if(sc>=80)dem=i===KOR?'union':'subject';else if(i===DEX&&sc>=30&&E.stance!=='L')dem='recog';
    if(E.arch==='nomad'&&i===RAV&&E.chal>t)continue;
    if(dem){const r=act(i,'peace',{t:e,dem},true);if(r.ok){r.run();continue}}if((sc>=45&&age>90)||(sc<=-25&&age>60)||age>200){const r=act(i,'peace',{t:e,dem:'white'},true);if(r.ok)r.run()}}
   else if(age>60&&Math.abs(sc)<25&&!isH(e)){makePeace(i,e)}}
  const off=en.filter(e=>!isP(e)&&G.fac[e].mil<f.mil);
  if(off.length===0&&f.inf>=30&&f.infamy<22&&t>25&&army){let cand=[];
   for(const c of cl){if(c.overlord===i||(i===KOR&&c.union)||c.sworn||atWar(i,c.id))continue;if(i!==KOR&&(c.union||c.guar))continue;if((G.truce[key(i,c.id)]||0)>t)continue;if(c.overlord>=0&&isP(c.overlord))continue;const near=G._border[key(i,c.id)]||(i===RAV&&nearFac(RAV,c.id,4));if(!near)continue;
    let w=f.mil/Math.max(60,c.mil);if(i===SOL&&c.lord)continue;if(i===SOL&&(c.stance==='L'||f.edicts<1||f.infamy>8||G.phase<2||!(c.stance==='R'||G.pret===c.id||atWar(c.id,SOL))))continue;if(i===KOR&&(c.arch==='merchant'||c.union||t<200))continue;if(i===DEX&&c.stance==='R')continue;if(i===RAV){if(f.oath&&f.oath.clan===c.id)continue;if(c.arch==='nomad')w*=3;else if(!unified()&&t<300)continue}
    if(w>=(i===DEX?1.35:1.8))cand.push([w+(c.arch==='nomad'?5:0),c.id])}
   cand.sort((a,b)=>b[0]-a[0]);if(cand.length){const r=act(i,'war',cand[0][1],true);if(r.ok)r.run()}}}
 // armies
 const en=enemiesOf(i).filter(e=>!(i===RAV&&G.fac[e].arch==='nomad'&&G.fac[e].chal>t));
 if(i===RAV&&f.oath){}else if(i===RAV){const o=ordu();const clan=G.fac.find(c=>c.arch==='nomad'&&c.alive&&!c.sworn&&(c.chal>t||(f.dread>=40&&f.cr>=150)));if(o&&clan&&!f.oath&&clan.cap>=0&&!o.mv&&!G.battle[o.at]){if(o.at!==clan.cap){if(!o.path.length){const p=bfs(o.at,clan.cap);if(p)o.path=p}}}else steer(army,i,en,{home:ownList(i)[0],range:12})}
 else steer(army,i,en,{home:f.cap>=0&&G.sys[f.cap].owner===i?f.cap:ownList(i)[0],range:10});
 // home fleets join army
 for(const fl of G.fleets){if(fl.own!==i||fl===army||fl.role!=='home'||fl.mv||fl.path.length||G.battle[fl.at])continue;if(army&&strF(fl)>=120&&army.at>=0&&army.at!==fl.at){const p=bfs(fl.at,army.mv?army.mv.to:army.at);if(p)fl.path=p}}
}
function aiClique(c){const i=c.id;if(!c.alive)return;const t=G.t;
 const target=(c.start||200)*1.5;const A=ARCH[c.arch];
 if(c.mil<target&&c.cap>=0){const mix=c.arch==='nomad'?['L','L','L','N']:c.arch==='merchant'?['L','N']:['N','N','L','S'];const share=c.arch==='merchant'?0.3:0.7;if(c.cr>=60&&G.sys[c.cap].q.length<2){const k=mix[Math.floor(R()*mix.length)];if(c.cr>=SHIP[k].cost){c.cr-=SHIP[k].cost;G.sys[c.cap].q.push({c:k})}}}
 else aiDev(c,140);
 if(c.mil>=target*0.7&&c.cr>300)aiDev(c,140);
 if(c.cap>=0&&!G.sys[c.cap].sb&&c.cr>220&&!G.sys[c.cap].job&&c.arch!=='nomad'){const r=buildJob(i,c.cap,'sb');if(r.ok)r.run()}
 const en=enemiesOf(i);
 // peace
 for(const e of en){const w=G.war[key(i,e)];const age=t-w.t0;const sc=warScore(i,e);
  if(!isP(e)){if((age>108&&Math.abs(sc)<20)||sc<=-50||age>220)makePeace(i,e,true)}
  else if(!G.lock&&sc<=-20&&age>=54&&!(G.fac[e].overlord===i)){if(isH(e)){if(!G.cards.some(k=>k.kind==='peace'&&k.from===i&&k.to===e)&&(c.peaceAsk||0)<t){c.peaceAsk=t+60;addCard({kind:'peace',from:i,to:e,dur:60})}}else{const ws=warScore(e,i);if(ws>=20||age>90)makePeace(i,e)}}}
 // war
 if(!G.lock&&c.overlord<0&&!c.union&&t>15&&A.thr<99){if(en.length===0&&R()<0.12){const cand=[];for(let j=0;j<G.fac.length;j++){if(j===i||!G.fac[j].alive||!G._border[key(i,j)])continue;const J=G.fac[j];if((G.truce[key(i,j)]||0)>t)continue;if(J.overlord===i)continue;if(isP(j))continue;if(c.arch==='loyalist'&&!(J.stance==='R'||G.pret===j))continue;
   const op=(isP(j)?opinion(i,j):-10+((c.stance==='L'&&J.stance==='R')||(c.stance==='R'&&J.stance==='L')?-20:0)+(c.grudge[j]||0));if(op>=0)continue;const loc=J.mil;if(c.mil/Math.max(40,loc)>=A.thr)cand.push([c.mil/Math.max(40,loc),j])}
  cand.sort((a,b)=>b[0]-a[0]);if(cand.length){declareWar(i,cand[0][1],!isP(cand[0][1]))}}}
 // fleets: home 40% at capital, field the rest
 mergeAt(i);const fls=G.fleets.filter(fl=>fl.own===i);let field=fls.find(fl=>fl.role==='army');const home=fls.find(fl=>fl.role==='home'&&fl.at===c.cap&&!fl.mv);
 if(!field&&home&&en.length&&!G.battle[home.at]){const tot0=tot(home);if(tot0>=3){const nf=mkFleet(i,home.at,{},'army');for(const k of['L','N','S']){const m=Math.floor(home.n[k]*0.6);nf.n[k]=m;home.n[k]-=m}if(tot(nf)<1){home.n.L+=nf.n.L;home.n.N+=nf.n.N;home.n.S+=nf.n.S;nf.dead=true;G.fleets=G.fleets.filter(f=>!f.dead);field=null}else field=nf}}
 if(field){if(!en.length){if(!field.mv&&field.at!==c.cap&&!field.path.length&&c.cap>=0){const p=bfs(field.at,c.cap);if(p)field.path=p}else if(field.at===c.cap&&!field.mv){field.role='home'}}
  else if(c.arch==='nomad'){if(!field.mv&&!field.pl&&!G.battle[field.at]){const s=G.sys[field.at];if(s.owner>=0&&atWar(i,s.owner)&&!hostileArmed(s.id,i)&&s.plT<=t){field.pl={sid:s.id,end:t+5}}else if(!field.path.length){const r=bfsFind(field.at,id=>{const x=G.sys[id];return x.owner>=0&&en.includes(x.owner)&&x.plT<=t&&enemyStrAt(id,i)<strF(field)*0.6},6);if(r)field.path=r.path}}}
  else steer(field,i,en,{home:c.cap,noPlayerCap:!(en.some(e=>isP(e)&&G.fac[e].coal.includes(i))),range:8,defR:4})}
 if(home&&!home.mv)steer(home,i,[],{home:c.cap,defR:2});
}
function aiSec(){const t=Math.floor(G.t);for(const f of G.fac){if(!f.alive||isH(f.id))continue;if((t+f.id)%2!==0)continue;if(f.kind==='player')aiPlayer(f);else aiClique(f)}}

/* ---------- master step ---------- */
function stepSecond(){refresh();combatSec();refresh();siegeSec();plunderSec();economySec();politicsSec();provSec();phaseSec();aiSec();
 for(const c of G.cards.slice()){if(G.t>=c.end)resolveCard(c,null)}
 if(!G.res&&Math.floor(G.t)%2===0){medalSec();const T=evalTiers(false);if(G.res){}else if(G.humans.length&&G.humans.every(h=>!G.fac[h].alive)){G.res=T;G.over=true;G.winner=-1;log(G.humans.length>1?'Every human faction has been destroyed.':'Your faction has been destroyed.','phase')}}
 if(Math.floor(G.t)%5===0){(G.hist=G.hist||[]).push({t:G.t,s:[0,1,2,3].map(i=>G.fac[i].alive?ownList(i).length:0)})}
 claimSec();fogSec()}
function endGame(){if(G.res)return;G.res=evalTiers(true);G.over=true;G.winner=-2;log('You end the game after '+Math.floor(G.t/YEAR)+' years.','phase')}
function step(dt){if(G.over)return;const before=Math.floor(G.t);G.t=G.t+dt;moveTick(dt);laneCheck();if(Math.floor(G.t)!==before)stepSecond()}
function resolveCard(c,opt){G.cards=G.cards.filter(k=>k!==c);
 if(c.kind==='crisis'){const C=CRISES[c.ci];const o=opt!=null?C.opts[opt][1]:C.opts[C.opts.length-1][1];resolveCrisis(o,c.tg)}
 if(c.kind==='plea'){const me=c.to,f=G.fac[me];if(opt===0&&f.cr>=50){f.cr-=50;f.leg=clamp(f.leg+3,0,100);G.fac[c.victim].gift[me]=Math.min(30,(G.fac[c.victim].gift[me]||0)+20);log(f.name+' answers the plea of the '+G.fac[c.victim].name+'.',tn(me,-9),G.fac[c.victim].cap,[me])}else if(opt===1&&!G.lock){f.leg=clamp(f.leg+3,0,100);declareWar(me,c.attacker,false,true);G.fac[c.victim].gift[me]=30}else{f.leg=clamp(f.leg-2,0,100)}}
 if(c.kind==='peace'){if(opt===0&&atWar(c.from,c.to))makePeace(c.from,c.to);else if(c.human&&opt!==0)log(G.fac[c.to].name+' rejects peace with '+G.fac[c.from].name+'.','war',-1,[c.from,c.to])}
 if(c.kind==='succession'){if(opt!=null)heir(c.cands[opt])}}

/* ---------- commands (every player action goes through here: local and network) ---------- */
function applyCmd(i,c){try{return applyCmd0(i,c)}catch(e){if(typeof console!=='undefined')console.error('command failed',c&&typeof c.a==='string'?c.a.slice(0,20):'?',e&&e.message);return no('Not possible')}}
function applyCmd0(i,c){const f=G.fac[i];if(!f||!c)return no('Unknown command');if(G.over)return no('The game is over');if(!f.alive)return no('Your faction has fallen');
 const mine=id=>G.fleets.find(x=>x.id===id&&x.own===i);let r;
 switch(c.a){
 case'act':{if(typeof c.n!=='string'||!Object.prototype.hasOwnProperty.call(ACT,c.n)||c.n==='peace'||c.n==='loan')return no('Unknown action');if(!(c.x==null||typeof c.x==='number'||(typeof c.x==='string'&&c.x.length<=3)))return no('Not a valid target');r=act(i,c.n,typeof c.x==='string'&&/^\d+$/.test(c.x)?+c.x:c.x,true);if(!r.ok)return r;r.run();return c.n==='oath'?{ok:true,msg:'The oath ceremony begins. Keep the Ordu there for 1 year.'}:{ok:true}}
 case'peace':{const t=+c.t;if(!G.fac[t]||!['white','subject','union','recog','tribute','buy'].includes(c.dem||'white'))return no('Not possible');if(c.dem==='buy'&&isP(t)&&isH(t))return no('Not possible');if(isP(t)&&isH(t)&&t!==i){if(!atWar(i,t))return no('Not at war');if(G.lock)return no('Diplomacy is locked');if(G.cards.some(k=>k.kind==='peace'&&k.from===i&&k.to===t))return no('Proposal already sent');G.peaceCD=G.peaceCD||{};const cd=(G.peaceCD[i+'>'+t]||0)-G.t;if(cd>0)return no('You can propose peace again in '+Math.ceil(cd/YEAR)+' yrs');G.peaceCD[i+'>'+t]=G.t+5*YEAR;addCard({kind:'peace',from:i,to:t,human:true,dur:30});return{ok:true,msg:'Peace proposal sent to '+G.fac[t].name}}
  r=act(i,'peace',{t,dem:c.dem||'white'},true);if(!r.ok)return r;r.run();return{ok:true,msg:'Peace signed'}}
 case'arms':{if(i!==SOL)return no('Solaris only');r=callToArms(+c.t,+c.e);if(!r.ok)return r;const joined=r.run();return{ok:true,msg:G.fac[+c.t].name+(joined?' joins the war':' breaks away')}}
 case'loan':{if(!G.fac[+c.t])return no('Not possible');r=act(i,'loan',{t:+c.t,amt:200},true);if(!r.ok)return r;r.run();return{ok:true,msg:'Credit line extended'}}
 case'build':{if(!['L','N','S'].includes(c.x))return no('Unknown ship');if(c.id!=='ordu'&&!G.sys[+c.id])return no('No such system');r=buildShip(i,c.id==='ordu'?'ordu':+c.id,c.x);if(!r.ok)return r;r.run();return{ok:true,msg:SHIP[c.x].name+' queued'+(c.id==='ordu'?' at the Ordu':''),snd:'build'}}
 case'job':{if(!['dev','sb','yard','flag','adm'].includes(c.x)||!G.sys[+c.id])return no('Not possible');r=buildJob(i,+c.id,c.x);if(!r.ok)return r;r.run();return{ok:true,msg:'Construction started at '+G.sys[+c.id].name,snd:'build'}}
 case'calm':{if(!G.sys[+c.id])return no('No such system');r=calmUnrest(i,+c.id);if(!r.ok)return r;r.run();return{ok:true,msg:'Unrest falls at '+G.sys[+c.id].name}}
 case'move':{const fl=mine(+c.id);if(!fl)return no('Not your army');const to=+c.to;if(!G.sys[to])return no('No such system');if(!orderMove(fl,to))return no('No route to that system');fl.claim=null;return{ok:true}}
 case'stop':{const fl=mine(+c.id);if(!fl)return no('Not your army');fl.path=[];fl.claim=null;return{ok:true,msg:'Route cancelled'}}
 case'split':{const fl=mine(+c.id);if(!fl||fl.mv)return no('Army must be stationary');const n=mkFleet(i,fl.at,{},'home');for(const k of['L','N','S']){const m=Math.floor(fl.n[k]/2);n.n[k]=m;fl.n[k]-=m}if(tot(n)<1){for(const k of['L','N','S'])fl.n[k]+=n.n[k];G.fleets=G.fleets.filter(x=>x!==n);return no('Too small to split')}return{ok:true,msg:'Army split',id:n.id}}
 case'merge':{const fl=mine(+c.id);if(!fl||fl.mv)return no('Army must be stationary');let k=0;for(const o of G.fleets.filter(x=>x!==fl&&x.own===i&&x.at===fl.at&&!x.mv)){for(const u in o.n)fl.n[u]=(fl.n[u]||0)+o.n[u];o.dead=true;k++}if(!k)return no('No other army here');G.fleets=G.fleets.filter(x=>!x.dead);return{ok:true,msg:'Armies merged'}}
 case'claim':{const sid=+c.sid,s=G.sys[sid];if(!s)return no('No such system');if(s.owner>=0)return no('Already owned');if(s.outpost)return no('An outpost is already being founded');let fl=null;if(c.fid!=null){fl=G.fleets.find(x=>x.id===+c.fid&&x.own===i)||null;if(!fl)return no('That army is gone')}else fl=claimFleet(i,sid);if(!fl)return no('You have no army that can get there');
  if(fl.at===sid&&!fl.mv){r=act(i,'outpost',sid,true);if(!r.ok)return r;r.run();return{ok:true,msg:'Founding an outpost at '+s.name,snd:'build'}}
  if(!orderMove(fl,sid))return no('No route to that system');fl.claim=sid;return{ok:true,msg:'Army sent to claim '+s.name+'. It founds the outpost on arrival.',id:fl.id}}
 case'card':{const cd=G.cards.find(k=>k.id===+c.id&&k.to===i);if(!cd)return no('That decision has expired');resolveCard(cd,cd.kind==='info'?null:(c.o==null?null:+c.o));return{ok:true}}
 }
 return no('Unknown command')}


/* ---------- one-click claims: send an army, found the outpost on arrival ---------- */
function claimSec(){for(const fl of G.fleets){if(fl.claim==null)continue;if(fl.mv||fl.path.length){if(fl.at!==fl.claim||fl.mv)continue}
 const sid=fl.claim;if(fl.at===sid){const r=act(fl.own,'outpost',sid,true);if(r.ok)r.run();else if(isH(fl.own))log('Could not found an outpost at '+G.sys[sid].name+': '+r.why,'bad',sid,[fl.own],1)}fl.claim=null}}
function claimFleet(i,sid){let best=null,bd=1e9;for(const fl of G.fleets){if(fl.own!==i||G.battle[fl.at])continue;const from=fl.mv?fl.mv.to:fl.at;let d=0;if(from!==sid){const p=bfs(from,sid);if(!p)continue;d=p.length}d+=(fl.mv||fl.path.length?3:0);if(d<bd){bd=d;best=fl}}return best}
/* ---------- fog of war ---------- */
// Sensors: every system one hyperlane jump away, plus anything within close range of your worlds and armies.
const SENSE=125;
function visCalc(i){const v=new Array(G.sys.length).fill(0);const r=SENSE;const mark=id=>{if(id==null||id<0)return;v[id]=1;const a=G.sys[id];for(const b of a.adj)v[b]=1;for(const b of G.sys)if(!v[b.id]&&Math.abs(b.x-a.x)<r&&Math.abs(b.y-a.y)<r&&Math.hypot(b.x-a.x,b.y-a.y)<r)v[b.id]=1};
 for(const s of G.sys)if(s.owner>=0&&(s.owner===i||allied(s.owner,i)))mark(s.id);
 for(const fl of G.fleets)if(fl.own===i||allied(fl.own,i)){if(fl.mv){mark(fl.mv.from);mark(fl.mv.to)}else mark(fl.at)}
 return v}
const memOf=s=>[s.owner,s.dev,s.sb,s.yard?1:0,G.t];
function normalizeG(){if(!G.medal){G.medal=[0,0,0,0];G.medalT=[[],[],[],[]]}if(!G.lbat)G.lbat={};if(G.fac&&G.fac.some(f=>f.kind==='clique'&&!CPAL.includes(f.color)))colorCliques();if(!G.humans)G.humans=G.human>=0?[G.human]:[];if(G.fog==null)G.fog=false;if(!G.hist)G.hist=[];if(!G.names)G.names={};if(G.fog&&!G.mem)fogInit()}
function fogInit(){G.mem={};for(const h of G.humans||[])G.mem[h]=G.sys.map(memOf);fogSec()}
function fogSec(){if(!G.humans||!G.humans.length)return;if(!G.mem)G.mem={};G._vis={};
 for(const h of G.humans){const v=visCalc(h);G._vis[h]=v;const m=G.mem[h]||(G.mem[h]=G.sys.map(memOf));for(let k=0;k<v.length;k++)if(v[k])m[k]=memOf(G.sys[k])}}
const HIDE_F={cr:0,inf:0,oq:[],job:null,ai:{},plog:[],cool:{},loan:null,oath:null};
// Build what one viewer is allowed to see. me<0 = spectator (everything).
function viewOf(me){const full=me<0||!G.fog||!G.fac[me]||!G.fac[me].alive||!isH(me);
 if(!full&&(!G._vis||!G._vis[me]))fogSec();
 const vis=full?null:G._vis[me];
 const V=JSON.parse(JSON.stringify(G,(k,v)=>k&&k[0]==='_'?undefined:(k==='mem'||k==='deck')?undefined:v));
 V.human=me;V.viewer=me;V.fogged=!full;
 const tone=e=>{if(typeof e.k!=='string'||e.k.slice(0,3)!=='tn:')return e.k;const p=e.k.split(':');return+p[1]===me?'good':+p[2]===me?'bad':p[3]};
 V.ev=V.ev.filter(e=>e.priv?(me<0?false:e.who.includes(me)):full||e.k==='phase'||e.who.includes(me)||e.sid<0||!e.vs||e.vs.includes(me)).map(e=>{e.k=tone(e);delete e.vs;return e});
 V.cards=me<0?[]:V.cards.filter(c=>c.to===me);
 if(full)return V;
 V.vis=vis.slice();const mem=G.mem[me];
 for(const s of V.sys){if(vis[s.id]){s.fog=0;continue}const m=mem[s.id];Object.assign(s,{fog:1,seen:m[4],owner:m[0],dev:m[1],sb:m[2],sbF:m[2]?1:0,yard:!!m[3],unrest:0,occ:0,job:null,q:[],def:null,siegeT:-99,siegeBy:-1,inc:null,outpost:null,plT:0})}
 V.fleets=V.fleets.filter(fl=>fl.own===me||allied(fl.own,me)||(fl.mv?(vis[fl.mv.from]||vis[fl.mv.to]):vis[fl.at]));
 for(const fl of V.fleets)if(fl.own!==me&&!allied(fl.own,me)){fl.path=[];fl._retTo=undefined}
 for(const k in V.battle)if(!vis[+k])delete V.battle[k];
 for(const k in V.lbat||{}){const B=V.lbat[k];if(!vis[B.a]&&!vis[B.b])delete V.lbat[k]}
 for(const g of V.fac){if(g.id===me||allied(g.id,me))continue;Object.assign(g,JSON.parse(JSON.stringify(HIDE_F)))}
 return V}
//@SIM-END
