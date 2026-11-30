/* ================= LANGUAGE: English text is translated where it reaches the screen ================= */
// The game is written in English. In Chinese, every piece of text that reaches the page (innerHTML, textContent,
// tooltips, placeholders) or the map canvas goes through tr(): exact phrases from ZH, then the ZH_RE patterns.
// Proper names (stars, cliques, players) stay as they are; the four powers get Chinese names (zhFac).
const LANG=(()=>{try{const s=localStorage.getItem('gc.lang');if(s==='en'||s==='zh')return s}catch(e){}
 const l=String((navigator.languages&&navigator.languages[0])||navigator.language||'').toLowerCase();
 return /^zh/.test(l)&&!/hant|-tw|-hk|-mo/.test(l)?'zh':'en'})();
function setLang(l){try{localStorage.setItem('gc.lang',l)}catch(e){}location.reload()}
let ZH={},ZH_RE=[];
const I18N_MISS=new Set();
// Translate one piece of plain text. Leading/trailing spaces are kept.
function tr(s){
 if(LANG!=='zh'||s==null)return s;s=String(s);
 if(!/[A-Za-z]/.test(s))return s;
 const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);const core=m[2];
 const out=tr1(core);return zhFac(out==null?s:m[1]+out+m[3])}
// The four powers have Chinese names (owner's choice); every other proper name stays English.
const ZH_FAC={'Praxium Korva':'科瓦','Korva':'科瓦','Solaris':'皇室','Dexar':'德萨','Ravagers':'掠夺者','Ravager':'掠夺者'};
const CJK='[　-〿一-鿿＀-￯]';
function zhFac(t){t=zhCliques(t);if(/ /.test(t)&&/[一-鿿]/.test(t))t=t.replace(new RegExp('('+CJK+') (?='+CJK+')','g'),'$1');if(/[一-鿿]/.test(t)&&/Sol\b|Sagittarius A\*/.test(t))t=t.replace(/Sagittarius A\*/g,'人马座A*').replace(/\bSol\b/g,'太阳').replace(new RegExp('('+CJK+') (?='+CJK+')','g'),'$1');if(!/Korva|Solaris|Dexar|Ravager/.test(t))return t;
 t=t.replace(/\b(?:[Tt]he )?(Praxium Korva|Korva|Solaris|Dexar|Ravagers|Ravager)\b/g,(_,n)=>ZH_FAC[n]);
 return t.replace(new RegExp('('+CJK+') (?=科瓦|皇室|德萨|掠夺者)','g'),'$1').replace(new RegExp('(科瓦|皇室|德萨|掠夺者) (?='+CJK+')','g'),'$1')}
function tr1(core){
 if(Object.prototype.hasOwnProperty.call(ZH,core))return ZH[core];
 if(/[㐀-鿿]/.test(core))return core; // already Chinese
 for(const[re,f]of ZH_RE){const x=re.exec(core);if(x)return typeof f==='function'?f(...x.slice(1)):f.replace(/\$(\d)/g,(_,i)=>x[+i])}
 // sentences joined with ". " translate piece by piece
 if(/\.\s+[A-Z]/.test(core)){const parts=core.split(/(?<=\.)\s+(?=[A-Z])/);if(parts.length>1){const t=parts.map(p=>{const v=tr1(p);return v!=null?v:/^[A-Z0-9][\w’'*\- ]*$/.test(p)&&!/ [a-z]/.test(p)?p:null});if(t.every(v=>v!=null))return t.join('')}}
 const st=zhStar(core);if(st)return st;
 if(/[a-z]{2}/.test(core))I18N_MISS.add(core);
 return null}
// Names inside a translated sentence: translate if we know them, else keep.
const trn=s=>{const t=tr1(String(s));return t==null?s:t};
const unesc=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const reesc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// Translate the text and the visible attributes inside an HTML string.
function trHTML(h){
 if(LANG!=='zh'||!h||!/[A-Za-z]/.test(h))return h;
 h=h.replace(/(\s(?:data-tt|data-td|title|placeholder|aria-label|data-tip)=")([^"]*)"/g,(all,a,v)=>/[A-Za-z]/.test(v)?a+reesc(tr(unesc(v)))+'"':all);
 return h.replace(/(^|>)([^<]+)(?=<|$)/g,(all,a,t)=>/[A-Za-z]/.test(t)?a+reesc(tr(unesc(t))):all)}
if(LANG==='zh'){
 document.documentElement.lang='zh-Hans';
 const ih=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,get(){return ih.get.call(this)},set(v){ih.set.call(this,trHTML(String(v)))}});
 const tc=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
 Object.defineProperty(Node.prototype,'textContent',{configurable:true,get(){return tc.get.call(this)},set(v){tc.set.call(this,tr(v))}});
 const sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){return sa.call(this,k,/^(data-tt|data-td|title|placeholder|aria-label)$/.test(k)?tr(v):v)};
 for(const p of['placeholder','title']){const d=Object.getOwnPropertyDescriptor(p==='placeholder'?HTMLInputElement.prototype:HTMLElement.prototype,p);if(d)Object.defineProperty(p==='placeholder'?HTMLInputElement.prototype:HTMLElement.prototype,p,{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,tr(v))}})}
 const C=CanvasRenderingContext2D.prototype;for(const f of['fillText','strokeText','measureText']){const o=C[f];C[f]=function(s,...a){return o.call(this,tr(s),...a)}}
 // the page's own static text
 const walk=n=>{if(n.nodeType===3){if(/[A-Za-z]/.test(n.nodeValue))n.nodeValue=tr(n.nodeValue)}else if(n.nodeType===1){if(n.tagName==='SCRIPT'||n.tagName==='STYLE')return;
  for(const a of['data-tt','data-td','title','placeholder','aria-label'])if(n.hasAttribute&&n.hasAttribute(a))sa.call(n,a,tr(n.getAttribute(a)));for(const c of n.childNodes)walk(c)}};
 addEventListener('DOMContentLoaded',()=>walk(document.body));if(document.body)setTimeout(()=>walk(document.body),0);
}

// Invented star names (inventName in sim.js) are read syllable by syllable into Chinese, the same way on every screen.
const ZH_STA={Ca:'卡',Ve:'维',Ta:'塔',Ori:'奥里',Ly:'莱',Me:'梅',Sa:'萨',Ka:'喀',No:'诺',Ae:'埃',Ze:'泽',Ri:'里',Tho:'索',Ira:'伊拉',Su:'苏',Al:'阿尔',Ny:'尼',Ce:'塞',Da:'达',Ele:'埃勒',Va:'瓦',Is:'伊斯',Pe:'佩',Co:'科',Ar:'阿',Hal:'哈尔',Mo:'莫',Te:'特'},
 ZH_STM={ra:'拉',li:'利',ne:'涅',va:'瓦',ro:'罗',te:'泰',si:'西',la:'兰',mi:'米',do:'多','':''},
 ZH_STE={n:'恩',s:'斯',r:'尔',th:'思',ra:'拉',ris:'里斯',nus:'努斯',tar:'塔尔',lon:'隆',vel:'维尔',mir:'米尔',des:'德斯',ion:'伊昂',na:'娜',is:'伊斯',ce:'塞',phe:'菲',sa:'萨'};
const ZH_STARN={};let zhStarSys=null,zhStarSet=null;
function zhStar(w){if(ZH_STARN[w])return ZH_STARN[w];if(!/^[A-Z][a-z]{3,8}$/.test(w)||typeof G==='undefined'||!G||!G.sys)return null;
 if(zhStarSys!==G.sys){zhStarSys=G.sys;zhStarSet=new Set(G.sys.map(s=>s.name))}if(!zhStarSet.has(w))return null;
 let best=null;for(const a in ZH_STA)if(w.startsWith(a))for(const m in ZH_STM){const r=w.slice(a.length);if(!r.startsWith(m))continue;const e=r.slice(m.length);if(ZH_STE[e]!=null){const t=ZH_STA[a]+ZH_STM[m]+ZH_STE[e];if(!best||t.length<best.length)best=t}}
 return best?ZH_STARN[w]=best:null}

// Minor-faction (clique) names in Chinese (owner, 2026-11-29): the classic ones by hand, generated ones read syllable by syllable plus a title.
const ZH_CQ={'Aurelian Marches':'奥瑞里安边区','Choir of Vesh':'维什圣咏团','Orion Legion':'猎户军团','Lumen Syndicate':'流明财团','Cassiel Exchange':'卡西尔交易所','Marrow Consortium':'马罗商团','Hadrak Clique':'哈德拉克军阀','Kepler Directorate':'开普勒执政府','Halcyon Republic':'哈尔西翁共和国','Iskand Pact':'伊斯坎德盟约','Vorne Clique':'沃恩军阀','Ember Synod':'余烬宗会','Khadar Clan':'卡达尔氏族','Ulvane Clan':'乌尔瓦恩氏族','Shrike Clan':'伯劳氏族','Nomad Clan':'游牧氏族'},
 ZH_CSUF={Marches:'边区',Legion:'军团',Palatinate:'伯爵领',Margraviate:'边疆伯国',Wardens:'守望者',Crownguard:'王冠卫队',Synod:'宗会',Choir:'圣咏团',Covenant:'圣约会',Cantorate:'颂唱团',Order:'修会',Syndicate:'财团',Exchange:'交易所',Consortium:'商团',Guild:'公会',Compact:'商约',Freeport:'自由港',Clique:'军阀',Pact:'盟约',Junta:'军政府',Dominion:'领地',Hegemony:'霸权',Warhost:'战团',Directorate:'执政府',Republic:'共和国',Assembly:'议会',Council:'委员会',Collective:'公社',Clan:'氏族'},
 ZH_CS1={Ar:'阿',Bel:'贝',Cor:'科',Dra:'德拉',El:'埃',Fen:'芬',Gal:'加',Hel:'赫',Ix:'伊克斯',Jor:'约',Kael:'凯',Lyr:'莱',Mar:'马',Nev:'内',Or:'奥',Pra:'普拉',Quel:'奎',Ry:'瑞',Sel:'塞',Tor:'托',Ul:'乌',Vey:'维',Wex:'韦克斯',Xan:'赞',Yr:'伊尔',Zan:'詹',Ast:'阿斯特',Cyr:'西',Nyx:'尼克斯',Vol:'沃',Tal:'塔',Sar:'萨',Om:'奥姆',Kes:'凯斯',Bry:'布莱'},
 ZH_CS2={a:'',e:'',i:'',o:'',ae:'',y:'',ia:'娅',or:'尔',an:'安',is:'斯',us:'斯',on:'恩',ex:'克斯',ar:'尔',en:'恩',ul:'尔'},
 ZH_CS3={ra:'拉',ne:'涅',tis:'蒂斯',dor:'多尔',mir:'米尔',lon:'隆',vos:'沃斯',thea:'西娅',gard:'加德',phi:'菲',kos:'科斯',rin:'林',dar:'达尔',nus:'努斯',vel:'维尔',x:'克斯',ce:'塞',th:'斯',mos:'莫斯'};
function zhCliqueName(n){if(ZH_CQ[n])return ZH_CQ[n];const m=/^([A-Z][a-z]+) ([A-Z][a-z]+)$/.exec(n);if(!m||!ZH_CSUF[m[2]])return null;const w=m[1];let best=null;
 for(const a in ZH_CS1)if(w.startsWith(a))for(const b in ZH_CS2){const r=w.slice(a.length);if(!r.startsWith(b))continue;const c=r.slice(b.length);if(ZH_CS3[c]!=null){const t=ZH_CS1[a]+ZH_CS2[b]+ZH_CS3[c];if(!best||t.length<best.length)best=t}}
 return best?best+ZH_CSUF[m[2]]:null}
let zhCqFac=null,zhCqList=[];
function zhCliques(t){if(typeof G==='undefined'||!G||!G.fac)return t;
 if(zhCqFac!==G.fac){zhCqFac=G.fac;zhCqList=G.fac.filter(f=>f.kind==='clique').map(f=>[f.name,zhCliqueName(f.name)]).filter(e=>e[1]).sort((a,b)=>b[0].length-a[0].length)}
 for(const[e,z]of zhCqList)if(t.includes(e))t=t.split(e).join(z);
 if(t.includes('Nomad Clan'))t=t.split('Nomad Clan').join('游牧氏族');
 return t}
