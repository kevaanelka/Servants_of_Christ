/* SELAH — game logic: state, hub, four mini-games */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const rand=n=>Math.floor(Math.random()*n);
const pick=a=>a[rand(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- state ---------- */
const KEY='selah.v1';
let S={xp:0,hints:3,days:{},read:{},seen:{},best:{},plays:0,mute:false};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const dkey=(d)=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const seedRand=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const withSeed=(seed,fn)=>{const o=Math.random;Math.random=seedRand(seed);try{return fn()}finally{Math.random=o}};
const weekKey=()=>Math.floor((dayIndex()+3)/7);
const API=()=>(window.SELAH_API||'').trim();
const dayIndex=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);
const readToday=()=>!!S.days[dkey()];
function streak(){let n=0,d=new Date();if(!S.days[dkey(d)])d.setDate(d.getDate()-1);while(S.days[dkey(d)]){n++;d.setDate(d.getDate()-1)}return n}
const RANKS=[[0,'Seeker'],[150,'Pilgrim'],[400,'Disciple'],[800,'Scribe'],[1400,'Watchman'],[2200,'Shepherd'],[3500,'Elder'],[5000,'Sage']];
function rankOf(xp){let i=0;RANKS.forEach((r,k)=>{if(xp>=r[0])i=k});return i}
function remember(kind,id,keep){const a=S.seen[kind]=S.seen[kind]||[];a.push(id);while(a.length>keep)a.shift();save()}
const recent=(kind)=>S.seen[kind]||[];

/* ---------- audio ---------- */
function tone(f,d,type,vol,when){AFX.tone(f,d,type,vol,when)}
const sfx={tap:()=>AFX.ui(),good:()=>{AFX.tone(660,.14,'triangle',.08);AFX.tone(880,.2,'triangle',.07,.08)},rare:()=>AFX.chord([660,880,1175,1568],.8,.05),bad:()=>AFX.miss(),tick:()=>AFX.tick(),win:()=>AFX.win(),stamp:()=>AFX.thud(.7)};

/* ---------- HUD ---------- */
function hud(){
  const i=rankOf(S.xp),cur=RANKS[i][0],nxt=RANKS[i+1]?RANKS[i+1][0]:cur+1;
  $('#vRank').textContent=RANKS[i][1];
  $('#vBar').style.width=Math.min(100,((S.xp-cur)/(nxt-cur))*100)+'%';
  $('#vStreak').textContent=streak();
  const m=$('#muteIco');m.style.opacity=S.mute?.35:1;
  document.querySelectorAll('.dk[data-id=scroll]').forEach(b=>b.classList.toggle('dot',!readToday()));
  document.querySelectorAll('.dk[data-id=tent]').forEach(b=>b.classList.toggle('dot',!(S.stories&&S.stories[storyOfDay().id])));
}
function addXP(n){
  const before=rankOf(S.xp);S.xp+=n;save();hud();queueXP();
  const after=rankOf(S.xp);
  if(after>before){setTimeout(()=>{if(!scr.classList.contains('open'))toast('Rank up: '+RANKS[after][1]);World.burst(90);sfx.win()},500);return RANKS[after][1]}
  return null;
}
function toast(msg){
  let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.style.cssText='position:fixed;left:50%;top:calc(70px + env(safe-area-inset-top,0px));transform:translate(-50%,-20px);opacity:0;z-index:90;padding:10px 18px;border-radius:999px;background:rgba(12,17,50,.92);border:1px solid #f4c873;color:#ffe3a1;font-weight:700;letter-spacing:.03em;transition:.4s cubic-bezier(.2,1.4,.4,1);white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis;box-shadow:0 10px 30px rgba(0,0,0,.5)';document.body.appendChild(t)}
  t.textContent=msg;requestAnimationFrame(()=>{t.style.opacity=1;t.style.transform='translate(-50%,0)'});
  clearTimeout(toast.h);toast.h=setTimeout(()=>{t.style.opacity=0;t.style.transform='translate(-50%,-20px)'},2400);
}
function floaty(txt,el){
  const r=el?el.getBoundingClientRect():{left:innerWidth/2-20,top:innerHeight/2,width:40};
  const f=document.createElement('div');f.className='floaty';f.textContent=txt;f.style.left=(r.left+r.width/2-16)+'px';f.style.top=(r.top)+'px';document.body.appendChild(f);setTimeout(()=>f.remove(),1150);
}

/* ---------- timers / screen ---------- */
let TM=[];
const every=(fn,ms)=>{const id=setInterval(fn,ms);TM.push(id);return id};
const later=(fn,ms)=>{const id=setTimeout(fn,ms);TM.push(id);return id};
const clearTM=()=>{TM.forEach(id=>{clearInterval(id);clearTimeout(id)});TM=[];if(dv.raf){cancelAnimationFrame(dv.raf);dv.raf=0}if(dv.fx){dv.fx.stop();dv.fx=null;try{AFX.droneStop()}catch(e){}}if(dv.cv){dv.cv.remove();dv.cv=null}if(typeof scr!=='undefined')scr.classList.remove('dive');scr.dataset.g=''};
const scr=$('#screen'),sheet=$('#sheet');
const theme=g=>{scr.dataset.g=g||''};
const pipHTML=(n,i,done)=>'<div class="pips">'+Array.from({length:n},(_,k)=>`<i class="${k<i?'done':k===i?'cur':''}" ${k<i?`style="background:${done&&done[k]?'#7be0a4':'#ff7b8a'}"`:''}></i>`).join('')+'</div>';
function show(html){document.body.classList.add('scr-open');try{AFX.amb(false)}catch(e){}clearTM();sheet.innerHTML='<div class="col">'+html+'</div>';scr.classList.add('open');sheet.scrollTop=0;World.pause(true);{const t=(sheet.querySelector('.top h2')||{}).textContent||'';if(!/^(Report|Menu|About|Save|How)/.test(t)){const rb=document.createElement('button');rb.className='rptb';rb.textContent='Report a mistake';rb.onclick=()=>gReport(t||'a screen');const col=sheet.querySelector('.col');if(col)col.appendChild(rb)}}$('#prompt').classList.remove('show')}
function closeScreen(){document.body.classList.remove('scr-open');lbRefresh();try{if(window.__started)AFX.amb(true)}catch(e){}clearTM();scr.classList.remove('open');sheet.innerHTML='';World.pause(false);hud();const n=World.near;if(n)showPrompt(n)}
new MutationObserver(()=>document.body.classList.toggle('near',$('#prompt').classList.contains('show'))).observe($('#prompt'),{attributes:true,attributeFilter:['class']});
function showPrompt(id){const p=World.PLACES.find(q=>q.id===id);if(!p)return;$('#pTitle').textContent=p.name;$('#pSub').textContent=TAG[id];$('#prompt').dataset.id=id;$('#prompt').classList.add('show')}
const BULB='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z"/></svg>';
const BOOK='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#f4c873" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM4 19a2 2 0 002 2h13"/></svg>';
const head=(title,opts)=>{opts=opts||{};return `<div class="top"><h2>${esc(title)}</h2>${opts.hint?`<button class="hintbtn" id="hint" aria-label="Use hint">${BULB}<b id="hintN">${S.hints}</b></button>`:''}${opts.score?`<div class="score" id="score">0</div>`:''}<button class="x" id="close" aria-label="Close">×</button></div>`};
function wireClose(){const c=$('#close');if(c)c.onclick=()=>{sfx.tap();closeScreen()}}
function useHint(){if(S.hints<=0){toast('No hints left — read today\u2019s scroll to earn more');return false}S.hints--;save();const n=$('#hintN');if(n)n.textContent=S.hints;return true}

const bgUrl=ref=>(window.I18N&&I18N.lang==='id')?'https://alkitab.sabda.org/passage.php?passage='+encodeURIComponent(I18N.tr(ref)):'https://www.biblegateway.com/passage/?search='+encodeURIComponent(ref)+'&version=NLT';
function readLink(ref,label){return `<a class="read ${S.read[ref]?'done':''}" href="${bgUrl(ref)}" target="_blank" rel="noopener" data-ref="${esc(ref)}">${BOOK}<span style="margin:0;color:inherit;font-size:14px;letter-spacing:0;font-weight:600">${esc(label||ref)}</span><span>${S.read[ref]?'READ \u2713':'+10 XP'}</span></a>`}
sheet.addEventListener('click',e=>{
  const a=e.target.closest('a.read,a[data-ref]');if(!a)return;
  const ref=a.dataset.ref;if(!ref)return;
  a.dataset.clicked='1';
  if(!S.read[ref]){S.read[ref]=1;save();addXP(10);floaty('+10 XP',a);const s=a.querySelector('span:last-child');if(s)s.textContent='READ \u2713';a.classList.add('done');sfx.good()}
  const d=$('#doneBtn');if(d&&a.dataset.main)d.disabled=false;
});

/* ---------- shared screens ---------- */
function intro(o){
  const best=S.best[o.id];
  show(`${head(o.title)}
  <div class="card" style="animation:rise .5s both"><div class="kicker">${esc(o.kicker)}</div><h3 class="big">${esc(o.line)}</h3><details class="how" ${best?'':'open'}><summary>How to play</summary><p class="small" style="margin:10px 0 0">${o.rules}</p></details>${best?`<p class="small" style="margin:12px 0 0">Your best: <b style="color:var(--gold2)">${best}</b></p>`:''}</div>
  <div class="small" style="text-align:center">${o.tip||''}</div>
  <button class="btn" id="go" style="margin-top:auto;font-size:18px;padding:15px">${o.cta||'Play'}</button>${o.alt?`<button class="btn ghost" id="alt">${o.alt.label}</button>`:''}`);
  wireClose();$('#go').onclick=()=>{sfx.good();o.start()};if(o.alt)$('#alt').onclick=()=>{sfx.tap();o.alt.start()};
}
function results(o){
  const mult=readToday()?1.25:1,xp=Math.round(o.xp*mult);
  const best=S.best[o.id]||0,isBest=o.score>best;if(isBest){S.best[o.id]=o.score}S.plays++;save();
  const up=addXP(xp);try{JOURNEY.track('play:'+o.id)}catch(e){}
  show(`${head(o.title)}
  <div class="card hero" style="animation:rise .5s both"><div class="kicker">${esc(o.kicker||'Result')}</div><div class="num" id="big">0</div>
    <div class="small" style="margin-top:6px">${isBest&&best?'<b style="color:var(--teal)">New personal best!</b> ':''}${esc(o.sub||'')}</div>
    <div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><span class="chip"><b>+${xp}</b> XP</span>${mult>1?'<span class="chip" style="border-color:var(--teal);color:var(--teal)">Scroll bonus ×1.25</span>':'<button class="chip" id="nudge" style="border-color:var(--ember);color:#ffc9a3">Read today\u2019s scroll for ×1.25</button>'}${up?`<span class="chip" style="border-color:var(--gold)"><b>Rank up!</b> ${up}</span>`:''}</div></div>
  ${o.extra||''}
  ${API()?joinCard():''}
  ${o.reads&&o.reads.length?`<div class="card"><div class="kicker">Read it to own it</div><div class="reads" style="margin-top:10px">${o.reads.map(r=>readLink(r[0],r[1])).join('')}</div></div>`:''}
  <div class="row" style="margin-top:auto"><button class="btn" id="again">Play again</button><button class="btn ghost" id="share">Share score</button></div>
  <button class="btn ghost" id="home">Back to the world</button>`);
  wireClose();wireJoin();
  const big=$('#big');let n=0;const step=Math.max(1,Math.ceil(o.score/40));const cid=every(()=>{n=Math.min(o.score,n+step);big.textContent=n.toLocaleString('en-US')+(o.unit||'');if(n>=o.score)clearInterval(cid)},30);
  World.burst(isBest&&best?120:50);sfx.win();
  $('#again').onclick=()=>{sfx.tap();o.again()};
  $('#home').onclick=()=>{sfx.tap();closeScreen()};
  $('#share').onclick=async()=>{const text=o.shareText||`I scored ${o.score} in ${o.shareName} on Selah. Can you beat me?`;try{if(navigator.share)await navigator.share({title:'Selah',text,url:o.shareUrl||location.href});else{await navigator.clipboard.writeText(text+' '+(o.shareUrl||location.href));toast('Copied to clipboard')}}catch(e){}};
  const nd=$('#nudge');if(nd)nd.onclick=()=>{closeScreen();World.walkTo('scroll',true)};
}

/* ======================================================
   1. THE CAMPFIRE — daily scroll + profile
   ====================================================== */
const CANON=['Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth','1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah','Esther','Job','Psalm','Proverbs','Ecclesiastes','Song of Solomon','Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi','Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians','Philippians','Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon','Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation'];
const canonIx=r=>{let b=-1,l=0;CANON.forEach((n,i)=>{if(r.startsWith(n)&&n.length>l){b=i;l=n.length}});return b<0?99:b};
STORIES.forEach((s,i)=>s._i=i);STORIES.sort((a,b)=>canonIx(a.ref)-canonIx(b.ref)||a._i-b._i);
const STORY_ORDER=seededPick(STORIES,STORIES.length,20261);
const storyOfDay=()=>STORY_ORDER[dayIndex()%STORY_ORDER.length];
function vIndex(){return dayIndex()%VERSES.length}
function clozeOK(V,txt){const n=norm(txt);if(!n)return false;const al=[V.a,...(V.alt||[])].map(norm);return al.some(a=>a===n||(a.length>=6&&lev(a,n)<=1))}

/* ---------- community board (optional backend) ---------- */
const cleanNick=v=>String(v||'').replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim().slice(0,20);
async function apiGet(q){const r=await fetch(API()+'?'+new URLSearchParams(q).toString());if(!r.ok)throw new Error('http '+r.status);return r.json()}
async function apiPost(b){const r=await fetch(API(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(b)});if(!r.ok)throw new Error('http '+r.status);const d=await r.json();if(!d||d.ok!==true){const e=new Error('rejected');e.rejected=true;throw e}return d}
let _lbData=null,_lbT=0;
function lbRender(){let el=document.getElementById('lb');
  if(!el){el=document.createElement('div');el.id='lb';el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-label','Open the community leaderboard');el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}};el.onclick=()=>{sfx.tap();gBoard()};document.body.appendChild(el)}
  if(!_lbData||!_lbData.length){el.style.display='none';return}
  const me=(S.nick||'').toLowerCase();
  el.style.display='';el.innerHTML='<div class="lbk">Top 3 \u00b7 XP</div>'+_lbData.map((r,i)=>`<div class="lbr${String(r.name).toLowerCase()===me?' me':''}"><b>${i+1}</b><span>${esc(r.name)}</span><em>${fm(r.xp)}</em></div>`).join('')}
async function lbRefresh(){if(!API()||Date.now()-_lbT<15000)return;_lbT=Date.now();try{const d=await apiGet({action:'xpboard'});_lbData=(d.board||[]).slice(0,3);lbRender()}catch(e){}}
let _xpT=null,_xpLast=-1;
let _syncing=false,_pending=false;
if(S.nick&&S.xpBase===undefined){S.xpBase=S.xp;save()}
async function syncXP(force){if(!API()||!S.nick)return false;
  if(_syncing){_pending=true;return true}
  const sent=S.xp,delta=Math.max(0,sent-(S.xpBase||0));
  if(!force&&delta===0)return true;
  _syncing=true;
  try{const d=await apiPost({action:'xpsync',name:S.nick,delta});const total=Math.round(Number(d.total));
    if(isFinite(total)){const old=S.xpBase||0;window._restored=Math.max(0,total-old-delta);const e=S.xp-sent;S.xp=total+e;S.xpBase=total;save();hud()}
    _lbT=0;lbRefresh();return true}
  catch(e){return false}
  finally{_syncing=false;if(_pending){_pending=false;queueXP()}}}
async function claimName(n){
  const prev=S.nick,prevBase=S.xpBase;S.nick=n;if(prev&&prev!==n)S.xpBase=0;else if(S.xpBase===undefined)S.xpBase=0;save();window._restored=0;
  let ok=false,rej=false;
  try{if(!API()){ok=true}else{
    if(_syncing){await new Promise(r=>setTimeout(r,800))}
    const sent=S.xp,delta=Math.max(0,sent-(S.xpBase||0));
    const d=await apiPost({action:'xpsync',name:n,delta});const total=Math.round(Number(d.total));
    if(isFinite(total)){window._restored=Math.max(0,total-(S.xpBase||0)-delta);const e=S.xp-sent;S.xp=total+e;S.xpBase=total;hud()}
    ok=true;_lbT=0;lbRefresh()}}
  catch(e){rej=!!e.rejected;if(rej){S.nick=prev;S.xpBase=prevBase}}
  save();return{ok,rej,restored:window._restored||0}}
const claimMsg=(n,r)=>r.restored>0?'Welcome back, '+n+'! Restored '+fm(r.restored)+' XP':'Saved';
const queueXP=()=>{if(!API()||!S.nick)return;clearTimeout(_xpT);_xpT=setTimeout(()=>syncXP(false),3500)};
function joinCard(){
  return `<div class="card" id="joinc"><div class="kicker">Community board</div><div class="small" id="joint" style="margin:6px 0 10px">${S.nick?'You are on the board as <b>'+esc(S.nick)+'</b>. Every game adds to your total XP.':'Add your name to join the board. Every game you play adds to your total XP.'}</div><div class="askrow" id="joinr" style="${S.nick?'display:none':''}"><input id="nick" maxlength="20" placeholder="Your name" value="${esc(S.nick||'')}" autocomplete="off"><button class="btn sm" id="joinb">Join</button></div><button class="btn sm ghost" id="viewb" style="margin-top:8px">View board</button></div>`}
function wireJoin(){
  const v=$('#viewb');if(v)v.onclick=()=>{sfx.tap();gBoard()};
  const b=$('#joinb');if(!b)return;
  b.onclick=async()=>{const n=cleanNick($('#nick').value);if(!n){toast('Add your name first');return}b.disabled=true;b.textContent='Posting\u2026';
    const r=await claimName(n);if(r.ok){sfx.good();toast(claimMsg(n,r));gBoard()}
    else{b.disabled=false;b.textContent='Try again';const t=$('#joint');if(t)t.textContent=r.rej?'That name was not accepted. Please choose another.':'Could not reach the board. Check your connection and try again.'}}}
async function gBoard(){
  show(`${head('Community Board')}
  <div class="card" style="animation:rise .5s both"><div class="kicker">Servants of Christ \u00b7 total XP, every game counts</div><div id="bd" class="small" style="margin-top:10px">Loading\u2026</div></div>
  <div class="small" style="text-align:center">Your XP comes from every game: Climb, Links, Heresy, Detective, the Campfire, and the stories. It updates after each game.</div>
  <div class="card"><div class="kicker">Your name on the board</div><div class="askrow" style="margin-top:8px"><input id="nick" maxlength="20" placeholder="Your name" value="${esc(S.nick||'')}" autocomplete="off"><button class="btn sm ghost" id="nsave">Save</button></div></div>`);
  wireClose();
  $('#nsave').onclick=async()=>{const n=cleanNick($('#nick').value);if(!n){toast('Add your name first');return}const r=await claimName(n);toast(r.ok?claimMsg(n,r):r.rej?'That name was not accepted':'Could not reach the board');if(r.ok)gBoard()};
  try{
    if(S.nick)await syncXP(true);
    const d=await apiGet({action:'xpboard'});const me=(S.nick||'').toLowerCase();
    const rows=(d.board||[]).slice(0,20).map((r,i)=>`<div class="stat ${String(r.name).toLowerCase()===me?'me':''}"><span><b style="color:var(--gold2)">${i+1}</b>&nbsp;&nbsp;${esc(r.name)}<br><small class="small">${esc(RANKS[rankOf(r.xp)][1])}</small></span><b>${fm(r.xp)} XP</b></div>`).join('');
    const el=$('#bd');if(el)el.innerHTML=rows||'Nobody is on the board yet. Be the first.';
  }catch(e){const el=$('#bd');if(el)el.textContent='Could not load the board. Check your connection and try again.'}
}
function checkinCard(){
  if(!API())return '';
  return `<div class="card" id="chkc"><div class="kicker">Community check-in</div><div class="small" id="chkt" style="margin:6px 0 10px">Let the community know you were here today.</div><div class="row"><button class="btn sm" id="chk">${S.checkin&&S.checkin[dkey()]?'Checked in':'I\u2019m here today'}</button><button class="btn sm ghost" id="brd">Board</button></div></div>`}
async function wireCheckin(){
  const b=$('#chk');if(!b)return;$('#brd').onclick=()=>{sfx.tap();gBoard()};
  const load=async()=>{try{const d=await apiGet({action:'checkins',day:dkey()});const t=$('#chkt');if(t)t.innerHTML=`<b style="color:var(--gold2)">${d.count||0}</b> ${d.count===1?'pilgrim has':'pilgrims have'} checked in today${d.names&&d.names.length?': '+d.names.slice(0,10).map(esc).join(', '):''}.`}catch(e){}};
  load();
  if(S.checkin&&S.checkin[dkey()]){b.disabled=true;return}
  b.onclick=async()=>{
    if(!S.nick){const t=$('#chkt');t.innerHTML='<div class="askrow"><input id="nick2" maxlength="20" placeholder="Your name" autocomplete="off"><button class="btn sm" id="nok">OK</button></div>';$('#nok').onclick=()=>{const n=cleanNick($('#nick2').value);if(n){claimName(n).then(r=>{if(r.ok){if(r.restored)toast(claimMsg(n,r));b.click()}else toast(r.rej?'That name was not accepted':'Could not reach the board')})}};return}
    b.disabled=true;try{await apiPost({action:'checkin',day:dkey(),name:S.nick});S.checkin=S.checkin||{};S.checkin[dkey()]=1;save();addXP(5);sfx.good();World.burst(50);b.textContent='Checked in';toast('Checked in. +5 XP');load()}catch(e){b.disabled=false;toast('Could not reach the community')}};
}

if(API()){lbRefresh();setInterval(()=>{if(!document.hidden&&!document.body.classList.contains('scr-open'))lbRefresh()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)lbRefresh()})}
/* ---------- menu, settings, save code, tour, report, about ---------- */
const TODN={auto:'Auto',dawn:'Dawn',day:'Day',dusk:'Sunset',night:'Night'};window.__todMode=(S.tod||'auto');const mq=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');function applyCalm(){window.__calm=S.calm!=null?!!S.calm:!!(mq&&mq.matches)}applyCalm();
function applyLow(){document.body.classList.toggle('low',!!S.low);window.__low=!!S.low;try{window.dispatchEvent(new Event('resize'))}catch(e){}}
function copyText(t){try{return navigator.clipboard.writeText(t).then(()=>true,()=>false)}catch(e){return Promise.resolve(false)}}
function gMenu(){
  show(`${head('Menu')}
  <div class="card" style="animation:rise .4s both"><button class="btn" id="mJourney" style="width:100%">Journey: quests, badges &amp; streak</button></div>
  <div class="card"><div class="kicker">Settings</div>
   <div class="stat"><span>Language</span><button class="btn sm ghost" id="mLang">${(window.I18N&&I18N.lang==='id')?'Bahasa Indonesia':'English'}</button></div>
   <div class="stat"><span>3D climb</span><button class="btn sm ghost" id="mTD">${S.no3d===false?'3D':'2D'}</button></div>
   <div class="stat"><span>Sound</span><button class="btn sm ghost" id="mSnd">${S.mute?'Off':'On'}</button></div>
   <div class="stat"><span>Low graphics<br><small class="small">Smoother on older phones</small></span><button class="btn sm ghost" id="mLow">${S.low?'On':'Off'}</button></div>
   <div class="stat"><span>Time of day<br><small class="small">Auto follows your clock</small></span><button class="btn sm ghost" id="mTod">${TODN[S.tod||'auto']}</button></div>
   <div class="stat"><span>Gentle motion<br><small class="small">Fewer moving details</small></span><button class="btn sm ghost" id="mCalm">${window.__calm?'On':'Off'}</button></div>
   <div class="stat"><span>Your name<br><small class="small">Shown on the community board</small></span></div>
   <div class="askrow"><input id="mNick" maxlength="20" placeholder="Your name" value="${esc(S.nick||'')}" autocomplete="off"><button class="btn sm ghost" id="mNs">Save</button></div></div>
  <div class="card"><div class="kicker">Help</div><div class="menul">
   ${API()?'<button class="btn ghost" id="mBoard">Community board</button>':''}<button class="btn ghost" id="mTour">How to play</button><button class="btn ghost" id="mSave">Save code (back up or restore)</button><button class="btn ghost" id="mRep">Report a mistake</button><button class="btn ghost" id="mAbout">About and privacy</button></div></div>`);
  wireClose();
  $('#mSnd').onclick=()=>{$('#mute').click();gMenu()};
  $('#mLang').onclick=()=>{I18N.set(I18N.lang==='id'?'en':'id')};
  $('#mTD').onclick=()=>{S.no3d=S.no3d===false;save();gMenu()};
  $('#mLow').onclick=()=>{S.low=!S.low;save();applyLow();gMenu()};
  $('#mJourney').onclick=()=>{sfx.tap();JOURNEY.open()};
  $('#mCalm').onclick=()=>{S.calm=!window.__calm;save();applyCalm();gMenu()};
  $('#mTod').onclick=()=>{const o=['auto','dawn','day','dusk','night'];S.tod=o[(o.indexOf(S.tod||'auto')+1)%o.length];window.__todMode=S.tod;save();gMenu()};
  $('#mNs').onclick=async()=>{const n=cleanNick($('#mNick').value);if(!n){toast('Add your name first');return}const r=await claimName(n);toast(r.ok?claimMsg(n,r):r.rej?'That name was not accepted':'Could not reach the board')};
  $('#mTour').onclick=()=>{sfx.tap();gTour()};$('#mSave').onclick=()=>{sfx.tap();gSave()};
  if($('#mBoard'))$('#mBoard').onclick=()=>{sfx.tap();gBoard()};$('#mRep').onclick=()=>{sfx.tap();gReport('Menu')};$('#mAbout').onclick=()=>{sfx.tap();gAbout()};
}
function gAbout(){
  show(`${head('About')}
  <div class="card" style="animation:rise .4s both"><div class="kicker">Selah</div>
   <p class="lede">Selah is a Hebrew word found in the Psalms. Many read it as \u201cpause and consider.\u201d This game was made by <b>Servants of Christ</b>, a Christian community, to help people read the Bible and understand its stories.</p>
   <p class="small">The Bible text quoted in the game is the King James Version, which is in the public domain. The \u201cRead\u201d buttons open the passage on BibleGateway in a new tab, which is a separate website.</p></div>
  <div class="card"><div class="kicker">Please read</div>
   <p class="small">The stories are short retellings, not a replacement for Scripture. The Watchtower covers errors that the historic church has rejected. It is a teaching aid from a non-denominational Christian view, and it does not cover every doctrine Christians debate. The Mountain\u2019s percentages are estimates. We are still reviewing the content, so if something looks wrong, please use <b>Report a mistake</b>.</p></div>
  <div class="card"><div class="kicker">Privacy</div>
   <p class="small">Your progress, streak and XP stay on your own phone. If you use the community board or check in, your chosen name and score are sent to a Servants of Christ spreadsheet. Reports and suggested answers are sent the same way, with your name if you set one. There are no ads and no tracking. The game loads its fonts from Google, and the page is hosted on GitHub, so those services can see that a phone connected.</p></div>`);
  wireClose();
}
function gTour(){
  S.tour=1;save();
  const st=[['Walk around','Drag the pad on the left to walk. You can also tap the ground to walk there.'],['Find the glowing places','Walk up to a place and press the button, or tap its icon at the bottom. The Fire holds today\u2019s verse, Stories has a Bible story, and Climb is the rare-answer mountain.'],['Come back every day','Try the Daily Climb, Daily Bridge and Daily Watchtower. Reading the passages gives you XP and hints.'],['Little secrets','A sheep is lost somewhere in the world each day. Take a quiet moment at the pond, and check in at the fire.']];
  let i=0;
  const draw=()=>{show(`${head('How to play')}
   <div class="card" style="animation:rise .4s both;text-align:center"><div class="kicker">${i+1} of ${st.length}</div><div class="stt2" style="margin:8px 0">${st[i][0]}</div><p class="lede">${st[i][1]}</p><div class="tdots">${st.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div></div>
   <button class="btn" id="tn" style="margin-top:auto">${i<st.length-1?'Next':'Let\u2019s go'}</button>`);
   wireClose();$('#tn').onclick=()=>{sfx.tap();if(i<st.length-1){i++;draw()}else closeScreen()}};
  draw();
}
function gSave(){
  if(window.JOURNEY)return JOURNEY.backup();
  let code='';try{code='SELAH1.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){}
  show(`${head('Save code')}
  <div class="card" style="animation:rise .4s both"><div class="kicker">Back up</div><p class="small">Your progress lives only in this browser. Copy this code and keep it somewhere safe. Paste it on a new phone to continue.</p>
   <textarea id="sc" readonly rows="4">${esc(code)}</textarea><button class="btn sm" id="scc">Copy code</button></div>
  <div class="card"><div class="kicker">Restore</div><p class="small">Paste a code here. This replaces the progress on this phone.</p>
   <textarea id="sr" rows="3" placeholder="SELAH1.\u2026"></textarea><button class="btn sm ghost" id="srb">Restore</button></div>`);
  wireClose();
  $('#scc').onclick=async()=>{const ok=await copyText(code);if(!ok){$('#sc').select();}toast(ok?'Copied':'Select the code and copy it')};
  $('#srb').onclick=()=>{try{const v=$('#sr').value.trim().replace(/^SELAH1\./,'');const o=JSON.parse(decodeURIComponent(escape(atob(v))));if(!o||typeof o!=='object'||typeof o.xp!=='number')throw 0;Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,o);save();toast('Restored');setTimeout(()=>location.reload(),600)}catch(e){toast('That code does not look right')}};
}
function gReport(ctx){
  show(`${head('Report a mistake')}
  <div class="card" style="animation:rise .4s both"><div class="kicker">Where: ${esc(ctx||'the game')}</div><p class="small">What looks wrong? A wrong fact, a typo, an answer that should have counted, or something that is broken.</p>
   <textarea id="rm" rows="5" maxlength="500" placeholder="Tell us what you noticed"></textarea></div>
  <button class="btn" id="rs" style="margin-top:auto">${API()?'Send':'Copy report'}</button>`);
  wireClose();
  $('#rs').onclick=async()=>{const m=$('#rm').value.trim();if(!m){toast('Write a few words first');return}
    if(API()){try{await apiPost({action:'report',ctx:String(ctx||''),msg:m.slice(0,500),name:S.nick||''});sfx.good();toast('Thank you. We will look into it.');closeScreen()}catch(e){toast('Could not send. Try again.')}}
    else{const ok=await copyText('Selah report (' +(ctx||'game')+'): '+m);toast(ok?'Copied. Please send it to the Servants of Christ team.':'Could not copy')}};
}
function gScroll(){
  const V=VERSES[vIndex()],ST=storyOfDay();
  S.verseDone=S.verseDone||{};S.stories=S.stories||{};
  const vd=!!S.verseDone[dkey()],st=streak();
  const dcl=S.daily&&S.daily[dkey()]&&typeof S.daily[dkey()]==='object'?S.daily[dkey()]:null,stDone=!!S.stories[ST.id];
  const week=[];for(let k=6;k>=0;k--){const d=new Date();d.setDate(d.getDate()-k);week.push(`<i class="${S.days[dkey(d)]?'on':''}">${'SMTWTFS'[d.getDay()]}</i>`)}
  const rk=rankOf(S.xp),nxt=RANKS[rk+1];
  const nRead=Object.keys(S.read).length,nSt=Object.keys(S.stories).length;
  const opts=shuffle([V.a,...V.d]);
  const blank=vd?`<span class="blank got">${esc(V.a)}</span>`:`<span class="blank" id="blk">\u2003\u2003\u2003</span>`;
  const vt=esc(V.t).replace('{}',blank);
  show(`${head('The Campfire')}
  <div class="card" style="animation:rise .5s both"><div class="kicker">Today at the fire</div>
    <div class="stat"><span>${vd?'\u2713':'\u25cb'} Verse of the day</span><b>${vd?'Solved':'Below'}</b></div>
    <div class="stat"><span>${dcl?'\u2713':'\u25cb'} Daily Climb</span>${dcl?`<b>${fm(dcl.d)} m</b>`:'<button class="btn sm" id="dcgo">Climb</button>'}</div>
    <div class="stat"><span>${stDone?'\u2713':'\u25cb'} Story of the day</span>${stDone?'<b>Read</b>':'<button class="btn sm ghost" id="tentgo">Open the tent</button>'}</div></div>
  <div class="scroll" style="animation:rise .6s both"><div class="kicker" style="color:#8a5c14">Verse of the day · fill in the blank</div><div class="small" style="color:#6b5530;margin:4px 0 10px">${esc(V.c)}</div><p class="vq">\u201c${vt}\u201d</p><div class="ref">${esc(V.r)} · KJV</div>
   ${vd?`<div class="vdone">\u2713 Solved today. Come back tomorrow for a new verse.</div>`:`<div class="chips" id="chips">${opts.map(o=>`<button class="chip2" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="askrow" style="margin-top:10px"><input id="vin" class="vin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="or type the missing word"><button class="btn" id="vgo">Check</button></div><div class="small" id="vmsg" style="color:#6b5530;margin-top:8px">Read the verse, then pick or type the word that fits. <b>+25 XP, +2 hints</b>, and it keeps your streak.</div>`}
  </div>
  ${window.JOURNEY?`<div class="card"><div class="stat" style="border:0;padding:0;align-items:center"><span><b>Today\u2019s quests</b> ${JOURNEY.quests().ids.filter(k=>JOURNEY.quests().done[k]).length}/3<br><small class="small">Quests, badges and streak rewards</small></span><button class="btn sm" id="jgo">Journey</button></div></div>`:''}
  ${checkinCard()}
  <div class="week">${week.join('')}</div><div class="small" style="text-align:center;margin-top:-6px">${st?`${st}-day streak`:'Start a streak: solve today\u2019s verse'} · A solved verse gives a ×1.25 XP bonus in every game.</div>
  <div class="card">${readLink(V.r,'Read the whole passage: '+V.r)}</div>
  <div class="card"><div class="kicker">Your journey</div>
   <div class="stat"><span>Rank</span><b>${RANKS[rk][1]}${nxt?` · ${nxt[0]-S.xp} XP to ${nxt[1]}`:''}</b></div>
   <div class="stat"><span>Total XP</span><b>${S.xp}</b></div>
   <div class="stat"><span>Stories read</span><b>${nSt} / ${STORIES.length}</b></div>
   <div class="stat"><span>Passages opened</span><b>${nRead}</b></div>
   <div class="stat"><span>Hints in your pack</span><b>${S.hints}</b></div>
   <div class="stat"><span>Games played</span><b>${S.plays}</b></div></div>`);
  wireClose();wireCheckin();
  const dg=$('#dcgo');if(dg)dg.onclick=()=>{sfx.tap();gRare()};const jg=$('#jgo');if(jg)jg.onclick=()=>{sfx.tap();JOURNEY.open()};const tg=$('#tentgo');if(tg)tg.onclick=()=>{sfx.tap();gTent()};
  if(vd)return;
  let tries=0;
  const win=()=>{
    S.days[dkey()]=1;S.verseDone[dkey()]=1;S.read[V.r]=S.read[V.r]||0;S.hints+=2;save();addXP(tries===0?35:25);hud();try{JOURNEY.track('verse')}catch(e){}sfx.win();World.burst(110);toast(tries===0?'First try! +35 XP, +2 hints':'Solved. +25 XP, +2 hints');
    const b=$('#blk');if(b){b.textContent=V.a;b.classList.add('got')}later(gScroll,1300);
  };
  const bad=(el)=>{tries++;sfx.bad();if(el){el.disabled=true;el.classList.add('no')}const r=$('#blk');if(r){r.classList.remove('shk');void r.offsetWidth;r.classList.add('shk')}$('#vmsg').textContent=tries>=3?'Look again at the verse. The word is in the sentence\u2019s meaning. Tap Read the whole passage if you want context.':'Not quite. Read it again slowly.'};
  $('#chips').addEventListener('click',e=>{const c=e.target.closest('.chip2');if(!c||c.disabled)return;if(c.dataset.v===V.a){c.classList.add('ok');const b=$('#blk');b.textContent=V.a;b.classList.add('got');win()}else bad(c)});
  const go=()=>{const v=$('#vin').value;$('#vin').value='';if(!v.trim())return;if(clozeOK(V,v))win();else bad(null)};
  $('#vgo').onclick=go;$('#vin').addEventListener('keydown',e=>{if(e.key==='Enter')go()});
}
function gTent(){
  const ST=storyOfDay();S.stories=S.stories||{};
  const ot=STORIES.filter(x=>x.w==='OT').length,nt=STORIES.length-ot;
  const doneOT=STORIES.filter(x=>x.w==='OT'&&S.stories[x.id]).length,doneNT=STORIES.filter(x=>x.w!=='OT'&&S.stories[x.id]).length;
  const unread=STORIES.filter(x=>!S.stories[x.id]);
  show(`${head('The Story Tent')}
  <div class="storyc" style="animation:rise .5s both"><div class="kicker">Story of the day \u00b7 ${ST.w==='OT'?'Old Testament':'New Testament'}</div><div class="stt2">${esc(ST.t)}</div><div class="small">${esc(ST.ref)} \u00b7 ${esc(ST.era)}</div><button class="btn" id="stbtn">${S.stories[ST.id]?'Read it again':'Read today\u2019s story'}</button></div>
  <div class="card"><div class="kicker">The library</div>
   <div class="stat"><span>Old Testament</span><b>${doneOT} / ${ot}</b></div><div class="stat"><span>New Testament</span><b>${doneNT} / ${nt}</b></div>
   <div class="row" style="margin-top:12px"><button class="btn ghost" id="stlib">Browse all ${STORIES.length}</button><button class="btn ghost" id="strnd" ${unread.length?'':'disabled'}>Surprise me</button></div></div>
  <div class="small" style="text-align:center">Every story has a short retelling, what it means, and a link to read the real passage.</div>`);
  wireClose();
  $('#stbtn').onclick=()=>{sfx.tap();gStory(ST.id)};$('#stlib').onclick=()=>{sfx.tap();gLibrary('all')};
  $('#strnd').onclick=()=>{sfx.tap();gStory(pick(unread).id)};
}
const SELAH_VERSES=[["Psalm 46:10","Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth."],["Psalm 23:2","He maketh me to lie down in green pastures: he leadeth me beside the still waters."],["Matthew 11:28","Come unto me, all ye that labour and are heavy laden, and I will give you rest."],["Isaiah 40:31","But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint."],["Philippians 4:7","And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus."],["Psalm 62:1","Truly my soul waiteth upon God: from him cometh my salvation."],["Psalm 4:8","I will both lay me down in peace, and sleep: for thou, LORD, only makest me dwell in safety."],["Isaiah 26:3","Thou wilt keep him in perfect peace, whose mind is stayed on thee: because he trusteth in thee."],["John 14:27","Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid."],["Psalm 121:1-2","I will lift up mine eyes unto the hills, from whence cometh my help. My help cometh from the LORD, which made heaven and earth."],["Psalm 37:7","Rest in the LORD, and wait patiently for him."],["Lamentations 3:22-23","It is of the LORD\u2019s mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness."]];
function gPond(){
  S.selah=S.selah||{};const done=!!S.selah[dkey()];const v=SELAH_VERSES[dayIndex()%SELAH_VERSES.length];
  show(`${head('Still Waters')}
  <div class="card" style="text-align:center;animation:rise .5s both"><div class="kicker">Selah \u00b7 pause and consider</div>
   <div class="breath"><span id="brt">Breathe in</span></div>
   <p class="lede" style="margin:6px 0 0">\u201c${esc(v[1])}\u201d</p><div class="small" style="margin-top:8px">${esc(v[0])} \u00b7 KJV</div></div>
  <div class="card">${readLink(v[0],'Read around it: '+v[0])}</div>
  <button class="btn" id="amen" style="margin-top:auto" ${done?'':'disabled'}>${done?'Pause taken today. Come back tomorrow.':'Stay with it for 20 seconds'}</button>`);
  wireClose();
  const b=$('#amen');
  if(done){b.onclick=closeScreen;return}
  let left=20,ph=0;
  every(()=>{left--;const t=$('#brt');if(t&&left%4===0){ph++;t.textContent=ph%2?'Breathe out':'Breathe in'}
    if(left>0)b.textContent='Stay with it for '+left+' seconds';
    else{clearTM();b.disabled=false;b.textContent='Amen \u00b7 +10 XP';
      b.onclick=()=>{S.selah[dkey()]=1;save();addXP(10);try{JOURNEY.track('pond')}catch(e){}sfx.win();World.burst(40);toast('A quiet moment. +10 XP');closeScreen()}}},1000);
}
const SHEEP_CLUES=['near the still water','at the foot of the mountain','by the old wooden bridge','near the lamplighter\u2019s cottage','across the river, close to the watchtower','somewhere south of the campfire'];
const sheepSpot=()=>(dayIndex()*7+3)%SHEEP_CLUES.length;
function gMeadow(){
  S.sheep=S.sheep||{};const found=!!S.sheep[dkey()];
  show(`${head('The Sheepfold')}
  <div class="card" style="animation:rise .5s both"><div class="kicker">${found?'Found':'One sheep is missing'}</div>
   <div class="stt2">${found?'The lost sheep is home.':'Ninety-nine are here. One wandered off.'}</div>
   <p class="lede">${found?'You went looking and you found it. That is the heart of what Jesus said about the shepherd who leaves everything to search for one.':'Today it is lost <b>'+SHEEP_CLUES[sheepSpot()]+'</b>. Walk the world and listen for it. Finding it gives 20 XP.'}</p></div>
  <div class="card"><div class="kicker">Read about it</div><div class="reads" style="margin-top:10px">${readLink('Luke 15:1-7','Luke 15:1\u20137 \u00b7 The lost sheep')}${readLink('Psalm 23','Psalm 23 \u00b7 The shepherd')}${readLink('John 10:1-18','John 10 \u00b7 The good shepherd')}</div></div>
  <button class="btn" id="mgo" style="margin-top:auto">${found?'Back to the world':'Go and search'}</button>`);
  wireClose();$('#mgo').onclick=closeScreen;
}
function onSheepFound(){
  S.sheep=S.sheep||{};if(S.sheep[dkey()])return;S.sheep[dkey()]=1;save();addXP(20);try{JOURNEY.track('sheep')}catch(e){}sfx.win();World.burst(60);toast('You found the lost sheep. +20 XP');
}
function gStory(id){
  const ST=STORIES.find(s=>s.id===id)||STORIES[0];S.stories=S.stories||{};const done=!!S.stories[ST.id];
  const nextUnread=()=>{const u=STORIES.filter(s=>!S.stories[s.id]&&s.id!==ST.id);return pick(u.length?u:STORIES.filter(s=>s.id!==ST.id))};
  show(`${head('Story')}
  <article class="story"><div class="kicker">${esc(ST.era)} · ${ST.w==='OT'?'Old Testament':'New Testament'}</div><h3 class="stt">${esc(ST.t)}</h3><div class="sref">${esc(ST.ref)}</div>
  ${ST.b.map((p,i)=>`<p class="sp" style="animation-delay:${.15+i*.18}s">${esc(p)}</p>`).join('')}
  <div class="smean"><b>Why it matters</b>${esc(ST.m)}</div><div class="slook"><b>Look closer</b>${esc(ST.l)}</div><div class="sq">${esc(ST.q)}</div></article>
  <div class="card">${readLink(ST.ref,'Read it in the Bible: '+ST.ref)}</div>
  <button class="btn" id="sfin" ${done?'':''}>${done?'\u2713 Read. Another story':'I\u2019ve read it (+20 XP)'}</button><button class="btn ghost" id="slib">Browse all stories</button>`);
  wireClose();
  $('#slib').onclick=()=>{sfx.tap();gLibrary('all')};
  $('#sfin').onclick=()=>{
    if(!S.stories[ST.id]){S.stories[ST.id]=1;S.days[dkey()]=1;save();addXP(20);hud();try{JOURNEY.track('story')}catch(e){}sfx.win();World.burst(60);toast('Story read. +20 XP');later(()=>gStory(nextUnread().id),700)}else{sfx.tap();gStory(nextUnread().id)}
  };
}
function gLibrary(f){
  S.stories=S.stories||{};const list=STORIES.filter(s=>f==='all'||s.w===f);
  show(`${head('Stories')}
  <div class="tabs"><button class="tab ${f==='all'?'on':''}" data-f="all">All</button><button class="tab ${f==='OT'?'on':''}" data-f="OT">Old Testament</button><button class="tab ${f==='NT'?'on':''}" data-f="NT">New Testament</button></div>
  <div class="small">${Object.keys(S.stories).length} of ${STORIES.length} read. Tap any story to read it.</div>
  <div class="stlist">${list.map(s=>`<button class="stcard ${S.stories[s.id]?'read':''}" data-id="${s.id}"><span class="era">${esc(s.era)}</span><b>${esc(s.t)}</b><small>${esc(s.ref)}</small>${S.stories[s.id]?'<i>\u2713</i>':''}</button>`).join('')}</div>`);
  wireClose();
  sheet.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{sfx.tap();gLibrary(b.dataset.f)});
  sheet.querySelectorAll('.stcard').forEach(b=>b.onclick=()=>{sfx.tap();gStory(b.dataset.id)});
}

/* ======================================================
   2. THE DEEP — rare answer as a dive: the rarer the answer, the deeper you sink
   ====================================================== */
function norm(s){
  s=(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(first|1st)\s+/,'1 ').replace(/^(second|2nd)\s+/,'2 ').replace(/^(third|3rd)\s+/,'3 ').replace(/[\u2019'`]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
  return s.replace(/^(the|a|an|mount|mt|prophet|apostle|saint|st|king|queen|lord|rabbi|book of|pool of|sea of|river)\s+/,'');
}
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=[...Array(n+1).keys()];for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function parseRare(def){
  const entries=[];
  Object.keys(def.tiers).forEach(t=>def.tiers[t].forEach(raw=>{
    const [main,ref]=raw.split('@');const [disp,al]=main.split('=');
    const e={disp:disp.trim(),pts:+t,ref:ref||null,keys:[]};
    const add=k=>{k=norm(k);if(k&&!e.keys.includes(k))e.keys.push(k)};add(disp);if(al)al.split(',').forEach(add);e.o=def.tiers[t].indexOf(raw)/Math.max(1,def.tiers[t].length);entries.push(e)}));
  const map=new Map();entries.forEach(e=>e.keys.forEach(k=>{if(!map.has(k))map.set(k,e)}));
  return {def,entries,map};
}
function matchRare(P,input){const r=matchRare0(P,input);if(r||!window.I18N||I18N.lang!=='id'||!I18N.toEN)return r;const en=I18N.toEN(input);return en?matchRare0(P,en):null}
function matchRare0(P,input){
  const n=norm(input);if(n.length<2)return null;
  for(const c of [n,n.replace(/s$/,''),n+'s']){const e=P.map.get(c);if(e)return e}
  if(P.def.books){const m=n.replace(/^(1|2|3|i|ii|iii|first|second|third)\s+/,'');if(m!==n){const e=P.map.get(m);if(e)return e}}
  if(P.def.loose){let best=null,bl=0;P.entries.forEach(e=>e.keys.forEach(k=>{if(k.length>=3&&k.length>bl&&(' '+n+' ').includes(' '+k+' ')){best=e;bl=k.length}}));if(best)return best}
  {let best=null,bl=0;P.entries.forEach(e=>e.keys.forEach(k=>{if(k.length>=4&&k.length>bl&&(' '+n+' ').includes(' '+k+' ')){best=e;bl=k.length}}));if(best&&n.split(' ').length<=5)return best}
  if(n.length>=4&&n.indexOf(' ')<0){let hit=null,cnt=0;P.entries.forEach(e=>{if(e.keys.some(k=>k.indexOf(' ')>0&&k.split(' ').includes(n))){hit=e;cnt++}});if(cnt===1)return hit}
  if(n.length>=5){let best=null,bd=9;P.map.forEach((e,k)=>{if(Math.abs(k.length-n.length)<=2){const d=lev(n,k),lim=k.length>=8?2:1;if(d<=lim&&d<bd){bd=d;best=e}}});return best}
  return null;
}
const RPOOL=window.RARE.map(parseRare);RPOOL.forEach(P=>{P.where=P.def.where||(window.RARE_WHERE||{})[P.def.tag]||[]});
const bookOf=r=>r.replace(/\s+\d+.*$/,'');
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function seededPick(arr,n,seed){const r=mulberry(seed),a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)}
const clueLinks=(P,n,books)=>{const w=books?[...new Map(P.where.map(r=>[bookOf(r),r])).values()].slice(0,n):shuffle(P.where.slice()).slice(0,n);return w.map(r=>`<a class="clk" data-ref="${esc(r)}" href="${bgUrl(r)}" target="_blank" rel="noopener">${esc(books?bookOf(r):r)}</a>`).join(' · ')};

const DEPTH_RANGE={1:[5,20],3:[30,100],6:[150,450],10:[600,1800]};
const PCT_RANGE={1:[40,10],3:[9,3],6:[2.5,.6],10:[.4,.05]};
const TIERN={1:'COMMON',3:'UNCOMMON',6:'RARE',10:'DEEP CUT'};
const TIERC={1:'#cfe3ff',3:'#79b8ff',6:'#b88cff',10:'#ffd37a'};
/* v12: rarity from real KJV mention counts (data-freq.js). Hand tier is kept only when a key has no count. */
const F=window.KJVF||{},CNT_MID={1:300,3:80,6:20,10:3},tierOfCnt=c=>c>=150?1:c>=40?3:c>=10?6:10,TSTEP=[1,3,6,10];
/* v13: tier = popularity (the hand tier). The KJV count only nudges an entry one step when it disagrees by two or more steps, and never touches tier 1 (the answers everyone says). */
RPOOL.forEach(P=>{if(P.def.books)return;P.entries.forEach(e=>{let c=0;e.keys.forEach(k=>{c=Math.max(c,F[k]||0)});e.cnt=c;if(!c||e.pts===1)return;
  const nt=tierOfCnt(c),hi=TSTEP.indexOf(e.pts),ni=TSTEP.indexOf(nt);
  if(ni-hi>=2)e.pts=TSTEP[hi+1];else if(hi-ni>=2)e.pts=TSTEP[hi-1]})});
RPOOL.forEach(P=>{const by={};P.entries.forEach(e=>{(by[e.pts]=by[e.pts]||[]).push(e)});
  Object.keys(by).forEach(t=>{const sc=e=>.55*(1-(e.o||0))+.45*Math.min(1,Math.log(1+(e.cnt||CNT_MID[t]))/Math.log(1500));by[t].sort((a,b)=>sc(b)-sc(a))});
  Object.keys(by).forEach(t=>{const arr=by[t],n=arr.length;arr.forEach((e,i)=>{const f=n>1?i/(n-1):.5,r=DEPTH_RANGE[t],q=PCT_RANGE[t];e.dm=Math.round((r[0]+(r[1]-r[0])*f)/5)*5;e.pct=q[0]+(q[1]-q[0])*f})})});
const fm=n=>Math.round(n).toLocaleString('en-US');
const pctTxt=p=>'~'+(p<1?p.toFixed(2):Math.round(p))+'% of players';
const BOTTOM=10935;
const LAYERS=[
 [0,'Shallows','\u201cThy way is in the sea, and thy path in the great waters.\u201d','Psalm 77:19'],
 [200,'Twilight','\u201cDeep calleth unto deep at the noise of thy waterspouts.\u201d','Psalm 42:7'],
 [1000,'Midnight','\u201cThe waters compassed me about, even to the soul: the depth closed me round about.\u201d','Jonah 2:5'],
 [4000,'Abyss','\u201cOut of the depths have I cried unto thee, O LORD.\u201d','Psalm 130:1'],
 [8000,'Tehom','\u201cAnd darkness was upon the face of the deep.\u201d','Genesis 1:2'],
 [BOTTOM,'The Bottom','\u201cThou wilt cast all their sins into the depths of the sea.\u201d','Micah 7:19']];
const layerOf=d=>{let i=0;LAYERS.forEach((l,k)=>{if(d>=l[0])i=k});return i};
const DIVERANK=d=>d>=BOTTOM?'Tehom Walker':d>=8000?'Leviathan':d>=4000?'Abyss Diver':d>=1000?'Deep Diver':d>=200?'Diver':'Wader';
const depthOf=e=>{const f=Math.max(0,Math.min(1,Math.log(50/Math.max(.03,e.pct))/Math.log(50/.03)));return Math.round(BOTTOM*Math.pow(f,2))};
const SUMMIT=9000,ROUNDS=7;
const heightOf=e=>Math.round(depthOf(e)*SUMMIT/BOTTOM);
const CLIMB_LAYERS=[
 [0,'The Valley','\u201cYea, though I walk through the valley of the shadow of death, I will fear no evil.\u201d','Psalm 23:4'],
 [500,'The Foothills','\u201cI will lift up mine eyes unto the hills, from whence cometh my help.\u201d','Psalm 121:1'],
 [1500,'The Narrow Path','\u201cStrait is the gate, and narrow is the way, which leadeth unto life.\u201d','Matthew 7:14'],
 [3000,'Sinai','\u201cAnd the LORD came down upon mount Sinai, on the top of the mount.\u201d','Exodus 19:20'],
 [5000,'The High Snow','\u201cHis face did shine as the sun, and his raiment was white as the light.\u201d','Matthew 17:2'],
 [7000,'Zion','\u201cWho shall ascend into the hill of the LORD? and who shall stand in his holy place?\u201d','Psalm 24:3'],
 [8800,'The Summit','\u201cThe mountain of the LORD\u2019S house shall be established in the top of the mountains.\u201d','Isaiah 2:2']];
const climbLayer=h=>{let i=0;CLIMB_LAYERS.forEach((l,k)=>{if(h>=l[0])i=k});return i};
const CLIMBRANK=h=>h>=8800?'Summit Keeper':h>=7000?'Pilgrim of Zion':h>=5000?'Ascender':h>=3000?'Climber':h>=1000?'Hiker':h>=300?'Pilgrim':'Wanderer';
function runRound(){const rec=recent('rare');let pool=RPOOL.filter((_,i)=>!rec.includes(i));if(pool.length<ROUNDS)pool=RPOOL;const p=shuffle(pool.slice()).slice(0,ROUNDS);p.forEach(P=>remember('rare',RPOOL.indexOf(P),24));return p}
function gRare(){
  const best=S.best.rare||0,dd=S.daily&&S.daily[dkey()],ddv=dd&&typeof dd==='object'?dd.d:null;
  show(`${head('The Mountain')}
  <div class="card" style="animation:rise .5s both"><div class="kicker">Rare Answer · the climb</div><h3 class="big">Everyone says Genesis. Who says Habakkuk?</h3>
   <p class="lede">Seven questions. One answer each. The rarer your answer, the higher he climbs.</p><details class="how"><summary>How it works</summary><p class="small" style="margin:10px 0 0">You get 25 seconds per question. A common answer barely leaves the valley; a rare one carries the pilgrim high toward the 9,000 m summit, and he never climbs back down. When you finish, the game shows where the rarer answers were hiding so you can read and climb higher next time.</p></details>
   <div class="legend"><div style="--c:${TIERC[1]}"><i></i>Common<small>valley</small></div><div style="--c:${TIERC[3]}"><i></i>Uncommon<small>foothills</small></div><div style="--c:${TIERC[6]}"><i></i>Rare<small>high snow</small></div><div style="--c:${TIERC[10]}"><i></i>Deep cut<small>Zion</small></div></div>
   ${(S.dstreak&&S.dstreak.n>0&&(S.dstreak.last===dkey()||S.dstreak.last===dkey(new Date(Date.now()-864e5))))?`<p class="small" style="margin:14px 0 0">\ud83d\udd25 Daily streak: <b style="color:var(--gold2)">${S.dstreak.n} day${S.dstreak.n>1?'s':''}</b></p>`:''}${best?`<p class="small" style="margin:10px 0 0">Your highest run: <b style="color:var(--gold2)">${fm(best)} m</b> · ${CLIMBRANK(best/1.4)}</p>`:''}</div>
  <div class="small" style="text-align:center">${ddv!=null?`Today\u2019s Daily Climb is done: <b style="color:var(--teal)">${fm(ddv)} m</b>. A new set tomorrow.`:'Daily Climb: everyone gets the same seven questions, one attempt a day. Random Climb: new questions every run, as often as you like.'}</div>
  <div class="row" style="justify-content:center;gap:8px;align-items:center;margin-top:6px"><span class="small">View</span><button class="btn sm ghost" id="vw">${S.no3d===false?'3D':'2D'}</button></div>
  <div class="row" style="margin-top:auto"><button class="btn" id="dd">${ddv!=null?'See my climb':'Daily Climb'}</button><button class="btn ghost" id="fd">Random Climb</button><button class="btn ghost" id="cxb">Codex</button></div>${API()?'<button class="btn ghost" id="bdb" style="margin-top:8px">Community board</button>':''}`);if($('#bdb'))$('#bdb').onclick=()=>{sfx.tap();gBoard()};
  wireClose();$('#vw').onclick=()=>{S.no3d=S.no3d===false;save();$('#vw').textContent=S.no3d===false?'3D':'2D'};$('#cxb').onclick=()=>{sfx.tap();gCodex()};
  $('#dd').onclick=()=>{sfx.good();if(ddv!=null)alreadyDone(dd);else climbStart(seededPick(RPOOL,ROUNDS,dayIndex()*7919+13),true)};
  $('#fd').onclick=()=>{sfx.good();const sd=Math.floor(Math.random()*1e9);climbStart(seededPick(RPOOL,ROUNDS,sd),false,sd)};
}
function climbStart(PS,daily,seed,beat){
  if(beat)later(()=>toast('Friend\u2019s challenge: beat '+fm(beat)+' m'),900);
  const LIM=25,N=PS.length;let air=LIM,phase='ask',target=0,r=0,total=0;const log=[];
  S.codex=S.codex||{};
  show(`<div class="top"><div style="margin-right:auto"><div class="kicker" style="color:#9fe8dd" id="rk"></div><div class="depth" id="dep">0 m</div><div class="kicker" id="lay" style="opacity:.85">The Valley</div></div>
   <div class="tot" id="tot"><small>TOTAL</small><b id="totn">0 m</b></div><button class="x" id="close" aria-label="Close">\u00d7</button></div>
   <div class="airrow"><span>TIME</span><div class="timer" id="tm"><i id="tmi"></i></div><b id="airn">${LIM}</b></div>
   <div class="pips" id="pips">${PS.map(()=>'<i></i>').join('')}</div><div class="dvq"><span class="kicker" id="qt"></span><b id="qq"></b></div>
   <div style="flex:1"></div><div id="verse"></div><div id="gain"></div><div id="bar"></div>`);
  wireClose();scr.classList.add('dive');
  const cv=document.createElement('canvas');cv.id='dvc';scr.insertBefore(cv,sheet);dv.cv=cv;
  const fx=ClimbFX.start(cv,()=>({phase:'live',target,air:phase==='ask'?air:null}));dv.fx=fx;
  AFX.ctx();
  const caption=i=>{const L=CLIMB_LAYERS[i],v=$('#verse');if(!v)return;v.innerHTML=`<div class="vs"><b>${L[1]}</b>${L[2]}<small>${L[3]}</small></div>`;v.classList.remove('on');void v.offsetWidth;v.classList.add('on')};
  let lastLayer=-1;
  (function tick(){if(!$('#dep'))return;const h=fx.depth();$('#dep').textContent=fm(Math.max(0,h))+' m';const L=climbLayer(h);const l=$('#lay');if(l&&l.textContent!==CLIMB_LAYERS[L][1])l.textContent=CLIMB_LAYERS[L][1];
    if(phase==='climb'&&L>lastLayer){lastLayer=L;if(L>0){caption(L);AFX.layer(L)}}
    AFX.droneSet&&AFX.droneSet(Math.min(1,h/SUMMIT));dv.raf=requestAnimationFrame(tick)})();
  const P=()=>PS[r];
  const pips=()=>{document.querySelectorAll('#pips i').forEach((el,i)=>{el.className=i===r&&phase!=='between'?'cur':'';const l=log[i];if(l){el.className='done';el.style.background=l.e?TIERC[l.e.pts]:'#55607a'}})};
  const note=t=>{const x=$('#rule');if(x)x.textContent=t};
  const shakeBar=()=>{const x=$('.askrow');if(!x)return;x.classList.remove('shake');void x.offsetWidth;x.classList.add('shake')};
  function startRound(){
    phase='ask';air=LIM;lastLayer=-1;target=alt;$('#rk').textContent=`${daily?'Daily Climb':'Random Climb'} · ${r+1} / ${N}`;
    $('#qt').textContent=P().def.tag+' · ONE ANSWER';$('#qq').textContent=P().def.q;$('#gain').innerHTML='';$('.airrow').style.opacity=1;pips();
    $('#bar').innerHTML=`<div class="askrow"><input id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Your one answer\u2026" enterkeyhint="send"><button class="btn" id="send">Climb</button></div><div class="small" id="rule" style="text-align:center;margin-top:8px;color:#9fe8dd">The rarer the answer, the higher you climb.</div>`;
    const inp=$('#ans');setTimeout(()=>inp.focus(),150);inp.addEventListener('keydown',ev=>{if(ev.key==='Enter')submit()});$('#send').onclick=()=>{submit();inp.focus()};
  }
  const submit=()=>{
    if(phase!=='ask')return;const inp=$('#ans');const v=inp.value;if(!v.trim())return;const e=matchRare(P(),v);
    if(!e){const _v=v;inp.value='';shakeBar();AFX.miss();if(API()){const old=$('#sg');if(old)old.remove();const sg=document.createElement('button');sg.id='sg';sg.className='rptb';sg.textContent='Think \u201c'+_v.slice(0,30)+'\u201d should count? Suggest it';sg.onclick=async()=>{sg.disabled=true;try{await apiPost({action:'suggest',q:P().def.q,a:_v.slice(0,60),name:S.nick||''});sg.textContent='Thanks, we will look at it'}catch(e){sg.textContent='Could not send'}};const ar=$('#bar .askrow');if(ar)ar.insertAdjacentElement('afterend',sg)}note(pick(['Not on this mountain. That doesn\u2019t count, try again.','Nothing by that name. Try another.','Hmm, not in this pool. You still have your one answer.']));return}
    lockIn(e);
  };
  const tween=(from,to,sec,cb)=>{const t0=performance.now();(function s(){if(!$('#dep'))return;const k=Math.min(1,(performance.now()-t0)/(sec*1000)),ez=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;target=from+(to-from)*ez;if(k<1)requestAnimationFrame(s);else cb&&cb()})()};
  let alt=0;
  function lockIn(e){
    phase='climb';$('#ans').blur();$('#bar').innerHTML=`<div class="locked"><span class="kicker">YOUR ANSWER</span><b>${esc(e.disp)}</b></div>`;$('.airrow').style.opacity=.25;
    AFX.ping();fx.ping();
    later(()=>{const gain=Math.max(0,Math.min(SUMMIT-alt,Math.round(heightOf(e)*.2)));const from=alt;AFX.whoosh(.6+gain/1800);tween(from,from+gain,1.6+2.4*Math.sqrt(gain/1800),()=>{alt=from+gain;later(()=>arrive(e,gain),300)})},600);
  }
  function arrive(e,gain){
    const cx=S.codex[P().def.tag]=S.codex[P().def.tag]||{};
    fx.hit(e.pts);AFX.hit(e.pts);if(navigator.vibrate)try{navigator.vibrate(e.pts>=10?[30,40,30]:30)}catch(x){}
    const isNew=!cx[e.disp];if(isNew){cx[e.disp]=1;save()}
    total=alt;log.push({q:P().def.q,a:e.disp,d:gain,e,P:P()});pips();
    $('#totn').textContent=fm(total)+' m';$('#tot').classList.remove('pop');void $('#tot').offsetWidth;$('#tot').classList.add('pop');
    $('#gain').innerHTML=`<div class="gainc${e.pts>=6?' foil':''}" style="--c:${TIERC[e.pts]}"><div><span class="tn">${TIERN[e.pts]}${isNew?' <em class="new">NEW</em>':''}</span><b>${esc(e.disp)}</b><span class="pc" id="pcn">~100% of players</span></div><div class="dm">+${fm(gain)} m</div></div>`;$('#gain').firstChild.classList.add('in');
    const to=e.pct,t0=performance.now();(function cnt(){const k=Math.min(1,(performance.now()-t0)/1200),v=100-(100-to)*(1-Math.pow(1-k,3)),n=$('#pcn');if(n){n.textContent='~'+(v<1?v.toFixed(2):v<10?v.toFixed(1):Math.round(v))+'% of players said this';if(k<1)requestAnimationFrame(cnt)}})();
    if(alt>=SUMMIT-100)toast('You reached the summit');
    const higher=P().entries.some(x=>typeof x!=='string'&&x.pct<e.pct*.6);
    const wh=(P().where||[]).slice(0,3);
    const hint=wh.length?(higher?`<div class="hintc"><span class="kicker">THE RAREST HIDE IN</span><div>${wh.map(rf=>`<a class="clk" data-ref="${esc(rf)}" href="${bgUrl(rf)}" target="_blank" rel="noopener">${esc(rf)}</a>`).join(' \u00b7 ')}</div></div>`:`<div class="hintc"><span class="kicker">THE RAREST HIDE IN</span><div>You were already near the top of this one.</div></div>`):'';
    phase='between';const last=r>=N-1;
    $('#bar').innerHTML=`${hint}<button class="btn" id="nx" style="width:100%">${last?'See my total':'Keep climbing'}</button>`;
    $('#nx').onclick=()=>{AFX.ui();if(last)finish();else{r++;startRound()}};
  }
  function timeout(){phase='between';log.push({q:P().def.q,a:'(no answer)',d:0,e:null,P:P()});pips();const last=r>=N-1;AFX.miss();$('#gain').innerHTML=`<div class="gainc miss">Out of time. No climb this round.</div>`;$('#bar').innerHTML=`<button class="btn" id="nx" style="width:100%">${last?'See my total':'Next question'}</button>`;$('#nx').onclick=()=>{AFX.ui();if(last)finish();else{r++;startRound()}}}
  const tmi=$("#tmi");let hb=0;
  every(()=>{if(phase!=='ask')return;air=Math.max(0,air-.1);tmi.style.transform=`scaleX(${air/LIM})`;$('#airn').textContent=Math.ceil(air);$('#tm').classList.toggle('low',air<8);if(air<8){hb+=.1;if(hb>=(air<4?.5:.9)){hb=0;AFX.heart()}}if(air<=0)timeout()},100);
  function finish(){
    AFX.droneStop();const reads=[];const seen=new Set();
    log.forEach(l=>{(l.P.where||[]).slice(0,1).forEach(rf=>{if(!seen.has(rf)){seen.add(rf);reads.push([rf,rf+' ('+l.P.def.tag+')'])}})});
    if(S.todayBest&&S.todayBest.k===dkey()){if(total>S.todayBest.d)S.todayBest.d=total}else S.todayBest={k:dkey(),d:total};
    if(daily){const y=dkey(new Date(Date.now()-864e5));S.dstreak=S.dstreak||{n:0,last:''};if(S.dstreak.last!==dkey()){S.dstreak.n=S.dstreak.last===y?S.dstreak.n+1:1;S.dstreak.last=dkey()}}
    if(daily){S.daily=S.daily||{};S.daily[dkey()]={d:total,rounds:log.map(l=>({q:l.q,a:l.a,d:l.d}))}}save();
    const rareFor=l=>l.P.entries.filter(x=>typeof x!=='string'&&x!==l.e&&x.pts>=6).sort((a,b)=>a.pct-b.pct).slice(0,4);
    const top=log.slice().sort((a,b)=>b.d-a.d)[0];
    results({id:'rare',title:'The Mountain',kicker:CLIMBRANK(total/1.4),score:Math.round(total),unit:' m',sub:`Highest climb: ${top?top.a:'none'} at ${fm(top?top.d:0)} m`,xp:Math.round(total/22)+10,
     reads:reads.slice(0,4),shareName:'the Mountain',shareUrl:seed!=null?location.href.split('#')[0]+'#c='+seed+'&b='+Math.round(total):null,shareText:`Selah ${daily?'Daily Climb '+dkey():'Random Climb'}\n${log.map(l=>!l.e?'\u2b1b':l.e.pts>=10?'\ud83d\udfe8':l.e.pts>=6?'\ud83d\udfea':l.e.pts>=3?'\ud83d\udfe6':'\u2b1c').join('')}\n\u26f0\ufe0f ${fm(total)} m of 9,000${S.dstreak&&daily?' \ud83d\udd25'+S.dstreak.n:''}\n${seed!=null?'Same seven questions, can you beat me?':'Seven questions, one answer each. Can you climb higher?'}`,again:gRare,
     extra:`${beat?`<div class="card"><div class="kicker">Friend\u2019s challenge</div><b style="font-size:20px;color:${total>beat?'#7be0a4':'var(--rose)'}">${total>beat?'You beat':total===beat?'You tied':'You fell short of'} ${fm(beat)} m</b></div>`:''}<div class="card"><div class="kicker">Your ${N} climbs</div>${log.map(l=>`<div class="stat"><span style="max-width:62%">${esc(l.a)}</span><b>${"+"+fm(l.d)} m</b></div>`).join('')}</div><div class="card"><div class="kicker">Where the rarer answers were hiding</div>${log.map(l=>{const rf=rareFor(l);return `<div class="rv"><b>${esc(l.P.def.q)}</b><div class="small"><span style="color:var(--gold2)">${rf.length?rf.length+(rf.length>1?' rarer answers':' rarer answer')+' still hidden. Read the passages to find '+(rf.length>1?'them':'it'):'You found the highest one'}</span></div><div class="small">Read: ${(l.P.where||[]).slice(0,3).map(rf2=>`<a class="clk" data-ref="${esc(rf2)}" href="${bgUrl(rf2)}" target="_blank" rel="noopener">${esc(rf2)}</a>`).join(' · ')}</div></div>`}).join('')}</div>`});
    
  }
  startRound();
}
function alreadyDone(prev){
  const rows=(prev.rounds||[]).map(l=>`<div class="stat"><span style="max-width:62%">${esc(l.a)}</span><b>${"+"+fm(l.d)} m</b></div>`).join('');
  show(`${head('The Mountain')}<div class="card" style="animation:rise .5s both;text-align:center"><div class="kicker">Today\u2019s Daily Climb</div><h3 class="big">${fm(prev.d)} m</h3><div class="small">${CLIMBRANK(prev.d/ROUNDS)} · total across today\u2019s questions</div></div>
  ${rows?`<div class="card"><div class="kicker">Your climbs</div>${rows}</div>`:''}
  <div class="small" style="text-align:center">One Daily Climb a day. Share your height and see who climbed higher. Try a Random Climb for new questions any time.</div>
  <div class="row" style="margin-top:auto"><button class="btn" id="sh">Share my height</button><button class="btn ghost" id="pd">Random Climb</button></div>`);wireClose();
  $('#sh').onclick=async()=>{const text=`Selah Daily Climb: ${fm(prev.d)} m total, one answer per question. Can you climb higher?`;try{if(navigator.share)await navigator.share({title:'Selah',text,url:location.href});else{await navigator.clipboard.writeText(text+' '+location.href);toast('Copied to share')}}catch(e){}};
  $('#pd').onclick=()=>{climbStart(runRound(),false)};
}
const dv={cv:null,raf:0,fx:null};
function gCodex(){
  S.codex=S.codex||{};let tot=0,got=0;
  const rows=RPOOL.map(P=>{const cx=S.codex[P.def.tag]||{};const es=P.entries.filter(e=>typeof e!=='string');const g=es.filter(e=>cx[e.disp]).length;tot+=es.length;got+=g;
    return `<div class="card cx"><div class="kicker">${esc(P.def.tag)}</div><b>${esc(P.def.q)}</b><div class="cxbar"><i style="width:${es.length?g/es.length*100:0}%"></i></div><div class="small">${g} / ${es.length} discovered</div></div>`}).join('');
  show(`${head('Codex')}<div class="small" style="margin-bottom:8px">Every answer you give on the Mountain is logged here. <b style="color:var(--gold2)">${got}</b> of ${tot} discovered.</div><div class="cxlist">${rows}</div>`);wireClose();
}


/* ======================================================
   3. THE BRIDGE — cross links
   ====================================================== */
function buildLinks(daily){
  for(let tries=0;tries<300;tries++){
    const rc=daily?[]:recent('links'),pool=tries<150?LINKS.filter(g=>!rc.includes(g.t)):LINKS;
    const gs=shuffle(pool).slice(0,4);if(gs.length<4)continue;
    const groups=gs.map(g=>({g,items:shuffle(g.i).slice(0,4)}));
    const lc=s=>s.toLowerCase();
    let ok=true;
    groups.forEach((a,x)=>a.items.forEach(it=>groups.forEach((b,y)=>{if(x!==y&&b.g.i.some(z=>lc(z)===lc(it)))ok=false})));
    if(ok&&new Set(groups.flatMap(a=>a.items.map(lc))).size===16){if(!daily)groups.forEach(a=>remember('links',a.g.t,16));return groups}
  }
  return shuffle(LINKS).slice(0,4).map(g=>({g,items:g.i.slice(0,4)}));
}
const dailyDone=k=>!!(S.dailyG&&S.dailyG[k]&&S.dailyG[k].k===dkey());
const dailyTip=k=>dailyDone(k)?`Today\u2019s result: ${S.dailyG[k].score} pts<br>${S.dailyG[k].grid}`:'';
function gLinks(){
  intro({id:'links',title:'The Bridge',kicker:'Cross Links',line:'Sixteen names. Four hidden links.',
   rules:'Pick four that share a link in Scripture and tap <b>Connect</b>. Each wrong guess breaks a plank of the bridge, and you only have four. Some groups are easy, some are theology deep-ends.',
   tip:dailyTip('links')||'Hint solves one whole group for you.',cta:dailyDone('links')?'Cross a random bridge':'Today\u2019s Bridge',start:()=>linksGame(!dailyDone('links')),
   alt:dailyDone('links')?null:{label:'Random bridge',start:()=>linksGame(false)}});
}
function linksGame(daily){
  let groups,order,tiles;
  const mk=()=>{groups=buildLinks(daily);order=shuffle([0,1,2,3]);tiles=shuffle(groups.flatMap((a,gi)=>a.items.map(t=>({t,gi}))))};
  if(daily)withSeed(dayIndex()*104729+7,mk);else mk();
  let sel=[],mist=0,solved=[];const grid=[];const SQ=['\ud83d\udfe8','\ud83d\udfe9','\ud83d\udfe6','\ud83d\udfea'];
  show(`${head(daily?'Daily Bridge':'Cross Links',{hint:true,score:true})}
  <div class="bridgebar"><span class="bl">The bridge</span><span class="planks" id="lv"></span><span class="bc" id="cnt">0 / 4</span></div>
  <div id="bn" style="display:grid;gap:8px"></div>
  <div class="grid4" id="grid"></div>
  <div class="toastmsg" id="msg">Find four that belong together.</div>
  <div class="row"><button class="btn ghost" id="shf">Shuffle</button><button class="btn ghost" id="clr">Clear</button><button class="btn" id="con" disabled>Connect</button></div>`);
  wireClose();theme('links');
  const lives=()=>{$('#lv').innerHTML=[0,1,2,3].map(i=>`<i class="${i<4-mist?'':'off'}"></i>`).join('')};
  const msg=t=>{$('#msg').textContent=t};
  function draw(first){
    const g=$('#grid');g.innerHTML='';
    tiles.filter(x=>!solved.includes(x.gi)).forEach((x,i)=>{
      const b=document.createElement('button');b.className='tile'+(sel.includes(x.t)?' sel':'');b.textContent=x.t;if(first)b.style.animationDelay=(i*35)+'ms';else b.style.animation='none';
      b.onclick=()=>{sfx.tap();const k=sel.indexOf(x.t);if(k>=0)sel.splice(k,1);else if(sel.length<4)sel.push(x.t);draw();};
      g.appendChild(b)});
    $('#con').disabled=sel.length!==4;const ct=$('#cnt');if(ct)ct.textContent=sel.length+' / 4';
  }
  function banner(gi,hinted){
    const grp=groups[gi],cls='g'+order[gi];
    const m=grp.g.n.match(/\(([^)]*\d[^)]*)\)/);
    const d=document.createElement('div');d.className='banner '+cls;d.innerHTML=`<em class="lk">The link</em><b>${esc(grp.g.t)}</b><span>${esc(grp.items.join(' \u00b7 '))}</span><small>${esc(grp.g.n)}</small>`;
    $('#bn').appendChild(d);
  }
  function finish(win,gotN){
    const sc=win?400+(4-mist)*50:gotN*100;
    const reads=[];groups.forEach(a=>{const m=a.g.n.match(/\(([^)]*\d[^)]*)\)/);if(m)reads.push([m[1],a.g.t+' — '+m[1]])});
    const gridTxt=grid.join('\n');if(daily){S.dailyG=S.dailyG||{};S.dailyG.links={k:dkey(),score:sc,grid:grid.join(' ')};save()}
    later(()=>{const bn=$('#bn');const bt=document.createElement('button');bt.className='btn';bt.style.cssText='width:100%;margin-top:14px';bt.textContent='See my result';bn.insertAdjacentElement('afterend',bt);const pm=document.createElement('div');pm.className='small';pm.style.cssText='text-align:center;margin-top:10px';pm.textContent='Take your time and read why each group connects.';bn.insertAdjacentElement('afterend',pm);$('#con').style.display='none';sheet.scrollTo({top:sheet.scrollHeight,behavior:'smooth'});bt.onclick=()=>{sfx.tap();results({id:'links',title:'The Bridge',kicker:win?(mist===0?'A flawless crossing':'Linked!'):'The bridge gave way',score:sc,sub:win?`${4-mist} ${4-mist===1?'plank':'planks'} left`:`${gotN} of 4 links found`,xp:Math.round(sc*.12),reads:reads.slice(0,3),shareName:'Cross Links',shareText:daily?`Selah Daily Bridge ${dkey()}\n${gridTxt}\n${win?'Crossed':'The bridge fell'} \u00b7 ${sc} pts`:undefined,again:()=>linksGame(false)})}},900);
  }
  $('#con').onclick=()=>{
    if(sel.length!==4)return;
    grid.push(sel.map(t=>SQ[order[tiles.find(x=>x.t===t).gi]]).join(''));const gi=tiles.find(x=>x.t===sel[0]).gi;const all=sel.every(t=>tiles.find(x=>x.t===t).gi===gi);
    if(all){solved.push(gi);sel=[];sfx.rare();World.burst(40);banner(gi);msg(solved.length<4?'Linked! Keep going.':'All four links found!');draw();
      if(solved.length===4)finish(true);else if(solved.length===3){const r=[0,1,2,3].find(x=>!solved.includes(x));later(()=>{solved.push(r);banner(r);draw();finish(true)},700)}}
    else{
      const counts={};sel.forEach(t=>{const g=tiles.find(x=>x.t===t).gi;counts[g]=(counts[g]||0)+1});const mx=Math.max(...Object.values(counts));
      mist++;lives();sfx.bad();document.querySelectorAll('.tile.sel').forEach(b=>{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')});
      msg(mx===3?'One away!':'Not a group. A plank gives way.');
      if(mist>=4){msg('The bridge has fallen. Here are the links:');const gotN=solved.length;[0,1,2,3].filter(x=>!solved.includes(x)).forEach(g=>banner(g));solved=[0,1,2,3];sel=[];draw();$('#con').disabled=true;finish(false,gotN)}
    }
  };
  $('#clr').onclick=()=>{sel=[];draw()};
  $('#shf').onclick=()=>{tiles=shuffle(tiles);draw(true)};
  $('#hint').onclick=()=>{const un=[0,1,2,3].filter(x=>!solved.includes(x));if(un.length<2)return;if(!useHint())return;const gi=un[0];solved.push(gi);sel=[];banner(gi,true);sfx.good();msg('Hint: one group solved.');draw()};
  lives();draw(true);
}

/* ======================================================
   4. THE WATCHTOWER — spot the heresy
   ====================================================== */
function gHeresy(){
  intro({id:'heresy',title:'The Watchtower',kicker:'Spot the Heresy',line:'Four preachers. One of them is wrong.',
   rules:'Eight rounds. Each round shows four short quotes from sermons. Exactly one teaches an error the church has rejected. Tap it. Name the error for a bonus, then read why it fails. Three lives.',
   tip:dailyTip('heresy')||'Hint fades out one sound quote.',cta:dailyDone('heresy')?'Climb a random tower':'Today\u2019s Watchtower',start:()=>heresyGame(!dailyDone('heresy')),
   alt:dailyDone('heresy')?null:{label:'Random tower',start:()=>heresyGame(false)}});
}
function heresyGame(daily){
  let hs;if(daily)hs=withSeed(dayIndex()*977+11,()=>shuffle(HERESIES).slice(0,8));else{const rc=recent('heresy');hs=shuffle(HERESIES.filter(h=>!rc.includes(h.id)));if(hs.length<8)hs=shuffle(HERESIES);hs=hs.slice(0,8);hs.forEach(h=>remember('heresy',h.id,10))}
  let r=0,score=0,lives=3,streak=0;const met=[],okList=[],usedDec=new Set();
  const livesHTML=()=>[0,1,2].map(i=>`<i class="${i<lives?'':'off'}"></i>`).join('');
  function round(){
    if(r>=hs.length||lives<=0)return end();
    const h=hs[r];const _mr=Math.random;if(daily)Math.random=seedRand(dayIndex()*977+r*31+5);const q=pick(h.q);
    let cand=ORTHODOX.filter(o=>o.c===h.c);if(streak<2)cand=ORTHODOX;
    let fresh=cand.filter(o=>!usedDec.has(o.q));if(fresh.length<3)fresh=ORTHODOX.filter(o=>!usedDec.has(o.q));let dec=shuffle(fresh).slice(0,3);if(dec.length<3)dec=dec.concat(shuffle(ORTHODOX).slice(0,3-dec.length));dec.forEach(d=>usedDec.add(d.q));
    const SRC=['Sunday sermon','Podcast clip','Youth night','Bestselling book','Online video','Conference talk','Radio devotion','Small group','Viral post','Bible college'];const srcs=shuffle(SRC);
    const cards=shuffle([{q,bad:true,h},...dec.map(d=>({q:d.q,ref:d.ref,bad:false}))]).map((c,i)=>(c.src=srcs[i],c));Math.random=_mr;
    let live=true,left=22,hinted=false;
    show(`${head((daily?'Daily \u00b7 ':'')+'Floor '+(r+1)+' of '+hs.length,{hint:true,score:true})}${pipHTML(hs.length,r,okList)}
    <div class="lives">Lives <span style="display:flex;gap:6px" id="lv">${livesHTML()}</span><span style="margin-left:auto">${streak>=2?'Streak ×'+streak:''}</span></div>
    <div class="timer" id="tm"><i id="tmi"></i></div>
    <div class="small" style="text-align:center">Which quote teaches an error?</div>
    <div class="pulpit" id="pp">${cards.map((c,i)=>`<button class="note" data-i="${i}" style="--r:${(Math.random()*3.2-1.6).toFixed(2)}deg;animation-delay:${i*90}ms"><span class="src">${esc(c.src)}</span>${esc(c.q)}</button>`).join('')}</div>
    <div id="after"></div>`);
    wireClose();theme('heresy');$('#score').textContent=score;
    const notes=[...document.querySelectorAll('.note')];
    function reveal(pickIdx,timeout){
      live=false;clearTM();
      notes.forEach((n,i)=>{n.classList.add('lock');const c=cards[i];
        const st=document.createElement('span');st.className='stamp '+(c.bad?'bad':'ok');st.textContent=c.bad?'HERESY':'SOUND';n.appendChild(st);
        if(!c.bad){const rf=document.createElement('span');rf.className='ref';rf.textContent=c.ref;n.appendChild(rf)}});
      sfx.stamp();
    }
    notes.forEach((n,i)=>n.onclick=()=>{
      if(!live)return;const ok=cards[i].bad;reveal(i);
      okList[r]=ok;if(ok){const pts=100+Math.round(left/22*50)+20*Math.min(streak,5);score+=pts;streak++;$('#score').textContent=score;floaty('+'+pts,n);sfx.good();World.burst(30,n.getBoundingClientRect().left+60,n.getBoundingClientRect().top+30);naming(true)}
      else{lives--;streak=0;$('#lv').innerHTML=livesHTML();n.classList.add('shake');sfx.bad();naming(false)}
    });
    $('#hint').onclick=()=>{if(!live||hinted)return;const c=notes.filter((n,i)=>!cards[i].bad&&!n.classList.contains('gone'));if(!c.length)return;if(!useHint())return;hinted=true;pick(c).classList.add('gone');sfx.tap()};
    every(()=>{if(!live)return;left=Math.max(0,left-.1);if(left<=0)okList[r]=false;$('#tmi').style.transform=`scaleX(${left/22})`;$('#tm').classList.toggle('low',left<6);if(left<=0){lives--;streak=0;$('#lv').innerHTML=livesHTML();reveal(-1,true);naming(false,true)}},100);
    function naming(ok,timeout){
      const others=shuffle(HERESIES.filter(x=>x.id!==h.id&&x.c===h.c)).slice(0,2);const more=shuffle(HERESIES.filter(x=>x.id!==h.id&&!others.includes(x))).slice(0,2-others.length);
      const names=shuffle([h.id,...others.map(o=>o.id),...more.map(o=>o.id)]);
      const A=$('#after');
      const passMode=ok&&r%2===1;const refs=shuffle([h.ref,...shuffle(HERESIES.filter(x=>x.ref!==h.ref)).slice(0,3).map(x=>x.ref)]);
      if(ok){A.innerHTML=passMode?`<div class="card" style="animation:rise .4s both"><div class="kicker">Which passage answers it? · +50</div><div class="chipset" id="nm" style="margin-top:10px">${refs.map(n=>`<button class="chipbtn" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>`:`<div class="card" style="animation:rise .4s both"><div class="kicker">Name the error · +50</div><div class="chipset" id="nm" style="margin-top:10px">${names.map(n=>`<button class="chipbtn" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>`;
        A.querySelectorAll('.chipbtn').forEach(b=>b.onclick=()=>{const key=passMode?h.ref:h.id;const good=b.dataset.n===key;A.querySelectorAll('.chipbtn').forEach(x=>{x.disabled=true;if(x.dataset.n===key)x.classList.add('good')});if(!good){b.classList.add('badc');sfx.bad()}else{score+=50;$('#score').textContent=score;floaty('+50',b);sfx.rare()}explain()})}
      else{A.innerHTML=`<div class="small" style="text-align:center;color:var(--rose);font-weight:700">${timeout?'Time ran out.':'That one was sound doctrine.'} Look at the stamps.</div>`;later(explain,900)}
      sheet.scrollTo({top:sheet.scrollHeight,behavior:'smooth'});
    }
    function explain(){
      met.push(h);
      const A=$('#after');A.insertAdjacentHTML('beforeend',`<div class="explain" style="margin-top:12px"><b>${esc(h.id)}</b><span class="small">${esc(h.era)}</span><br>${esc(h.fix)}</div><div class="reads" style="margin-top:10px">${readLink(h.ref)}</div><button class="btn" id="nxt" style="margin-top:12px;width:100%">${r+1>=hs.length||lives<=0?'See results':'Next floor'}</button>`);
      $('#nxt').onclick=()=>{sfx.tap();r++;round()};sheet.scrollTo({top:sheet.scrollHeight,behavior:'smooth'});
    }
  }
  function end(){
    const gridTxt=hs.map((_,i)=>okList[i]===true?'\u2705':'\u274c').join('');if(daily){S.dailyG=S.dailyG||{};S.dailyG.heresy={k:dkey(),score,grid:gridTxt};save()}
    results({id:'heresy',shareText:daily?`Selah Daily Watchtower ${dkey()}\n${gridTxt}\n${score} pts`:undefined,title:'The Watchtower',kicker:lives>0?'The tower is secure':'The watch is over',score,sub:`${met.length} errors studied · ${lives} ${lives===1?'life':'lives'} left`,xp:Math.round(score*.07),
     reads:met.slice(0,4).map(h=>[h.ref,h.id+' — '+h.ref]),shareName:'Spot the Heresy',again:()=>heresyGame(false)});
  }
  round();
}

/* ======================================================
   5. THE LAMPLIGHTER — passage detective
   ====================================================== */
const KINDQ={person:'Who am I?',event:'Which story is this?',place:'Where am I?'};
function gCase(){
  intro({id:'case',title:'The Lamplighter',kicker:'Passage Detective',line:'Read the clues. Name the story.',
   rules:'Six case files. Each opens with the hardest clue. Guess now for <b>100</b> points, or ask for another clue, but each clue costs points and a wrong guess costs more. Two wrong guesses closes the case.',
   tip:'Hint reveals the next clue for free.',cta:'Open the first file',start:caseGame});
}
function caseGame(){
  const rc=recent('case');let cs=shuffle(CASES.filter(c=>!rc.includes(c.a)));if(cs.length<6)cs=shuffle(CASES);cs=cs.slice(0,6);cs.forEach(c=>remember('case',c.a,18));
  let i=0,total=0;const solvedList=[],caseOk=[];
  function next(){
    if(i>=cs.length)return end();
    const c=cs[i];let shown=1,pen=0,wrong=0,live=true;
    let dec=shuffle(CASES.filter(x=>x.a!==c.a&&x.k===c.k)).slice(0,3);if(dec.length<3)dec=dec.concat(shuffle(CASES.filter(x=>x.a!==c.a&&x.k!==c.k)).slice(0,3-dec.length));
    const opts=shuffle([c.a,...dec.map(d=>d.a)]);
    const PT=[100,70,45,25];const pts=()=>Math.max(5,PT[Math.min(pen,3)]-15*wrong);
    show(`${head('Case '+(i+1)+' of '+cs.length,{hint:true,score:true})}${pipHTML(cs.length,i,caseOk)}
    <div class="casefile"><span class="pts" id="pts"></span><div class="no">CASE FILE No. ${String(100+rand(900))}</div><div style="font-family:var(--display);font-weight:800;font-size:22px;margin:4px 0 0">${KINDQ[c.k]}</div>
      <div class="cluelist" id="cl"></div>
      <svg class="mag" viewBox="0 0 24 24" fill="none" stroke="#2b2010" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/></svg></div>
    <button class="btn ghost" id="more">Another clue  (\u2212 points)</button>
    <div class="opts" id="opts">${opts.map(o=>`<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
    <div class="toastmsg" id="msg"></div><div id="after"></div>`);
    wireClose();theme('case');$('#score').textContent=total;
    const cl=$('#cl');
    const addClue=()=>{const d=document.createElement('div');d.className='clue';d.innerHTML=`<small>CLUE ${shown}</small>${esc(c.c[shown-1])}`;cl.appendChild(d);$('#pts').textContent='Worth '+pts();$('#more').disabled=shown>=c.c.length;sfx.tap()};
    cl.innerHTML=`<div class="clue"><small>CLUE 1</small>${esc(c.c[0])}</div>`;$('#pts').textContent='Worth '+pts();
    $('#more').onclick=()=>{if(!live||shown>=c.c.length)return;shown++;pen++;addClue();$('#more').textContent=shown>=c.c.length?'No more clues':'Another clue  (\u2212 points)'};
    $('#hint').onclick=()=>{if(!live||shown>=c.c.length)return;if(!useHint())return;shown++;addClue()};
    document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      if(!live)return;const o=b.dataset.o;
      if(o===c.a){live=false;const p=pts();total+=p;$('#score').textContent=total;b.classList.add('yes');floaty('+'+p,b);sfx.rare();World.burst(40);fin(true,p)}
      else{wrong++;b.classList.add('no');sfx.bad();$('#pts').textContent='Worth '+pts();$('#msg').textContent=wrong>=2?'':'Not quite. Think again.';
        if(wrong>=2){live=false;document.querySelectorAll('.opt').forEach(x=>{if(x.dataset.o===c.a)x.classList.add('yes')});fin(false,0)}}
    });
    function fin(ok,p){
      caseOk[i]=ok;solvedList.push(c);$('#more').style.display='none';
      const A=$('#after');A.innerHTML=`<div class="explain" style="animation:rise .4s both"><b>${ok?'Case closed: '+esc(c.a):'The answer was '+esc(c.a)}</b>${ok?`You earned ${p} points.`:'The file is closed. Read it and you\u2019ll spot it next time.'}</div><div class="reads" style="margin-top:10px">${readLink(c.r,c.a+' — '+c.r)}</div><button class="btn" id="nxt" style="margin-top:12px;width:100%">${i+1>=cs.length?'See results':'Next case'}</button>`;
      $('#nxt').onclick=()=>{sfx.tap();i++;next()};sheet.scrollTo({top:sheet.scrollHeight,behavior:'smooth'});
    }
  }
  function end(){
    results({id:'case',title:'The Lamplighter',kicker:total>=360?'Master detective':total>=200?'Sharp eye':'Keep investigating',score:total,sub:`${cs.length} cases`,xp:Math.round(total*.15),
     reads:solvedList.slice(0,4).map(c=>[c.r,c.a+' — '+c.r]),shareName:'Passage Detective',again:gCase});
  }
  next();
}

/* ---------- hub wiring ---------- */
const ICON={
 scroll:'<svg viewBox="0 0 24 24"><path d="M12 3c1 3-2 4-2 7a2 2 0 004 0c0-.8-.3-1.5-.7-2 2.2.8 3.7 2.8 3.7 5a5 5 0 01-10 0c0-4 4-6 5-10z"/></svg>',
 rare:'<svg viewBox="0 0 24 24"><path d="M4 21h16M6 21v-8h12v8M4 13h16M8 13V8l4-4 4 4v5M12 15v3"/></svg>',
 links:'<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1"/></svg>',
 heresy:'<svg viewBox="0 0 24 24"><path d="M8 21l1-13h6l1 13M7 8h10M9 8V5h6v3M12 2v3M10 14h4"/></svg>',
 case:'<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/></svg>'
,tent:'<svg viewBox="0 0 24 24"><path d="M3 20L12 4l9 16zM12 4v16M9 20l3-6 3 6"/></svg>'
};
const LABEL={scroll:'Fire',tent:'Stories',rare:'Climb',links:'Links',heresy:'Heresy',case:'Detective'};
const TAG={scroll:'Today\u2019s verse and daily checklist.',tent:'The story of the day, and a library of 194.',pond:'Take a quiet moment. Selah.',meadow:'One sheep is lost today. Find it.',rare:'Climb higher with every rare answer.',links:'Find the four hidden groups.',heresy:'One of these preachers is wrong.',case:'Solve the case from the clues.'};
const GAMES={scroll:gScroll,tent:gTent,pond:gPond,meadow:gMeadow,rare:gRare,links:gLinks,heresy:gHeresy,case:gCase};
const dock=$('#dock');
World.PLACES.filter(p=>!p.minor).forEach(p=>{
  const b=document.createElement('button');b.className='dk';b.dataset.id=p.id;b.innerHTML=ICON[p.id]+'<span>'+LABEL[p.id]+'</span>';
  b.onclick=()=>{sfx.tap();World.walkTo(p.id,true)};dock.appendChild(b);
});
World.onNear(p=>{
  document.querySelectorAll('.dk').forEach(b=>b.classList.toggle('on',!!p&&b.dataset.id===p.id));
  const bub=$('#prompt');
  if(p&&!scr.classList.contains('open'))showPrompt(p.id);else bub.classList.remove('show');
});
World.onArrive(id=>{if(!scr.classList.contains('open'))GAMES[id]()});
$('#pGo').onclick=()=>{const id=$('#prompt').dataset.id;if(id){sfx.tap();GAMES[id]()}};
$('#menu').onclick=()=>{sfx.tap();gMenu()};applyLow();
$('#mute').onclick=()=>{S.mute=!S.mute;AFX.mute(S.mute);save();hud();if(!S.mute)sfx.good()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&scr.classList.contains('open'))closeScreen()});
document.body.classList.remove('started');
window.__nolabel=true;window.__cam={get x(){return 1050+Math.sin(performance.now()/7000)*36},get y(){return 1302-(innerWidth/innerHeight>1.2?30:0)+Math.cos(performance.now()/9000)*10},get z(){return innerWidth/innerHeight>1.2?Math.max(1.2,Math.min(1.8,innerHeight/540)):Math.max(1.1,Math.min(1.6,innerWidth/250))}};
$('#start').onclick=()=>{
  document.body.classList.add('started');window.__cam=null;window.__nolabel=false;
  try{tone(1,.01,'sine',.0001)}catch(e){}
  sfx.win();window.__started=1;if(!S.tour&&!window.__challenge)setTimeout(gTour,1800);try{AFX.amb(true)}catch(e){}$('#splash').classList.add('gone');World.burst(60,innerWidth/2,innerHeight*.3);
  if(window.__challenge){setTimeout(()=>{window.__challenge();window.__challenge=null},1400)}else setTimeout(()=>{if(!scr.classList.contains('open'))toast(readToday()?'Welcome back, pilgrim':'Use the stick to explore, or tap a place')},1500);
};
const chm=/#c=(\d+)(?:&b=(\d+))?/.exec(location.hash||'');
if(chm)window.__challenge=()=>{const sd=+chm[1];climbStart(seededPick(RPOOL,ROUNDS,sd),false,sd,chm[2]?+chm[2]:0)};
hud();
World.setSheep(sheepSpot(),!!(S.sheep&&S.sheep[dkey()]));World.onFind(onSheepFound);
window.__SX={S,dkey,streak,addXP,save,toast,sfx,show,head,esc,closeScreen,wireClose,copyText,$};
window.__selah={S,gMenu,gAbout,gSave,gTour,gReport,gBoard,gTent,gPond,gMeadow,vIndex,gStory,gLibrary,gCodex,gScroll,gRare,gLinks,gHeresy,gCase,matchRare,RPOOL};
})();
