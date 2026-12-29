/* SELAH — language layer (English / Bahasa Indonesia).
   Text is translated at the DOM / canvas level, so the game code stays in English. Content overlays (stories etc.) replace data when lang = id. */
(function(){
let lang='en';try{lang=localStorage.getItem('selah.lang')||((navigator.language||'').toLowerCase().startsWith('id')?'id':'en')}catch(e){}
const I18N=window.I18N={lang,set(l){try{localStorage.setItem('selah.lang',l)}catch(e){}location.reload()}};
document.documentElement.lang=lang;
document.querySelectorAll('.langpick button').forEach(b=>{b.classList.toggle('on',b.dataset.l===lang);b.onclick=()=>{if(b.dataset.l!==lang)I18N.set(b.dataset.l)}});
if(lang!=='id')return;
const UI=Object.assign({'Language':'Bahasa','Fire':'Api','On':'Nyala','Off':'Mati','valley':'lembah','Daily Questions':'Pertanyaan Harian','Find The Lost Sheep':'Cari Domba yang Hilang','Passage Detective':'Detektif Ayat','Bible Stories':'Cerita Alkitab','Day Streak':'Streak Hari','Rare Answer Climb':'Pendakian Jawaban Langka','Daily Climb':'Pendakian Harian','ONE ANSWER':'SATU JAWABAN','COMMON':'UMUM','UNCOMMON':'LUMAYAN','RARE':'LANGKA','DEEP CUT':'SANGAT LANGKA','NEW':'BARU','Keep climbing':'Terus mendaki','See my total':'Lihat total tinggiku','Random Climb':'Pendakian Acak','Codex':'Kodeks','See my climb':'Lihat pendakianku','Share my height':'Bagikan ketinggianku','RANDOM CLIMB \u00b7 # / #':'PENDAKIAN ACAK \u00b7 # / #','DAILY CLIMB \u00b7 # / #':'PENDAKIAN HARIAN \u00b7 # / #','Random Climb \u00b7 # / #':'Pendakian Acak \u00b7 # / #','Daily Climb \u00b7 # / #':'Pendakian Harian \u00b7 # / #','~#% of players said this':'~#% pemain menjawab ini','~#% of players':'~#% pemain','You reached the summit':'Kamu mencapai puncak','Cross Links':'Jembatan Ayat','Spot the Heresy':'Kenali Ajaran Sesat','A Selah pause':'Jeda Selah','Find the lost sheep':'Cari domba yang hilang'},window.ID_UI||{}),NM=window.ID_NAMES||{},ALT=window.ID_ALT||{};
/* ---- translation core ---- */
const PRE={'Read it in the Bible':'Baca di Alkitab','Read the whole passage':'Baca seluruh perikop','Read around it':'Baca bagian sekitarnya','Where':'Lokasi','Daily streak':'Streak harian','Read':'Baca','Passage':'Perikop','Reference':'Rujukan','Answer':'Jawaban','Hint':'Petunjuk','Today':'Hari ini','Best':'Terbaik','Score':'Skor','Clue':'Petunjuk','Tip':'Tips'};
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
let fragRe=null,fragMap=null;
function buildFrag(){const m=new Map();Object.keys(NM).forEach(k=>{if(NM[k]&&NM[k]!==k&&k.length>=3)m.set(k,NM[k])});Object.keys(UI).forEach(k=>{if(k.indexOf('#')<0&&UI[k]!==k&&k.length>=4&&/[A-Za-z]/.test(k))m.set(k,UI[k])});
  const keys=[...m.keys()].sort((a,b)=>b.length-a.length);fragMap=m;
  fragRe=new RegExp(keys.map(k=>(/^\w/.test(k)?'\\b':'')+esc(k)+(/\w$/.test(k)?'\\b':'')).join('|'),'g')}
function tr(s){
  if(typeof s!=='string'||!s)return s;const core=s.trim();if(!core||!/[A-Za-z]{2}/.test(core))return s;
  const lead=s.slice(0,s.indexOf(core)),trail=s.slice(s.indexOf(core)+core.length);
  let v=UI[core];if(v!==undefined)return lead+fix(v)+trail;
  const nums=[],nk=core.replace(/\d[\d,.]*/g,m=>{nums.push(m);return '#'});
  v=UI[nk];if(v!==undefined){let i=0;return lead+fix(v.replace(/#/g,()=>nums[i++]!==undefined?nums[i-1]:'#'))+trail}
  if(core.length>40&&core.indexOf(' ')<0)return s;
  if(!fragRe)buildFrag();
  const lab=core.match(/^([^:]{3,40}): (.{1,70})$/);
  if(lab){const pv=UI[lab[1]+': ']!==undefined?UI[lab[1]+': ']:(UI[lab[1]]!==undefined?UI[lab[1]]+': ':(PRE[lab[1]]?PRE[lab[1]]+': ':null));if(pv!==null)return lead+fix(pv+frag(lab[2]))+trail}
  if(core.length>48)return s;
  return lead+fix(frag(core))+trail}
function frag(c){return c.replace(fragRe,m=>fragMap.get(m)||m)}
const fix=s=>s.replace(/ \u00b7 KJV\b/g,' \u00b7 terjemahan bebas');
I18N.tr=tr;
/* Indonesian -> English for typed answers */
let rev=null;function buildRev(){rev=new Map();const nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();I18N.nz=nz;
  Object.keys(NM).forEach(k=>{const v=NM[k];if(v)rev.set(nz(v),k)});Object.keys(ALT).forEach(k=>String(ALT[k]).split(',').forEach(a=>{a=nz(a);if(a&&!rev.has(a))rev.set(a,k)}))}
I18N.toEN=function(input){if(!rev)buildRev();let n=I18N.nz(input);n=n.replace(/^(raja|ratu|nabi|rasul|kitab|surat|bapa|santo|santa|orang)\s+/,'').replace(/^(1|2|3)\s+/,m=>m);
  if(rev.has(n))return rev.get(n);const f=n.replace(/^(pertama|kedua|ketiga)\s+/,m=>({'pertama ':'1 ','kedua ':'2 ','ketiga ':'3 '})[m]);return rev.get(f)||null};
/* ---- DOM ---- */
const done=new WeakMap();
function node(n){const p=n.parentNode;if(!p)return;const tg=p.nodeName;if(tg==='SCRIPT'||tg==='STYLE'||tg==='TEXTAREA'||tg==='INPUT')return;const v=n.nodeValue;if(done.get(n)===v)return;const t=tr(v);done.set(n,t);if(t!==v)n.nodeValue=t}
const ATT=['placeholder','title','aria-label'];
function attrs(e){ATT.forEach(a=>{const v=e.getAttribute&&e.getAttribute(a);if(v){const t=tr(v);if(t!==v)e.setAttribute(a,t)}})}
function walk(root){if(root.nodeType===3){node(root);return}if(root.nodeType!==1)return;if(root.nodeName==='SCRIPT'||root.nodeName==='STYLE')return;attrs(root);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n=w.currentNode;while(n=w.nextNode()){if(n.nodeType===3)node(n);else attrs(n)}}
const mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')node(m.target);else if(m.type==='attributes')attrs(m.target);else m.addedNodes.forEach(walk)}});
function startDom(){walk(document.body);mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT})}
if(document.body)startDom();else document.addEventListener('DOMContentLoaded',startDom);
/* ---- canvas text ---- */
const P=CanvasRenderingContext2D.prototype;const spaced=s=>{if(!/^[A-Z](?: [A-Z])+(?: {2,}[A-Z](?: [A-Z])*)*$/.test(s))return null;return s.split(/ {2,}/).map(w=>w.replace(/ /g,'').toLowerCase().replace(/^./,c=>c.toUpperCase())).join(' ')};
const ctr=t=>{if(t.indexOf('\u200a')>=0){const b=t.replace(/\u200a/g,''),sen=b.charAt(0)+b.slice(1).toLowerCase();let o=tr(sen);if(o===sen){const ti=b.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());o=tr(ti)}return o.toUpperCase().split('').join('\u200a')}const sp=spaced(t);if(sp){let tt=tr(sp);if(tt===sp)tt=tr(sp.replace(/\b(\w)(\w*)/g,(m,a,b)=>a.toUpperCase()+b.toLowerCase()));return tt.toUpperCase().split(' ').map(w=>w.split('').join(' ')).join('   ')}return tr(t)};
['fillText','strokeText','measureText'].forEach(f=>{const o=P[f];P[f]=function(t,...r){return o.call(this,typeof t==='string'?ctr(t):t,...r)}});
/* ---- content overlays ---- */
function merge(base,over){if(!over)return;Object.keys(over).forEach(k=>{const v=over[k];if(v==null)return;base[k]=v})}
try{
  if(window.ID_STORIES&&window.STORIES){const m={};window.ID_STORIES.forEach(s=>m[s.id]=s);window.STORIES.forEach(s=>{const o=m[s.id];if(o)['t','b','m','l','q'].forEach(k=>{if(o[k]!=null)s[k]=o[k]})})}
  const M=window.ID_MISC;if(M){
    [['LINKS',['t','n','i']],['HERESIES',['id','era','fix','q']],['ORTHODOX',['q']],['CASES',['c']],['VERSES',['c','t','a','d']]].forEach(([nm,keys])=>{const A=window[nm],O=M[nm];if(A&&O&&A.length===O.length)A.forEach((x,i)=>keys.forEach(k=>{if(O[i][k]!=null)x[k]=O[i][k]}))});
    if(window.SCROLLS&&M.SCROLLS&&window.SCROLLS.length===M.SCROLLS.length)window.SCROLLS.forEach((x,i)=>{x[1]=M.SCROLLS[i][1];x[2]=M.SCROLLS[i][2]})}
}catch(e){}
})();
