/* Journey: daily quests, streak rewards, badges, backup & restore (loads after game.js) */
(function(){
const {S,dkey,streak,addXP,save,toast,sfx,show,head,esc,closeScreen,wireClose,copyText,$}=window.__SX;
const T=s=>(window.I18N&&I18N.tr?I18N.tr(s):s);
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h>>>0};
const prng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* ---- daily quests ---- */
const QUESTS={
  verse:{t:'Solve today\u2019s verse at the Campfire',w:'scroll',easy:1},
  story:{t:'Read a Bible story in the Story Tent',w:'tent',easy:1},
  pond:{t:'Take a quiet moment at Still Waters',w:'pond',easy:1},
  'play:rare':{t:'Finish a climb on the Mountain',w:'rare'},
  'play:links':{t:'Cross the Bridge',w:'links'},
  'play:heresy':{t:'Spot the heresy at the Watchtower',w:'heresy'},
  'play:case':{t:'Solve a case with the Lamplighter',w:'case'},
  sheep:{t:'Find the lost sheep',w:'meadow'}
};
const EASY=Object.keys(QUESTS).filter(k=>QUESTS[k].easy),HARD=Object.keys(QUESTS).filter(k=>!QUESTS[k].easy);
function today(){
  const d=dkey();
  if(!S.q||S.q.d!==d){
    const r=prng(hash('selah'+d)),pick=(a,ex)=>{const b=a.filter(x=>!ex.includes(x));return b[Math.floor(r()*b.length)]};
    const e=pick(EASY,[]),h1=pick(HARD,[]),h2=pick(HARD,[h1]);
    if(S.q&&S.q.d&&S.q.all)S.qdays=(S.qdays||0)+1;
    S.q={d,ids:[e,h1,h2],done:{},all:0};save();
  }
  return S.q;
}
const QXP=15,QBONUS=30;
function track(kind){
  const q=today();if(!q.ids.includes(kind)||q.done[kind])return;
  q.done[kind]=1;addXP(QXP);let msg=T('Quest done')+': '+T(QUESTS[kind].t)+' +'+QXP+' XP';
  if(q.ids.every(k=>q.done[k])&&!q.all){q.all=1;S.hints=(S.hints||0)+1;addXP(QBONUS);msg=T('All daily quests complete! +30 XP, +1 hint');try{World.burst(70)}catch(e){}}
  save();toast(msg);try{sfx.win()}catch(e){}badges(true);
}
/* ---- streak rewards ---- */
const SREW=[[3,40,'streak3'],[7,100,'streak7'],[14,200,'streak14'],[30,400,'streak30']];
function streakRewards(){
  S.sclaim=S.sclaim||{};const st=streak();let got=0;
  SREW.forEach(([n,xp])=>{if(st>=n&&!S.sclaim[n]){S.sclaim[n]=1;got+=xp}});
  if(got){save();addXP(got);toast(T('Streak reward')+' +'+got+' XP');try{sfx.win();World.burst(60)}catch(e){}}
}
/* ---- badges ---- */
const nk=o=>Object.keys(o||{}).length;
const BADGES=[
 {id:'first',n:'First Steps',d:'Play your first game',ok:()=>S.plays>=1},
 {id:'streak3',n:'Three in a Row',d:'Visit 3 days in a row',ok:()=>streak()>=3},
 {id:'streak7',n:'A Week Together',d:'Keep a 7-day streak',ok:()=>streak()>=7},
 {id:'streak14',n:'Faithful',d:'Keep a 14-day streak',ok:()=>streak()>=14},
 {id:'streak30',n:'Steadfast',d:'Keep a 30-day streak',ok:()=>streak()>=30},
 {id:'verse7',n:'Verse Keeper',d:'Solve 7 daily verses',ok:()=>nk(S.verseDone)>=7},
 {id:'story5',n:'Storyteller',d:'Read 5 Bible stories',ok:()=>nk(S.stories)>=5},
 {id:'sheep5',n:'Good Shepherd',d:'Find the lost sheep 5 times',ok:()=>nk(S.sheep)>=5},
 {id:'climb1k',n:'Mountain Goat',d:'Climb 1,000 m in one run',ok:()=>(S.best&&S.best.rare||0)>=1000},
 {id:'bridge',n:'Bridge Builder',d:'Finish a Daily Bridge',ok:()=>!!(S.best&&S.best.links!=null)},
 {id:'watch',n:'Watchman',d:'Take a turn at the Watchtower',ok:()=>!!(S.best&&S.best.heresy!=null)},
 {id:'detective',n:'Sharp Eye',d:'Solve a case with the Lamplighter',ok:()=>!!(S.best&&S.best.case!=null)},
 {id:'all4',n:'All-Rounder',d:'Play all four games',ok:()=>['rare','links','heresy','case'].every(k=>S.best&&S.best[k]!=null)},
 {id:'quests7',n:'Quest Keeper',d:'Complete all daily quests on 7 days',ok:()=>(S.qdays||0)+(S.q&&S.q.all?1:0)>=7},
 {id:'board',n:'Part of the Fellowship',d:'Join the community board',ok:()=>!!S.nick}
];
function badges(announce){
  S.badges=S.badges||{};let n=0;
  BADGES.forEach(b=>{if(!S.badges[b.id]&&b.ok()){S.badges[b.id]=dkey();n++;if(announce){toast(T('Badge unlocked')+': '+T(b.n));try{sfx.win()}catch(e){}}}});
  if(n)save();return n;
}
/* ---- journey screen ---- */
function bar(a,b){return `<div class="jbar"><i style="width:${Math.min(100,Math.round(a/b*100))}%"></i></div>`}
function gJourney(){
  const q=today(),dn=q.ids.filter(k=>q.done[k]).length,st=streak(),nx=SREW.find(r=>st<r[0]);
  const have=nk(S.badges);
  show(`${head('Journey')}
  <div class="card" style="animation:rise .4s both"><div class="kicker">Today\u2019s quests</div>
   ${q.ids.map(k=>`<div class="jq ${q.done[k]?'on':''}"><span class="jc">${q.done[k]?'\u2713':''}</span><span class="jt">${esc(T(QUESTS[k].t))}</span><button class="btn sm ghost" data-go="${QUESTS[k].w}">${q.done[k]?T('Done'):T('Go')}</button></div>`).join('')}
   <div class="small" style="margin-top:10px">${dn}/3 \u00b7 +${QXP} XP ${T('each')} \u00b7 ${T('bonus')} +${QBONUS} XP ${T('and 1 hint for all three')}</div>${bar(dn,3)}</div>
  <div class="card"><div class="kicker">Streak</div>
   <div class="stat"><span>Current streak</span><b>${st} ${T(st===1?'day':'days')}</b></div>
   ${nx?`<div class="small" style="margin-top:8px">${T('Next reward')}: ${nx[0]} ${T('days')} \u00b7 +${nx[1]} XP</div>${bar(st,nx[0])}`:`<div class="small" style="margin-top:8px">${T('Every streak reward earned. Well done.')}</div>`}</div>
  <div class="card"><div class="kicker">Badges \u00b7 ${have}/${BADGES.length}</div>
   <div class="jgrid">${BADGES.map(b=>`<div class="jb ${S.badges&&S.badges[b.id]?'on':''}" title="${esc(T(b.d))}"><span class="ji">${S.badges&&S.badges[b.id]?'\u2605':'\u00b7'}</span><b>${esc(T(b.n))}</b><small>${esc(T(b.d))}</small></div>`).join('')}</div></div>`);
  wireClose();
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(q.done[QUESTS_BY_W[b.dataset.go]])return;try{sfx.tap()}catch(e){}closeScreen();setTimeout(()=>World.walkTo(b.dataset.go,false),250)});
}
const QUESTS_BY_W={};Object.keys(QUESTS).forEach(k=>QUESTS_BY_W[QUESTS[k].w]=k);
/* ---- backup & restore ---- */
const sum=s=>hash(s).toString(36);
function pack(){const data=JSON.stringify(S);return JSON.stringify({app:'selah',v:2,saved:new Date().toISOString(),sum:sum(data),data:JSON.parse(data)})}
function parseBackup(txt){
  txt=String(txt).trim();
  if(/^SELAH1\./.test(txt)){const o=JSON.parse(decodeURIComponent(escape(atob(txt.replace(/^SELAH1\./,'')))));return {data:o,saved:null,legacy:true}}
  const b=JSON.parse(txt);if(!b||b.app!=='selah'||!b.data||typeof b.data.xp!=='number')throw 0;
  if(b.sum&&b.sum!==sum(JSON.stringify(b.data)))throw 1;return {data:b.data,saved:b.saved};
}
function applyBackup(o){
  try{localStorage.setItem('selah.undo',JSON.stringify(S))}catch(e){}
  Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,o);save();toast(T('Restored'));setTimeout(()=>location.reload(),600);
}
function backup(){
  const code=(()=>{try{return 'SELAH1.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){return ''}})();
  let undo=null;try{undo=localStorage.getItem('selah.undo')}catch(e){}
  show(`${head('Backup & restore')}
  <div class="card" style="animation:rise .4s both"><div class="kicker">Back up</div>
   <p class="small">Your progress lives only in this browser. Save a backup file and keep it somewhere safe. It holds your XP, streak, badges and settings. It contains no passwords.</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="bkf">Download backup file</button><button class="btn sm ghost" id="bkc">Copy code instead</button></div></div>
  <div class="card"><div class="kicker">Restore</div>
   <p class="small">Choose a backup file, or paste a code. You will see what it contains before anything changes.</p>
   <input type="file" id="rf" accept=".json,.selah,application/json" style="display:none">
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" id="rfb">Choose backup file</button></div>
   <textarea id="rt" rows="3" placeholder="SELAH1\u2026" style="margin-top:10px"></textarea><button class="btn sm ghost" id="rtb">Check code</button>
   <div id="rv" style="margin-top:12px"></div>
   ${undo?`<div style="margin-top:12px"><button class="btn sm ghost" id="ru">Undo last restore</button></div>`:''}</div>`);
  wireClose();
  $('#bkf').onclick=()=>{try{const blob=new Blob([pack()],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='selah-backup-'+dkey()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast(T('Backup saved'))}catch(e){toast(T('Could not save the file. Use the code instead.'))}};
  $('#bkc').onclick=async()=>{const ok=await copyText(code);toast(ok?T('Copied'):T('Select the code and copy it'));if(!ok){$('#rt').value=code;$('#rt').select()}};
  const review=txt=>{try{const b=parseBackup(txt);const d=b.data,box=$('#rv');
    box.innerHTML=`<div class="card" style="margin:0"><div class="kicker">${T('Found')}</div><div class="stat"><span>XP</span><b>${d.xp|0}</b></div><div class="stat"><span>${T('Games played')}</span><b>${d.plays|0}</b></div>${b.saved?`<div class="stat"><span>${T('Saved')}</span><b>${esc(String(b.saved).slice(0,10))}</b></div>`:''}<p class="small" style="margin:10px 0">${T('This replaces the progress on this phone. You can undo it afterwards.')}</p><button class="btn sm" id="rgo">${T('Restore this')}</button></div>`;
    $('#rgo').onclick=()=>applyBackup(d)}catch(e){$('#rv').innerHTML=`<p class="small" style="color:#f0a090">${T(e===1?'This file looks damaged.':'That does not look like a Selah backup.')}</p>`}};
  $('#rfb').onclick=()=>$('#rf').click();
  $('#rf').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>2e6){$('#rv').innerHTML=`<p class="small">${T('That file is too large.')}</p>`;return}const r=new FileReader();r.onload=()=>review(r.result);r.readAsText(f)};
  $('#rtb').onclick=()=>review($('#rt').value);
  if(undo)$('#ru').onclick=()=>{try{const o=JSON.parse(undo);localStorage.removeItem('selah.undo');Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,o);save();toast(T('Restored'));setTimeout(()=>location.reload(),600)}catch(e){toast(T('Nothing to undo'))}};
}
window.JOURNEY={track,badges,streakRewards,open:gJourney,backup,quests:today,BADGES};
streakRewards();badges(false);today();
})();
