/* ================= LANGUAGE: English text is translated where it reaches the screen ================= */
// The game is written in English. In Chinese, every piece of text that reaches the page (innerHTML, textContent,
// tooltips, placeholders) or the map canvas goes through tr(): exact phrases from ZH, then the ZH_RE patterns.
// Proper names (stars, factions, players) stay as they are.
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
 const out=tr1(core);return out==null?s:m[1]+out+m[3]}
function tr1(core){
 if(Object.prototype.hasOwnProperty.call(ZH,core))return ZH[core];
 if(/[㐀-鿿]/.test(core))return core; // already Chinese
 for(const[re,f]of ZH_RE){const x=re.exec(core);if(x)return typeof f==='function'?f(...x.slice(1)):f.replace(/\$(\d)/g,(_,i)=>x[+i])}
 // sentences joined with ". " translate piece by piece
 if(/\.\s+[A-Z]/.test(core)){const parts=core.split(/(?<=\.)\s+(?=[A-Z])/);if(parts.length>1){const t=parts.map(p=>{const v=tr1(p);return v!=null?v:/^[A-Z0-9][\w’'*\- ]*$/.test(p)&&!/ [a-z]/.test(p)?p:null});if(t.every(v=>v!=null))return t.join('')}}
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
