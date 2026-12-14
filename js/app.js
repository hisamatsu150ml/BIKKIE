{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=k=>{const [y,m,d]=String(k).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const addD=(k,n)=>{const d=pd(k);d.setDate(d.getDate()+n);return dkey(d)};
const diffD=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const today=()=>dkey(new Date());
const nowT=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const WD='日月火水木金土';
const fmtD=k=>{const d=pd(k);return (d.getMonth()+1)+'月'+d.getDate()+'日('+WD[d.getDay()]+')'};
const md=k=>{const d=pd(k);return (d.getMonth()+1)+'/'+d.getDate()};
const MAX=50;
const TI=Object.fromEntries(["meal", "snack", "pee", "poop", "weight", "brush", "cond", "note"].map(k=>[k,`<img class="svgi" src="img/rec/${k}.svg" alt="">`]));


const T={
  meal:{n:'ごはん',c:'var(--meal)',h:'#ff7a1a'},
  snack:{n:'おやつ',c:'var(--snack)',h:'#e3a86b'},
  pee:{n:'おしっこ',c:'var(--pee)',h:'#e3b316'},
  poop:{n:'うんち',c:'var(--poop)',h:'#8b5a32'},
  weight:{n:'体重',c:'var(--wt)',h:'#2f6df0'},
  brush:{n:'はみがき',c:'#4aa3d8',h:'#4aa3d8'},
  cond:{n:'体調',c:'var(--cond)',h:'#1fa98b'},
  note:{n:'日記',c:'var(--note)',h:'#e2557a'}
};
const EAT=['完食','8割','半分','少し','食べず'];
const AMT=['少なめ','ふつう','多め'];
const PEEC=[['うすい','#f6eaa0'],['ふつう','#ecc842'],['濃い','#c98f12'],['赤っぽい','#c9542e']];
const POOC=[['茶色','#8b5a2b'],['こげ茶','#5a3a1e'],['黄土色','#c49a3a'],['黒っぽい','#222222'],['赤っぽい','#b8342a'],['緑っぽい','#5f7f3a'],['白っぽい','#ddd5c8']];
const HARD=['','水っぽい','やわらかい','理想','かため','かため'];
const hd=e=>Math.min(4,+e.hard||0);
const LV=['','ぐったり','いまいち','ふつう','元気','絶好調'];
const LVC=['','#e0362a','#f0a05a','#cfc5b6','#93bba6','#5c9a7e'];
const SYM=['嘔吐','下痢','せき','くしゃみ','かゆがる','食欲がない','元気がない','足をかばう'];
const BCS=['','やせ','やや細め','理想','ややぽっちゃり','肥満'];
const CAT=['ワクチン','予防薬','健康診断','お手入れ','その他'];
const UNIT={day:'日',week:'週',month:'か月',year:'年',none:'くり返さない'};
const PRESETS={dog:[['混合ワクチン','ワクチン',1,'year'],['狂犬病予防注射','ワクチン',1,'year'],['フィラリア予防薬','予防薬',1,'month'],['ノミ・ダニ予防','予防薬',1,'month'],['健康診断','健康診断',1,'year'],['爪切り','お手入れ',3,'week']],
  cat:[['混合ワクチン（3種）','ワクチン',1,'year'],['ノミ・ダニ予防','予防薬',1,'month'],['健康診断','健康診断',1,'year'],['爪切り','お手入れ',2,'week'],['ブラッシング','お手入れ',1,'week'],['歯みがき','お手入れ',1,'week'],['トイレ砂の全交換','お手入れ',1,'month']],
  other:[['体重チェック','健康診断',1,'week'],['お部屋・ケージの掃除','お手入れ',1,'week'],['健康診断','健康診断',1,'year']]};
const PRESET=PRESETS.dog;
const SPN={dog:'犬',cat:'猫',other:'その他'};
const offTasks=(pid,sp)=>{const mine=PRESETS[sp].map(x=>x[0]);const others=Object.values(PRESETS).flat().map(x=>x[0]).filter(n=>!mine.includes(n));return tasksOf(pid).filter(t=>others.includes(t.name))};
const swapLabel=(pid,sp)=>{const off=offTasks(pid,sp).map(t=>t.name);return 'ケア予定を'+SPN[sp]+'用に入れかえる'+(off.length?'（'+off.join('・')+'を外して、'+SPN[sp]+'用の予定を追加）':'（'+SPN[sp]+'用の予定を追加）')};
const presetLabel=sp=>'よく使うケア予定（'+PRESETS[sp].map(x=>x[0]).join('・')+'）を追加する';

const S={f:{sp:[],size:[],sex:[],pref:[]},mode:'local',loading:false,demo:false,pets:{},ent:{},sum:{},tasks:{},presets:{},cur:null,tab:'today',day:today(),mon:today().slice(0,7),rng:90,q:''};
let chipFor=null,db=null,base='',entUnsub=null,entFor=null,dbTasks={},dbPresets={},obs=[];
const LS='wanko-techo-v1',PREF='wanko-techo-pref';

/* ---------- storage ---------- */
function loadLocal(){try{return JSON.parse(localStorage.getItem(LS)||'null')}catch(e){return null}}
function saveLocal(){if(S.mode!=='local'||S.demo)return;try{localStorage.setItem(LS,JSON.stringify({pets:S.pets,ent:S.ent,sum:S.sum,tasks:S.tasks,presets:S.presets}))}catch(e){}}
function savePref(){try{localStorage.setItem(PREF,JSON.stringify({cur:S.cur,tab:S.tab,f:S.f}))}catch(e){}}
const FG=[['sp','種類',[['dog','犬'],['cat','猫']]],['size','サイズ',[['超小型','超小型'],['小型','小型'],['中型','中型'],['大型','大型']]],['sex','性別',[['オス','オス'],['メス','メス']]],['pref','出身地',[]]];
const PREFS=['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const fOn=()=>FG.some(([k])=>S.f[k].length);
const petPass=p=>(!S.f.sp.length||S.f.sp.includes(spOf(p)))&&(!S.f.size.length||(spOf(p)==='dog'&&S.f.size.includes(p.size)))&&(!S.f.sex.length||S.f.sex.includes(p.sex))&&(!S.f.pref.length||S.f.pref.includes(p.pref));
const fLabel=()=>FG.flatMap(([k,,o])=>k==='pref'?S.f.pref:o.filter(x=>S.f[k].includes(x[0])).map(x=>x[1])).join('・');
const grpOf=p=>{const sp=spOf(p);return sp==='dog'?(p.size?'犬・'+p.size:'犬（サイズ未設定）'):sp==='cat'?'猫':'その他'};
const GORD=['犬・超小型','犬・小型','犬・中型','犬・大型','犬（サイズ未設定）','猫','その他'];
function renderFilter(n,total){const b=$('#fltbtn');b.classList.toggle('on',fOn());b.textContent=fOn()?n+'匹｜'+fLabel():'絞り込み';b.title=fOn()?'絞り込み：'+fLabel():'絞り込み';
  const pn=$('#fpanel');if(pn.hidden)return;
  const prefUsed=PREFS.filter(x=>Object.values(S.pets).some(p=>p.pref===x)||S.f.pref.includes(x));
  pn.innerHTML=`<div>${FG.map(([k,lab,o])=>k==='pref'?`<div class="fg"><b>${lab}</b>${prefUsed.length?`<select id="fpref" aria-label="出身地でしぼりこむ"><option value="">すべて</option>${prefUsed.map(x=>`<option${S.f.pref.includes(x)?' selected':''}>${esc(x)}</option>`).join('')}</select>`:'<span class="hint" style="margin:0">プロフィールで出身地を登録すると選べます</span>'}</div>`:`<div class="fg"><b>${lab}</b>${o.map(([v,l])=>`<button type="button" data-a="fset" data-g="${k}" data-v="${esc(v)}" aria-pressed="${S.f[k].includes(v)}">${l}</button>`).join('')}</div>`).join('')}<div class="fft"><span>${total}匹中 ${n}匹を表示${S.f.size.length?'（サイズは犬だけに設定できます）':''}</span>${fOn()?'<button type="button" data-a="fclr">すべて解除</button>':''}</div></div>`}
/* ----- months & daily stats (live detail: this month + last month; older: monthly summary, kept 25 years) ----- */
const addM=(m,n)=>{const d=pd(m+'-01');d.setMonth(d.getMonth()+n);return dkey(d).slice(0,7)};
const curM=()=>today().slice(0,7),prevM=()=>addM(curM(),-1),liveM=()=>addM(curM(),-2),isLiveDone=m=>m>=liveM()&&m<curM(),liveFrom=()=>liveM()+'-01',keepFrom=()=>addM(curM(),-299);
let VER=0,DS={k:'',m:null};
function statOf(L){
  const s={ty:[],wn:0,lv:0,mg:0,mc:0,sg:0,sk:0,pe:0,po:0,hd:[],kg:0},ts=new Set();
  L.slice().sort((a,b)=>(a.time||'')<(b.time||'')?-1:1).forEach(e=>{
    ts.add(e.type==='meal'&&e.kind==='おやつ'?'snack':e.type);if(isWarn(e))s.wn=1;
    if(e.type==='meal'){if(e.kind==='おやつ')s.sg+=+e.g||0;else{s.mg+=+e.g||0;s.mc++}}
    else if(isSn(e)){s.sg+=+e.g||0;if(+e.kc>0)s.sk=rd1(s.sk+ +e.kc)}
    else if(e.type==='pee')s.pe++;
    else if(e.type==='poop'){s.po++;if(+e.hard)s.hd.push(Math.min(4,+e.hard))}
    else if(e.type==='cond'){if(+e.lv)s.lv=+e.lv}
    else if(e.type==='weight'&&+e.kg>0)s.kg=+e.kg});
  s.ty=Object.keys(T).filter(t=>ts.has(t));return s}
function buildSum(pid,m,L,old){
  const by={};L.forEach(e=>{(by[e.date]=by[e.date]||[]).push(e)});
  const days={...(old&&old.days||{})};for(const d in by)days[d.slice(8)]=statOf(by[d]);
  let notes=(old&&old.notes||[]).filter(n=>!by[n[0]]).concat(L.filter(e=>e.type==='note'||e.memo).map(e=>[e.date,e.time||'',e.type,String(e.memo||'').slice(0,400)]));
  notes.sort((a,b)=>(a[0]+a[1])<(b[0]+b[1])?-1:1);notes=notes.slice(-150);
  return {id:'s_'+m,pet:pid,month:m,days,notes,v:1}}
const sumsOf=pid=>Object.values(S.sum).filter(s=>s.pet===pid);
const sumKey=(pid,m)=>pid+'|'+m;
function dayStats(pid){
  const k=pid+'|'+VER;if(DS.k===k)return DS.m;const m={},cm=curM();
  sumsOf(pid).forEach(s=>{if(s.month>=cm)return;for(const dd in s.days)m[s.month+'-'+dd]=s.days[dd]});
  const by={};entsOf(pid).forEach(e=>{(by[e.date]=by[e.date]||[]).push(e)});for(const d in by)m[d]=statOf(by[d]);
  DS={k,m};return m}

/* ----- storage ----- */
const petCol=(pid,c)=>db.collection(base+'pets/'+pid+'/'+c);
async function put(col,o){
  if(col==='ent')return putEnt(o);
  S[col][o.id]=o;if(col==='tasks')dbTasks[o.id]=o;if(col==='presets')dbPresets[o.id]=o;render();if(S.demo)return;
  if(S.mode==='db'){try{await db.collection(base+col).doc(o.id).set(o)}catch(e){saveErr(e)}}else saveLocal()}
async function del(col,id){
  if(col==='ent')return delEnt(id);
  delete S[col][id];if(col==='tasks')delete dbTasks[id];if(col==='presets')delete dbPresets[id];render();if(S.demo)return;
  if(S.mode==='db'){try{await db.collection(base+col).doc(id).delete()}catch(e){toast('削除できませんでした')}}else saveLocal()}
function saveErr(e){toast(e&&e.code==='quota_exceeded'?'保存できる量がいっぱいです。使わなくなった子を削除してください':'保存できませんでした。通信を確認してください')}
function dayDoc(pid,date){return {id:date,pet:pid,date,month:date.slice(0,7),items:entsOf(pid).filter(e=>e.date===date).sort((a,b)=>(a.time||'')<(b.time||'')?-1:1)}}
async function saveDays(pid,dates){
  if(S.demo)return;if(S.mode!=='db'){saveLocal();return}
  for(const d of new Set(dates.filter(Boolean))){const doc=dayDoc(pid,d);
    try{if(doc.items.length)await petCol(pid,'day').doc(d).set(doc);else await petCol(pid,'day').doc(d).delete()}catch(e){saveErr(e)}}}
async function putEnt(o){const old=S.ent[o.id];S.ent[o.id]=o;render();const ds=[o.date,old&&old.date!==o.date?old.date:''];await saveDays(o.pet,ds);refreshPrev(o.pet,ds)}
async function delEnt(id){const e=S.ent[id];if(!e)return;delete S.ent[id];render();await saveDays(e.pet,[e.date]);refreshPrev(e.pet,[e.date])}
function refreshPrev(pid,dates){const ds=dates.filter(d=>d&&isLiveDone(d.slice(0,7)));
  new Set(ds.map(d=>d.slice(0,7))).forEach(m=>{const E=entsOf(pid),doc=buildSum(pid,m,E.filter(e=>e.date.slice(0,7)===m),S.sum[sumKey(pid,m)]);
    ds.filter(d=>d.slice(0,7)===m&&!E.some(e=>e.date===d)).forEach(d=>{delete doc.days[d.slice(8)];doc.notes=doc.notes.filter(n=>n[0]!==d)});putSum(doc)})}
async function putSum(doc){const k=sumKey(doc.pet,doc.month),old=S.sum[k];if(old&&sameDoc(old,doc))return;S.sum[k]=doc;
  if(S.demo)return;if(S.mode==='db'){try{await petCol(doc.pet,'sum').doc(doc.id).set(doc)}catch(e){saveErr(e)}}else saveLocal()}
/* fold finished months into summaries; keep detail for this month and the 2 months before; drop summaries older than 25 years */
const canon=v=>Array.isArray(v)?'['+v.map(canon).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v===undefined?null:v);
const sameDoc=(a,b)=>{const c=x=>{const{u,pet,...r}=x||{};return canon(r)};return c(a)===c(b)};
function archivePlan(pid){
  const lm=liveM(),cut=keepFrom(),byM={};
  entsOf(pid).forEach(e=>{const m=e.date.slice(0,7);if(m<lm)(byM[m]=byM[m]||[]).push(e)});
  const sums=[],ids=[],dates=new Set();
  for(const m in byM){if(m>=cut)sums.push(buildSum(pid,m,byM[m],S.sum[sumKey(pid,m)]));byM[m].forEach(e=>{ids.push(e.id);dates.add(e.date)})}
  for(let m=lm;m<curM();m=addM(m,1)){const pl=entsOf(pid).filter(e=>e.date.slice(0,7)===m);
    if(pl.length){const o=S.sum[sumKey(pid,m)],d=buildSum(pid,m,pl,o||null);if(!o||!sameDoc(o,d))sums.push(d)}}
  const pf=pdfFrom();sums.forEach(d=>{if(d.month<pf)d.notes=[]});
  sumsOf(pid).filter(x=>x.month>=cut&&x.month<pf&&(x.notes||[]).length&&!sums.some(d=>d.month===x.month)).forEach(x=>sums.push({...x,notes:[]}));
  const prune=sumsOf(pid).filter(s=>s.month<cut).map(s=>s.month);
  return {sums,ids,dates:[...dates],prune}}
async function applyArchive(pid){
  const P=archivePlan(pid);if(!P.sums.length&&!P.ids.length&&!P.prune.length)return;
  P.sums.forEach(d=>S.sum[sumKey(pid,d.month)]=d);P.ids.forEach(id=>delete S.ent[id]);P.prune.forEach(m=>delete S.sum[sumKey(pid,m)]);
  if(S.demo)return;if(S.mode!=='db'){saveLocal();return}
  try{for(const d of P.sums)await petCol(pid,'sum').doc(d.id).set(d);
    for(const dt of P.dates)await petCol(pid,'day').doc(dt).delete();
    for(const m of P.prune)await petCol(pid,'sum').doc('s_'+m).delete()}catch(e){saveErr(e)}}
async function delPetData(pid){
  const dates=[...new Set(entsOf(pid).map(e=>e.date))],ms=sumsOf(pid).map(s=>s.month);
  entsOf(pid).forEach(e=>delete S.ent[e.id]);ms.forEach(m=>delete S.sum[sumKey(pid,m)]);
  if(S.demo)return;if(S.mode!=='db'){saveLocal();return}
  try{const pg=r=>r.purge?r.purge():r.delete();const all=async c=>{const s=await petCol(pid,c).get();return s.docs.map(x=>x.id)};
    const D=new Set([...dates,...await all('day').catch(()=>[])]),Ms=new Set([...ms.map(m=>'s_'+m),...await all('sum').catch(()=>[])]);
    for(const d of D)await pg(petCol(pid,'day').doc(d));for(const m of Ms)await pg(petCol(pid,'sum').doc(m))}catch(e){}}

async function connect(){
  try{
    if(!window.claude||!window.claude.use)return;
    const d=await window.claude.use('db');if(!d)return;
    const u=await window.claude.use('user');if(!u)return;
    const id=await u.id();if(!id)return;
    db=syncDb(d,id);base='data/users/'+id+'/lists/';
    const local=S.demo?null:{pets:{...S.pets},ent:{...S.ent},sum:{...S.sum},tasks:{...S.tasks},presets:{...S.presets}};
    S.mode='db';S.loading=true;render();
    const tm=setTimeout(()=>{if(S.loading){S.loading=false;render()}},10000);
    db.collection(base+'tasks').onSnapshot(snap=>{
      if(snap.metadata&&snap.metadata.fromCache&&!snap.docs.length)return;
      dbTasks={};snap.docs.forEach(x=>{const v=x.data();if(v&&v.id)dbTasks[v.id]={...v}});
      if(!S.demo){S.tasks={...dbTasks};render()}
    },()=>{});
    db.collection(base+'presets').onSnapshot(snap=>{
      if(snap.metadata&&snap.metadata.fromCache&&!snap.docs.length)return;
      dbPresets={};snap.docs.forEach(x=>{const v=x.data();if(v&&v.id)dbPresets[v.id]={...v}});
      if(!S.demo){S.presets={...dbPresets}}
    },()=>{});
    db.collection(base+'pets').onSnapshot(snap=>{
      const docs=snap.docs.map(x=>x.data()).filter(v=>v&&v.id);
      if(!docs.length&&snap.metadata&&snap.metadata.fromCache)return;
      clearTimeout(tm);S.loading=false;
      if(docs.length){
        if(S.demo){S.demo=false;S.ent={};S.sum={}}
        S.pets={};docs.forEach(p=>S.pets[p.id]={...p});S.tasks={...dbTasks};S.presets={...dbPresets};
      }else if(local&&Object.keys(local.pets).length){
        S.demo=false;Object.assign(S,local);migrate(local);
      }else if(!S.demo){demo()}
      if(!S.pets[S.cur])S.cur=firstPet();
      subEnt();render();
    },()=>{clearTimeout(tm);S.loading=false;toast('記録を読み込めませんでした');render()});
    migrateOld();
  }catch(e){}
}
/* one-time move of the earlier one-document-per-record format into day documents */
async function migrateOld(){
  try{
    const snap=await db.collection(base+'ent').get();
    const docs=snap.docs.map(x=>x.data()).filter(v=>v&&v.id&&v.pet&&v.date);if(!docs.length)return;
    const by={};docs.forEach(e=>{const k=e.pet+'|'+e.date;(by[k]=by[k]||[]).push({...e})});
    for(const k in by){const [pid,date]=k.split('|');const ref=petCol(pid,'day').doc(date);const ex=await ref.get();
      const cur=ex.exists&&Array.isArray((ex.data()||{}).items)?ex.data().items:[];const ids=new Set(cur.map(x=>x.id));
      const items=cur.concat(by[k].filter(x=>!ids.has(x.id))).sort((a,b)=>(a.time||'')<(b.time||'')?-1:1);
      await ref.set({id:date,pet:pid,date,month:date.slice(0,7),items})}
    for(const e of docs)await db.collection(base+'ent').doc(e.id).delete();
    entFor=null;subEnt();toast('記録を新しい保存形式に移しました');
  }catch(e){}
}
async function migrate(L){
  try{
    for(const c of ['pets','tasks','presets'])for(const o of Object.values(L[c]||{}))await db.collection(base+c).doc(o.id).set(o);
    for(const pid of Object.keys(L.pets||{})){
      const dates=[...new Set(Object.values(L.ent||{}).filter(e=>e.pet===pid).map(e=>e.date))];await saveDays(pid,dates);
      for(const s of Object.values(L.sum||{}).filter(s=>s.pet===pid))await petCol(pid,'sum').doc(s.id).set(s)}
    toast('この端末の記録をアカウントに移しました');
  }catch(e){}
}
let sumUnsub=null;
function subEnt(){
  if(S.mode!=='db'||S.demo||!S.cur||entFor===S.cur)return;
  try{
    if(entUnsub)entUnsub();if(sumUnsub)sumUnsub();
    const pid=S.cur;entFor=pid;let gotS=false,gotD=false,busy=false;
    const tryArch=async()=>{if(!gotS||!gotD||busy)return;const P=archivePlan(pid);if(!P.sums.length&&!P.ids.length&&!P.prune.length)return;busy=true;await applyArchive(pid);busy=false;render()};
    sumUnsub=petCol(pid,'sum').onSnapshot(snap=>{
      if(snap.metadata&&snap.metadata.fromCache&&!snap.docs.length)return;
      for(const k in S.sum)if(S.sum[k].pet===pid)delete S.sum[k];
      snap.docs.forEach(x=>{const v=x.data();if(v&&v.month)S.sum[sumKey(pid,v.month)]={...v,pet:pid}});
      if(!(snap.metadata&&snap.metadata.fromCache))gotS=true;tryArch();render();
    },()=>{gotS=true});
    entUnsub=petCol(pid,'day').onSnapshot(snap=>{
      if(snap.metadata&&snap.metadata.fromCache&&!snap.docs.length)return;
      for(const k in S.ent)if(S.ent[k].pet===pid)delete S.ent[k];
      snap.docs.forEach(x=>{const v=x.data();if(v&&v.date&&Array.isArray(v.items))v.items.forEach(e=>{if(e&&e.id)S.ent[e.id]={...e,pet:pid,date:v.date}})});
      if(!(snap.metadata&&snap.metadata.fromCache))gotD=true;tryArch();render();
    },()=>{gotD=true});
  }catch(e){}
}

/* ---------- sample ---------- */
function demo(){
  S.demo=true;S.pets={};S.ent={};S.sum={};S.tasks={};S.presets={fpd:{id:'fpd',name:'中型・ネルソンズ×HEKA',sp:'dog',food:'ネルソンズ',ft1:'ドライ',g1:85,food2:'HEKA',ft2:'ウェット',g2:40,foodx:'',ftx:'',gx:'',times:'2'}};
  let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
  const tday=today(),now=nowT();
  const P=[
    {id:'d1',icon:'d4',name:'こむぎ',breed:'柴犬',sex:'メス',neuter:'済',birth:'2022-01-02',size:'中型',coat:'レッド（赤）',hair:'ダブルコート',height:38,length:44,chest:52,neck:32,ideal:8.5,bcs:3,chip:'392 1234 5678 901',vet:'さくら動物病院',vettel:'03-5555-0123',food:'ネルソンズ',food2:'HEKA',ft1:'ドライ',ft2:'ウェット',g1:85,g2:40,times:'2',allergy:'鶏肉で少しかゆがる',memo:'雷が苦手。馬肉ジャーキーが大好き。',kg0:7.2,kg1:8.42,g:125,days:1080},
    {id:'d2',icon:'d2',name:'ラテ',breed:'ミニチュア・ダックスフンド',sex:'オス',neuter:'済',birth:'2019-06-18',size:'小型',coat:'クリーム',hair:'ロング',height:22,length:38,chest:40,neck:26,ideal:5.2,bcs:4,chip:'',vet:'さくら動物病院',vettel:'03-5555-0123',food:'ヒルズ サイエンス・ダイエット',allergy:'',memo:'階段の上り下りは抱っこで。',kg0:5.9,kg1:5.62,g:70,days:420}
  ];
  /*EXTRA_PETS*/
  const notes=['初めてドッグランへ。最初はこわごわだったけど、最後は走り回っていた。','トリミングでふわふわに。帰り道ずっと得意げ。','雷の夜。ずっと足元にくっついていた。','新しいロープのおもちゃがお気に入り。','うんちが少しやわらかめ。明日も様子を見る。','散歩で同じ柴犬の子に会ってごあいさつ。','お気に入りの毛布をくわえて運んでいた。'];
  const at=(o)=>{o.id='e'+nid();S.ent[o.id]=o};
  for(const p of P){
    const {kg0,kg1,g,days,tk:_tk,...pet}=p;pet.created=Date.now()+P.indexOf(p);S.pets[p.id]=pet;const N=days||400;
    for(let i=N;i>=0;i-=7){const d=addD(tday,-i);at({pet:p.id,type:'weight',date:d,time:'08:00',kg:+(kg0+(kg1-kg0)*(1-i/N)+(r()-.5)*.12).toFixed(2)})}
    for(let i=N;i>=0;i--){
      const d=addD(tday,-i),ok=t=>i>0||t<=now;
      [['07:'+pad(20+Math.floor(r()*30)),'ごはん'],['18:'+pad(10+Math.floor(r()*40)),'ごはん']].forEach(([t,k])=>{if(ok(t)){const gg=g+Math.round((r()-.5)*10),it=profItems(pet);if(it.length>1){const a=Math.round(gg*.68);it[0].g=a;it[1].g=gg-a}else if(it.length)it[0].g=gg;at({pet:p.id,type:'meal',date:d,time:t,kind:k,items:it.length?it:undefined,food:itemsStr(it)||foodStr(pet),g:gg,eat:r()<.85?'完食':'8割'})}});
      if(r()<.4&&ok('15:00'))at({pet:p.id,type:'snack',date:d,time:'15:00',name:r()<.6?'馬肉ジャーキー':'ボーロ',g:r()<.6?6:3,n:r()<.7?1:2});
      const np=3+Math.floor(r()*3);for(let j=0;j<np;j++){const t=pad(6+Math.floor(j*16/np+r()*2))+':'+pad(Math.floor(r()*60));if(ok(t))at({pet:p.id,type:'pee',date:d,time:t,amt:AMT[r()<.7?1:r()<.5?0:2],col:r()<.85?'ふつう':'うすい'})}
      const nk=r()<.65?2:1;for(let j=0;j<nk;j++){const t=j?'19:'+pad(Math.floor(r()*50)):'07:'+pad(Math.floor(r()*50));const h=r()<.72?3:r()<.5?4:2;if(ok(t))at({pet:p.id,type:'poop',date:d,time:t,amt:'ふつう',col:h===2?'黄土色':'茶色',hard:h,memo:h===2&&r()<.5?'少しゆるめ':''})}
      if(ok('21:00'))at({pet:p.id,type:'cond',date:d,time:'21:00',lv:r()<.6?4:r()<.6?5:3,walk:p.id==='d1'?40+Math.floor(r()*30):20+Math.floor(r()*15),sym:r()<.05?['くしゃみ']:[]});
      if(r()<.12&&ok('21:30'))at({pet:p.id,type:'note',date:d,time:'21:30',memo:notes[Math.floor(r()*notes.length)]});
    }
    const tk=p.tk||(p.id==='d1'?[['混合ワクチン',95],['狂犬病予防注射',131],['フィラリア予防薬',5],['ノミ・ダニ予防',-2],['健康診断',40],['爪切り',2]]:[['混合ワクチン',200],['フィラリア予防薬',5],['狂犬病予防注射',160]]);
    tk.forEach(([n,dd])=>{const pr=Object.values(PRESETS).flat().find(x=>x[0]===n);if(!pr)return;const id='t'+nid();S.tasks[id]={id,pet:p.id,name:n,cat:pr[1],n:pr[2],unit:pr[3],next:addD(tday,dd),memo:'',hist:[]}});
    applyArchive(p.id);
  }
}

/* ---------- derived ---------- */
const firstPet=()=>{const a=petList();return a.length?a[0].id:null};
const petList=()=>Object.values(S.pets).sort((a,b)=>(a.created||0)-(b.created||0));
const entsOf=pid=>Object.values(S.ent).filter(e=>e.pet===pid);
const tasksOf=pid=>Object.values(S.tasks).filter(t=>t.pet===pid).sort((a,b)=>(a.next||'9999')<(b.next||'9999')?-1:1);
function age(b){if(!b)return null;const B=pd(b),N=new Date();let m=(N.getFullYear()-B.getFullYear())*12+N.getMonth()-B.getMonth();if(N.getDate()<B.getDate())m--;if(m<0)return null;const y=Math.floor(m/12),r=m%12;return{t:(y?y+'歳':'')+(r||!y?r+'か月':''),y:m/12}}
const FOOD={
  dog:['手づくりごはん','手づくり＋ドライフード','ロイヤルカナン','ヒルズ サイエンス・ダイエット','ピュリナ ワン','ピュリナ プロプラン','ニュートロ','アイムス','ユーカヌバ','オリジン','アカナ','モグワン','カナガン','このこのごはん','ネルソンズ','HEKA','ファインペッツ','ブッチ','ナウフレッシュ','ナチュラルハーベスト','アーテミス','ソリッドゴールド','ウェルネス','ジウィピーク','ペディグリー','ビタワン','愛犬元気','いぬのしあわせ','ドッグスタンス','ココグルメ','ペトコトフーズ','療法食（動物病院）','その他'],
  cat:['手づくりごはん','手づくり＋ドライフード','ロイヤルカナン','ヒルズ サイエンス・ダイエット','ピュリナ ワン','ピュリナ プロプラン','モンプチ','シーバ','カルカン','ねこ元気','銀のスプーン','ニュートロ','アイムス','ユーカヌバ','オリジン','アカナ','モグニャン','カナガン','ジャガー','ファインペッツ','ナチュラルバランス','ジウィピーク','療法食（動物病院）','その他']};
const foodStr=p=>[[p.food,p.ft1],[p.food2,p.ft2],[p.foodx,p.ftx]].filter(x=>x[0]).map(([n,t])=>n+(t?'（'+t+'）':'')).join('×');
const profItems=p=>[[p.food,p.ft1,p.g1],[p.food2,p.ft2,p.g2],[p.foodx,p.ftx,p.gx]].filter(x=>x[0]).map(([n,t,g])=>({n,t:t||'',g:g??''}));
const itemsStr=it=>(it||[]).filter(x=>x.n).map(x=>x.n+(x.t?'（'+x.t+'）':'')).join('×');
function foodField(sp,f){f=f||{};
  const gi0=(id,val)=>`<label class="g1"><input type="number" inputmode="decimal" min="0" step="1" id="${id}" value="${esc(val??'')}" aria-label="1回の量"><em>g／回</em></label>`;
  const kmap={p_g1:'p_k1',p_g2:'p_k2',p_gx:'p_kx'},kval={p_g1:f.k1,p_g2:f.k2,p_gx:f.kx};
  const gi=(id,val)=>gi0(id,val)+`<label class="kc" data-kc="${kmap[id]}"><input type="number" inputmode="decimal" min="0" step="1" id="${kmap[id]}" value="${esc(kval[id]??'')}" placeholder="例：130" aria-label="100gあたりのカロリー"><em>kcal／100g</em></label>${id==='p_gx'?'':`<span class="ka" data-ka="${kmap[id]}"></span>`}`;
  const times=`<p class="hint" style="margin:0">一覧のメーカー品は、100gあたりのカロリーを自動で出します。手づくり・療法食・その他・一覧にないフードは、「kcal／100g」（パッケージの「100gあたりのエネルギー」など）を入れると、ごはんの適正量を計算します。</p><fieldset><legend>1日のごはんの回数</legend>${seg('times',['1','2','3','4'].map(x=>[x,x+'回']),f.times||'')}</fieldset>`;
  if(!FOOD[sp])return `<div class="r2"><label>いつものフード<input id="p_foodx" value="${esc(f.foodx||[f.food,f.food2].filter(Boolean).join('×'))}" placeholder="メーカー名や商品名"></label><div style="align-self:end">${gi('p_gx',f.gx)}</div></div>${times}`;
  const L=FOOD[sp];
  const sel=(id,val,lab)=>{const a=val&&!L.includes(val)?[val,...L]:L;return `<label>${lab}<select id="${id}"><option value="">${id==='p_food'?'選んでください':'なし'}</option>${a.map(x=>`<option${x===val?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`};
  const ty=(n,val)=>seg(n,FT[sp]||FT.dog,val||'').replace('class="segs"','class="segs ft"');
  const col=(a,b,c)=>`<div style="display:grid;gap:6px">${a}${b}${c}</div>`;
  return `<div class="r2">${col(sel('p_food',f.food,'いつものフード'),ty('ft1',f.ft1),gi('p_g1',f.g1))}${col(sel('p_food2',f.food2,'混ぜているフード'),ty('ft2',f.ft2),gi('p_g2',f.g2))}</div><div class="r2">${col(`<label>一覧にないフード<input id="p_foodx" value="${esc(f.foodx||'')}" placeholder="メーカー名や商品名"></label>`,ty('ftx',f.ftx),gi('p_gx',f.gx))}<span></span></div>${times}`}
const numv=id=>{const v=iv(id);return v===''?'':+v};
const manualK=n=>NOCALC.includes(n);
function syncKcal(){const box=$('#foodbox');if(!box)return;const sp=spOf({icon:rv('icon')});
  [['p_food','ft1','p_k1'],['p_food2','ft2','p_k2']].forEach(([fi,ti,ki])=>{const n=iv(fi),kc=box.querySelector(`[data-kc="${ki}"]`),ka=box.querySelector(`[data-ka="${ki}"]`);if(!kc||!ka)return;
    const man=!n||manualK(n);kc.hidden=!n||!man;ka.hidden=!n||man;if(n&&!man)ka.textContent=`約${kcalDef(n,rv(ti),sp)}kcal／100g（自動）`});}
function watchFood(){const box=$('#foodbox');if(!box||box.dataset.w)return;box.dataset.w='1';syncKcal();box.addEventListener('change',syncKcal);box.addEventListener('click',()=>setTimeout(syncKcal,0));new MutationObserver(()=>syncKcal()).observe(box,{childList:true})}
const readFood=()=>({food:iv('p_food'),ft1:rv('ft1'),g1:numv('p_g1'),k1:manualK(iv('p_food'))?numv('p_k1'):'',food2:iv('p_food2'),ft2:rv('ft2'),g2:numv('p_g2'),k2:manualK(iv('p_food2'))?numv('p_k2'):'',foodx:iv('p_foodx'),ftx:rv('ftx'),gx:numv('p_gx'),kx:numv('p_kx'),times:rv('times')});
const FPMAX=5;
function fpBar(sp){const L=Object.values(S.presets).filter(x=>!x.kind).sort((a,b)=>(a.created||0)-(b.created||0));const mine=L.filter(x=>x.sp===sp);
  return `<div class="fp"><div class="fph"><b>フードのプリセット</b><small>${L.length}/${FPMAX}件</small></div>
  ${mine.length?`<div class="fpl">${mine.map(x=>`<span class="fpc"><button type="button" data-fpa="${esc(x.id)}">${esc(x.name)}</button><button type="button" class="fpx" data-fpd="${esc(x.id)}" aria-label="${esc(x.name)}を削除">×</button></span>`).join('')}</div><p class="hint">押すと、フードの種類・量・回数がまとめて入ります。</p>`:`<p class="hint">${L.length?'この動物用のプリセットはまだありません。':'まだプリセットがありません。'}下のフードを入力して保存すると、ほかの子の登録で使い回せます。</p>`}
  ${L.length<FPMAX?`<div class="fps"><input id="fp_name" placeholder="プリセット名（例：中型・ネルソンズ×HEKA）" aria-label="プリセット名"><button type="button" class="eb" data-fps="1">いまのフードを保存</button></div>`:`<p class="hint">プリセットは${FPMAX}件まで。新しく保存するには、どれかを×で消してください。</p>`}</div>`}

/* ----- おやつのプリセット（犬・猫で別々に10件まで） ----- */
const SNPMAX=10,SNSP={dog:'犬',cat:'猫'},rd1=v=>Math.round(v*10)/10;
const SNK={snack:{t:'おやつ',ex:'例：ささみジャーキー'},gum:{t:'デンタルガム',ex:'例：グリニーズ'}};
const snpOf=(sp,K='snack')=>Object.values(S.presets).filter(x=>x.kind===K&&x.sp===sp).sort((a,b)=>(a.created||0)-(b.created||0));
const snpLab=x=>[x.n?x.n+'個':'',x.g?x.g+'g':'',x.kc?x.kc+'kcal':''].filter(Boolean).join('・');
const snpOpts=(sps,K='snack')=>{const has=sps.some(sp=>snpOf(sp,K).length);return `<option value="">${has?'えらんでください':'まだ登録がありません（下で登録できます）'}</option>`+sps.map(sp=>{const L=snpOf(sp,K);if(!L.length)return '';const o=L.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}${snpLab(x)?'（'+esc(snpLab(x))+'）':''}</option>`).join('');return sps.length>1?`<optgroup label="${SNSP[sp]||''}用">${o}</optgroup>`:o}).join('')};
function snpBar(sp,K='snack'){const L=snpOf(sp,K),N=SNK[K];
  return `<div class="fp"><div class="fph"><b>${SNSP[sp]||''}用のいつもの${N.t}</b><small>${L.length}/${SNPMAX}件</small></div>
  ${L.length?`<div class="fpl">${L.map(x=>`<span class="fpc"><button type="button" data-snpa="${esc(x.id)}">${esc(x.name)}</button><button type="button" class="fpx" data-snpd="${esc(x.id)}" aria-label="${esc(x.name)}を削除">×</button></span>`).join('')}</div><p class="hint">名前を押すと、上の欄に入ります。</p>`:'<p class="hint">まだ登録がありません。</p>'}
  ${L.length<SNPMAX?`<label>${N.t}の名前<input id="snp_nm_${sp}" maxlength="30" placeholder="${N.ex}"></label><div class="r3"><label>個数<input type="number" inputmode="decimal" min="0" step="0.5" id="snp_n_${sp}"></label><label>量（g）<input type="number" inputmode="decimal" min="0" step="0.1" id="snp_g_${sp}"></label><label>カロリー（kcal）<input type="number" inputmode="decimal" min="0" step="0.1" id="snp_k_${sp}"></label></div><button type="button" class="eb" data-snps="${sp}">登録する</button><p class="hint">個数・g・kcalは「1回にあげる分」を入れてください。わからない項目は空でOKです。</p>`:`<p class="hint">${SNPMAX}件まで登録できます。新しく登録するには、どれかを×で消してください。</p>`}</div>`}
function snBox(sps,v,past,bulk,K='snack'){const N=SNK[K];
  return `<label>いつもの${N.t}<select id="f_snp">${snpOpts(sps,K)}</select></label>
  <label>${N.t}の名前<input id="f_sn" value="${esc(v.name??'')}" placeholder="${K==='snack'?'例：ジャーキー、ボーロ、さつまいも':N.ex}"></label>${past.length?`<div class="segs">${past.map(n=>`<button type="button" class="eb" data-sn="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:''}
  <div class="r3"><label>個数<input type="number" inputmode="decimal" min="0" step="0.5" id="f_snn" value="${esc(v.n??'')}"></label><label>量（g）<input type="number" inputmode="decimal" min="0" step="0.1" id="f_sg" value="${esc(v.g??'')}"></label><label>カロリー（kcal）<input type="number" inputmode="decimal" min="0" step="0.1" id="f_skc" value="${esc(v.kc??'')}"></label></div>
  <p class="hint">${bulk?'個数・量・カロリーは1匹あたりです。':''}個数を変えると、量とカロリーも同じ割合で変わります。カロリーを入れたときだけ、ごはんの適正量の判定に入ります。</p>
  <details class="snpm"><summary>いつもの${N.t}を登録・編集</summary><div id="snpbox">${sps.map(sp=>snpBar(sp,K)).join('')}</div></details>`}
function snWire(sps,K='snack'){const N=SNK[K];
  const sv=(id,v)=>{const x=$('#'+id);if(x)x.value=v===''||v==null?'':v},sel=$('#f_snp'),box=$('#snpbox');
  let B=null;const base=()=>{const n=+$('#f_snn').value;B=n>0?{n,g:+$('#f_sg').value||0,kc:+$('#f_skc').value||0}:null};base();
  const apply=id=>{const x=S.presets[id];if(!x)return;sv('f_sn',x.name);sv('f_snn',x.n);sv('f_sg',x.g);sv('f_skc',x.kc);sel.value=id;base()};
  sel.addEventListener('change',()=>{if(sel.value)apply(sel.value)});
  $('#f_snn').addEventListener('input',()=>{const n=+$('#f_snn').value;if(!B||!(n>0))return;if(B.g)sv('f_sg',rd1(B.g*n/B.n));if(B.kc)sv('f_skc',rd1(B.kc*n/B.n))});
  ['f_sg','f_skc'].forEach(id=>$('#'+id).addEventListener('input',base));
  $('#f_sn').addEventListener('input',()=>{sel.value=''});
  document.querySelectorAll('[data-sn]').forEach(b=>b.addEventListener('click',()=>{$('#f_sn').value=b.dataset.sn;sel.value=''}));
  const redraw=()=>{box.innerHTML=sps.map(sp=>snpBar(sp,K)).join('');const v=sel.value;sel.innerHTML=snpOpts(sps,K);sel.value=S.presets[v]?v:''};
  box.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.snpa){apply(b.dataset.snpa);toast('「'+(S.presets[b.dataset.snpa]||{}).name+'」を入れました')}
    else if(b.dataset.snpd){if(!b.dataset.arm){b.dataset.arm='1';b.textContent='削除?';return}const x=S.presets[b.dataset.snpd];del('presets',b.dataset.snpd);redraw();if(x)toast('「'+x.name+'」を削除しました')}
    else if(b.dataset.snps){const sp=b.dataset.snps;if(snpOf(sp,K).length>=SNPMAX){toast('いつもの'+N.t+'は'+SNPMAX+'件までです');return}
      const nm=iv('snp_nm_'+sp).slice(0,30);if(!nm){toast(N.t+'の名前を入れてください');return}
      const num=k=>{const v=parseFloat(iv('snp_'+k+'_'+sp));return v>0?rd1(v):''};
      put('presets',{id:(K==='gum'?'gm':'sn')+nid(),kind:K,sp,name:nm,n:num('n'),g:num('g'),kc:num('k'),created:Date.now()});redraw();toast('「'+nm+'」を登録しました')}});
}
/* おやつのカロリー → ごはんのグラムに換算（カロリーが入っている分だけ） */
const snEq=(sk,F)=>F&&F.ok&&F.gDay&&F.der&&sk>0?sk*F.gDay/F.der:0;

const BREED={
  dog:['雑種（MIX）','トイ・プードル','チワワ','ミニチュア・ダックスフンド','カニンヘン・ダックスフンド','ポメラニアン','柴犬','豆柴','ミニチュア・シュナウザー','ヨークシャー・テリア','シー・ズー','マルチーズ','フレンチ・ブルドッグ','ゴールデン・レトリーバー','ラブラドール・レトリーバー','パピヨン','ウェルシュ・コーギー・ペンブローク','キャバリア・キング・チャールズ・スパニエル','ジャック・ラッセル・テリア','パグ','ボストン・テリア','ビション・フリーゼ','ペキニーズ','ミニチュア・ピンシャー','イタリアン・グレーハウンド','ボーダー・コリー','シェットランド・シープドッグ','日本スピッツ','日本テリア','狆','秋田犬','甲斐犬','紀州犬','四国犬','北海道犬','ビーグル','ウエスト・ハイランド・ホワイト・テリア','ノーフォーク・テリア','ケアーン・テリア','ミニチュア・プードル','スタンダード・プードル','シベリアン・ハスキー','サモエド','バーニーズ・マウンテン・ドッグ','グレート・ピレニーズ','ジャーマン・シェパード','ドーベルマン','ブルドッグ','ボルゾイ','ワイマラナー','その他'],
  cat:['雑種（MIX）','日本猫','スコティッシュ・フォールド','マンチカン','アメリカン・ショートヘア','ブリティッシュ・ショートヘア','ラグドール','ノルウェージャン・フォレスト・キャット','メイン・クーン','ロシアンブルー','ベンガル','シャム','ペルシャ','ヒマラヤン','エキゾチック・ショートヘア','ミヌエット','サイベリアン','ソマリ','アビシニアン','ラガマフィン','シンガプーラ','バーマン','トンキニーズ','スフィンクス','デボン・レックス','セルカーク・レックス','その他']};
function breedField(sp,v){if(!BREED[sp])return `<label>種類<input id="p_breed" value="${esc(v||'')}" placeholder="例：ハムスター、インコ、うさぎ"></label>`;const L=BREED[sp];const a=v&&!L.includes(v)?[v,...L]:L;
  return `<label>種類・品種<select id="p_breed"><option value="">選んでください</option>${a.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`}
const COAT={
  dog:{c:['ホワイト','クリーム','アプリコット','レッド（赤）','フォーン','ゴールド','イエロー','ブラウン（茶）','チョコレート','ブラック','ブラック＆タン','ブラック＆ホワイト','ブラウン＆ホワイト','トライカラー','胡麻','黒胡麻','ブリンドル（虎毛）','セーブル','ブルー（グレー）','シルバー','ブルーマール','レッドマール','ダップル','パーティーカラー','ブレンハイム','ルビー','その他'],
       h:['スムース（短毛）','ショート','ダブルコート','シングルコート','ロング','セミロング','ワイヤー（硬毛）','カーリー（巻き毛）','ウェービー','ヘアレス','その他']},
  cat:{c:['ブラック（黒）','ホワイト（白）','キジトラ','サバトラ','茶トラ','キジ白','サバ白','茶白','黒白（はちわれ）','三毛','サビ','トーティ','グレー（ブルー）','クリーム','シルバータビー','ブラウンタビー','レッドタビー','カラーポイント','シールポイント','ブルーポイント','バイカラー','ハーレクイン','その他'],
       h:['短毛','セミロング','長毛','巻き毛（レックス）','無毛（スフィンクス）','その他']}};
const FT={dog:['ドライ','ウェット'],cat:['ドライ','ウェット']};
function coatField(sp,coat,hair){
  const L=COAT[sp];
  if(!L)return `<label>色・模様<input id="p_coat" value="${esc(coat||'')}"></label><span></span>`;
  const sel=(id,arr,v,lab)=>{const a=v&&!arr.includes(v)?[v,...arr]:arr;return `<label>${lab}<select id="${id}"><option value="">選んでください</option>${a.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`};
  return sel('p_coat',L.c,coat,'毛色')+(L.h.length?sel('p_hair',L.h,hair,'毛並み'):'<span></span>');
}
function human(y,size,sp){if(sp!=='dog'&&sp!=='cat')return null;if(sp==='cat')size='小型';const big=size==='大型',a1=big?12:15,a2=big?19:24,k=big?7:size==='中型'?5:4;if(y<1)return Math.round(y*a1);if(y<2)return Math.round(a1+(y-1)*(a2-a1));return Math.round(a2+(y-2)*k)}
function bday(b){if(!b)return null;const B=pd(b),t=today();let nb=dkey(new Date(pd(t).getFullYear(),B.getMonth(),B.getDate()));if(nb<t)nb=dkey(new Date(pd(t).getFullYear()+1,B.getMonth(),B.getDate()));return{d:diffD(t,nb),n:pd(nb).getFullYear()-B.getFullYear(),k:nb}}
function weights(pid){return memo('w'+pid,()=>weights0(pid))}
function weights0(pid){const st=dayStats(pid);return Object.keys(st).filter(d=>st[d].kg>0).sort().map(d=>({date:d,kg:st[d].kg}))}
function addInt(k,n,u){const d=pd(k);n=+n||1;if(u==='day')d.setDate(d.getDate()+n);else if(u==='week')d.setDate(d.getDate()+7*n);else if(u==='month')d.setMonth(d.getMonth()+n);else if(u==='year')d.setFullYear(d.getFullYear()+n);else return '';return dkey(d)}
const offOf=t=>(Array.isArray(t.off)?t.off:[]).map(Number).filter(m=>m>=1&&m<=12);
const isOff=(t,k)=>{const o=offOf(t);return o.length>0&&o.length<12&&o.includes(+k.slice(5,7))};
function resumeM(t,k){const o=offOf(t);let m=+k.slice(5,7);for(let i=0;i<12&&o.includes(m);i++)m=m%12+1;return m}
function skipOff(t,k){if(!k||!isOff(t,k))return k;const d=pd(k),day=d.getDate();let y=d.getFullYear(),m=d.getMonth()+1;for(let i=0;i<12&&offOf(t).includes(m);i++){m++;if(m>12){m=1;y++}}const last=new Date(y,m,0).getDate();return y+'-'+pad(m)+'-'+pad(Math.min(day,last))}
function offStr(t){const o=offOf(t).sort((a,b)=>a-b);if(!o.length||o.length>=12)return '';const set=new Set(o),R=[];
  let st=o.find(m=>!set.has(m===1?12:m-1));if(st===undefined)return '';let seen=0,m=st;
  while(seen<o.length){let a=m,b=m;seen++;while(set.has(b%12+1)&&b%12+1!==st&&seen<o.length){b=b%12+1;seen++}R.push(a===b?a+'月':a+'〜'+b+'月');m=b%12+1;while(!set.has(m))m=m%12+1;}
  return R.join('・')}
function status(t){if(isOff(t,today())&&(!t.next||t.next>=today()||isOff(t,t.next)||t.next.slice(0,7)===today().slice(0,7)))return['おやすみ中（'+resumeM(t,today())+'月から）','rest'];if(!t.next)return['日付未設定',''];const d=diffD(today(),t.next);if(d<0)return[(-d)+'日すぎています','late'];if(d===0)return['今日','soon'];if(d<=7)return['あと'+d+'日','soon'];return['あと'+d+'日','']}
const late=pid=>tasksOf(pid).some(t=>t.next&&t.next<today()&&status(t)[1]==='late');
const isSn=e=>e.type==='snack'||(e.type==='brush'&&e.how==='デンタルガム');
const tName=e=>e.type==='cond'&&!+e.lv&&e.walk?'さんぽ':T[e.type]?T[e.type].n:'';
const isWarn=e=>(e.type==='poop'&&['黒っぽい','赤っぽい','白っぽい'].includes(e.col))||(e.type==='poop'&&+e.hard===1)||(e.type==='pee'&&e.col==='赤っぽい')||(e.type==='cond'&&((+e.lv&&+e.lv<=1)||(e.sym||[]).length>0))||(e.type==='meal'&&e.eat==='食べず');
function sum(e){
  switch(e.type){
    case'meal':return [((e.kind==='おやつ'?'おやつ ':'')+(e.g?e.g+'g':'')).trim(),e.eat,Array.isArray(e.items)&&e.items.length?e.items.filter(x=>x&&x.n).map(x=>x.n+(x.t?'（'+x.t+'）':'')+(+x.g?' '+x.g+'g':'')).join('×'):e.food].filter(Boolean).join('・');
    case'snack':return [e.name,e.g?e.g+'g':'',e.n?e.n+'個':'',e.kc?e.kc+'kcal':''].filter(Boolean).join('・');
    case'pee':return ['量 '+(e.amt||'—'),'色 '+(e.col||'—')].join('・');
    case'poop':return [HARD[+e.hard]||'',e.col,'量 '+(e.amt||'—')].filter(Boolean).join('・');
    case'weight':return (+e.kg).toFixed(2)+' kg';
    case'brush':return [e.how,...(e.how==='デンタルガム'?[e.name,e.g?e.g+'g':'',e.n?e.n+'個':'',e.kc?e.kc+'kcal':'']:[])].filter(Boolean).join('・');
    case'cond':return [LV[+e.lv]||'',e.walk?(+e.lv?'さんぽ ':'')+e.walk+'分':'',(e.sym||[]).join('、')].filter(Boolean).join('・');
    default:return '';
  }
}
const ICONS={"d1": {"n": "ビスケット", "sp": "dog"}, "d2": {"n": "おにぎり", "sp": "dog"}, "d4": {"n": "あぶらげ", "sp": "dog"}, "dx": {"n": "チョコ", "sp": "dog"}, "pg": {"n": "だんご", "sp": "dog"}, "tp": {"n": "からあげ", "sp": "dog"}, "c1": {"n": "アズキ", "sp": "cat"}, "c2": {"n": "みるく", "sp": "cat"}, "c4": {"n": "うどん", "sp": "cat"}, "c5": {"n": "ごま", "sp": "cat"}};
let avn=0;
const iconOf=p=>ICONS[p&&p.icon]?p.icon:'d2';
const spOf=p=>ICONS[iconOf(p)].sp;
function avatar(p){
  return `<span class="av"><img class="svgi" src="img/pets/${iconOf(p)}.svg" alt="" draggable="false"></span>`;
}

/* ---------- render ---------- */
function render(){
  VER++;const pets=petList();
  if(!S.pets[S.cur])S.cur=pets.length?pets[0].id:null;
  const p=S.pets[S.cur];
  $('#cnt').textContent=pets.length+' / '+MAX+' 匹';
  const shown=pets.filter(petPass);renderFilter(shown.length,pets.length);
  const opt=x=>`<option value="${esc(x.id)}"${x.id===S.cur?' selected':''}>${esc(x.name)}</option>`;
  $('#psel').innerHTML=(p&&!shown.includes(p)?opt(p):'')+GORD.map(g=>{const L=shown.filter(x=>grpOf(x)===g);return L.length?`<optgroup label="${g}（${L.length}）">${L.map(opt).join('')}</optgroup>`:''}).join('');
  $('#chips').innerHTML=(shown.length?'':'<span class="nohit">条件に合う子がいません</span>')+shown.map(x=>`<button class="chip${x.id===S.cur?' on':''}" data-a="pet" data-v="${esc(x.id)}" aria-pressed="${x.id===S.cur}">${avatar(x)}${late(x.id)?'<span class="dot" title="期限切れのケアがあります"></span>':''}${esc(x.name)}</button>`).join('');
  {const c=$('#chips'),on=c.querySelector('.chip.on');if(on&&chipFor!==S.cur){chipFor=S.cur;c.scrollLeft=Math.max(0,on.offsetLeft-c.offsetLeft-(c.clientWidth-on.offsetWidth)/2)}}
  $('#demo').innerHTML=S.demo?`<p><span><b>サンプルの子を表示中</b>。さわって試せますが保存はされません。</span><button data-a="addpet">うちの子を登録してはじめる</button></p>`:'';
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.tab));
  $('#foot').textContent=S.demo?'サンプル表示中：記録は保存されません。':S.mode==='db'?(S.loading?'記録を読み込み中…':'記録はあなたのアカウントに保存され、あなただけが見られます。'):'記録はこのブラウザに保存されています。';
  obs.forEach(o=>o.disconnect());obs=[];
  if(!p){$('#hero').innerHTML=`<div class="who"><div><h1>ようこそ</h1><p class="meta">愛犬を登録して、毎日の記録をはじめましょう。</p></div></div>`;$('#main').innerHTML=`<div class="empty">まだ登録された子がいません。<br><button class="lnk" data-a="addpet">＋ 新しい子を登録</button></div>`;return}
  $('#hero').innerHTML=hero(p);
  const E=entsOf(p.id);
  $('#main').innerHTML=S.tab==='cal'?tCal(p,E):S.tab==='chart'?tChart(p):S.tab==='care'?tCare(p):S.tab==='log'?tLog(p):tToday(p,E);
  if(S.tab==='chart')drawCharts(p);
  if(S.tab==='log')bindLog();
}

function hero(p){
  const ag=age(p.birth),bd=bday(p.birth),W=weights(p.id),w=W[W.length-1],w0=W[W.length-2];
  const ch=w&&w0?+(w.kg-w0.kg).toFixed(2):null;
  const pr=bd?1-bd.d/365:0,C=2*Math.PI*25;
  const ring=`<svg viewBox="0 0 58 58" aria-hidden="true"><circle cx="29" cy="29" r="25" fill="none" stroke="var(--ln)" stroke-width="6"/><circle cx="29" cy="29" r="25" fill="none" stroke="var(--meal)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(C*pr).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 29 29)"/>${bd&&bd.d===0?'<circle cx="29" cy="29" r="9" fill="var(--meal)"/>':''}</svg>`;
  const pills=[['出身地',p.pref,''],['体高',p.height,'cm'],['体長',p.length,'cm'],['胸囲',p.chest,'cm'],['首回り',p.neck,'cm'],['ウエスト',p.waist,'cm'],['ひざ〜かかと',p.hock,'cm'],['体脂肪率（目安）',bfOf(p),'%'],['体型',BCS[+p.bcs]&&(p.bcs+' '+BCS[+p.bcs]),''],['マイクロチップ',p.chip,''],['かかりつけ',p.vet&&(p.vet+(p.vettel?'（'+p.vettel+'）':'')),''],['フード',foodStr(p),''],['ごはん',(()=>{const t=(+p.g1||0)+(+p.g2||0)+(+p.gx||0);return [t?t+'g':'',p.times?'1日'+p.times+'回':''].filter(Boolean).join('×')})(),'']].filter(x=>x[1]!==undefined&&x[1]!==''&&x[1]!==null&&x[1]!==0&&x[1]!==false);
  const notes=[p.allergy&&'アレルギー・持病：'+p.allergy,p.memo].filter(Boolean);
  return `<div class="who">${avatar(p)}<div><h1>${esc(p.name)}</h1>
    <p class="meta">${[p.breed,p.sex&&(p.sex+(p.neuter==='済'?(p.sex==='メス'?'（避妊済）':'（去勢済）'):p.neuter==='未'?(p.sex==='メス'?'（未避妊）':'（未去勢）'):'')),...[p.coat,p.hair].map(x=>x&&String(x).replace(/（.*?）/g,'')),spOf(p)==='dog'&&p.size].filter(Boolean).map(esc).join('<span>／</span>')||'プロフィール未入力'}</p>
    <div class="eds"><button class="edit" data-a="editpet">プロフィールを編集</button><div class="eds2"><button class="edit sm2" data-a="ppdf">PDFで保存</button><button class="edit sm2" data-a="pbk">ひとりバックアップ</button></div></div></div></div>
  <div class="stats">
    <div class="st"><small>年齢</small><b>${ag?esc(ag.t).replace(/([^\d]+)/g,'<span class="u">$1</span>'):'—'}</b><em>${ag?(human(ag.y,p.size,spOf(p))!==null?'人間でいうと約'+human(ag.y,p.size,spOf(p))+'歳（目安）':''):'誕生日を登録すると表示'}</em></div>
    <div class="st"><small>体重</small><b>${w?(+w.kg).toFixed(2)+'<span class="u">kg</span>':'—'}</b><em>${ch===null?(w?md(w.date)+' 計測':'未記録'):`<span class="${ch>0?'up':ch<0?'dn':''}">前回比 ${ch>0?'+':''}${ch.toFixed(2)}kg</span>`}</em>${(()=>{const r=idealOf(p);return r&&r.kg?`<em class="idk">理想体重 ${r.kg}kg（${r.frame?'体格から計算':r.bf!=null?'体脂肪率から計算':'自動'}）</em>${bfWhy(p)?`<em class="idk">${esc(bfWhy(p))}</em>`:''}`:r&&r.growing?'<em class="idk">理想体重：成長期のため1歳ごろから表示</em>':''})()}</div>
    <div class="st bd">${ring}<div><small>お誕生日まで</small><b>${bd?(bd.d===0?'今日！':'<span class="u">あと</span>'+bd.d+'<span class="u">日</span>'):'—'}</b><em>${bd?(bd.d===0?bd.n+'歳おめでとう':md(bd.k)+'で'+bd.n+'歳'):'誕生日を登録すると表示'}</em></div></div>
  </div>
  <div class="body">${pills.map(x=>`<span class="pill">${x[0]}<b>${esc(x[1])}${x[2]}</b></span>`).join('')}${(()=>{const F=feedCalc(p);return F.skip?'':F.ok?`<button class="pill fd" data-a="feed" aria-label="ごはんの適正量の計算をみる">適正量（目安）<b>${F.gDay?F.gDay+'g／日・':''}${F.der}kcal</b></button>`:`<button class="pill fd" data-a="feed">適正量（目安）<b>${esc(F.why)}</b></button>`})()}${notes.map(n=>`<span class="pill wide">${esc(n)}</span>`).join('')}${pills.length?'':'<span class="pill">体高・体長・胸囲などは「プロフィールを編集」から登録できます</span>'}</div>`;
}

function careList(p,limit){
  const L=tasksOf(p.id).slice(0,limit||99);
  if(!L.length)return `<p class="hint">ケア予定はまだありません。</p>`;
  return L.map(t=>{const [s,c]=status(t);return `<div class="tk"><div><b>${esc(t.name)}</b><small>${t.next?fmtD(t.next):'次回日未設定'}</small></div><span class="st8 ${c}">${s}</span></div>`}).join('');
}

function tToday(p,E){
  const day=S.day,L=E.filter(e=>e.date===day).sort((a,b)=>(a.time||'')<(b.time||'')?-1:1);
  const by=t=>L.filter(e=>e.type===t);
  const g=by('meal').filter(e=>e.kind!=='おやつ').reduce((s,e)=>s+(+e.g||0),0),sg=L.filter(isSn).reduce((s,e)=>s+(+e.g||0),0)+by('meal').filter(e=>e.kind==='おやつ').reduce((s,e)=>s+(+e.g||0),0),sk=rd1(L.filter(isSn).reduce((s,e)=>s+(+e.kc>0?+e.kc:0),0)),cd=by('cond').filter(e=>+e.lv).slice(-1)[0],wt=by('weight').slice(-1)[0];
  const due=tasksOf(p.id).filter(t=>t.next&&t.next<=today());
  return `<div class="two"><div>
    <div class="dnav"><h2>${fmtD(day)}${day===today()?' <span style="font-size:15px;color:var(--mut)">きょう</span>':''}</h2>
      <button class="hq" data-a="help" data-v="today" aria-label="使い方と注意">?</button>
      <button class="ib" data-a="day" data-v="-1" aria-label="前の日"${day<=liveFrom()?' disabled':''}>◀</button>
      <button class="ib" data-a="day" data-v="0"${day===today()?' disabled':''}>きょう</button>
      <button class="ib" data-a="day" data-v="1" aria-label="次の日"${day>=today()?' disabled':''}>▶</button></div>
    <div class="sumr">
      <div class="sm"><small>${sg||sk?'ごはん＋おやつ':'ごはん'}</small><b>${rd1(g+sg)}<span>g</span></b>${(()=>{const F=feedCalc(p),q=g?snEq(sk,F):0,j=feedJudge(g?g+q:0,F);return F.ok&&F.gDay?`<span class="fdg">適正 ${F.gDay}g${j?`<span class="fj ${j[1]}">${j[0]}</span>`:''}</span>`:''})()}</div>
      <div class="sm"><small>おしっこ</small><b>${by('pee').length}<span>回</span></b></div>
      <div class="sm"><small>うんち</small><b>${by('poop').length}<span>回</span></b></div>
      <div class="sm"><small>体調</small><b style="font-size:18px">${cd?esc(LV[+cd.lv]||'—'):'—'}</b></div>
      <div class="sm"><small>体重</small><b>${wt?(+wt.kg).toFixed(1):'—'}<span>${wt?'kg':''}</span></b></div>
    </div>
    ${petList().length>1?`<div class="bkr"><button class="bulkb" data-a="bulk" data-v="meal"><i class="ti">${TI.meal}</i>みんなにごはん</button><button class="bulkb" data-a="bulk" data-v="snack"><i class="ti">${TI.snack}</i>みんなにおやつ</button><button class="bulkb" data-a="bulk" data-v="walk"><i class="ti">${TI.cond}</i>みんなでさんぽ</button></div>`:''}
    <div class="qa">${Object.keys(T).map(k=>`<button class="q" style="--c:${T[k].c}" data-a="add" data-v="${k}"><i class="ti">${TI[k]}</i>${T[k].n}</button>`).join('')}</div>
    ${L.length?`<ol class="tl">${L.map(e=>`<li><button class="it" data-a="ent" data-v="${esc(e.id)}"><time>${esc(e.time||'')}</time><i style="--c:${T[e.type]?T[e.type].c:'var(--mut)'}"></i><span><b>${tName(e)}</b>${esc(sum(e))}${isWarn(e)?'<span class="tag">気になる</span>':''}${e.memo?`<small>${esc(e.memo)}</small>`:''}</span></button></li>`).join('')}</ol>`:`<div class="empty">この日の記録はまだありません。<br>上のボタンから、ごはんやおしっこを記録しましょう。</div>`}
  </div>
  <aside class="side">
    ${due.length?`<div class="card" style="background:color-mix(in srgb,var(--warn) 10%,var(--bg))"><h3>やることがあります</h3>${due.map(t=>{const [s,c]=status(t);return `<div class="tk"><div><b>${esc(t.name)}</b><small><span class="st8 ${c}">${s}</span></small></div><button class="done" data-a="done" data-v="${esc(t.id)}">済みにする</button></div>`}).join('')}</div>`:''}
    <div class="card"><h3>近いケア予定</h3>${careList(p,5)}<button class="lnk" data-a="tab" data-v="care">ケア予定をすべて見る →</button></div>
    <div class="card"><h3>この7日間</h3>${week(p)}</div>
  </aside></div>`;
}
function week(p){
  const st=dayStats(p.id),ds=[];for(let i=6;i>=0;i--)ds.push(addD(S.day>today()?today():S.day,-i));
  const row=(lab,f,c,u)=>`<div style="display:grid;grid-template-columns:5em repeat(7,minmax(0,1fr));gap:4px;align-items:end;margin-top:6px"><small style="color:var(--mut);font-size:13px">${lab}</small>${ds.map(d=>{const v=f(st[d]||{});return `<span title="${md(d)} ${v}${u}" style="text-align:center;font-size:13px;font-weight:700;border-radius:8px;padding:4px 0;background:${v?`color-mix(in srgb,${c} ${Math.min(90,22+v*14)}%,var(--bg))`:'var(--bg)'}">${v||'·'}</span>`}).join('')}</div>`;
  return `<div style="display:grid;grid-template-columns:5em repeat(7,minmax(0,1fr));gap:4px"><span></span>${ds.map(d=>`<small style="text-align:center;font-size:13px;color:var(--mut)">${WD[pd(d).getDay()]}</small>`).join('')}</div>`+row('おしっこ',s=>s.pe||0,'var(--pee)','回')+row('うんち',s=>s.po||0,'var(--poop)','回')+row('ごはん',s=>s.mc||0,'var(--meal)','回');
}
const calMin=pid=>{const ms=sumsOf(pid).map(s=>s.month).filter(m=>m>=keepFrom()).sort();return ms.length&&ms[0]<liveM()?ms[0]:liveM()};
const iconsOf=st=>st?Object.keys(T).filter(t=>st.ty.includes(t)).map(t=>`<i class="mi" title="${T[t].n}">${TI[t]}</i>`).join('')+(st.wn?'<i style="background:var(--warn);border-radius:2px"></i>':''):'';
function tCal(p,E){
  const minM=calMin(p.id);if(S.mon<minM)S.mon=minM;if(S.mon>curM())S.mon=curM();
  const [y,m]=S.mon.split('-').map(Number),first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),off=first.getDay();
  const live=S.mon>=liveM(),sm=S.sum[sumKey(p.id,S.mon)],idx={};
  if(live)E.forEach(e=>{if(e.date.slice(0,7)===S.mon)(idx[e.date]=idx[e.date]||[]).push(e)});
  let cells='',has=false;for(let i=0;i<off;i++)cells+='<span class="cd out"></span>';
  for(let d=1;d<=days;d++){
    const k=S.mon+'-'+pad(d),st=live?(idx[k]?statOf(idx[k]):(S.mon<curM()&&sm&&sm.days[pad(d)])||null):(sm&&sm.days[pad(d)]);if(st)has=true;
    const inner=`<b>${d}</b><span class="ms">${iconsOf(st)}</span>${st&&st.lv?`<span class="cb" style="background:${LVC[st.lv]||'transparent'}"></span>`:''}`;
    cells+=live&&k<=today()?`<button class="cd${k===today()?' td':''}" data-a="cal" data-v="${k}" aria-label="${fmtD(k)}">${inner}</button>`:`<span class="cd arc${k===today()?' td':''}">${inner}</span>`;
  }
  const q=S.q.trim();let D;
  if(q){D=E.filter(e=>(e.type==='note'||e.memo)&&(String(e.memo||'').includes(q)||sum(e).includes(q))).map(e=>({d:e.date,t:e.time||'',ty:e.type,x:e.memo||sum(e),id:e.id}))
      .concat(sumsOf(p.id).filter(s=>s.month<liveM()).flatMap(s=>(s.notes||[]).filter(n=>String(n[3]).includes(q)).map(n=>({d:n[0],t:n[1],ty:n[2],x:n[3]}))))}
  else D=live?E.filter(e=>(e.type==='note'||e.memo)&&e.date.slice(0,7)===S.mon).map(e=>({d:e.date,t:e.time||'',ty:e.type,x:e.memo||sum(e),id:e.id})).concat(((S.mon<curM()&&sm&&sm.notes)||[]).filter(n=>!idx[n[0]]).map(n=>({d:n[0],t:n[1],ty:n[2],x:n[3]}))):((sm&&sm.notes)||[]).map(n=>({d:n[0],t:n[1],ty:n[2],x:n[3]}));
  D=D.sort((a,b)=>(a.d+a.t)<(b.d+b.t)?1:-1).slice(0,200);
  const li=x=>{const inner=`<time>${md(x.d)} ${esc(x.t)}</time><span class="ty" style="--c:${T[x.ty]?T[x.ty].c:'var(--mut)'}">${T[x.ty]?T[x.ty].n:''}</span><p>${esc(x.x)}</p>`;return `<li>${x.id?`<button data-a="ent" data-v="${esc(x.id)}">${inner}</button>`:`<div class="nb">${inner}</div>`}</li>`};
  return `<div class="two"><div>
    <div class="dnav"><h2>${y}年${m}月</h2><button class="hq" data-a="help" data-v="cal" aria-label="使い方と注意">?</button><button class="ib" data-a="mon" data-v="-1" aria-label="前の月"${S.mon<=minM?' disabled':''}>◀</button><button class="ib" data-a="mon" data-v="0">今月</button><button class="ib" data-a="mon" data-v="1" aria-label="次の月"${S.mon>=curM()?' disabled':''}>▶</button></div>
    <div class="monbar"><span>${live?(S.mon===curM()?'今月の記録':(+S.mon.slice(5))+'月の記録（細かい記録が見られるのは今月をふくめて3か月分）'):(S.mon>=pdfFrom()?'まとめデータの月です。アイコンと日記・メモが残っています':'まとめデータの月です。アイコンだけが残っています')}</span></div>
    <div class="cal">${[...WD].map(w=>`<span class="wd">${w}</span>`).join('')}${cells}</div>
    <p class="lg">${Object.keys(T).map(t=>`<span class="lgi"><i class="mi">${TI[t]}</i>${T[t].n}</span>`).join('')}<span><i style="background:var(--warn);border-radius:2px"></i>気になる記録</span><span>下の線＝その日の体調</span></p>
    <p class="hint" style="margin-top:6px">${live?'日付をタップすると、その日の記録を開きます。':'先々月より前は、日ごとの細かい記録の代わりに「まとめデータ」として25年分残ります。'}</p>
  </div>
  <div><h2>日記とメモ</h2>
    <input class="srch" id="srch" type="search" placeholder="すべての記録からメモを検索" value="${esc(S.q)}" aria-label="メモを検索">
    ${D.length?`<ul class="dl">${D.map(li).join('')}</ul>`:`<div class="empty">${q?'見つかりませんでした。':'この月の日記やメモはまだありません。'}</div>`}
  </div></div>`;
}

const RNG=[[30,'1か月'],[90,'3か月'],[365,'1年'],[1825,'5年'],[0,'すべて']];
function rangeDays(pid){if(S.rng)return S.rng;const ks=Object.keys(dayStats(pid)).sort();const f=ks[0]||today();return Math.max(14,diffD(f,today())+1)}
function chartData(p){
  const n=rangeDays(p.id),st=dayStats(p.id),ds=[];for(let i=n-1;i>=0;i--)ds.push(addD(today(),-i));
  const monthly=n>400;let cols;
  if(monthly){const mm={};ds.forEach(d=>{const k=d.slice(0,7);(mm[k]=mm[k]||[]).push(d)});cols=Object.keys(mm).map(k=>({lab:k.slice(2,4)+'/'+(+k.slice(5)),ds:mm[k]}))}
  else cols=ds.map(d=>({lab:md(d),ds:[d]}));
  return {n,st,ds,cols,monthly}}
const avgOf=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
function tChart(p){
  const {st,ds,monthly}=chartData(p);const S_=ds.map(d=>st[d]).filter(Boolean),rec=S_.filter(s=>s.ty.length);
  const W=ds.filter(d=>st[d]&&st[d].kg).map(d=>({date:d,kg:st[d].kg}));
  const wc=W.length>1?+(W[W.length-1].kg-W[0].kg).toFixed(2):null;
  const avgG=Math.round(avgOf(S_.map(s=>s.mg+s.sg).filter(v=>v>0)));
  const ac=k=>rec.length?(rec.reduce((a,s)=>a+(s[k]||0),0)/rec.length).toFixed(1):'0';
  const H=S_.flatMap(s=>s.hd),ideal=H.length?Math.round(H.filter(h=>h===3).length/H.length*100):0;
  const lv=S_.map(s=>s.lv).filter(Boolean),avgL=lv.length?avgOf(lv).toFixed(1):'—';
  return `<div class="rg" role="group" aria-label="期間"><button class="hq" data-a="help" data-v="chart" aria-label="使い方と注意">?</button>${RNG.map(([v,l])=>`<button data-a="rng" data-v="${v}" class="${S.rng===v?'on':''}">${l}</button>`).join('')}</div>
  ${monthly?'<p class="hint" style="margin:-6px 0 12px">期間が長いので、ごはん・トイレ・うんち・体調は1か月ごとの平均で表示しています。</p>':''}
  <div class="cg">
    <div class="card"><h3>体重の推移</h3><p class="big">${W.length?(+W[W.length-1].kg).toFixed(2)+' kg':'—'}<small>${wc===null?'記録が2回以上で線になります':'この期間 '+(wc>0?'+':'')+wc.toFixed(2)+' kg'}${IK(p)?'・理想 '+IK(p)+' kg':''}</small></p><div class="fig tall" id="c_w"><svg></svg></div></div>
    <div class="card"><h3>ごはんの量</h3>${(()=>{const F=feedCalc(p),D=S_.filter(s=>s.mg>0),mg=Math.round(avgOf(D.map(s=>s.mg))),qa=D.length?avgOf(D.map(s=>snEq(s.sk||0,F))):0,j=feedJudge(mg?mg+qa:0,F);return `<p class="big">${mg} g${j?`<span class="fj ${j[1]}">${j[0]}</span>`:''}<small>ごはんの1日平均${F.ok&&F.gDay?`・適正（目安）${F.gDay}g／日（${Math.round((mg+qa)/F.gDay*100)}%${qa?'・おやつ込み':''}）`:F.ok||F.skip?'':'・'+esc(F.why)}</small></p>`})()}<div class="fig" id="c_m"><svg></svg></div><p class="lg"><span><i style="background:var(--meal)"></i>ごはん</span>${S_.some(s=>s.sg>0)?'<span><i style="background:var(--snack)"></i>おやつ</span>':''}${feedCalc(p).ok&&feedCalc(p).gDay?'<span><i style="background:var(--cond);height:3px;vertical-align:4px"></i>適正量（目安）</span>':''}</p></div>
    <div class="card"><h3>トイレの回数</h3><p class="big">${ac('pe')} / ${ac('po')}<small>1日平均 <span style="color:var(--pee)">●</span>おしっこ／<span style="color:var(--poop)">●</span>うんち</small></p><div class="fig" id="c_t"><svg></svg></div></div>
    <div class="card"><h3>うんちのかたさ</h3><p class="big">${ideal}%<small>「理想」だった割合</small></p><div class="fig" id="c_h"><svg></svg></div></div>
    <div class="card"><h3>体調</h3><p class="big">${avgL}<small>平均（5＝絶好調・1＝ぐったり）</small></p><div class="fig short" id="c_c"><svg></svg></div><p class="lg">${[5,4,3,2,1].map(l=>`<span><i style="background:${LVC[l]}"></i>${LV[l]}</span>`).join('')}</p></div>
  </div>`;
}
const CHF={};function chart(id,f){CHF[id]=f;const el=document.getElementById(id);if(!el)return;const s=el.querySelector('svg');const d=()=>{const W=s.clientWidth,H=s.clientHeight;if(W)s.innerHTML=f(W,H)};d();const ro=new ResizeObserver(d);ro.observe(s);obs.push(ro)}
function nice(v){if(v<=0)return 1;const p=10**Math.floor(Math.log10(v));for(const k of[1,1.5,2,2.5,3,4,5,6,8,10])if(k*p>=v)return k*p;return 10*p}
function xl(W,m,cols,bw){const n=cols.length,st=Math.max(1,Math.ceil(n/(W<520?4:7)));let o='';for(let i=n-1;i>=0;i-=st)o+=`<text x="${(m.l+i*bw+bw/2).toFixed(1)}" y="${m.t+m.ih+18}" text-anchor="middle">${cols[i].lab}</text>`;return o}
function drawCharts(p){
  const {n,st,ds,cols,monthly}=chartData(p);const pos={};ds.forEach((d,i)=>pos[d]=i);
  const colVal=(f,mode)=>cols.map(c=>{const v=c.ds.map(d=>st[d]).filter(Boolean).filter(s=>mode==='rec'?s.ty.length:f(s)>0).map(f);if(!v.length)return 0;return monthly?+avgOf(v).toFixed(1):v.reduce((a,b)=>a+b,0)});
  chart('c_w',(W,H)=>{
    const P=ds.filter(d=>st[d]&&st[d].kg).map(d=>({date:d,kg:st[d].kg}));
    if(P.length<1)return `<text x="${W/2}" y="${H/2}" text-anchor="middle">体重を記録するとここにグラフが出ます</text>`;
    const m={l:44,r:W<520?44:64,t:16,b:28};m.ih=H-m.t-m.b;const iw=W-m.l-m.r;
    const IKp=IK(p),vs=P.map(e=>+e.kg).concat(IKp?[IKp]:[]);let lo=Math.min(...vs),hi=Math.max(...vs);const pdg=Math.max(.2,(hi-lo)*.15);lo=Math.floor((lo-pdg)*10)/10;hi=Math.ceil((hi+pdg)*10)/10;
    const X=e=>m.l+(n<2?0:pos[e.date]/(n-1))*iw,Y=v=>m.t+m.ih-(v-lo)/(hi-lo)*m.ih;
    let o='';for(let i=0;i<=3;i++){const v=lo+(hi-lo)*i/3,y=Y(v);o+=`<line class="gl" x1="${m.l}" x2="${W-m.r}" y1="${y}" y2="${y}"/><text x="${m.l-8}" y="${y+4}" text-anchor="end">${v.toFixed(1)}</text>`}
    if(IKp){const y=Y(IKp);o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y}" y2="${y}" stroke="var(--cond)" stroke-width="2" stroke-dasharray="6 5"/><text x="${W-m.r+6}" y="${y+4}" style="fill:var(--cond)">理想</text>`}
    const pts=P.map(e=>X(e).toFixed(1)+','+Y(+e.kg).toFixed(1));
    o+=`<defs><linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".22"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></linearGradient></defs>`;
    if(P.length>1)o+=`<path d="M${pts[0].split(',')[0]},${m.t+m.ih}L${pts.join('L')}L${pts[pts.length-1].split(',')[0]},${m.t+m.ih}Z" fill="url(#wg)"/><polyline points="${pts.join(' ')}" fill="none" stroke="var(--wt)" stroke-width="${P.length>200?2:3}" stroke-linejoin="round" stroke-linecap="round"/>`;
    if(P.length<=60)o+=P.map(e=>`<circle cx="${X(e)}" cy="${Y(+e.kg)}" r="3.5" fill="var(--sf)" stroke="var(--wt)" stroke-width="2"><title>${md(e.date)} ${(+e.kg).toFixed(2)}kg</title></circle>`).join('');
    const L=P[P.length-1];o+=`<circle cx="${X(L)}" cy="${Y(+L.kg)}" r="6" fill="var(--acc)"/><text class="lb" x="${Math.min(X(L)+10,W-4)}" y="${Y(+L.kg)-10}" text-anchor="${X(L)>W-90?'end':'start'}">${(+L.kg).toFixed(2)}kg</text>`;
    const tk=W<520?4:6;for(let j=0;j<=tk;j++){const i=Math.round((n-1)*j/tk),d=ds[i];o+=`<text x="${(m.l+(n<2?0:i/(n-1))*iw).toFixed(1)}" y="${m.t+m.ih+18}" text-anchor="middle">${monthly?d.slice(2,4)+'/'+(+d.slice(5,7)):md(d)}</text>`}
    return o;
  });
  const bars=(W,H,ser)=>{
    const m={l:40,r:8,t:12,b:26};m.ih=H-m.t-m.b;const iw=W-m.l-m.r,bw=iw/cols.length,k=ser.length;
    const mx=nice(Math.max(1,...ser.flatMap(s=>s.v)));let o='';
    for(let i=0;i<=2;i++){const y=m.t+m.ih-m.ih*i/2;o+=`<line class="gl" x1="${m.l}" x2="${W-m.r}" y1="${y}" y2="${y}"/><text x="${m.l-6}" y="${y+4}" text-anchor="end">${+(mx*i/2).toFixed(1)}</text>`}
    const gap=bw>6?bw*.25:0,w=Math.max(1,(bw-gap)/k);
    ser.forEach((s,j)=>s.v.forEach((v,i)=>{if(!v)return;const h=m.ih*v/mx;o+=`<rect x="${(m.l+i*bw+gap/2+j*w).toFixed(1)}" y="${(m.t+m.ih-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(3,w/2).toFixed(1)}" fill="${s.c}"><title>${cols[i].lab} ${v}${s.u}${monthly?'（1日平均）':''}</title></rect>`}));
    return o+xl(W,m,cols,bw);
  };
  const FD=feedCalc(p),tgt=FD.ok&&FD.gDay?FD.gDay:0;
  chart('c_m',(W,H)=>{const mv=colVal(s=>s.mg),sn=f=>cols.map(c=>{const v=c.ds.map(d=>st[d]).filter(s=>s&&(s.mg>0||s.sg>0||s.sk>0));if(!v.length)return 0;const t=v.reduce((a,s)=>a+(f(s)||0),0);return monthly?rd1(t/v.length):rd1(t)}),sv=sn(s=>s.sg),kv=sn(s=>s.sk);
    const m={l:40,r:W<520?40:52,t:12,b:26};m.ih=H-m.t-m.b;const iw=W-m.l-m.r,bw=iw/cols.length;
    const mx=nice(Math.max(1,tgt*1.15,...mv.map((a,i)=>a+sv[i])));let o='';
    for(let i=0;i<=2;i++){const y=m.t+m.ih-m.ih*i/2;o+=`<line class="gl" x1="${m.l}" x2="${W-m.r}" y1="${y}" y2="${y}"/><text x="${m.l-6}" y="${y+4}" text-anchor="end">${+(mx*i/2).toFixed(1)}</text>`}
    const gap=bw>6?bw*.25:0,w=Math.max(1,bw-gap),Y=v=>m.t+m.ih-m.ih*v/mx;
    cols.forEach((c,i)=>{const a=mv[i],b=sv[i],q=a?snEq(kv[i],FD):0,x=(m.l+i*bw+gap/2).toFixed(1),rx=Math.min(3,w/2).toFixed(1);
      if(a)o+=`<rect x="${x}" y="${Y(a).toFixed(1)}" width="${w.toFixed(1)}" height="${(m.ih*a/mx).toFixed(1)}" rx="${rx}" fill="var(--meal)"><title>${c.lab} ごはん ${a}g${monthly?'（1日平均）':''}${tgt?'・適正の'+Math.round((a+q)/tgt*100)+'%'+(q?'（おやつ込み）':''):''}</title></rect>`;
      if(b)o+=`<rect x="${x}" y="${Y(a+b).toFixed(1)}" width="${w.toFixed(1)}" height="${(m.ih*b/mx).toFixed(1)}" rx="${rx}" fill="var(--snack)" opacity=".85"><title>${c.lab} おやつ ${b}g${kv[i]?'・'+kv[i]+'kcal':''}${monthly?'（1日平均）':''}</title></rect>`});
    if(tgt){const y=Y(tgt).toFixed(1);o+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y}" y2="${y}" stroke="var(--cond)" stroke-width="2.5" stroke-dasharray="7 5"/><text x="${W-m.r+5}" y="${+y+4}" style="fill:var(--cond);font-weight:700">適正</text>`}
    return o+xl(W,m,cols,bw)});
  chart('c_t',(W,H)=>bars(W,H,[{v:colVal(s=>s.pe,'rec'),c:'var(--pee)',u:'回'},{v:colVal(s=>s.po,'rec'),c:'var(--poop)',u:'回'}]));
  chart('c_h',(W,H)=>{
    const m={l:W<520?78:86,r:8,t:12,b:26};m.ih=H-m.t-m.b;const iw=W-m.l-m.r,bw=iw/cols.length;
    const Y=h=>m.t+m.ih-(h-.5)/4*m.ih;let o=`<rect x="${m.l}" y="${Y(3.5)}" width="${iw}" height="${m.ih/4}" fill="var(--cond)" opacity=".14"/>`;
    for(let h=1;h<=4;h++)o+=`<text x="${m.l-8}" y="${Y(h)+4}" text-anchor="end"${h===3?' style="fill:var(--cond);font-weight:700"':''}>${HARD[h]}</text>`;
    const r=Math.max(2.5,Math.min(5,bw/2.5)).toFixed(1);
    cols.forEach((c,i)=>{const hs=c.ds.flatMap(d=>(st[d]&&st[d].hd)||[]);if(!hs.length)return;const cx=m.l+i*bw+bw/2;
      if(monthly){const a=avgOf(hs);o+=`<circle cx="${cx.toFixed(1)}" cy="${Y(a).toFixed(1)}" r="${r}" fill="#8b5a32" stroke="var(--sf)" stroke-width="1"><title>${c.lab} 平均 ${a.toFixed(1)}</title></circle>`}
      else{const seen={};hs.forEach(h=>{const j=seen[h]=(seen[h]||0)+1;o+=`<circle cx="${(cx+(j>1?Math.min(4,bw/3):0)).toFixed(1)}" cy="${(Y(h)+(j>1?-4:0)).toFixed(1)}" r="${r}" fill="#8b5a32" stroke="var(--sf)" stroke-width="1"><title>${c.lab} ${HARD[h]}</title></circle>`})}});
    return o+xl(W,m,cols,bw);
  });
  chart('c_c',(W,H)=>{
    const m={l:4,r:4,t:6,b:26};m.ih=H-m.t-m.b;const iw=W-m.l-m.r,bw=iw/cols.length;
    return cols.map((c,i)=>{const v=c.ds.map(d=>st[d]&&st[d].lv).filter(Boolean);const lv=v.length?Math.round(avgOf(v)):0;
      return lv?`<rect x="${(m.l+i*bw).toFixed(1)}" y="${m.t}" width="${Math.max(1,bw-(bw>5?1.5:0)).toFixed(1)}" height="${m.ih}" rx="${bw>6?3:0}" fill="${LVC[lv]}"><title>${c.lab} ${LV[lv]}</title></rect>`:`<rect x="${(m.l+i*bw).toFixed(1)}" y="${m.t+m.ih/2-1}" width="${Math.max(1,bw-1)}" height="2" fill="var(--ln)"/>`}).join('')+xl(W,m,cols,bw);
  });
}

/* ----- monthly PDF report ----- */
const REPCSS=`
  .rep .fj{display:inline-block;font-size:11px;font-weight:700;padding:1px 7px;border-radius:8px;margin-left:6px;vertical-align:3px}.rep .fj.ok{background:#dcefe5;color:#151413}.rep .fj.lo,.rep .fj.hi{background:#fde3e1;color:#e0362a}  .rep{position:fixed;left:-12000px;top:0;width:794px;background:#fff;color:#151413;font:14px/1.6 "Zen Maru Gothic",sans-serif;padding:36px 40px}
  .rep *{box-sizing:border-box}.rp-h{display:flex;align-items:center;gap:12px;border-bottom:2px solid #151413;padding-bottom:12px}
  .rp-h svg,
  .rp-h img.svgi{width:40px;height:40px;border-radius:10px}.rp-h .lw{font:700 26px/1 Fredoka,sans-serif;letter-spacing:.03em}.rp-h .tg{font:400 11px/1.2 Fredoka,sans-serif;color:#6b635b}
  .rp-h .tt{margin-left:auto;text-align:right}.rp-h .tt b{display:block;font-size:22px;font-weight:900}.rp-h .tt small{color:#6b635b}
  .rp-p{display:flex;align-items:center;gap:12px;margin:16px 0}.rp-p .av{width:56px;height:56px;border-radius:50%;overflow:hidden;background:#ece6de;display:block}.rp-p .av svg,.rp-p .av img.svgi{width:100%;height:100%}.rp-p b{font-size:22px;font-weight:900}.rp-p small{display:block;color:#6b635b}
  .rt{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px}.rt div{background:#f5f2ed;border-radius:10px;padding:8px 10px}.rt small{display:block;font-size:11px;color:#6b635b}.rt b{font-size:17px;font-weight:900}
  .rp h3{font-size:15px;margin:18px 0 8px;font-weight:900;border-left:4px solid #ff7a1a;padding-left:8px}
  .rcal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.rcal .wd{text-align:center;font-size:11px;color:#6b635b}.rc{border:1px solid #e7e1d9;border-radius:8px;min-height:58px;padding:4px;position:relative}.rc.out{border:0}
  .rc b{font-size:12px}.ri{display:flex;flex-wrap:wrap;gap:1px}.ri i{width:14px;height:14px;display:block}.ri i svg,.ri i img.svgi{width:100%;height:100%}.ri i.w{background:#e0362a;border-radius:2px;width:8px;height:8px;margin:3px}.rc span{position:absolute;left:4px;right:4px;bottom:4px;height:4px;border-radius:2px}
  .rtab{width:100%;border-collapse:collapse;font-size:12px}.rtab th{background:#151413;color:#fff;font-weight:700;padding:5px 6px;text-align:left}.rtab td{border-bottom:1px solid #e7e1d9;padding:4px 6px}
  .rn p{margin:0 0 6px;padding:6px 10px;background:#f5f2ed;border-radius:8px}.rn time{font-weight:700;margin-right:8px}
  .rdr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:8px;align-items:start}
  .rdt{width:100%;border-collapse:collapse;font-size:10.5px;line-height:1.35;border:1px solid #e7e1d9}.rdt th{background:#f5f2ed;text-align:left;padding:3px 6px;font-size:11.5px;font-weight:900}
  .rdt td{padding:2px 4px;border-top:1px solid #f0ebe4;vertical-align:middle}.rdt td:first-child{width:36px;font-weight:700;white-space:nowrap}.rdt td:nth-child(2){width:16px;padding:1px 0}.rdt i{display:block;width:14px;height:14px}.rdt i svg,.rdt i img.svgi{width:100%;height:100%;display:block}
  .rdt tr.w td:last-child{color:#c62a1f;font-weight:700}.rdt .nr{color:#9a9188;text-align:center;padding:6px}
  .rf{margin-top:20px;font-size:11px;color:#6b635b;text-align:right}
  .rkv{display:grid;grid-template-columns:repeat(2,1fr);gap:0 16px}.rkv div{display:grid;grid-template-columns:8.5em 1fr;border-bottom:1px solid #e7e1d9;padding:5px 2px;font-size:12.5px}.rkv dt{color:#6b635b}.rkv dd{margin:0;font-weight:700;overflow-wrap:anywhere}
  .pf{font-size:12px}.pf .rp-h{padding-bottom:10px}.pf .rp-p{margin:10px 0 2px}.pf .rp-p .av{width:48px;height:48px}.pf .rp-p b{font-size:20px}
  .pf h3{font-size:13.5px;margin:15px 0 6px}
  .pk{display:grid;grid-template-columns:repeat(2,1fr);gap:0 14px;margin:0}.pk.c3{grid-template-columns:repeat(3,1fr)}
  .pk div{display:grid;grid-template-columns:7.2em 1fr;border-bottom:1px solid #e7e1d9;padding:4px 2px;font-size:12px;line-height:1.4}.pk dt{color:#6b635b}.pk.c2.nb div{grid-template-columns:5.2em 1fr}.pk.wide div{grid-template-columns:9em 1fr}.pk dd{margin:0;font-weight:700;overflow-wrap:anywhere}
  .pg2{display:grid;grid-template-columns:1fr 1.15fr;gap:18px;align-items:start}
  .pft{width:100%;border-collapse:collapse;font-size:11.5px;line-height:1.35}.pft th{background:#f5f2ed;font-weight:700;text-align:left;padding:4px 5px;color:#6b635b;font-size:10.5px}
  .pft td{border-bottom:1px solid #e7e1d9;padding:4px 5px;font-weight:700;overflow-wrap:anywhere}.pft td:nth-child(n+3),.pft th:nth-child(n+3){text-align:right;white-space:nowrap}
  .pft tfoot td{border-bottom:0;border-top:2px solid #151413;background:#fff3e8;color:#151413}.pft tfoot td:last-child{color:#d4600a;font-size:13px}
  .pct{font-size:11px}.pct td,.pct th{padding:3px 6px}.pwt{font-size:10.5px}.pwt th,.pwt td{padding:3px 2px;text-align:center}
  .pno{font-size:11.5px;color:#6b635b;margin:0}.pf .rmemo{font-size:11.5px;padding:6px 10px}.pf .rf{margin-top:12px}
  .rmemo{background:#f5f2ed;border-radius:8px;padding:8px 12px;font-size:12.5px;white-space:pre-wrap}`;
const repLogo=()=>'<img class="svgi" src="img/logo.svg" alt="">';
const repHead=(t,sub)=>`<div class="rp-h brk">${repLogo()}<div><div class="lw">BIKKIE</div><div class="tg">wan-nyan sukoyaka de are</div></div><div class="tt"><b>${t}</b><small>${sub}</small></div></div>`;
const repFoot=()=>`<p class="rf brk">BIKKIE ／ ${new Date().getFullYear()}年${new Date().getMonth()+1}月${new Date().getDate()}日に作成</p>`;
function reportHTML(p,m){
  const [y,mo]=m.split('-').map(Number),nd=new Date(y,mo,0).getDate(),st=dayStats(p.id),live=m>=liveM(),sm=S.sum[sumKey(p.id,m)];
  const ds=[];for(let d=1;d<=nd;d++)ds.push(m+'-'+pad(d));
  const L=ds.map(d=>st[d]).filter(Boolean),rec=L.filter(s=>s.ty.length);
  const H=L.flatMap(s=>s.hd),lv=L.map(s=>s.lv).filter(Boolean),kg=ds.filter(d=>st[d]&&st[d].kg).map(d=>st[d].kg);
  const tiles=[['記録した日',rec.length+' / '+nd+'日'],['ごはん（1日平均）',Math.round(avgOf(L.map(s=>s.mg).filter(v=>v>0)))+' g'],['おやつ（合計）',rd1(L.reduce((a,s)=>a+s.sg,0))+' g'+(L.some(s=>s.sk>0)?'・'+rd1(L.reduce((a,s)=>a+(s.sk||0),0))+' kcal':'')],
    ['おしっこ（1日平均）',(rec.length?avgOf(rec.map(s=>s.pe)):0).toFixed(1)+' 回'],['うんち（1日平均）',(rec.length?avgOf(rec.map(s=>s.po)):0).toFixed(1)+' 回'],['うんち「理想」',(H.length?Math.round(H.filter(h=>h===3).length/H.length*100):0)+' %'],
    ['体調（平均）',lv.length?avgOf(lv).toFixed(1):'—'],['体重',kg.length?(kg[0].toFixed(2)+(kg.length>1?' → '+kg[kg.length-1].toFixed(2):'')+' kg'):'—']];
  const first=new Date(y,mo-1,1).getDay();let cal='';for(let i=0;i<first;i++)cal+='<div class="rc out"></div>';
  ds.forEach((d,i)=>{const s=st[d];cal+=`<div class="rc"><b>${i+1}</b><div class="ri">${s?Object.keys(T).filter(t=>s.ty.includes(t)).map(t=>`<i>${TI[t]}</i>`).join(''):''}${s&&s.wn?'<i class="w"></i>':''}</div>${s&&s.lv?`<span style="background:${LVC[s.lv]}"></span>`:''}</div>`});
  const rows=ds.filter(d=>st[d]&&st[d].ty.length).map(d=>{const s=st[d];return `<tr class="brk"><td>${+d.slice(8)}日(${WD[pd(d).getDay()]})</td><td>${s.mg?s.mg+'g':'—'}</td><td>${s.sg||s.sk?[s.sg?rd1(s.sg)+'g':'',s.sk?s.sk+'kcal':''].filter(Boolean).join(' '):'—'}</td><td>${s.pe||'—'}</td><td>${s.po?s.po+(s.hd.length?'（'+s.hd.map(h=>HARD[h]).join('・')+'）':''):'—'}</td><td>${s.lv?LV[s.lv]:'—'}</td><td>${s.kg?s.kg.toFixed(2)+'kg':'—'}</td></tr>`}).join('');
  const E=live?entsOf(p.id).filter(e=>e.date.slice(0,7)===m).sort((a,b)=>(a.date+a.time)<(b.date+b.time)?-1:1):[];
  const notes=live?E.filter(e=>e.type==='note'||e.memo).map(e=>[e.date,e.time||'',e.type,e.memo||'']).concat(((sm&&sm.notes)||[]).filter(n=>!E.some(e=>e.date===n[0]))).sort((a,b)=>(a[0]+a[1])<(b[0]+b[1])?-1:1):((sm&&sm.notes)||[]);
  const short=e=>{switch(e.type){case'meal':return [e.kind==='おやつ'?'おやつ':'',e.g?e.g+'g':'',e.eat].filter(Boolean).join(' ');case'snack':return [e.name,e.g?e.g+'g':'',e.kc?e.kc+'kcal':''].filter(Boolean).join(' ');case'pee':return [e.amt,e.col].filter(Boolean).join('・');
    case'poop':return [HARD[hd(e)]||'',e.col].filter(Boolean).join('・');case'weight':return (+e.kg).toFixed(2)+'kg';case'brush':return [e.how||'はみがき',...(e.how==='デンタルガム'?[e.g?e.g+'g':'',e.kc?e.kc+'kcal':'']:[])].filter(Boolean).join(' ');case'cond':return [LV[+e.lv]||'',e.walk?'散歩'+e.walk+'分':'',(e.sym||[]).length?'気になる様子あり':''].filter(Boolean).join(' ');case'note':return '日記あり';default:return ''}};
  let det='';if(live){const by={};E.forEach(e=>{(by[e.date]=by[e.date]||[]).push(e)});
    const dt=d=>`<table class="rdt"><thead><tr><th colspan="3">${+d.slice(8)}日(${WD[pd(d).getDay()]})</th></tr></thead><tbody>${(by[d]||[]).map(e=>`<tr${isWarn(e)?' class="w"':''}><td>${esc(e.time||'')}</td><td><i>${TI[e.type==='meal'&&e.kind==='おやつ'?'snack':e.type]||''}</i></td><td>${esc(short(e))}</td></tr>`).join('')||'<tr><td colspan="3" class="nr">記録なし</td></tr>'}</tbody></table>`;
    const dd=ds.filter(d=>d<=today());for(let i=0;i<dd.length;i+=3)det+=`<div class="rdr brk">${dd.slice(i,i+3).map(dt).join('')}${'<div></div>'.repeat(Math.max(0,3-dd.slice(i,i+3).length))}</div>`}
  const logo='<img class="svgi" src="img/logo.svg" alt="">';
  const meta=[p.breed,p.sex,spOf(p)==='dog'&&p.size,p.birth&&('誕生日 '+p.birth.replace(/-/g,'/'))].filter(Boolean).map(esc).join('／');
  return `<style>${REPCSS}</style>
  <div class="rp">
  <div class="rp-h brk">${logo}<div><div class="lw">BIKKIE</div><div class="tg">wan-nyan sukoyaka de are</div></div><div class="tt"><b>${y}年${mo}月のきろく</b><small>${live?'細かい記録つき':'まとめデータから作成'}</small></div></div>
  <div class="rp-p brk">${avatar(p)}<div><b>${esc(p.name)}</b><small>${meta}</small></div></div>
  <div class="rt brk">${tiles.map(t=>`<div><small>${t[0]}</small><b>${esc(t[1])}</b></div>`).join('')}</div>
  <h3 class="brk">カレンダー</h3><div class="rcal brk">${[...WD].map(w=>`<div class="wd">${w}</div>`).join('')}${cal}</div>
  ${rows?`<h3 class="brk">日ごとのまとめ</h3><table class="rtab"><thead><tr class="brk"><th>日付</th><th>ごはん</th><th>おやつ</th><th>おしっこ</th><th>うんち（かたさ）</th><th>体調</th><th>体重</th></tr></thead><tbody>${rows}</tbody></table>`:''}
  ${notes.length?`<h3 class="brk">日記とメモ</h3><div class="rn">${notes.map(n=>`<p class="brk"><time>${md(n[0])} ${esc(n[1])}</time>${esc(n[3])}</p>`).join('')}</div>`:''}
  ${det?`<h3 class="brk">記録の詳細</h3><p class="brk" style="margin:-4px 0 8px;font-size:11px;color:#6b635b">赤字は気になる記録。日記の本文は「日記とメモ」にあります。</p>${det}`:''}
  <p class="rf brk">BIKKIE ／ ${new Date().getFullYear()}年${new Date().getMonth()+1}月${new Date().getDate()}日に作成</p></div>`;
}
const loadLib=(src,ok)=>ok()?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('lib'));document.head.appendChild(s)});
let pdfBusy=false;
async function getDl(){let dl=null;try{dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null}catch(e){}if(dl)return dl;
  return {save:async({filename,data})=>{const u=URL.createObjectURL(data),a=document.createElement('a');a.href=u;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);await new Promise(r=>setTimeout(r,700));return {status:'saved'}}}}
const saveErrMsg=e=>e&&e.code==='declined'?'保存をやめました':e&&e.code==='host_unavailable'?'このアプリでは保存できません。ブラウザで開いてください':'保存できませんでした';
async function pdfBlob(html,o={}){
  const box=document.createElement('div');
  try{
    await loadLib('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',()=>window.html2canvas);
    await loadLib('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',()=>window.jspdf&&window.jspdf.jsPDF);
    box.className='rep';box.innerHTML=html;document.body.appendChild(box);
    try{await document.fonts.ready}catch(e){}
    const bps=[...box.querySelectorAll('.brk')].map(el=>{let y=0,n=el;while(n&&n!==box){y+=n.offsetTop;n=n.offsetParent}return y}).filter(v=>v>0).sort((a,b)=>a-b);
    const cv=await window.html2canvas(box,{scale:2,backgroundColor:'#ffffff',logging:false,windowWidth:794});
    const k=cv.width/794,{jsPDF}=window.jspdf,pdf=new jsPDF({unit:'mm',format:'a4',compress:true});
    const mm=cv.width/210,top=8,pageH=Math.floor((297-top*2)*mm);
    let y=0,first=true;
    if(o.fit&&cv.height/mm>297&&cv.height/mm<=297*1.3){const s=297/(cv.height/mm),wd=210*s;pdf.addImage(cv.toDataURL('image/jpeg',.9),'JPEG',(210-wd)/2,0,wd,297);y=cv.height}
    while(y<cv.height-2){let end=y+pageH;if(end<cv.height){const cand=bps.map(v=>v*k).filter(v=>v>y+pageH*.5&&v<=end);if(cand.length)end=cand[cand.length-1]}else end=cv.height;
      const c=document.createElement('canvas');c.width=cv.width;c.height=Math.max(1,Math.round(end-y));c.getContext('2d').drawImage(cv,0,y,cv.width,c.height,0,0,cv.width,c.height);
      if(!first)pdf.addPage();pdf.addImage(c.toDataURL('image/jpeg',.9),'JPEG',0,first?0:top,210,c.height/mm);first=false;y=end}
    return pdf.output('blob');
  }finally{box.remove()}
}
async function pdfOut(html,filename,o={}){
  if(pdfBusy)return;const dl=await getDl();if(!dl)return;
  pdfBusy=true;toast('PDFを作成しています…');
  try{const b=await pdfBlob(html,o);await dl.save({filename,data:b});toast('PDFを保存しました')}
  catch(e){toast(saveErrMsg(e))}
  finally{pdfBusy=false}
}
function monthDoc(p,m){const [yy,mo]=m.split('-');return {html:reportHTML(p,m),filename:`BIKKIE_${p.name}_${yy}年${+mo}月.pdf`}}

function profileHTML(p){
  const sp=spOf(p),ag=age(p.birth),W=weights(p.id),w=W[W.length-1],hu=ag?human(ag.y,p.size,sp):null,st=dayStats(p.id);
  const has=v=>v!==undefined&&v!==null&&v!==''&&v!==false;
  const kv=(L,c,x)=>`<dl class="pk${c?' c'+c:''}${x?' '+x:''}">${L.map(([k,v])=>`<div><dt>${k}</dt><dd>${has(v)?esc(v):'—'}</dd></div>`).join('')}</dl>`;
  const neu=p.neuter&&(p.neuter==='済'?(p.sex==='メス'?'避妊済':'去勢済'):(p.sex==='メス'?'未避妊':'未去勢'));
  const cm=v=>has(v)?v+'cm':'';
  const ms=[];for(let i=11;i>=0;i--){const m=addM(curM(),-i),ks=Object.keys(st).filter(d=>d.slice(0,7)===m&&st[d].kg).sort();ms.push([m,ks.length?st[ks[ks.length-1]].kg:null])}
  const care=tasksOf(p.id),F=profItems(p),tm=+p.times||0,num=v=>v!==''&&isFinite(+v)?+v:null,r1=v=>Math.round(v*10)/10;
  const gs=F.map(x=>num(x.g)),sum1=gs.every(v=>v!==null)&&gs.length?r1(gs.reduce((a,b)=>a+b,0)):null;
  const food=F.length?`<table class="pft"><thead><tr><th>フード</th><th>種類</th><th>1回</th><th>1日合計</th></tr></thead><tbody>${F.map((x,i)=>`<tr><td>${esc(x.n)}</td><td>${esc(x.t)||'—'}</td><td>${gs[i]!==null?r1(gs[i])+'g':'—'}</td><td>${gs[i]!==null&&tm?r1(gs[i]*tm)+'g':'—'}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td colspan="2">合計（1日${tm?tm+'回':'回数未設定'}）</td><td>${sum1!==null?sum1+'g':'—'}</td><td>${sum1!==null&&tm?r1(sum1*tm)+'g':'—'}</td></tr></tfoot></table>`:'<p class="pno">フードは登録されていません。</p>';
  return `<style>${REPCSS}</style><div class="rp pf">${repHead('プロフィール',today().replace(/-/g,'/')+' 時点')}
  <div class="rp-p">${avatar(p)}<div><b>${esc(p.name)}</b><small>${esc([p.breed,sp==='dog'?'犬':'猫',p.sex].filter(Boolean).join('／'))}</small></div></div>
  <h3>基本情報</h3>${kv([['種類・品種',p.breed],['性別',p.sex],['避妊・去勢',neu],['誕生日',p.birth&&p.birth.replace(/-/g,'/')],['年齢',ag&&ag.t],['人間でいうと',has(hu)?'約'+hu+'歳（目安）':''],['サイズ',sp==='dog'?p.size:''],['出身地',p.pref],['毛色',p.coat],['毛並み',p.hair]],3)}
  <div class="pg2"><div><h3>からだ</h3>${kv([['最新体重',w?(+w.kg).toFixed(2)+'kg（'+w.date.slice(5).replace('-','/')+'）':''],['理想体重',IK(p)?IK(p)+'kg（自動）':''],['体型',p.bcs&&p.bcs+' '+BCS[+p.bcs]],['体高',cm(p.height)],['体長',cm(p.length)],['胸囲',cm(p.chest)],['首回り',cm(p.neck)],['ウエスト',cm(p.waist)],['ひざ〜かかと',cm(p.hock)],['体脂肪率（目安）',bfOf(p)!==null?bfOf(p)+'%':'']],2,'nb')}</div>
  <div><h3>ごはん</h3>${food}${(()=>{const F=feedCalc(p);return F.ok?`<p class="pno" style="margin-top:6px"><b>適正量（目安）</b>：1日 ${F.der}kcal${F.gDay?`・フード ${F.gDay}g（${F.items.map(x=>esc(x.n)+' '+x.day+'g').join('、')}）`:''}　運動量「${F.act[1]}」・食べる量「${F.app[1]}」で計算</p>`:''})()}</div></div>
  <h3>健康・連絡先</h3>${kv([['かかりつけ病院',p.vet],['病院の電話',p.vettel],['マイクロチップ',p.chip],['アレルギー・持病',p.allergy]],2,'wide')}
  ${p.memo?`<h3>メモ</h3><div class="rmemo">${esc(p.memo)}</div>`:''}
  <h3>ケア予定</h3>${care.length?`<table class="rtab pct"><thead><tr><th>予定</th><th>分類</th><th>くり返し</th><th>次回</th><th>前回</th><th>実施</th></tr></thead><tbody>${care.map(t=>{const last=(t.hist||[]).slice(-1)[0];return `<tr><td>${esc(t.name)}</td><td>${esc(t.cat||'')}</td><td>${t.unit==='none'?'1回のみ':esc(t.n)+UNIT[t.unit]+'ごと'}${offStr(t)?'<br><small style="color:#2d4f8f">'+offStr(t)+'おやすみ</small>':''}</td><td>${t.next?t.next.replace(/-/g,'/'):'—'}</td><td>${last?last.replace(/-/g,'/'):'—'}</td><td>${(t.hist||[]).length}回</td></tr>`}).join('')}</tbody></table>`:'<p class="pno">登録されたケア予定はありません。</p>'}
  ${ms.some(x=>x[1])?`<h3>体重の記録（最近12か月・各月の最後の記録／kg）</h3><table class="rtab pwt"><thead><tr>${ms.map(x=>`<th>${+x[0].slice(5)}月</th>`).join('')}</tr></thead><tbody><tr>${ms.map(x=>`<td>${x[1]?x[1].toFixed(2):'—'}</td>`).join('')}</tr></tbody></table>`:''}
  ${repFoot()}</div>`;
}
function profileDoc(p){return {html:profileHTML(p),filename:`BIKKIE_${p.name}_プロフィール.pdf`,o:{fit:true}}}
function profilePdf(pid){const p=S.pets[pid];if(!p)return;const d=profileDoc(p);return pdfOut(d.html,d.filename,d.o)}

/* ----- 読みこみを減らすしくみ：端末キャッシュ＋変わった分だけ読みこむ ----- */
const IDBN='bikkie-cache';let idbP=null;
function idb(){if(!idbP)idbP=new Promise(res=>{try{const r=indexedDB.open(IDBN,1);r.onupgradeneeded=()=>r.result.createObjectStore('c');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}});return idbP}
async function idbGet(k){const d=await idb();if(!d)return null;return new Promise(res=>{try{const q=d.transaction('c').objectStore('c').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}catch(e){res(null)}})}
async function idbPut(k,v){const d=await idb();if(!d)return;try{d.transaction('c','readwrite').objectStore('c').put(v,k)}catch(e){}}
function idbClear(){try{indexedDB.deleteDatabase(IDBN)}catch(e){}}
function syncDb(raw,ns){
  const MARGIN=5*60e3,FULL=7*864e5,TOMB=30*864e5,mem={},ld={},tm={};
  const key=p=>ns+'|'+p;
  const load=p=>ld[p]||(ld[p]=(async()=>{const v=await idbGet(key(p));mem[p]=v&&v.docs?v:{docs:{},sync:0,full:0};return mem[p]})());
  const persist=p=>{clearTimeout(tm[p]);tm[p]=setTimeout(()=>idbPut(key(p),mem[p]),400)};
  const snapOf=(c,fc)=>({docs:Object.entries(c.docs).map(([id,d])=>({id,exists:true,data:()=>d})),metadata:{fromCache:fc}});
  const apply=(c,docs)=>{docs.forEach(x=>{const d=x.data();if(!d)return;if(d._del)delete c.docs[x.id];else c.docs[x.id]=d;if(+d.u>c.sync)c.sync=+d.u})};
  async function full(p,c){const s=await raw.collection(p).get(),now=Date.now(),docs={};let mx=0;
    s.docs.forEach(x=>{const d=x.data();if(!d)return;if(+d.u>mx)mx=+d.u;if(d._del){if(now-(+d.u||0)>TOMB)raw.collection(p).doc(x.id).delete().catch(()=>{})}else docs[x.id]=d});
    c.docs=docs;c.sync=mx;c.full=now;persist(p)}
  const stale=c=>!c.full||Date.now()-c.full>FULL;
  const col=p=>{
    if(/\/ent$/.test(p))return raw.collection(p);
    const R=raw.collection(p);
    return {path:p,
      doc:id=>({id,
        get:async()=>{const s=await R.doc(id).get(),d=s.exists?s.data():null;return d&&!d._del?{id,exists:true,data:()=>d}:{id,exists:false,data:()=>undefined}},
        set:async d=>{const v={...d,u:Date.now()};const c=mem[p];if(c){c.docs[id]=v;persist(p)}return R.doc(id).set(v)},
        delete:async()=>{const c=mem[p];if(c){delete c.docs[id];persist(p)}return R.doc(id).set({id,_del:1,u:Date.now()})},
        purge:async()=>{const c=mem[p];if(c){delete c.docs[id];persist(p)}return R.doc(id).delete()}}),
      get:async()=>{const c=await load(p);
        if(stale(c))await full(p,c);else{const s=await R.where('u','>',c.sync-MARGIN).get();apply(c,s.docs);persist(p)}
        return snapOf(c,false)},
      onSnapshot:(cb,err)=>{let dead=false,stop=null;
        (async()=>{const c=await load(p);if(dead)return;
          if(Object.keys(c.docs).length)cb(snapOf(c,true));
          try{if(stale(c)){await full(p,c);if(dead)return;cb(snapOf(c,false))}}catch(e){if(err)err(e)}
          if(dead)return;
          stop=R.where('u','>',c.sync-MARGIN).onSnapshot(s=>{apply(c,s.docs);persist(p);cb(snapOf(c,false))},e=>{if(err)err(e)});
        })();
        return ()=>{dead=true;if(stop)stop()}}};
  };
  return {collection:col,raw};
}

/* ----- Firebase（GitHub版でのログインと同期） ----- */
const FB_CONFIG=(()=>{const c=window.BIKKIE_FIREBASE;return c&&c.apiKey&&c.projectId&&!/ここ|YOUR/.test(c.apiKey+c.projectId)?c:null})();  // firebase-config.js の設定
const FB_VER='10.14.1';
let FB=null,fbUser=null;
const fbEnc=v=>Array.isArray(v)?v.map(x=>Array.isArray(x)?{_a:fbEnc(x)}:fbEnc(x)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,x])=>x!==undefined).map(([k,x])=>[k,fbEnc(x)])):v;
const fbDec=v=>Array.isArray(v)?v.map(fbDec):v&&typeof v==='object'?(Object.keys(v).length===1&&Array.isArray(v._a)?fbDec(v._a):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fbDec(x)]))):v;
function fbDb(){const F=FB.fs,m=FB.m;
  const wq=q=>{const docs=q.docs.map(d=>({id:d.id,data:()=>fbDec(d.data())}));return {docs,size:docs.length,empty:!docs.length,metadata:q.metadata,docChanges:()=>[]}};
  const col=path=>({path,
    doc:id=>{const r=m.doc(F,path,id);return {id,path:path+'/'+id,
      get:async()=>{const x=await m.getDoc(r);return {id,exists:x.exists(),data:()=>x.exists()?fbDec(x.data()):undefined}},
      set:d=>m.setDoc(r,fbEnc(JSON.parse(JSON.stringify(d)))),delete:()=>m.deleteDoc(r)}},
    get:async()=>wq(await m.getDocs(m.collection(F,path))),
    onSnapshot:(cb,err)=>m.onSnapshot(m.collection(F,path),q=>cb(wq(q)),err||(()=>{})),
    where:(fl,op,v)=>{const Q=m.query(m.collection(F,path),m.where(fl,op,v));return {get:async()=>wq(await m.getDocs(Q)),onSnapshot:(cb,err)=>m.onSnapshot(Q,q=>cb(wq(q)),err||(()=>{}))}}});
  return {collection:col,doc:p=>{const i=p.lastIndexOf('/');return col(p.slice(0,i)).doc(p.slice(i+1))}}}
async function fbLoad(){
  const u=n=>`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-${n}.js`;
  const [app,auth,fs]=await Promise.all([import(u('app')),import(u('auth')),import(u('firestore'))]);
  const {admins:_a,inviteMax:_m,...cfg}=FB_CONFIG,a=app.initializeApp(cfg),au=auth.getAuth(a);au.languageCode='ja';
  FB={a:auth,auth:au,m:fs,fs:fs.getFirestore(a)};
}
const AUTHERR={'auth/invalid-credential':'メールアドレスかパスワードがちがいます','auth/wrong-password':'メールアドレスかパスワードがちがいます','auth/user-not-found':'メールアドレスかパスワードがちがいます','auth/invalid-email':'メールアドレスの形がちがいます','auth/missing-email':'メールアドレスを入れてください','auth/email-already-in-use':'このメールアドレスはもう登録されています。ログインしてください','auth/weak-password':'パスワードは6文字以上にしてください','auth/missing-password':'パスワードを入れてください','auth/too-many-requests':'何度も失敗したため、しばらくログインできません。少し時間をおいてください','auth/network-request-failed':'インターネットにつながっていないようです','auth/user-disabled':'このアカウントは使えなくなっています'};
const authMsg=e=>AUTHERR[e&&e.code]||'うまくいきませんでした。もう一度ためしてください';
function authView(mode,msg,ok){
  let el=$('#auth');if(!el){el=document.createElement('div');el.id='auth';document.body.appendChild(el)}
  el.hidden=false;document.body.classList.add('locked');
  const logo='<img class="svgi" src="img/logo.svg" alt="">';
  const pw=(id,ph,ac)=>`<label class="af">${ph}<span class="pw"><input id="${id}" name="${id==='a_pw'?'password':id}" type="password" autocomplete="${ac}" minlength="6" required><button type="button" class="eye" data-eye="${id}" aria-label="パスワードを表示">表示</button></span></label>`;
  const T={loading:['','<p class="am">読みこみ中…</p>'],
    login:['ログイン',`<label class="af">メールアドレス<input id="a_em" name="email" type="email" autocomplete="username" inputmode="email" required></label>${pw('a_pw','パスワード','current-password')}<label class="arm"><input type="checkbox" id="a_rem"${remOn()?' checked':''}><span>メールアドレスとログイン状態を記憶する<small>次からは開くだけで使えます。共用の端末ではチェックを外してください</small></span></label><button class="apri" type="submit">ログイン</button>
      <button type="button" class="alnk" data-am="reset">パスワードを忘れたとき</button><hr><p class="am">はじめての方（招待コードが必要です）</p><button type="button" class="asec" data-inv="1">アカウントを作る</button>`],
    signup:['アカウントを作る',`${invCode?`<p class="aok">招待コード <b>${esc(fmtCode(invCode))}</b> を確認しました</p>`:''}<label class="af">メールアドレス<input id="a_em" name="email" type="email" autocomplete="username" inputmode="email" required></label>${pw('a_pw','パスワード（6文字以上）','new-password')}${pw('a_pw2','パスワード（確認のためもう一度）','new-password')}<label class="arm"><input type="checkbox" id="a_rem"${remOn()?' checked':''}><span>メールアドレスとログイン状態を記憶する<small>次からは開くだけで使えます。共用の端末ではチェックを外してください</small></span></label><button class="apri" type="submit">アカウントを作る</button>
      <p class="am">メールアドレスがログインIDになります。パスワードを忘れたときは、このアドレスに再設定のメールが届きます。</p><button type="button" class="alnk" data-am="login">ログインにもどる</button>`],
    reset:['パスワードの再設定',`<p class="am">登録したメールアドレスに、新しいパスワードを決めるためのメールを送ります。</p><label class="af">メールアドレス<input id="a_em" type="email" autocomplete="email" inputmode="email" required></label><button class="apri" type="submit">再設定メールを送る</button>
      <p class="am">メールが届かないときは、迷惑メールのフォルダも見てください。</p><button type="button" class="alnk" data-am="login">ログインにもどる</button>`]}[mode];
  const em=($('#a_em')||{}).value||remEmail();
  el.innerHTML=`<form class="abox" id="af" novalidate><div class="abr">${logo}<div><b>BIKKIE</b><small>wan-nyan sukoyaka de are</small></div></div>${T[0]?`<h2>${T[0]}</h2>`:''}${msg?`<p class="amsg${ok?' ok':''}" role="alert">${esc(msg)}</p>`:''}${T[1]}</form>`;
  if($('#a_em'))$('#a_em').value=em;
  el.querySelectorAll('[data-am]').forEach(b=>b.addEventListener('click',()=>authView(b.dataset.am)));
  el.querySelectorAll('[data-inv]').forEach(b=>b.addEventListener('click',()=>invPop('signup')));
  el.querySelectorAll('[data-eye]').forEach(b=>b.addEventListener('click',()=>{const i=$('#'+b.dataset.eye),sh=i.type==='password';i.type=sh?'text':'password';b.textContent=sh?'かくす':'表示'}));
  const f=$('#af');f.addEventListener('submit',async ev=>{ev.preventDefault();const bt=f.querySelector('.apri');if(!bt||bt.disabled)return;
    const e=($('#a_em').value||'').trim(),p=$('#a_pw')?$('#a_pw').value:'';
    if(!e){authView(mode,'メールアドレスを入れてください');return}
    bt.disabled=true;bt.textContent='お待ちください…';
    try{
      if(mode!=='reset'){const r=$('#a_rem'),on=!r||r.checked;remSave(on,e);try{await FB.a.setPersistence(FB.auth,on?FB.a.browserLocalPersistence:FB.a.browserSessionPersistence)}catch(er){}}
      if(mode==='login')await FB.a.signInWithEmailAndPassword(FB.auth,e,p);
      else if(mode==='signup'){if(p!==$('#a_pw2').value){authView('signup','確認用のパスワードが一致しません');return}
        if(!invCode&&!FB_ADMINS.includes(e.toLowerCase())){invPop('signup');bt.disabled=false;bt.textContent='アカウントを作る';return}
        joining=true;const cr=await FB.a.createUserWithEmailAndPassword(FB.auth,e,p);
        try{if(FB_ADMINS.includes(e.toLowerCase()))await adminJoin(cr.user);else await claimInvite(cr.user,invCode)}catch(er){}
        joining=false;memberGate(cr.user)}
      else{await FB.a.sendPasswordResetEmail(FB.auth,e);authView('login','再設定のメールを送りました。メールのリンクから新しいパスワードを決めて、ここからログインしてください。',true);return}
    }catch(err){if(mode==='reset'&&err&&err.code==='auth/user-not-found'){authView('login','再設定のメールを送りました。メールのリンクから新しいパスワードを決めて、ここからログインしてください。',true);return}authView(mode,authMsg(err))}
  });
  const fi=el.querySelector('input');if(fi&&!em)fi.focus();
}
const REMK='bikkie_login';
function remOn(){try{const v=JSON.parse(localStorage.getItem(REMK)||'null');return !v||v.on!==false}catch(e){return true}}
function remEmail(){try{const v=JSON.parse(localStorage.getItem(REMK)||'null');return v&&v.on!==false&&v.email||''}catch(e){return ''}}
function remSave(on,email){try{localStorage.setItem(REMK,JSON.stringify(on?{on:true,email}:{on:false}))}catch(e){}}
function authHide(){const el=$('#auth');if(el)el.hidden=true;document.body.classList.remove('locked')}
function acctForm(){if(!fbUser)return;
  open('アカウント',`<div class="bkc"><h3>ログイン中</h3><p style="margin:0;font-weight:700;overflow-wrap:anywhere">${esc(fbUser.email||'')}</p><p class="hint" style="margin:0">ほかのスマホやパソコンでも、このメールアドレスとパスワードでログインすると同じ記録が見られます。</p></div>
  <div class="bkc"><h3>パスワードを変える</h3><p class="hint" style="margin:0">このメールアドレスに、新しいパスワードを決めるためのメールを送ります。</p><button type="button" class="eb" id="ac_rs" style="justify-self:start">再設定メールを送る</button></div>
  ${isAdmin(fbUser)?'<div class="bkc"><h3>招待コード（管理者だけに表示）</h3><p class="hint" style="margin:0">1つのコードで1人だけ登録できます。登録に使われると「使用済み」になります。</p><div id="adm"></div></div>':''}
  <button type="button" class="eb" id="ac_out" style="justify-self:start">ログアウト</button>`,null);if(isAdmin(fbUser))adminPanel();
  $('#ac_rs').addEventListener('click',async()=>{try{await FB.a.sendPasswordResetEmail(FB.auth,fbUser.email);toast('再設定のメールを送りました')}catch(e){toast(authMsg(e))}});
  $('#ac_out').addEventListener('click',async()=>{const b=$('#ac_out');if(!b.dataset.arm){b.dataset.arm='1';b.textContent='もう一度押すとログアウトします';return}try{await FB.a.signOut(FB.auth)}catch(e){}idbClear();setTimeout(()=>location.reload(),300)});
}
/* ----- 招待コード ----- */
const FB_ADMINS=((FB_CONFIG&&FB_CONFIG.admins)||[]).map(x=>String(x).toLowerCase());
const INV_MAX=(FB_CONFIG&&+FB_CONFIG.inviteMax)||6;
const isAdmin=u=>!!u&&FB_ADMINS.includes(String(u.email||'').toLowerCase());
let invCode='';
const normCode=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const fmtCode=v=>{const c=normCode(v);return c.length>4?c.slice(0,4)+'-'+c.slice(4):c};
function genCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=new Uint32Array(8);crypto.getRandomValues(r);return [...r].map(n=>A[n%A.length]).join('')}
const invRef=c=>FB.m.doc(FB.fs,'invites',normCode(c)),memRef=uid=>FB.m.doc(FB.fs,'members',uid);
async function invCheck(c){c=normCode(c);if(c.length!==8)return 'bad';try{const s=await FB.m.getDoc(invRef(c));if(!s.exists())return 'none';return s.data().used?'used':'ok'}catch(e){return 'err'}}
async function isMember(uid){try{return (await FB.m.getDoc(memRef(uid))).exists()}catch(e){return false}}
async function claimInvite(u,c){const b=FB.m.writeBatch(FB.fs),now=Date.now();
  b.update(invRef(c),{used:true,usedBy:u.uid,usedEmail:u.email||'',usedAt:now});
  b.set(memRef(u.uid),{uid:u.uid,email:u.email||'',code:normCode(c),joined:now});await b.commit()}
async function adminJoin(u){await FB.m.setDoc(memRef(u.uid),{uid:u.uid,email:u.email||'',code:'ADMIN',joined:Date.now()})}
function invPop(kind,msg){
  const el=$('#auth');let p=$('#apop');if(!p){p=document.createElement('div');p.id='apop';el.appendChild(p)}
  const join=kind==='join';
  p.innerHTML=`<form class="abox apb" id="ipf" novalidate role="dialog" aria-modal="true" aria-labelledby="ipt"><h2 id="ipt">招待コード</h2>
  <p class="am">${join?'登録を完了するには、招待コードを入力してください。':'BIKKIEは招待制です。あなたに届いた招待コードを入力してください。コードは登録のときに1度だけ使います。'}</p>
  ${msg?`<p class="amsg" role="alert">${esc(msg)}</p>`:''}
  <label class="af">招待コード<input id="i_code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="例：ABCD-2345" maxlength="9" style="font:700 22px/1 Fredoka,sans-serif;letter-spacing:.12em;text-align:center"></label>
  <button class="apri" type="submit">${join?'登録を完了する':'次へ'}</button>
  ${join?'<button type="button" class="alnk" id="i_out">ログアウトする</button>':'<button type="button" class="alnk" id="i_x">もどる</button><button type="button" class="alnk" id="i_ad" style="font-size:12px;color:var(--mut)">管理者の方はこちら</button>'}</form>`;
  const ic=$('#i_code');ic.value=fmtCode(invCode);ic.addEventListener('input',()=>{const v=fmtCode(ic.value);if(v!==ic.value)ic.value=v});ic.focus();
  if($('#i_x'))$('#i_x').addEventListener('click',()=>{p.remove()});
  if($('#i_ad'))$('#i_ad').addEventListener('click',()=>{invCode='';p.remove();authView('signup')});
  if($('#i_out'))$('#i_out').addEventListener('click',async()=>{try{await FB.a.signOut(FB.auth)}catch(e){}location.reload()});
  $('#ipf').addEventListener('submit',async ev=>{ev.preventDefault();const bt=$('#ipf .apri');if(bt.disabled)return;bt.disabled=true;bt.textContent='確認しています…';
    const c=normCode(ic.value),r=await invCheck(c);invCode=c;
    if(r!=='ok'){invPop(kind,{bad:'招待コードは英数字8文字です',none:'この招待コードは見つかりません。もう一度たしかめてください',used:'この招待コードはもう使われています',err:'確認できませんでした。インターネットの接続を確かめてください'}[r]);return}
    if(join){try{await claimInvite(fbUser,c);p.remove();location.reload()}catch(e){invPop('join','登録を完了できませんでした。もう一度ためしてください')}return}
    p.remove();authView('signup')});
}
async function invList(){const s=await FB.m.getDocs(FB.m.collection(FB.fs,'invites'));return s.docs.map(d=>d.data()).filter(x=>x&&x.code).sort((a,b)=>(b.created||0)-(a.created||0))}
async function adminPanel(){
  const box=$('#adm');if(!box)return;box.innerHTML='<p class="hint" style="margin:0">読みこみ中…</p>';
  let L=[];try{L=await invList()}catch(e){box.innerHTML='<p class="hint" style="margin:0">招待コードを読みこめませんでした</p>';return}
  const left=INV_MAX-L.length;
  box.innerHTML=`<p class="hint" style="margin:0">発行した招待コード：${L.length}／${INV_MAX}（使用済み ${L.filter(x=>x.used).length}）</p>
  ${left>0?`<div class="r2" style="align-items:end"><label>だれに渡すか（メモ）<input id="inv_memo" maxlength="30" placeholder="例：さとうさん"></label><button type="button" class="pri" id="inv_new" style="min-height:46px">招待コードを発行</button></div>`:'<p class="hint" style="margin:0">発行できる上限に達しています。使われていないコードを取り消すと、新しく発行できます。</p>'}
  <ul class="invl">${L.map(x=>`<li><code>${esc(fmtCode(x.code))}</code><span><b>${esc(x.memo||'（メモなし）')}</b><small>${x.used?'使用済み・'+esc(x.usedEmail||'')+'・'+new Date(x.usedAt).toLocaleDateString('ja-JP'):'まだ使われていません'}</small></span>${x.used?'':`<button type="button" class="eb" data-cp="${esc(x.code)}">コピー</button><button type="button" class="eb" data-rv="${esc(x.code)}">取り消す</button>`}</li>`).join('')||'<li class="hint">まだ発行していません</li>'}</ul>`;
  const nb=$('#inv_new');if(nb)nb.addEventListener('click',async()=>{nb.disabled=true;const c=genCode();
    try{await FB.m.setDoc(invRef(c),{code:c,memo:$('#inv_memo').value.trim().slice(0,30),by:fbUser.uid,created:Date.now(),used:false});toast('招待コード '+fmtCode(c)+' を発行しました')}catch(e){toast('発行できませんでした')}adminPanel()});
  box.querySelectorAll('[data-cp]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(fmtCode(b.dataset.cp));toast('コピーしました')}catch(e){toast(fmtCode(b.dataset.cp))}}));
  box.querySelectorAll('[data-rv]').forEach(b=>b.addEventListener('click',async()=>{if(!b.dataset.arm){b.dataset.arm='1';b.textContent='もう一度押すと取り消し';return}
    try{await FB.m.deleteDoc(invRef(b.dataset.rv));toast('取り消しました')}catch(e){toast('取り消せませんでした')}adminPanel()}));
}

async function startCloud(){
  if(window.claude&&window.claude.use){connect();return}
  if(!FB_CONFIG)return;
  authView('loading');
  try{await fbLoad()}catch(e){authView('loading','サーバーにつながりませんでした。インターネットの接続を確かめて、ページを読みこみ直してください');return}
    FB.a.onAuthStateChanged(FB.auth,u=>{
    if(!u){fbUser=null;authView('login');return}
    if(gated&&fbUser&&fbUser.uid!==u.uid){location.reload();return}
    fbUser=u;if(!joining)memberGate(u);
  });
}
let joining=false,gated=false;
async function memberGate(u){
  if(gated)return;
  let ok=await isMember(u.uid);
  if(!ok&&isAdmin(u)){try{await adminJoin(u);ok=true}catch(e){}}
  if(!ok){authView('login');invPop('join');return}
  gated=true;authHide();const ab=$('#acb');if(ab)ab.hidden=false;
  const D=fbDb();window.claude={use:async n=>n==='db'?D:n==='user'?{id:async()=>u.uid}:null};
  connect();
}

/* ----- color theme ----- */
const THEMES=[["greige", "キャラメル", "グレージュ×オレンジの明るい配色", "light", {}], ["night", "バム", "キャラメルの夜用（暗い）", "dark", {}], ["navy", "ミッドナイト", "夜でも見やすい紺色（暗い）", "dark", {"bg": "#0f1626", "ink": "#eef2fb", "mut": "#9ba7c1", "ln": "#26314a", "sf": "#172036", "band": "#1b2541", "bink": "#eef2fb", "acc": "#5b8cff", "acct": "#8fb0ff", "wt": "#eef2fb"}], ["clear", "ロウゴ", "濃い青に白いカード。文字と線をはっきり", "light", {}]];const THK='bikkie_theme';
const THV={greige:{bg:'#ffffff',ink:'#151413',band:'#e9e3db',sf:'#f5f2ed',acc:'#ff7a1a',ln:'#e7e1d9'},night:{bg:'#161513',ink:'#f3efe9',band:'#2a2723',sf:'#201e1b',acc:'#ff7a1a',ln:'#34302b'},clear:{band:'#dbdbdb',ink:'#000000',acc:'#ffb43a',bg:'#dbdbdb',ln:'#000000',pv:'linear-gradient(180deg,#dbdbdb 45%,#2f53c1 45%)'},clearl:{band:'#ffffff',ink:'#000000',acc:'#d65500',bg:'#ffffff',ln:'#7d8db0',pv:'linear-gradient(180deg,#fff 45%,#e3ecff 45%)'}};
function applyTheme(id){document.documentElement.dataset.th=THEMES.some(t=>t[0]===id)?id:'greige'}
function curTheme(){let v='';try{v=localStorage.getItem(THK)||''}catch(e){}return THEMES.some(t=>t[0]===v)?v:'greige'}
applyTheme(curTheme());
function themeForm(){
  const cur=curTheme();
  const card=(id,n,d,v)=>`<button type="button" class="thc${cur===id?' on':''}" data-th="${id}" aria-pressed="${cur===id}"><span class="pv" style="background:${v.pv||v.band}"><u style="background:${v.ink}"></u><s style="background:${v.acc}"></s><b style="background:${v.bg};box-shadow:inset 0 0 0 1px ${v.ln}"></b></span><span class="nm">${n}<small>${d}</small></span></button>`;
  open('カラー',`<p class="hint" style="margin:0 0 12px">押すとすぐに切りかわります。この端末だけに保存されます。</p><div class="thl">${THEMES.map(([id,n,d,sc,v])=>card(id,n,d,Object.keys(v).length?v:THV[id])).join('')}</div>`,null);
  document.querySelectorAll('.thc').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.th;try{localStorage.setItem(THK,id)}catch(e){}applyTheme(id);
    document.querySelectorAll('.thc').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b))});render()}));
}

/* ----- help / chart pdf ----- */
const pdfFrom=()=>addM(curM(),-5);
const HELP={
 today:['きょうの記録について',`<div class="hlp"><p>ごはん・トイレ・体調などの記録は、<b>今月をふくめて3か月分</b>（2か月前の1日まで）さかのぼって見たり、追加・修正したりできます。</p>
  <p>それより前の月は、月がかわると自動で<b>1か月ぶんのまとめ</b>になり、1件ずつの細かい記録は見られなくなります。</p>
  <p class="nt">細かい記録を手もとに残したいときは、<b>「LOG」タブ</b>から月ごとの記録をPDFで保存してください。</p></div>`],
 cal:['きろくのカレンダーとPDFについて',`<div class="hlp"><p>カレンダーで1件ずつの細かい記録が見られるのは<b>今月をふくめて3か月分</b>です。それより前の月は1か月ぶんのまとめになり、アイコンだけの表示になります。</p>
  <p>月ごとの記録は<b>「LOG」タブ</b>でPDFにして保存できます。PDFを作れるのは<b>今月をふくめた6か月分</b>です。</p>
  <p class="nt">6か月より前の月は、PDFのもとになる日記・メモが<b>自動で削除</b>され、PDFを作れなくなります。残しておきたい月は、<b>忘れずに半年以内にPDFで保存</b>してください。</p>
  <p>カレンダーのアイコンと、グラフの数値（体重・ごはんの量など）は削除されずに残ります。</p></div>`],
 chart:['グラフについて',`<div class="hlp"><p>体重・ごはんの量・トイレの回数・うんちのかたさ・体調の数値は、<b>記録をはじめた日からすべて</b>残ります（1匹につき最大25年）。</p>
  <p>「すべて」をえらぶと、登録してからの推移をまとめて見られます。期間が1年をこえると、ごはん・トイレ・うんち・体調は1か月ごとの平均で表示します。</p>
  <p class="nt">グラフは<b>「LOG」タブ</b>で、1か月・3か月・1年・5年・すべての期間ごとにPDFにして保存できます。</p></div>`]};
HELP.log=['LOGについて',`<div class="hlp"><p>この子の記録を、PDFにまとめて保存するページです。ほしいものをえらんで「まとめて保存」を押すと、1つずつ別のPDFファイルになって保存されます。</p>
  <p><b>きろく</b>：月ごとの記録（毎日の表・日記とメモ）。作れるのは今月をふくめた6か月分です。</p>
  <p><b>グラフ</b>：体重・ごはん・トイレ・うんち・体調の推移。期間ごとに1つのPDFになります。</p>
  <p><b>プロフィール</b>：マイページの内容（マイページの「PDFで保存」と同じものです）。</p>
  <p class="nt">6か月より前の月の記録は、日記・メモが自動で削除されてPDFを作れなくなります。<b>残したい月は半年以内に保存</b>してください。</p></div>`];
function helpPop(k){const h=HELP[k];if(h)open(h[0],h[1],null)}
function chartDoc(p,rng){
  const keep=S.rng;S.rng=rng;const host=document.createElement('div');host.style.cssText='position:fixed;left:-12000px;top:0;width:960px';host.setAttribute('aria-hidden','true');
  host.innerHTML=tChart(p);document.body.appendChild(host);const ob=obs.length;
  try{drawCharts(p);return chartDocFrom(p,host.querySelector('.cg'))}finally{obs.splice(ob).forEach(o=>o.disconnect());host.remove();S.rng=keep}
}
function chartDocFrom(p){const cg=arguments[1];const pid=p.id;if(!cg)return null;
  const tmp=document.createElement('div');tmp.className='rep';document.body.appendChild(tmp);const cs=getComputedStyle(tmp),rv_=t=>t.replace(/var\((--[\w-]+)\)/g,(_,n)=>cs.getPropertyValue(n).trim()||'#888');
  const font='"Zen Maru Gothic",sans-serif';
  const svgSt=rv_(`<style>text{font-size:13px;fill:var(--mut);font-family:${font}}.gl{stroke:var(--ln);stroke-width:1}.lb{fill:var(--ink);font-weight:900;paint-order:stroke;stroke:var(--sf);stroke-width:4px}</style>`);
  const cards=[...cg.querySelectorAll(':scope>.card')].map((c,ci)=>{const k=c.cloneNode(true);
    k.querySelectorAll('.fig').forEach((fg,i)=>{const sv=c.querySelectorAll('.fig')[i].querySelector('svg'),W=ci===0?712:344,H=fg.classList.contains('tall')?250:fg.classList.contains('short')?70:170,fn=CHF[fg.id];const inner=fn?fn(W,H):sv.innerHTML;
      fg.outerHTML=`<div class="rfig"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" style="display:block;overflow:visible">${svgSt}${rv_(inner)}</svg></div>`});
    return `<div class="rcd brk">${rv_(k.innerHTML)}</div>`});
  tmp.remove();
  const lab=(RNG.find(r=>r[0]===S.rng)||[0,'すべて'])[1],n=rangeDays(pid),from=addD(today(),-(n-1));
  const html=`<style>${REPCSS}
  .rcg{display:grid;grid-template-columns:1fr 1fr;gap:12px}.rcd{border:1px solid #e7e1d9;border-radius:12px;padding:10px 14px;break-inside:avoid}.rcd:first-child{grid-column:1/-1}
  .rcd h3{font-size:14px;margin:0 0 4px;border:0;padding:0}.rcd .big{font-size:22px;font-weight:900;margin:0 0 6px}.rcd .big small{display:block;font-size:11px;font-weight:500;color:#6b635b}
  .rcd .lg{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:11px;margin:6px 0 0}.rcd .lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:3px;vertical-align:-1px}
  .rfig{margin-top:4px}</style><div class="rp">${repHead('グラフ（'+lab+'）',from.replace(/-/g,'/')+' 〜 '+today().replace(/-/g,'/'))}
  <div class="rp-p brk">${avatar(p)}<div><b>${esc(p.name)}</b><small>${esc([p.breed,p.sex,spOf(p)==='dog'&&p.size].filter(Boolean).join('／'))}</small></div></div>
  ${n>400?'<p class="brk" style="font-size:11px;color:#6b635b;margin:0 0 8px">期間が長いので、ごはん・トイレ・うんち・体調は1か月ごとの平均です。</p>':''}
  <div class="rcg">${cards.join('')}</div>${repFoot()}</div>`;
  return {html,filename:`BIKKIE_${p.name}_グラフ_${lab}.pdf`,o:{fit:true}};
}

/* ----- 理想体重（自動） ----- */
const BW={dog:{'トイ・プードル':[2,4],'チワワ':[1.5,3],'ミニチュア・ダックスフンド':[4,5.5],'カニンヘン・ダックスフンド':[3,4],'ポメラニアン':[1.5,3],'柴犬':[7,11],'豆柴':[4,7],'ミニチュア・シュナウザー':[5,8],'ヨークシャー・テリア':[1.5,3],'シー・ズー':[4.5,8],'マルチーズ':[2,3.2],'フレンチ・ブルドッグ':[8,14],'ゴールデン・レトリーバー':[25,34],'ラブラドール・レトリーバー':[25,36],'パピヨン':[2,4.5],'ウェルシュ・コーギー・ペンブローク':[10,13],'キャバリア・キング・チャールズ・スパニエル':[5.5,8],'ジャック・ラッセル・テリア':[5,7],'パグ':[6.3,8.1],'ボストン・テリア':[5,11],'ビション・フリーゼ':[3,6],'ペキニーズ':[3,5.5],'ミニチュア・ピンシャー':[4,6],'イタリアン・グレーハウンド':[3.5,5],'ボーダー・コリー':[14,22],'シェットランド・シープドッグ':[6,12],'日本スピッツ':[5,10],'日本テリア':[3,5],'狆':[2,4],'秋田犬':[30,50],'甲斐犬':[11,18],'紀州犬':[15,25],'四国犬':[15,25],'北海道犬':[18,30],'ビーグル':[8,14],'ウエスト・ハイランド・ホワイト・テリア':[6,10],'ノーフォーク・テリア':[5,6],'ケアーン・テリア':[6,7.5],'ミニチュア・プードル':[5,8],'スタンダード・プードル':[18,30],'シベリアン・ハスキー':[16,27],'サモエド':[17,30],'バーニーズ・マウンテン・ドッグ':[35,50],'グレート・ピレニーズ':[40,60],'ジャーマン・シェパード':[22,40],'ドーベルマン':[30,40],'ブルドッグ':[18,25],'ボルゾイ':[25,48],'ワイマラナー':[25,40]},
 cat:{'日本猫':[3,5.5],'スコティッシュ・フォールド':[3,6],'マンチカン':[2.5,4.5],'アメリカン・ショートヘア':[3.5,7],'ブリティッシュ・ショートヘア':[4,8],'ラグドール':[4.5,9],'ノルウェージャン・フォレスト・キャット':[4,9],'メイン・クーン':[5,11],'ロシアンブルー':[3,5.5],'ベンガル':[3.5,7],'シャム':[2.5,5],'ペルシャ':[3,6.5],'ヒマラヤン':[3,6],'エキゾチック・ショートヘア':[3,6.5],'ミヌエット':[2.5,4.5],'サイベリアン':[4.5,9],'ソマリ':[3,5],'アビシニアン':[3,5],'ラガマフィン':[4.5,9],'シンガプーラ':[2,3.5],'バーマン':[3,7],'トンキニーズ':[2.5,5.5],'スフィンクス':[3,5.5],'デボン・レックス':[2.5,4.5],'セルカーク・レックス':[3,7]}};
const SZW={'超小型':[1.5,4],'小型':[4,10],'中型':[10,25],'大型':[25,45]};
const BCSF={1:.8,2:.9,3:1,4:1.15,5:1.3};
/* 体脂肪率（犬・Mawby ほか 2004）：ウエスト＝骨盤まわり、ひざ〜かかと（cm） */
function bfOf(p){if(spOf(p)!=='dog')return null;const PC=+p.waist,HS=+p.hock;if(!(PC>0&&HS>0)||!['オス','メス'].includes(p.sex))return null;
  const v=p.sex==='オス'?-1.4*HS+0.77*PC+4:-1.7*HS+0.93*PC+5;return v>=5&&v<=60?Math.round(v*10)/10:null}
function bfWhy(p){if(spOf(p)!=='dog'||bfOf(p)!==null)return '';const PC=+p.waist,HS=+p.hock;if(!(PC>0)&&!(HS>0))return '';
  if(!(PC>0&&HS>0))return 'ウエストとひざ〜かかとの両方を入れると、体脂肪率から計算します';
  if(!['オス','メス'].includes(p.sex))return '性別を登録すると、体脂肪率から計算します';
  return 'ウエストとひざ〜かかとの数値をもう一度確認してください（体脂肪率が'+Math.round(p.sex==='オス'?-1.4*HS+0.77*PC+4:-1.7*HS+0.93*PC+5)+'%と出たため使っていません）'}
const BFIDEAL=20;
/* 体格からの理想体重（BIKKIE独自の目安）：胸囲と体長を円柱とみなした重さ×0.9、体脂肪率で半分だけ補正、品種かサイズの範囲（±20%）に収める */
function frameKg(p,R){if(spOf(p)!=='dog')return null;const C=+p.chest,L=+p.length;if(!(C>0&&L>0))return null;
  let kg=C*C*L/(4*Math.PI)/1000*.9;const bf=bfOf(p);if(bf!==null)kg*=Math.sqrt((1-bf/100)/(1-BFIDEAL/100));
  if(R)kg=Math.min(R[1]*1.2,Math.max(R[0]*.8,kg));return kg}
function idealOf(p){return memo('i'+p.id,()=>idealOf0(p))}
function idealOf0(p){
  const sp=spOf(p);if(sp!=='dog'&&sp!=='cat')return null;
  if(!p.birth)return {why:'誕生日を登録すると表示します'};
  let mo=null;if(p.birth){const B=pd(p.birth),N=new Date();mo=(N.getFullYear()-B.getFullYear())*12+N.getMonth()-B.getMonth();if(N.getDate()<B.getDate())mo--}
  const adult=sp==='dog'&&p.size==='大型'?18:12;
  if(mo!==null&&mo<adult)return {growing:true,why:'成長期のため、理想体重は1歳'+(adult===18?'半':'')+'ごろから表示します'};
  let R=(BW[sp]||{})[p.breed],src=p.breed&&R?p.breed+'の目安':null;
  if(!R&&sp==='dog'&&SZW[p.size]){R=SZW[p.size];src=p.size+'犬の目安'}
  if(!R&&sp==='cat'){R=[3,5.5];src='猫の一般的な目安'}
  const W=weights(p.id),w=W[W.length-1],bcs=+p.bcs,bf=bfOf(p),fk=frameKg(p,R);let kg,how,frame=false;
  if(fk!==null){kg=fk;frame=true;how='胸囲と体長から出した体格の重さを、'+(bf!==null?'体脂肪率（約'+bf+'%）で調整し、':'')+(R?src+'に合わせて':'')+'計算（BIKKIE独自の目安）'}
  else if(w&&bf!==null){kg=+w.kg*(1-bf/100)/(1-BFIDEAL/100);how='ウエストと足の長さから出した体脂肪率（約'+bf+'%）をもとに、体脂肪'+BFIDEAL+'%になる体重として計算'}
  else if(w&&bcs){kg=+w.kg/BCSF[bcs];how=bcs===3?'体型が「理想」なので、いまの体重':'いまの体重と体型「'+BCS[bcs]+'」から計算'}
  else if(w&&R){kg=Math.min(R[1],Math.max(R[0],+w.kg));how='体型が未登録のため、いまの体重を'+src+'の範囲に合わせた値'}
  else if(w){kg=+w.kg;how='いまの体重'}
  else if(R){kg=(R[0]+R[1])/2;how=src+'の中間'}
  else return {why:'体重か品種・サイズを登録すると表示します'};
  return {kg:Math.round(kg*10)/10,range:R,src,how,frame,bf:w&&bf!==null?bf:null}}
const IK=p=>{const r=idealOf(p);return r&&r.kg?r.kg:''};

/* ----- 1日に必要なカロリーと適正量（目安） ----- */
const ACT=[['low','少なめ',.8],['mid','ふつう',1],['high','多め',1.2]];
const APP=[['small','小食',.95],['mid','ふつう',1],['big','大食い',1.05]];
const FRESH=['ブッチ','ココグルメ','ペトコトフーズ'];
function kcalDef(n,t,sp){if(t==='ウェット')return sp==='cat'?85:90;if(n==='手づくりごはん')return 130;if(n==='手づくり＋ドライフード')return 250;if(FRESH.includes(n))return 120;return sp==='cat'?380:360}
function lifeOf(p,sp,mo){const y=mo/12,neu=p.neuter!=='未';
  if(sp==='cat'){if(mo<12)return [2.5,'子ねこ（1歳未満）'];if(y>=11)return [1.1,'シニア（11歳〜）'];return neu?[1.2,'成猫・避妊去勢済']:[1.4,'成猫・未避妊未去勢']}
  if(mo<4)return [3,'子犬（4か月未満）'];if(mo<12)return [2,'子犬（4か月〜1歳）'];
  const sen=p.size==='大型'?6:7;if(y>=sen)return neu?[1.4,`シニア（${sen}歳〜）・避妊去勢済`]:[1.5,`シニア（${sen}歳〜）`];
  return neu?[1.6,'成犬・避妊去勢済']:[1.8,'成犬・未避妊未去勢']}
const NOCALC=['手づくりごはん','手づくり＋ドライフード','療法食（動物病院）','その他'];
const feedSkip=p=>[[p.food,p.k1],[p.food2,p.k2]].some(([n,k])=>NOCALC.includes(n)&&!(+k>0))||(!!String(p.foodx||'').trim()&&!(+p.kx>0));
const MEMO={v:-1,m:{}};function memo(k,fn){if(MEMO.v!==VER)MEMO.v=VER,MEMO.m={};return k in MEMO.m?MEMO.m[k]:(MEMO.m[k]=fn())}
function feedCalc(p){return memo('f'+p.id,()=>feedCalc0(p))}
function feedCalc0(p){
  if(feedSkip(p))return {ok:false,skip:true,why:'手づくり・療法食・その他・一覧にないフードは「kcal／100g」を入れると計算します'};
  const sp=spOf(p),W=weights(p.id),w=W[W.length-1];
  if(!w)return {ok:false,why:'体重を記録すると計算できます'};
  if(!p.birth)return {ok:false,why:'誕生日を登録すると計算できます'};
  const B=pd(p.birth),N=new Date();let mo=(N.getFullYear()-B.getFullYear())*12+N.getMonth()-B.getMonth();if(N.getDate()<B.getDate())mo--;mo=Math.max(0,mo);
  const bcs=+p.bcs||3,IKv=IK(p),I0=idealOf(p)||{},bf=I0.bf??null,frame=!!I0.frame,useIdeal=!!IKv&&(frame||bf!==null||(!!+p.bcs&&bcs!==3)),kg=useIdeal?IKv:+w.kg;
  const bAdj=useIdeal?1:({1:1.2,2:1.1,3:1,4:.9,5:.8}[bcs]||1);
  const [lf,lfl]=lifeOf(p,sp,mo),a=ACT.find(x=>x[0]===p.act)||ACT[1],e=APP.find(x=>x[0]===p.app)||APP[1];
  const rer=70*Math.pow(kg,.75),base=rer*lf*bAdj,der=base*a[2]*e[2];
  const tm=+p.times||2;
  const it=[[p.food,p.ft1,p.g1,p.k1],[p.food2,p.ft2,p.g2,p.k2],[p.foodx,p.ftx,p.gx,p.kx]].filter(x=>x[0]).map(([n,t,g,k],i)=>{const man=i===2||NOCALC.includes(n);return {n,t:t||'',g:+g||0,kc:man?+k:kcalDef(n,t,sp),own:man}});
  let tot=0;
  if(it.length){const all=it.every(x=>x.g>0);
    if(all){const cur=it.reduce((s,x)=>s+x.g*tm*x.kc/100,0),r=der/cur;it.forEach(x=>{x.day=x.g*tm*r})}
    else{const share=der/it.length;it.forEach(x=>{x.day=share/x.kc*100})}
    it.forEach(x=>{x.day=Math.round(x.day);x.meal=Math.round(x.day/tm)});tot=it.reduce((s,x)=>s+x.day,0)}
  return {ok:true,sp,kg,useIdeal,bf,frame,wkg:+w.kg,bcs,bAdj,mo,lf,lfl,act:a,app:e,rer,base,der:Math.round(der),tm,items:it,gDay:tot}}
const feedJudge=(g,F)=>{if(!F||!F.ok||!F.gDay||!g)return null;const r=g/F.gDay;return r<.85?['少なめ','lo',r]:r>1.15?['多め','hi',r]:['適正','ok',r]};
function feedInfo(){const p=S.pets[S.cur];if(!p)return;const F=feedCalc(p);
  if(!F.ok){open('ごはんの適正量（目安）',`<p>${esc(F.why)}。</p>`,null);return}
  const r1=v=>Math.round(v);
  open('ごはんの適正量（目安）',`<div class="fdi">
  <div class="fdbig"><small>1日に必要なカロリー</small><b>${F.der}<span>kcal</span></b>${F.gDay?`<small>フードにすると</small><b>${F.gDay}<span>g／日</span></b>`:''}</div>
  ${F.items.length?`<table class="fdt"><thead><tr><th>フード</th><th>100gあたり</th><th>1日</th><th>1回（${F.tm}回）</th></tr></thead><tbody>${F.items.map(x=>`<tr><td>${esc(x.n)}${x.t?'（'+esc(x.t)+'）':''}</td><td>${x.kc}kcal<small>${x.own?'入力した値':'自動（目安）'}</small></td><td><b>${x.day}g</b></td><td>${x.meal}g</td></tr>`).join('')}</tbody></table>`:'<p class="hint">プロフィールにフードを登録すると、グラム数で表示します。</p>'}
  <h3>計算のしかた</h3>
  <ol class="fdc">
   <li>${F.useIdeal?(F.frame?`体格（胸囲・体長${F.bf!==null?'・体脂肪率':''}）から出した理想体重 <b>${F.kg}kg</b> で計算`:F.bf!==null?`ウエストと足の長さから出した体脂肪率（約${F.bf}%）をもとに、理想体重 <b>${F.kg}kg</b> で計算`:`体型が「${BCS[F.bcs]}」なので、理想体重 <b>${F.kg}kg</b> で計算`):`体重 <b>${F.kg}kg</b>`}で、休んでいるときに使うカロリー：70×体重<sup>0.75</sup>＝<b>${r1(F.rer)}kcal</b></li>
   <li>${esc(F.lfl)}の係数 <b>×${F.lf}</b>${F.bAdj!==1?`、体型「${BCS[F.bcs]}」の調整 <b>×${F.bAdj}</b>`:''} → ${r1(F.base)}kcal</li>
   <li>この子の個性：運動量「${F.act[1]}」<b>×${F.act[2]}</b>、食べる量「${F.app[1]}」<b>×${F.app[2]}</b> → <b>${F.der}kcal</b></li>
   ${F.items.length?`<li>${F.items.every(x=>x.g)?'いまのフードの混ぜ方（1回の量の割合）のまま':'カロリーをフードの数で等分して'}、それぞれのグラム数にしています</li>`:''}
  </ol>
  <p class="hint">「自動（目安）」は、一覧のメーカー品をドライ・ウェットなどの種類ごとの一般的な値で計算したものです。手づくり・療法食・その他・一覧にないフードは、プロフィールで入力した値を使います。</p>
  <p class="hint">おやつ（はみがきで記録したデンタルガムもふくむ）は、カロリー（kcal）を入れた分だけ、ごはんのカロリーに足して「適正かどうか」を判定します。カロリーが空のおやつは判定に入れません。</p>
  <p class="nt">これは一般的な計算式による目安です。病気の治療中や療法食のとき、獣医師から量の指示があるときは、そちらを優先してください。</p></div>`,null)}

/* ----- LOG（PDFまとめて保存） ----- */
const logMonths=()=>[0,1,2,3,4,5].map(i=>addM(curM(),-i));
const logKeys=()=>{const p=S.pets[S.cur],st=p?dayStats(p.id):{},ks=Object.keys(st);return [...logMonths().filter(m=>ks.some(d=>d.slice(0,7)===m)).map(m=>'m:'+m),...RNG.map(r=>'c:'+r[0]),'p']};
function logChip(k,label,sub,off){const on=!off&&S.logSel&&S.logSel.has(k);return `<label class="lgc${off?' off':''}"${off?' aria-disabled="true"':''}><input type="checkbox" name="logk" value="${k}"${on?' checked':''}${off?' disabled':''}><span><b>${label}</b>${sub?`<small>${sub}</small>`:''}</span></label>`}
function tLog(p){
  if(!S.logSel)S.logSel=new Set();
  {const st0=dayStats(p.id);for(const k of [...S.logSel])if(k.startsWith('m:')&&!Object.keys(st0).some(d=>d.slice(0,7)===k.slice(2)))S.logSel.delete(k)}
  const st=dayStats(p.id),has=m=>Object.keys(st).some(d=>d.slice(0,7)===m);
  const n=S.logSel.size;
  return `<div class="card logc">
  <div class="dnav"><h2>LOG<span style="font-size:14px;font-weight:700;margin-left:8px;color:var(--mut)">PDFまとめて保存</span></h2><button class="hq" data-a="help" data-v="log" aria-label="使い方と注意">?</button></div>
  <p class="hint" style="margin:0 0 14px">${esc(p.name)}のPDFを、ほしいものだけえらんで一度に保存できます。PDFは1つずつ別のファイルになります。</p>
  <section class="lgs"><h3>きろく<small>月ごとの記録（今月をふくめた6か月分）</small></h3><div class="lgg">${logMonths().map((m,i)=>has(m)?logChip('m:'+m,m.slice(0,4)+'年'+(+m.slice(5))+'月',i===0?'今月':i===5?'まもなく削除':''):logChip('m:'+m,m.slice(0,4)+'年'+(+m.slice(5))+'月','記録なし',true)).join('')}</div></section>
  <section class="lgs"><h3>グラフ<small>期間ごとの推移</small></h3><div class="lgg">${RNG.map(r=>logChip('c:'+r[0],r[1],'')).join('')}</div></section>
  <section class="lgs"><h3>プロフィール<small>マイページの内容</small></h3><div class="lgg lg1">${logChip('p','プロフィール','')}</div></section>
  <div class="lgb"><button class="eb" data-a="logall">すべてえらぶ</button><button class="eb" data-a="lognone"${n?'':' disabled'}>えらびなおす</button><span class="sp"></span>
  <button class="pri lgsv" data-a="logsave"${n?'':' disabled'}>${n?`えらんだ${n}件をPDFで保存`:'保存するPDFをえらんでください'}</button></div>
  <div id="logp" class="hint" role="status" aria-live="polite" style="margin:10px 0 0"></div></div>`;
}
function bindLog(){document.querySelectorAll('input[name=logk]').forEach(c=>c.addEventListener('change',()=>{if(c.checked)S.logSel.add(c.value);else S.logSel.delete(c.value);
  const n=S.logSel.size,b=$('.lgsv'),r=$('[data-a=lognone]');if(b){b.disabled=!n;b.textContent=n?`えらんだ${n}件をPDFで保存`:'保存するPDFをえらんでください'}if(r)r.disabled=!n}))}
async function logSave(){
  const p=S.pets[S.cur];if(!p||!S.logSel||!S.logSel.size)return;if(pdfBusy){toast('ほかのPDFを作成中です。少し待ってからもう一度押してください');return}
  const keys=logKeys().filter(k=>S.logSel.has(k)),dl=await getDl();if(!dl)return;
  pdfBusy=true;const pr=t=>{const el=$('#logp');if(el)el.textContent=t};const btn=$('.lgsv');if(btn)btn.disabled=true;let ok=0;
  try{for(let i=0;i<keys.length;i++){const k=keys[i];
      const d=k==='p'?profileDoc(p):k.startsWith('m:')?monthDoc(p,k.slice(2)):chartDoc(p,+k.slice(2));if(!d)continue;
      pr(`PDFを作成しています… ${i+1}／${keys.length}（${d.filename.replace(/^BIKKIE_|\.pdf$/g,'')}）`);
      const b=await pdfBlob(d.html,d.o||{});await dl.save({filename:d.filename,data:b});ok++}
    pr(`${ok}件のPDFを保存しました`);toast(ok+'件のPDFを保存しました');
  }catch(e){console.error('LOG',e);pr(ok?`${ok}件保存したところで止まりました：${saveErrMsg(e)}`:saveErrMsg(e));toast(saveErrMsg(e))}
  finally{pdfBusy=false;if(btn)btn.disabled=false}
}

/* ----- まとめて記録 ----- */
const BKSEL='bikkie_bulk_sel';
function bulkForm(kind){
  const pets=petList();if(pets.length<2){toast('2匹以上いるときに使えます');return}
  let sel=[];try{sel=JSON.parse(localStorage.getItem(BKSEL)||'[]').filter(id=>S.pets[id])}catch(e){}
  if(!sel.length)sel=pets.map(p=>p.id);
  const sps=['dog','cat'].filter(sp=>pets.some(p=>spOf(p)===sp));
  const snks=[...new Set(Object.values(S.ent).filter(x=>x.type==='snack'&&x.name).sort((a,b)=>(a.date+a.time)<(b.date+b.time)?1:-1).map(x=>x.name))].slice(0,8);
  const f=`<fieldset><legend>記録する内容</legend>${seg('bk',[['meal','ごはん'],['snack','おやつ'],['walk','さんぽ']],kind||'meal')}</fieldset>
  <div class="r2"><label>日付<input type="date" id="f_date" value="${esc(S.day)}" min="${liveFrom()}" max="${today()}"></label><label>時刻<input type="time" id="f_time" value="${nowT()}"></label></div>
  <fieldset><legend>記録する子 <span id="bkn" class="hint" style="margin:0"></span></legend>
  <div class="offq" style="margin:0 0 8px"><button type="button" class="eb" data-bs="all">全員</button><button type="button" class="eb" data-bs="dog">犬だけ</button><button type="button" class="eb" data-bs="cat">猫だけ</button><button type="button" class="eb" data-bs="none">全部はずす</button></div>
  <div class="bps">${pets.map(p=>`<label class="bp"><input type="checkbox" name="bp" value="${esc(p.id)}" data-sp="${spOf(p)}"${sel.includes(p.id)?' checked':''}><span>${avatar(p)}<b>${esc(p.name)}</b></span></label>`).join('')}</div></fieldset>
  <div id="bk_meal"><fieldset><legend>食べた量</legend>${seg('eat',EAT,'完食')}</fieldset><p class="hint" style="margin:6px 0">マイページに登録したフードと1回の量で記録します。</p><ul class="bkl" id="bkl"></ul></div>
  <div id="bk_snack">${snBox(sps,{},snks,1)}</div>
  <div id="bk_walk"><label>さんぽの時間（分）<input type="number" inputmode="numeric" min="1" id="f_walk" value="30"></label><div class="segs">${[15,30,45,60,90].map(n=>`<button type="button" class="eb" data-wk="${n}">${n}分</button>`).join('')}</div></div>
  <label>メモ（全員に入ります）<input id="f_memo" placeholder="気づいたことがあれば"></label>`;
  open('まとめて記録',f,()=>{
    const ids=[...document.querySelectorAll('#mf input[name=bp]:checked')].map(x=>x.value).filter(id=>S.pets[id]);
    if(!ids.length){toast('記録する子をえらんでください');return false}
    const k=rv('bk'),dt=iv('f_date')||today(),tm=iv('f_time')||nowT(),memo=iv('f_memo');
    if(dt<liveFrom()||dt>today()){toast('記録できるのは2か月前の1日からきょうまでです');return false}
    let L=[],skip=[];
    if(k==='meal'){const eat=rv('eat');ids.forEach(id=>{const p=S.pets[id],it=profItems(p).map(x=>({...x,g:x.g===''||x.g==null?'':+x.g})),g=it.reduce((a,x)=>a+(+x.g||0),0);
      if(!it.length){skip.push(p.name);return}L.push({pet:id,type:'meal',kind:'ごはん',items:it,food:itemsStr(it),g:g?Math.round(g*10)/10:'',eat})})}
    else if(k==='snack'){const name=iv('f_sn'),g=iv('f_sg'),n=iv('f_snn'),kc=iv('f_skc');if(!name&&!g&&!n&&!kc){toast('おやつの名前か量を入れてください');return false}
      ids.forEach(id=>L.push({pet:id,type:'snack',name,g:g===''?'':+g,n:n===''?'':+n,kc:kc===''?'':+kc}))}
    else{const w=parseInt(iv('f_walk'));if(!(w>0)){toast('さんぽの時間を入れてください');return false}ids.forEach(id=>L.push({pet:id,type:'cond',walk:w,sym:[]}))}
    if(!L.length){toast('フードが登録されていないため記録できませんでした');return false}
    try{localStorage.setItem(BKSEL,JSON.stringify(ids))}catch(e){}
    L=L.map(e=>({...e,id:'e'+nid(),date:dt,time:tm,memo}));
    bulkSave(L);S.day=dt;
    toast(L.length+'匹に'+(k==='meal'?'ごはん':k==='snack'?'おやつ':'さんぽ')+'を記録しました'+(skip.length?'（フード未登録：'+skip.join('、')+'）':''));
  });
  const upd=()=>{const k=rv('bk');['meal','snack','walk'].forEach(x=>$('#bk_'+x).hidden=x!==k);
    const ids=[...document.querySelectorAll('#mf input[name=bp]:checked')].map(x=>x.value);$('#bkn').textContent='（'+ids.length+'匹）';
    $('#bkl').innerHTML=ids.map(id=>{const p=S.pets[id],it=profItems(p),g=it.reduce((a,x)=>a+(+x.g||0),0);return `<li><b>${esc(p.name)}</b><span>${it.length?esc(it.map(x=>x.n+(x.t?'（'+x.t+'）':'')+(+x.g?' '+x.g+'g':'')).join('×'))+(g?'<em>＝'+Math.round(g*10)/10+'g</em>':'<i>（量は未登録）</i>'):'<i>フード未登録のため記録されません</i>'}</span></li>`}).join('')};
  upd();$('#mf').addEventListener('change',upd);
  document.querySelectorAll('[data-bs]').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.bs;document.querySelectorAll('#mf input[name=bp]').forEach(c=>c.checked=v==='all'||c.dataset.sp===v);upd()}));
  snWire(sps);
  document.querySelectorAll('[data-wk]').forEach(b=>b.addEventListener('click',()=>{$('#f_walk').value=b.dataset.wk}));
}
async function bulkSave(L){
  L.forEach(e=>S.ent[e.id]=e);VER++;render();
  if(S.demo)return;if(S.mode!=='db'){saveLocal();return}
  const srt=(a,b)=>(a.time||'')<(b.time||'')?-1:1;
  for(const e of L){
    if(e.pet===entFor){await saveDays(e.pet,[e.date]);refreshPrev(e.pet,[e.date]);continue}
    try{const ref=petCol(e.pet,'day').doc(e.date),ex=await ref.get(),cur=ex.exists&&Array.isArray((ex.data()||{}).items)?ex.data().items:[];
      await ref.set({id:e.date,pet:e.pet,date:e.date,month:e.date.slice(0,7),items:cur.filter(x=>x&&x.id!==e.id).concat([e]).sort(srt)});
      const pm=e.date.slice(0,7);if(isLiveDone(pm)){const d=await petCol(e.pet,'day').get(),all=[];d.docs.forEach(x=>{const v=x.data();if(v&&v.month===pm&&Array.isArray(v.items))v.items.forEach(i=>all.push({...i,pet:e.pet,date:v.date}))});
        await putSum(buildSum(e.pet,pm,all,S.sum[sumKey(e.pet,pm)]||null))}
    }catch(err){saveErr(err)}}
}

/* ----- backup / restore ----- */
const SAFE=/^[A-Za-z0-9_\-.~:@+]{1,120}$/,isDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v),isMon=v=>typeof v==='string'&&/^\d{4}-\d{2}$/.test(v);
const okId=v=>typeof v==='string'&&SAFE.test(v)&&v!=='.'&&v!=='..';
async function collectAll(pid){
  const one=pid&&S.pets[pid];
  const out={app:'BIKKIE',v:1,exported:new Date().toISOString(),pets:one?[one]:petList(),tasks:Object.values(S.tasks).filter(t=>!one||t.pet===pid),presets:one?[]:Object.values(S.presets).filter(x=>x.id!=='fpd'),entries:[],sums:[]};
  if(S.mode==='db'&&!S.demo){let i=0;for(const p of out.pets){i++;toast('バックアップを作成中… '+i+'/'+out.pets.length+'匹');
      const d=await petCol(p.id,'day').get();d.docs.forEach(x=>{const v=x.data();if(v&&v.date&&Array.isArray(v.items))v.items.forEach(e=>out.entries.push({...e,pet:p.id,date:v.date}))});
      const s=await petCol(p.id,'sum').get();s.docs.forEach(x=>{const v=x.data();if(v&&v.month)out.sums.push({...v,pet:p.id})})}}
  else{out.entries=Object.values(S.ent).filter(e=>!one||e.pet===pid);out.sums=Object.values(S.sum).filter(x=>!one||x.pet===pid)}
  return out}
async function doBackup(pid){
  const dl=await getDl();if(!dl)return;
  try{const one=pid&&S.pets[pid],B=await collectAll(one?pid:null);const n=new Date(),nm=`BIKKIE_バックアップ_${one?String(one.name).replace(/[\\/:*?"<>|\s]/g,'_').slice(0,20)+'_':''}${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())}.json`;
    await dl.save({filename:nm,data:new Blob([JSON.stringify(B)],{type:'application/json'})});toast(one?one.name+'のバックアップを保存しました':B.pets.length+'匹分のバックアップを保存しました')}
  catch(e){toast(saveErrMsg(e))}}
function parseBackup(txt){
  let B;try{B=JSON.parse(txt)}catch(e){return null}
  if(!B||B.app!=='BIKKIE'||!Array.isArray(B.pets))return null;
  const pets=B.pets.filter(p=>p&&okId(p.id)&&typeof p.name==='string').map(p=>({...p,photo:''}));const ids=new Set(pets.map(p=>p.id));
  return {exported:typeof B.exported==='string'?B.exported:'',pets,
    tasks:(Array.isArray(B.tasks)?B.tasks:[]).filter(t=>t&&okId(t.id)&&ids.has(t.pet)),
    presets:(Array.isArray(B.presets)?B.presets:[]).filter(x=>x&&okId(x.id)&&x.id!=='fpd'),
    entries:(Array.isArray(B.entries)?B.entries:[]).filter(e=>e&&okId(e.id)&&ids.has(e.pet)&&isDate(e.date)&&T[e.type]),
    sums:(Array.isArray(B.sums)?B.sums:[]).filter(x=>x&&ids.has(x.pet)&&isMon(x.month)&&x.days&&typeof x.days==='object').map(x=>({...x,id:'s_'+x.month}))}}
async function doRestore(R){
  const all=new Set([...Object.keys(S.demo?{}:S.pets),...R.pets.map(p=>p.id)]);
  if(all.size>MAX){toast('復元すると'+all.size+'匹になり、上限の'+MAX+'匹をこえるため復元できません');return}
  if(S.demo){S.demo=false;S.pets={};S.ent={};S.sum={};S.tasks={...dbTasks};S.presets={...dbPresets}}
  R.pets.forEach(p=>S.pets[p.id]=p);R.tasks.forEach(t=>{S.tasks[t.id]=t;dbTasks[t.id]=t});R.presets.forEach(x=>{S.presets[x.id]=x;dbPresets[x.id]=x});
  R.entries.forEach(e=>S.ent[e.id]=e);R.sums.forEach(x=>{const k=sumKey(x.pet,x.month);if(!S.sum[k])S.sum[k]=x});
  if(!S.pets[S.cur])S.cur=R.pets[0]&&R.pets[0].id;render();
  if(S.mode!=='db'){R.pets.forEach(p=>applyArchive(p.id));saveLocal();render();toast(R.pets.length+'匹のデータを復元しました');return}
  try{let i=0;
    for(const p of R.pets){i++;toast('復元中… '+i+'/'+R.pets.length+'匹');await db.collection(base+'pets').doc(p.id).set(p);
      for(const x of R.sums.filter(x=>x.pet===p.id))await petCol(p.id,'sum').doc(x.id).set(x);
      const dates=[...new Set(R.entries.filter(e=>e.pet===p.id).map(e=>e.date))];
      for(const d of dates){const ref=petCol(p.id,'day').doc(d),ex=await ref.get(),cur=ex.exists&&Array.isArray((ex.data()||{}).items)?ex.data().items:[];
        const mine=R.entries.filter(e=>e.pet===p.id&&e.date===d),ids=new Set(mine.map(e=>e.id));
        await ref.set({id:d,pet:p.id,date:d,month:d.slice(0,7),items:cur.filter(e=>!ids.has(e.id)).concat(mine).sort((a,b)=>(a.time||'')<(b.time||'')?-1:1)})}}
    for(const t of R.tasks)await db.collection(base+'tasks').doc(t.id).set(t);
    for(const x of R.presets)await db.collection(base+'presets').doc(x.id).set(x);
    entFor=null;subEnt();toast(R.pets.length+'匹のデータを復元しました');
  }catch(e){saveErr(e)}}
function backupForm(){
  let R=null;
  open('バックアップと復元',`<div class="bkc"><h3>バックアップを保存</h3><p class="hint">登録している${petList().length}匹ぶんのプロフィール・記録・まとめデータ・ケア予定・フードのプリセットを、1つのファイル（.json）にまとめて保存します。</p><button type="button" class="pri" id="bk_save">すべての子のバックアップを保存</button></div>
  <div class="bkc"><h3>バックアップから復元</h3><p class="hint">保存したバックアップファイルを選んでください。同じ子はファイルの内容で上書きされ、いまいない子は追加されます。いまいる子が消えることはありません。ペットのページの「ひとりバックアップ」で保存した1匹分のファイルも、ここから復元できます。</p>
  <label class="eb bkf">ファイルを選ぶ<input type="file" id="bk_file" accept=".json,application/json"></label><div id="bk_info"></div></div>`,null);
  $('#bk_save').addEventListener('click',()=>{close();doBackup()});
  $('#bk_file').addEventListener('change',ev=>{const file=ev.target.files[0];if(!file)return;const rd=new FileReader();rd.onload=()=>{R=parseBackup(String(rd.result));
    $('#bk_info').innerHTML=R?`<div class="bki"><b>${R.pets.length}匹</b>（${esc(R.pets.slice(0,6).map(p=>p.name).join('、'))}${R.pets.length>6?' ほか':''}）<br>記録 ${R.entries.length}件・まとめデータ ${R.sums.length}か月分・ケア予定 ${R.tasks.length}件${R.exported?'<br>'+esc(R.exported.slice(0,10).replace(/-/g,'/'))+' に作成':''}</div><button type="button" class="pri" id="bk_go">この内容で復元する</button>`:'<p class="hint" style="color:var(--warn)">BIKKIEのバックアップファイルではないようです。</p>';
    const g=$('#bk_go');if(g)g.addEventListener('click',()=>{if(!g.dataset.arm){g.dataset.arm='1';g.textContent='もう一度押すと復元します';return}close();doRestore(R)})};rd.readAsText(file)});
}

function tCare(p){
  const L=tasksOf(p.id);
  return `<div class="two"><div>
    <div class="dnav"><h2>${esc(p.name)}のケア予定</h2><button class="addp" data-a="addtask">＋ 予定を追加</button></div>
    ${L.length?`<ul class="ct">${L.map(t=>{const [s,c]=status(t),last=(t.hist||[]).slice(-1)[0];return `<li><div><b>${esc(t.name)}</b> <span class="st8 ${c}">${s}</span><small>${esc(t.cat||'')}・${t.unit==='none'?'1回のみ':esc(t.n)+UNIT[t.unit]+'ごと'}${offStr(t)?'・'+offStr(t)+'はおやすみ':''}・次回 ${t.next?fmtD(t.next):'未設定'}${last?'・前回 '+fmtD(last):''}${t.memo?'・'+esc(t.memo):''}</small></div><button class="eb" data-a="task" data-v="${esc(t.id)}">編集</button><button class="done" data-a="done" data-v="${esc(t.id)}">済みにする</button></li>`}).join('')}</ul>`:`<div class="empty">ケア予定はまだありません。<br><button class="lnk" data-a="addtask">＋ ワクチンや予防薬の予定を追加</button></div>`}
  </div>
  <aside class="side"><div class="card"><h3>使いかた</h3><p class="hint" style="font-size:15px">「済みにする」を押すと今日の日付で記録され、くり返しの間隔から次回の日付が自動で入ります。${spOf(p)==='dog'?'フィラリアやノミ・ダニの薬は地域によってお休みする月があります。予定の「編集」で「おやすみする月」をえらぶと、その月は「おやすみ中」になり、次回日もお休み明けに自動でずれます。':''}</p></div>
  <div class="card"><h3>ほかの子の予定</h3>${petList().filter(x=>x.id!==p.id).map(x=>{const t=tasksOf(x.id).find(t=>t.next);if(!t)return '';const [s,c]=status(t);return `<div class="tk"><div><b>${esc(x.name)}：${esc(t.name)}</b><small>${fmtD(t.next)}</small></div><span class="st8 ${c}">${s}</span></div>`}).join('')||'<p class="hint">ほかの子の予定はありません。</p>'}</div></aside></div>`;
}

/* ---------- modal ---------- */
let M={save:null,del:null,armed:false};
function open(title,body,save,delFn){
  $('#mt').textContent=title;$('#mb').innerHTML=body;M={save,del:delFn,armed:false};
  const d=$('#mdel');d.hidden=!delFn;d.textContent='削除';$('#mf button[type=submit]').hidden=!save;$('#mf [data-a=close].ghost').textContent=save?'キャンセル':'閉じる';
  $('#mod').hidden=false;setTimeout(()=>{const f=$('#mb input:not([type=radio]):not([type=checkbox]):not([type=date]):not([type=time]),#mb textarea');if(f&&window.innerWidth>700)f.focus()},30);
}
function close(){$('#mod').hidden=true;M={save:null,del:null,armed:false}}
const seg=(name,opts,val)=>`<div class="segs" role="radiogroup">${opts.map(o=>{const [v,l,c]=Array.isArray(o)?o:[o,o];return `<label class="seg"><input type="radio" name="${name}" value="${esc(v)}"${String(val)===String(v)?' checked':''}><span>${c?`<i style="background:${c}"></i>`:''}${esc(l)}</span></label>`}).join('')}</div>`;
const rv=n=>{const x=document.querySelector(`#mf input[name="${n}"]:checked`);return x?x.value:''};
const iv=id=>{const x=document.getElementById(id);return x?x.value.trim():''};

function entryForm(type,e){
  const isNew=!e;e=e||{type,date:S.day,time:S.day===today()?nowT():'12:00'};type=e.type;
  let f=`<div class="r2"><label>日付<input type="date" id="f_date" value="${esc(e.date)}" min="${liveFrom()}" max="${today()}"></label><label>時刻<input type="time" id="f_time" value="${esc(e.time)}"></label></div>`;
  const lastMeal=isNew&&type==='meal'?entsOf(S.cur).filter(x=>x.type==='meal'&&(x.kind||'ごはん')==='ごはん').sort((a,b)=>(a.date+a.time)<(b.date+b.time)?1:-1)[0]:null;
  const prof=profItems(S.pets[S.cur]||{});
  const lastIt=lastMeal&&Array.isArray(lastMeal.items)?lastMeal.items:[];
  const mealBox=kind=>{
    const items=Array.isArray(e.items)&&e.items.length?e.items:(isNew&&prof.length?prof.map(x=>{const l=lastIt.find(y=>y.n===x.n&&(y.t||'')===x.t);return{...x,g:x.g!==''&&x.g!=null?x.g:l?l.g:(prof.length===1&&lastMeal?lastMeal.g:'')}}):null);
    if(kind==='ごはん'&&items)return `<div class="mrows">${items.map((x,i)=>`<label class="mrow"><span>${esc(x.n)}${x.t?`<small>${esc(x.t)}</small>`:''}</span><input type="number" inputmode="decimal" min="0" step="1" id="mi_${i}" data-n="${esc(x.n)}" data-t="${esc(x.t||'')}" value="${esc(x.g??'')}"><em>g</em></label>`).join('')}<p class="mtot">合計 <b id="mtot">0</b> g<small>プロフィールのフードから自動で入っています</small></p></div>`;
    return `<div class="r2"><label>量（g）<input type="number" inputmode="decimal" min="0" step="1" id="f_g" value="${esc(e.g??(kind==='ごはん'&&lastMeal?lastMeal.g:''))}"></label><label>フード名<input id="f_food" value="${esc(e.food??(kind==='ごはん'?(lastMeal?lastMeal.food:(foodStr(S.pets[S.cur])||'')):''))}"></label></div>`};
  if(type==='meal')f+=`<div id="mealbox">${mealBox(e.kind||'ごはん')}</div><fieldset><legend>食べた量</legend>${seg('eat',EAT,e.eat||'完食')}</fieldset>`;
  if(type==='snack'){const past=[...new Set(entsOf(S.cur).filter(x=>x.type==='snack'&&x.name).sort((a,b)=>(a.date+a.time)<(b.date+b.time)?1:-1).map(x=>x.name))].slice(0,8);const last=isNew?entsOf(S.cur).filter(x=>x.type==='snack').sort((a,b)=>(a.date+a.time)<(b.date+b.time)?1:-1)[0]:null;
    f+=snBox([spOf(S.pets[S.cur]||{})],{name:e.name??(last?last.name:''),g:e.g??(last?last.g:''),n:e.n??(last?last.n:''),kc:e.kc??(last?last.kc:'')},past)}
  if(type==='pee')f+=`<fieldset><legend>量</legend>${seg('amt',AMT,e.amt||'ふつう')}</fieldset><fieldset><legend>色</legend>${seg('col',PEEC.map(c=>[c[0],c[0],c[1]]),e.col||'ふつう')}</fieldset><p class="hint">赤っぽい尿、何度も行くのに少ししか出ない状態が続くときは早めに受診を。</p>`;
  if(type==='poop')f+=`<fieldset><legend>かたさ</legend>${seg('hard',[1,2,3,4].map(h=>[h,HARD[h]]),e.hard?hd(e):3)}</fieldset><fieldset><legend>色</legend>${seg('col',POOC.map(c=>[c[0],c[0],c[1]]),e.col||'茶色')}</fieldset><fieldset><legend>量</legend>${seg('amt',AMT,e.amt||'ふつう')}</fieldset><p class="hint">黒っぽい・赤っぽい・白っぽい便や、水っぽい便が続くときは早めに受診を。</p>`;
  if(type==='weight')f+=`<label>体重（kg）<input type="number" inputmode="decimal" min="0" step="0.01" id="f_kg" value="${esc(e.kg??(weights(S.cur).slice(-1)[0]||{}).kg??'')}"></label>`;
  if(type==='brush')f+=`<fieldset><legend>方法</legend>${seg('how',['歯ブラシ','歯みがきシート','デンタルガム','その他'],e.how||'歯ブラシ')}</fieldset><div id="gumbox"${e.how==='デンタルガム'?'':' hidden'}>${snBox([spOf(S.pets[S.cur]||{})],{name:e.name??'',g:e.g??'',n:e.n??'',kc:e.kc??''},[],0,'gum')}</div>`;
  if(type==='cond')f+=`<fieldset><legend>元気度</legend>${seg('lv',[5,4,3,2,1].map(l=>[l,LV[l],LVC[l]]).concat([[0,'つけない']]),e.id?(+e.lv||0):4)}</fieldset><label>さんぽ（分）<input type="number" inputmode="numeric" min="0" id="f_walk" value="${esc(e.walk??'')}"></label><fieldset><legend>気になる様子</legend><div class="segs">${SYM.map(s=>`<label class="seg"><input type="checkbox" name="sym" value="${s}"${(e.sym||[]).includes(s)?' checked':''}><span>${s}</span></label>`).join('')}</div></fieldset>`;
  f+=`<label>${type==='note'?'日記':'メモ'}<textarea id="f_memo" rows="${type==='note'?6:2}" placeholder="${type==='note'?'今日のようす、できるようになったこと、おでかけの思い出など':'気づいたことがあれば'}">${esc(e.memo||'')}</textarea></label>`;
  open((isNew?'':'編集：')+T[type].n,f,()=>{
    const dt=iv('f_date')||S.day;if(dt<liveFrom()||dt>today()){toast('記録できるのは2か月前の1日からきょうまでです');return false}
    const o={...e,id:e.id||'e'+nid(),pet:e.pet||S.cur,type,date:dt,time:iv('f_time')||nowT(),memo:iv('f_memo'),ts:Date.now()};
    if(type==='meal'){o.kind=e.kind||'ごはん';o.eat=rv('eat');const rows=[...document.querySelectorAll('#mf [id^=mi_]')];
      if(rows.length){const it=rows.map(r=>({n:r.dataset.n,t:r.dataset.t,g:r.value===''?'':+r.value}));o.items=it;const tot=it.reduce((a,x)=>a+(+x.g||0),0);o.g=tot||'';const used=it.filter(x=>+x.g>0);o.food=itemsStr(used.length?used:it)}
      else{o.g=iv('f_g')===''?'':+iv('f_g');o.food=iv('f_food');delete o.items}}
    if(type==='snack'){o.name=iv('f_sn');o.g=iv('f_sg')===''?'':+iv('f_sg');o.n=iv('f_snn')===''?'':+iv('f_snn');o.kc=iv('f_skc')===''?'':+iv('f_skc');if(!o.name&&!o.g&&!o.n&&!o.kc){toast('おやつの名前か量を入れてください');return false}}
    if(type==='pee'){o.amt=rv('amt');o.col=rv('col')}
    if(type==='poop'){o.hard=+rv('hard');o.col=rv('col');o.amt=rv('amt')}
    if(type==='brush'){o.how=rv('how');if(o.how==='デンタルガム'){o.name=iv('f_sn');o.g=iv('f_sg')===''?'':+iv('f_sg');o.n=iv('f_snn')===''?'':+iv('f_snn');o.kc=iv('f_skc')===''?'':+iv('f_skc')}else{delete o.name;delete o.g;delete o.n;delete o.kc}}
    if(type==='weight'){const k=parseFloat(iv('f_kg'));if(!(k>0)){toast('体重を入力してください');return false}o.kg=+k.toFixed(2)}
    if(type==='cond'){o.lv=+rv('lv');o.walk=iv('f_walk')===''?'':+iv('f_walk');o.sym=[...document.querySelectorAll('#mf input[name=sym]:checked')].map(x=>x.value)}
    if(type==='note'&&!o.memo){toast('日記を書いてください');return false}
    put('ent',o);S.day=o.date;toast(T[type].n+'を記録しました');
  },isNew?null:()=>{del('ent',e.id);toast('記録を削除しました')});
  if(type==='snack')snWire([spOf(S.pets[S.cur]||{})]);
  if(type==='brush'){snWire([spOf(S.pets[S.cur]||{})],'gum');document.querySelectorAll('#mf input[name=how]').forEach(r=>r.addEventListener('change',()=>{$('#gumbox').hidden=rv('how')!=='デンタルガム'}))}
  if(type==='meal'){
    const tot=()=>{const t=$('#mtot');if(t)t.textContent=[...document.querySelectorAll('#mf [id^=mi_]')].reduce((a,r)=>a+(+r.value||0),0)};
    tot();$('#mealbox').addEventListener('input',tot);
    
  }
}

function petForm(p){
  const isNew=!p;p=p||{};
  const f=`<fieldset><legend>アイコン</legend><div class="icn">${Object.entries(ICONS).map(([k,v])=>`<label title="${v.n}"><input type="radio" name="icon" value="${k}" aria-label="${v.n}"${iconOf(p)===k?' checked':''}><span>${avatar({icon:k})}</span></label>`).join('')}</div></fieldset>
  <label>名前 *<input id="p_name" maxlength="30" value="${esc(p.name||'')}" required></label>
  <div class="r2"><div id="breedbox">${breedField(spOf(p),p.breed)}</div><label>誕生日<input type="date" id="p_birth" value="${esc(p.birth||'')}" max="${today()}"></label></div>
  <div class="r2"><label>出身地<select id="p_pref"><option value="">選んでください</option>${PREFS.map(x=>`<option${x===p.pref?' selected':''}>${x}</option>`).join('')}</select></label><span></span></div>
  <div class="r2"><fieldset><legend>性別</legend>${seg('sex',['オス','メス'],p.sex||'')}</fieldset><fieldset id="neubox"${[].includes(spOf(p))?' hidden':''}><legend>避妊・去勢</legend>${seg('neu',['済','未'],p.neuter||'')}</fieldset></div>
  <fieldset id="sizebox"${spOf(p)==='dog'?'':' hidden'}><legend>サイズ（年齢換算に使用）</legend>${seg('size',[['超小型','超小型（〜4kg）'],['小型','小型（〜10kg）'],['中型','中型（〜25kg）'],['大型','大型（25kg〜）']],p.size||'')}</fieldset>
  <div class="r2" id="coatbox">${coatField(spOf(p),p.coat,p.hair)}</div>
  <div class="r3"><label>体高（cm）<input type="number" step="0.1" min="0" id="p_height" value="${esc(p.height||'')}"></label><label>体長（cm）<input type="number" step="0.1" min="0" id="p_length" value="${esc(p.length||'')}"></label><label>胸囲（cm）<input type="number" step="0.1" min="0" id="p_chest" value="${esc(p.chest||'')}"></label><label>首回り（cm）<input type="number" step="0.1" min="0" id="p_neck" value="${esc(p.neck||'')}"></label>${isNew?`<label>いまの体重（kg）<input type="number" step="0.01" min="0" id="p_kg"></label>`:''}</div>
  <fieldset id="msbox"${spOf(p)==='dog'?'':' hidden'}><legend>理想体重の計算用（犬）</legend><div class="r2"><label>ウエスト（cm）<input type="number" step="0.1" min="0" id="p_waist" value="${esc(p.waist||'')}"></label><label>ひざ〜かかと（cm）<input type="number" step="0.1" min="0" id="p_hock" value="${esc(p.hock||'')}"></label></div><p class="hint" style="margin:4px 0 0">ウエストは、後ろ足のつけ根の前（いちばんくびれたあたり）を1周。長さは後ろ足のひざのお皿からかかとまで。上の胸囲・体長とあわせて、理想体重を計算します。</p></fieldset>
  <fieldset><legend>体型（ボディコンディション）</legend>${seg('bcs',[1,2,3,4,5].map(b=>[b,b+' '+BCS[b]]),p.bcs||'')}</fieldset>
  <div class="r2"><label>かかりつけ病院<input id="p_vet" value="${esc(p.vet||'')}"></label><label>病院の電話<input type="tel" id="p_vettel" value="${esc(p.vettel||'')}"></label></div>
  <label>マイクロチップ番号<input id="p_chip" value="${esc(p.chip||'')}"></label>
  <div id="fpbox">${fpBar(spOf(p))}</div>
  <div id="foodbox" style="display:grid;gap:14px">${foodField(spOf(p),p)}</div>
  <fieldset><legend>この子の個性（ごはんの適正量の計算に使います）</legend>
   <div class="r2"><div><p class="hint" style="margin:0 0 6px">運動量</p>${seg('act',ACT.map(x=>[x[0],x[1]]),p.act||'mid')}</div><div><p class="hint" style="margin:0 0 6px">食べる量</p>${seg('app',APP.map(x=>[x[0],x[1]]),p.app||'mid')}</div></div></fieldset>
  <label>アレルギー・持病<input id="p_allergy" value="${esc(p.allergy||'')}"></label>
  <label>メモ（性格・好きなもの・苦手なもの）<textarea id="p_memo" rows="3">${esc(p.memo||'')}</textarea></label>
  ${isNew?`<label style="display:flex;gap:10px;align-items:center;font-weight:500"><input type="checkbox" id="p_pre" checked style="width:22px;height:22px"><span id="prelab">${presetLabel(spOf(p))}</span></label>`:`<label id="swapbox" style="display:${offTasks(p.id,spOf(p)).length?'flex':'none'};gap:10px;align-items:center;font-weight:500"><input type="checkbox" id="p_swap" checked style="width:22px;height:22px"><span id="swaplab">${swapLabel(p.id,spOf(p))}</span></label>`}`;
  open(isNew?'新しい子を登録':'プロフィールを編集',f,()=>{
    const name=iv('p_name');if(!name){toast('名前を入力してください');return false}
    if(isNew&&!S.demo&&petList().length>=MAX){toast('登録できるのは'+MAX+'匹までです');return false}
    if(isNew&&S.demo){const keep=Object.values(S.presets).filter(x=>x.id!=='fpd');S.demo=false;S.pets={};S.ent={};S.sum={};S.tasks={...dbTasks};S.presets={...dbPresets};keep.forEach(x=>put('presets',x))}
    const num=id=>{const v=parseFloat(iv(id));return v>0?v:''};
    const o={...p,id:p.id||'p'+nid(),icon:rv('icon')||'d2',name,breed:iv('p_breed'),birth:iv('p_birth'),pref:iv('p_pref'),sex:rv('sex'),neuter:[].includes(spOf({icon:rv('icon')}))?'':rv('neu'),size:spOf({icon:rv('icon')})==='dog'?rv('size'):'',coat:iv('p_coat'),hair:iv('p_hair'),height:num('p_height'),length:num('p_length'),chest:num('p_chest'),neck:num('p_neck'),waist:spOf({icon:rv('icon')})==='dog'?num('p_waist'):'',hock:spOf({icon:rv('icon')})==='dog'?num('p_hock'):'',ideal:'',bcs:+rv('bcs')||'',vet:iv('p_vet'),vettel:iv('p_vettel'),chip:iv('p_chip'),...readFood(),act:rv('act')||'mid',app:rv('app')||'mid',allergy:iv('p_allergy'),memo:iv('p_memo'),photo:'',created:p.created||Date.now()};
    const kg=isNew?num('p_kg'):'',pre=isNew&&$('#p_pre')&&$('#p_pre').checked,swap=!isNew&&$('#p_swap')&&$('#p_swap').checked&&$('#swapbox').style.display!=='none';
    S.cur=o.id;put('pets',o);subEnt();
    if(kg)put('ent',{id:'e'+nid(),pet:o.id,type:'weight',date:today(),time:nowT(),kg:+kg.toFixed(2),memo:'',ts:Date.now()});
    if(swap){const sp=spOf(o);offTasks(o.id,sp).forEach(t=>del('tasks',t.id));const have=tasksOf(o.id).map(t=>t.name);PRESETS[sp].filter(x=>!have.includes(x[0])).forEach(([n,c,k,u])=>put('tasks',{id:'t'+nid(),pet:o.id,name:n,cat:c,n:k,unit:u,next:'',memo:'',hist:[]}))}
    if(pre)PRESETS[spOf(o)].forEach(([n,c,k,u])=>put('tasks',{id:'t'+nid(),pet:o.id,name:n,cat:c,n:k,unit:u,next:'',memo:'',hist:[]}));
    if(isNew){S.tab='today';S.day=today();toast(name+'を登録しました')}else toast('保存しました');
  },isNew?null:()=>{const id=p.id;tasksOf(id).forEach(t=>del('tasks',t.id));delPetData(id);del('pets',id);S.cur=null;toast(p.name+'を削除しました')});
  document.querySelectorAll('#mf input[name=icon]').forEach(r=>r.addEventListener('change',()=>{const sp=spOf({icon:rv('icon')}),L=COAT[sp];let c=iv('p_coat'),h=iv('p_hair');if(L){if(!L.c.includes(c))c='';if(!L.h.includes(h))h=''}else if(COAT.dog.c.includes(c)||COAT.cat.c.includes(c))c='';$('#coatbox').innerHTML=coatField(sp,c,h);let b=iv('p_breed');if(!(BREED[sp]||[]).includes(b))b='';$('#breedbox').innerHTML=breedField(sp,b);const ok=x=>(FOOD[sp]||[]).includes(x)?x:'';$('#sizebox').hidden=sp!=='dog';if($('#msbox'))$('#msbox').hidden=sp!=='dog';$('#neubox').hidden=[].includes(sp);if($('#prelab'))$('#prelab').textContent=presetLabel(sp);if($('#swapbox')){const ch=sp!==spOf(p)||offTasks(p.id,sp).length>0;$('#swapbox').style.display=ch?'flex':'none';$('#swaplab').textContent=swapLabel(p.id,sp)}const cf=readFood();cf.food=ok(cf.food);cf.food2=ok(cf.food2);for(const k of ['ft1','ft2','ftx'])if(!(FT[sp]||[]).includes(cf[k]))cf[k]='';$('#foodbox').innerHTML=foodField(sp,cf);$('#fpbox').innerHTML=fpBar(sp)}));
  watchFood();
  $('#fpbox').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const sp=spOf({icon:rv('icon')});
    if(b.dataset.fpa){const x=S.presets[b.dataset.fpa];if(x){$('#foodbox').innerHTML=foodField(sp,x);toast('「'+x.name+'」を入れました')}}
    else if(b.dataset.fpd){if(!b.dataset.arm){b.dataset.arm='1';b.textContent='削除?';return}const x=S.presets[b.dataset.fpd];del('presets',b.dataset.fpd);$('#fpbox').innerHTML=fpBar(sp);if(x)toast('「'+x.name+'」を削除しました')}
    else if(b.dataset.fps){if(Object.values(S.presets).filter(x=>!x.kind).length>=FPMAX){toast('プリセットは'+FPMAX+'件までです');return}const fd=readFood();if(!fd.food&&!fd.food2&&!fd.foodx){toast('先にフードを入力してください');return}
      const sz=sp==='dog'?rv('size'):'';const nm=(iv('fp_name')||[sz,[fd.food,fd.food2,fd.foodx].filter(Boolean).join('×')].filter(Boolean).join('・')).slice(0,30);
      put('presets',{id:'fp'+nid(),name:nm,sp,...fd,created:Date.now()});$('#fpbox').innerHTML=fpBar(sp);toast('「'+nm+'」をプリセットに保存しました')}});
}

function taskForm(t){
  const isNew=!t;t=t||{n:1,unit:'month',cat:'予防薬',next:today(),hist:[]};
  const f=`${isNew?`<fieldset><legend>よく使う予定から選ぶ</legend><div class="segs">${PRESETS[spOf(S.pets[S.cur])].map((x,i)=>`<button type="button" class="eb" data-pre="${i}">${x[0]}</button>`).join('')}</div></fieldset>`:''}
  <label>名前 *<input id="t_name" value="${esc(t.name||'')}" placeholder="例：フィラリア予防薬"></label>
  <fieldset><legend>分類</legend>${seg('cat',CAT,t.cat)}</fieldset>
  <div class="r2"><label>くり返し<input type="number" min="1" id="t_n" value="${esc(t.n||1)}"></label><label>単位<select id="t_u">${Object.entries(UNIT).map(([k,v])=>`<option value="${k}"${t.unit===k?' selected':''}>${v}</option>`).join('')}</select></label></div>
  <fieldset class="offm"><legend>おやすみする月</legend><p class="hint" style="margin:0 0 8px">フィラリアやノミ・ダニの薬など、寒い時期に投薬をお休みする月をえらんでください。その月には次回日が入らず、お休み明けの月に自動でずれます。</p>
  <div class="segs">${[1,2,3,4,5,6,7,8,9,10,11,12].map(m=>`<label class="seg"><input type="checkbox" name="off" value="${m}"${offOf(t).includes(m)?' checked':''}><span>${m}月</span></label>`).join('')}</div>
  <div class="offq"><span class="hint" style="align-self:center;margin:0">まとめて：</span><button type="button" class="eb" data-off="12,1,2,3">12〜3月</button><button type="button" class="eb" data-off="12,1,2,3,4">12〜4月</button><button type="button" class="eb" data-off="11,12,1,2,3,4">11〜4月</button><button type="button" class="eb" data-off="">おやすみなし</button></div></fieldset>
  <label>次回の日付<input type="date" id="t_next" value="${esc(t.next||'')}"></label>
  <label>メモ<input id="t_memo" value="${esc(t.memo||'')}" placeholder="薬の名前、病院など"></label>
  ${(t.hist||[]).length?`<div><b style="font-size:14px">これまでの記録</b><p class="hint" style="font-size:15px">${t.hist.slice().reverse().slice(0,24).map(fmtD).join('、')}</p></div>`:''}`;
  open(isNew?'ケア予定を追加':'ケア予定を編集',f,()=>{
    const name=iv('t_name');if(!name){toast('名前を入力してください');return false}
    const off=[...document.querySelectorAll('#mf input[name=off]:checked')].map(x=>+x.value);if(off.length>=12){toast('おやすみの月は11か月までにしてください');return false}
    const o={...t,id:t.id||'t'+nid(),pet:t.pet||S.cur,name,cat:rv('cat'),n:Math.max(1,parseInt(iv('t_n'))||1),unit:$('#t_u').value,next:iv('t_next'),off,memo:iv('t_memo'),hist:t.hist||[]};
    const nx=skipOff(o,o.next),moved=nx!==o.next;o.next=nx;put('tasks',o);toast(moved?'次回がおやすみの月だったので '+fmtD(nx)+' にずらしました':'保存しました');
  },isNew?null:()=>{del('tasks',t.id);toast('予定を削除しました')});
  document.querySelectorAll('[data-off]').forEach(b=>b.addEventListener('click',()=>{const L=b.dataset.off?b.dataset.off.split(',').map(Number):[];document.querySelectorAll('#mf input[name=off]').forEach(c=>c.checked=L.includes(+c.value))}));
  document.querySelectorAll('[data-pre]').forEach(b=>b.addEventListener('click',()=>{const x=PRESETS[spOf(S.pets[S.cur])][+b.dataset.pre];$('#t_name').value=x[0];document.querySelectorAll('#mf input[name=cat]').forEach(r=>r.checked=r.value===x[1]);$('#t_n').value=x[2];$('#t_u').value=x[3]}));
}

function done(id){
  const t=S.tasks[id];if(!t)return;const d=today();
  const o={...t,hist:[...(t.hist||[]),d],next:t.unit==='none'?'':skipOff(t,addInt(d,t.n,t.unit))};
  put('tasks',o);toast(t.name+'を記録しました'+(o.next?'。次回 '+fmtD(o.next):''));
}

let tt;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)}

/* ---------- events ---------- */
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
  if(a==='pet'){S.cur=v;S.day=today();subEnt();savePref();render()}
  else if(a==='tab'){S.tab=v;savePref();render();window.scrollTo({top:Math.min(window.scrollY,$('.tabs').offsetTop)})}
  else if(a==='day'){S.day=v==='0'?today():addD(S.day,+v);if(S.day>today())S.day=today();if(S.day<liveFrom())S.day=liveFrom();render()}
  else if(a==='add')entryForm(v);
  else if(a==='ent'){const e=S.ent[v];if(e)entryForm(e.type,e)}
  else if(a==='mon'){if(v==='0')S.mon=today().slice(0,7);else{const d=pd(S.mon+'-01');d.setMonth(d.getMonth()+ +v);S.mon=dkey(d).slice(0,7)}render()}
  else if(a==='cal'){if(v<liveFrom())return;S.day=v>today()?today():v;S.tab='today';render();window.scrollTo({top:Math.min(window.scrollY,$('.tabs').offsetTop)})}
  else if(a==='rng'){S.rng=+v;render()}
  else if(a==='addpet'){if(!S.demo&&petList().length>=MAX){toast('登録できるのは'+MAX+'匹までです');return}petForm()}
  else if(a==='editpet'){const p=S.pets[S.cur];if(p)petForm(p)}
  else if(a==='addtask')taskForm();
  else if(a==='task'){const t=S.tasks[v];if(t)taskForm(t)}
  else if(a==='done')done(v);
  else if(a==='close')close();
    else if(a==='help')helpPop(v);
  else if(a==='logsave')logSave();
  else if(a==='logall'||a==='lognone'){S.logSel=new Set(a==='logall'?logKeys():[]);render()}
  else if(a==='ppdf')profilePdf(S.cur);
  else if(a==='pbk')doBackup(S.cur);
  else if(a==='bk')backupForm();
  else if(a==='theme')themeForm();
  else if(a==='feed')feedInfo();
  else if(a==='acct')acctForm();
  else if(a==='bulk')bulkForm(v);
  else if(a==='flt'){const pn=$('#fpanel');pn.hidden=!pn.hidden;b.setAttribute('aria-expanded',String(!pn.hidden));render()}
  else if(a==='fset'){const g=b.dataset.g,L=S.f[g];const i=L.indexOf(v);if(i<0)L.push(v);else L.splice(i,1);chipFor=null;savePref();render()}
  else if(a==='fclr'){for(const [k] of FG)S.f[k]=[];chipFor=null;savePref();render()}
});
$('#fpanel').addEventListener('change',e=>{if(e.target.id!=='fpref')return;S.f.pref=e.target.value?[e.target.value]:[];chipFor=null;savePref();render()});
$('#psel').addEventListener('change',e=>{S.cur=e.target.value;S.day=today();subEnt();savePref();render()});
$('#mf').addEventListener('submit',ev=>{ev.preventDefault();if(M.save&&M.save()!==false)close()});
$('#mdel').addEventListener('click',()=>{if(!M.del)return;if(!M.armed){M.armed=true;$('#mdel').textContent='もう一度押すと削除します';return}M.del();close()});
$('#mod').addEventListener('click',e=>{if(e.target.id==='mod')close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#mod').hidden)close()});
let qt;document.addEventListener('input',e=>{if(e.target.id==='srch'){clearTimeout(qt);qt=setTimeout(()=>{S.q=e.target.value;const pos=e.target.selectionStart;render();const s=$('#srch');if(s){s.focus();try{s.setSelectionRange(pos,pos)}catch(_){}}},250)}});

/* ---------- boot ---------- */
const L=loadLocal();
if(L&&L.pets&&Object.keys(L.pets).length){S.pets=L.pets;S.ent=L.ent||{};S.sum=L.sum||{};S.tasks=L.tasks||{};S.presets=L.presets||{};Object.keys(S.pets).forEach(id=>applyArchive(id))}else demo();
try{const pr=JSON.parse(localStorage.getItem(PREF)||'null');if(pr){if(S.pets[pr.cur])S.cur=pr.cur;if(['today','cal','chart','care','log'].includes(pr.tab))S.tab=pr.tab;if(pr.f&&typeof pr.f==='object')for(const [k] of FG)if(Array.isArray(pr.f[k]))S.f[k]=pr.f[k].filter(v=>typeof v==='string')}}catch(e){}
render();
{const fit=()=>{const b=document.querySelector('.bw b'),t=document.querySelector('.bw small');if(!b||!t)return;
  t.style.letterSpacing='0px';t.style.marginRight='0px';t.style.fontSize='15px';
  const fs=parseFloat(getComputedStyle(b).fontSize)||0,W=b.getBoundingClientRect().width-.03*fs,n=[...t.textContent].length;
  if(!W||n<2)return;let T=t.getBoundingClientRect().width;const gap=.06;
  if(T*(1+gap)>W){const z=Math.max(9,15*W/(T*(1+gap)));t.style.fontSize=z.toFixed(2)+'px';T=t.getBoundingClientRect().width}
  const ls=Math.max(0,(W-T)/(n-1));t.style.letterSpacing=ls+'px';t.style.marginRight=(-ls)+'px'};
 fit();try{document.fonts.ready.then(fit)}catch(e){}const tro=new ResizeObserver(fit);const bb=document.querySelector('.bw b');if(bb)tro.observe(bb)}
[['hiyo','hiyob'],['kuma','kumab']].forEach(([b,q])=>{const hb=$('#'+b),hp=$('#'+q);if(!hb||!hp)return;const sh=v=>{hp.hidden=!v;hb.setAttribute('aria-expanded',v)};hb.addEventListener('click',ev=>{ev.stopPropagation();const o=hp.hidden;document.querySelectorAll('.hiyob').forEach(x=>{if(x!==hp)x.hidden=true});sh(o)});document.addEventListener('click',ev=>{if(!hp.hidden&&!hp.contains(ev.target))sh(false)});document.addEventListener('keydown',ev=>{if(ev.key==='Escape')sh(false)})});
startCloud();
}
