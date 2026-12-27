/* ===== Phone + computer: pair two devices with a QR code and merge their progress =====
   Devices talk straight to each other (WebRTC). The public PeerJS server only introduces them; it never gets the progress data.
   Everything here is per device: the pairing secret is in its own localStorage key, and the AI key is never sent. */
const PAIR_KEY="vv-pair",UNDO_KEY="vv-before-sync",SYNC_LOCAL=["aiKey","aiProv","gm","filter","sound","accent","l2","defTh","camTab","wmode","wband","wimpb","remind","mix","sy"];
const syHash=x=>{const t=JSON.stringify(x)||"";let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return t.length+"-"+h};
const syOut=()=>{const o=JSON.parse(JSON.stringify(S));SYNC_LOCAL.forEach(k=>{if(k!=="sy")delete o[k]});return o};
const syMark=()=>{const o=syOut();delete o.sy;return syHash(o)};
/* what both devices had right after a sync: lets the next merge see what each one changed */
function syBase(o,id){const m=f=>{const r={};for(const k in f||{})r[k]=syHash(f[k]);return r};
  return{id,at:Date.now(),n:{xp:o.xp,total:o.total,goalHit:o.goalHit,writes:o.writes||0,matchWins:o.matchWins||0,earned:o.city?.earned||0},
    day:{k:o.pd?.day||o.day,today:o.day===(o.pd?.day||o.day)?o.today:0,nw:o.pd?.nw||0,rv:o.pd?.rv||0,talks:o.pd?.talks||0,mc:{...(o.pd?.mc||{})}},dk:dkey(Date.now()),dc:o.days[dkey(Date.now())]?.c||0,
    lists:{known:[...o.known],saved:[...o.saved],fav:[...o.fav],mine:o.mine.map(c=>c.w)},wp:m(o.wp),camx:{L:m(o.camx?.L),R:m(o.camx?.R),W:m(o.camx?.W),S:m(o.camx?.S)},
    set:Object.fromEntries(["goal","plan","exam","target","interests","qtypes"].map(k=>[k,syHash(o[k])])),city:syHash(o.city)}}
/* merge two saved states; the result doesn't depend on which device is A or B, except for ties */
function syMerge(A,B){const base=A.sy?.id&&A.sy.id===B.sy?.id?A.sy:null,num=v=>typeof v==="number"&&isFinite(v)?v:0;
  const more=(a,b)=>num(a.total)!==num(b.total)?num(a.total)>num(b.total):Object.keys(a.st||{}).length>=Object.keys(b.st||{}).length;
  const P=more(A,B)?A:B,Q=P===A?B:A,M=JSON.parse(JSON.stringify(P));
  const cnt=(a,b,z)=>base?Math.max(0,num(z)+(num(a)-num(z))+(num(b)-num(z))):Math.max(num(a),num(b));
  const uniqA=L=>[...new Set(L)],at=x=>x?Math.min(x.t||(num(x.due)-(INT[x.b]||0)),Date.now()):0;
  /* words: the most recent answer wins, word by word */
  M.st={};for(const w of new Set([...Object.keys(A.st||{}),...Object.keys(B.st||{})])){const a=A.st[w],b=B.st[w];M.st[w]=!a?b:!b?a:at(a)!==at(b)?(at(a)>at(b)?a:b):(num(a.b)>=num(b.b)?a:b)}
  /* lists: keep what either added; drop what either removed since the last sync */
  const list=(a,b,z)=>uniqA([...a,...b]).filter(w=>!(z&&z.includes(w)&&(!a.includes(w)||!b.includes(w))));
  for(const k of["known","saved","fav"])M[k]=list(P[k]||[],Q[k]||[],base?.lists[k]);
  const by=(a,b,f)=>{const s=new Set(a.map(f));return a.concat(b.filter(x=>!s.has(f(x))))};
  {const keep=new Set(list((P.mine||[]).map(c=>c.w),(Q.mine||[]).map(c=>c.w),base?.lists.mine));M.mine=by(P.mine||[],Q.mine||[],c=>c.w).filter(c=>keep.has(c.w))}
  M.extra={};for(const k of new Set([...Object.keys(P.extra||{}),...Object.keys(Q.extra||{})]))M.extra[k]=by(P.extra?.[k]||[],Q.extra?.[k]||[],c=>c.w);
  M.udecks=by(P.udecks||[],Q.udecks||[],d=>d.id);
  M.log=by(P.log||[],Q.log||[],x=>x.d+x.w).sort((a,b)=>a.d-b.d).slice(-50);
  for(const k of["enr","my","wpb"])M[k]={...(Q[k]||{}),...(P[k]||{})};
  M.ach={...(Q.ach||{}),...(P.ach||{})};
  for(const k of["xp","total","goalHit","writes","matchWins"])M[k]=cnt(A[k],B[k],base?.n[k]);
  M.perfect=A.perfect||B.perfect||0;{const t=[A.matchBest,B.matchBest].filter(x=>+x>0);M.matchBest=t.length?Math.min(...t.map(Number)):0}
  /* calendar and streak */
  M.days={};for(const k of new Set([...Object.keys(A.days||{}),...Object.keys(B.days||{})])){const a=A.days?.[k],b=B.days?.[k];M.days[k]=!a?b:!b?a:{...a,...b,c:base&&k>=base.dk?cnt(a.c,b.c,k===base.dk?base.dc:0):Math.max(num(a.c),num(b.c))}}
  {const la=Date.parse(A.last)||0,lb=Date.parse(B.last)||0,L=la>=lb?A:B;M.last=L.last;let run=0;if(L.last)for(let d=new Date(Date.parse(L.last)+432e5);M.days[dkey(d)];d=new Date(d-864e5))run++;
    M.streak=Math.max(num(L.streak),la===lb?num(Q.streak):0,run)}
  /* today's counters */
  {const zd=base?.day,z=(d,k)=>zd&&zd.k===d?num(zd[k]):0;M.day=todayStr;const ta=A.day===todayStr?A.today:0,tb=B.day===todayStr?B.today:0;M.today=cnt(ta,tb,z(todayStr,"today"));
    const a=A.pd?.day===todayStr?A.pd:null,b=B.pd?.day===todayStr?B.pd:null;
    if(a&&b){const o={...b,...a};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k],y=b[k];
        if(["nw","rv","talks"].includes(k))o[k]=cnt(x,y,z(todayStr,k));else if(k==="mc"){o.mc={};for(const j of new Set([...Object.keys(x||{}),...Object.keys(y||{})]))o.mc[j]=cnt(x?.[j],y?.[j],zd?.k===todayStr?num(zd.mc?.[j]):0)}
        else if(k==="ms")o.ms=x||y;else if(Array.isArray(x||y))o[k]=uniqA([...(x||[]),...(y||[])]);else if(typeof(x??y)==="object")o[k]={...(y||{}),...(x||{})};else if(typeof(x??y)==="number")o[k]=Math.max(num(x),num(y))}M.pd=o}
    else M.pd=a||b||{}}
  /* writing: if only one device changed an article, take that one; if both did, join them field by field */
  const long=(a,b)=>String(a||"").length>=String(b||"").length?a:b;
  const join=(a,b)=>{const n=(b.res?.at||0)>(a.res?.at||0)?b:a,o=n===a?b:a,r={...o,...n};if(a.essay||b.essay)r.essay=long(a.essay,b.essay);if((a.hist||[]).length<(b.hist||[]).length)r.hist=b.hist;else if(a.hist)r.hist=a.hist;
    if(a.sb&&b.sb){const p={},fb={...(b.sb.fb||{}),...(a.sb.fb||{})};for(const k of new Set([...Object.keys(a.sb.p||{}),...Object.keys(b.sb.p||{})]))p[k]=long(a.sb.p?.[k],b.sb.p?.[k]);
      r.sb={...b.sb,...a.sb,p,fb,g:{...(b.sb.g||{}),...(a.sb.g||{})},pl:[0,1,2].map(i=>long(a.sb.pl?.[i],b.sb.pl?.[i])||""),st:Math.max(num(a.sb.st),num(b.sb.st))}}return r};
  const map3=(a,b,z,mix)=>{const o={};for(const k of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){const x=a?.[k],y=b?.[k],hx=syHash(x),hy=syHash(y),h=z?.[k];
      if(hx===hy)o[k]=x;else if(h&&hx===h){if(y!==undefined)o[k]=y}else if(h&&hy===h){if(x!==undefined)o[k]=x}else o[k]=x===undefined?y:y===undefined?x:mix(x,y)}return o};
  M.wp=map3(P.wp,Q.wp,base?.wp,join);
  const box=(x,y)=>{if(x&&y&&Array.isArray(x.p)&&Array.isArray(y.p))return{p:Array.from({length:Math.max(x.p.length,y.p.length)},(_,i)=>x.p[i]??y.p[i]??null)};if(x===true)return y;if(y===true||typeof x!=="object"||typeof y!=="object")return x;return{...y,...x}};
  if(P.camx||Q.camx){M.camx={v2:1};for(const k of["L","R","W","S"])M.camx[k]=map3(P.camx?.[k],Q.camx?.[k],base?.camx?.[k],box)}
  if((Q.rp||[]).length>(P.rp||[]).length)M.rp=Q.rp;
  for(const k of["goal","plan","exam","target","interests","qtypes"])if(base&&syHash(P[k])===base.set[k]&&Q[k]!==undefined)M[k]=Q[k];
  /* the city: one layout can't be two, so keep the one that changed (or the more built one) and add the coins the other device earned */
  {const a=P.city,b=Q.city,val=c=>num(c?.coins)+(c?.b||[]).reduce((t,x)=>t+(BLD[x.type]?.cost||0)*x.lvl*(x.lvl+1)/2,0)+(c?.d||c?.dec||[]).length*50;
    if(a?.b&&b?.b){const z=base?.city,c=z&&syHash(a)===z?b:z&&syHash(b)===z?a:val(a)>=val(b)?a:b,o=c===a?b:a;M.city=JSON.parse(JSON.stringify(c));
      if(z){const g=Math.max(0,num(o.earned)-num(base.n.earned));M.city.coins=num(c.coins)+g;M.city.earned=num(c.earned)+g}if((o.lastCol||"")&&Date.parse(o.lastCol)>(Date.parse(c.lastCol)||0))M.city.lastCol=o.lastCol}
    else M.city=a?.b?a:b||{}}
  delete M.sy;return M}
function syApply(o,sum){const keep={};SYNC_LOCAL.forEach(k=>{if(k!=="sy"&&S[k]!==undefined)keep[k]=S[k]});
  if(SY.ui)try{const u={...S};delete u.aiKey;localStorage.setItem(UNDO_KEY,JSON.stringify({at:Date.now(),s:u}))}catch(e){}
  S=Object.assign(DEFAULTS(),o,keep);if(S.day!==todayStr){S.day=todayStr;S.today=0}save();
  try{fillFilter()}catch(e){}header();buildQueue();if(cur)queue=queue.filter(c=>c.w!==cur.w);else if(queue.length)try{next()}catch(e){}
  try{if(!$("v-profile").hidden)renderProfile();if(!$("v-mine").hidden)renderMine()}catch(e){}SY.mark=syMark();SY.at=Date.now()}
/* ---------- connection ---------- */
const SY={peer:null,conns:new Set(),role:null,mark:"",at:0,timer:0,again:0,ui:null};
const pairInfo=()=>{try{return JSON.parse(localStorage.getItem(PAIR_KEY))}catch(e){return null}};
const syRand=n=>{const A="ABCDEFGHJKMNPQRSTUVWXYZ23456789",b=crypto.getRandomValues(new Uint8Array(n));return[...b].map(x=>A[x%A.length]).join("")};
const loadJs=(()=>{const m={};return src=>m[src]||(m[src]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete m[src];no({code:"load"})};document.head.append(s)}))})();
/* don't swap the data under someone who is writing, playing the city or typing */
const syBusy=()=>!$("v-prac").hidden||!$("v-city").hidden||(!$("sheet").hidden&&!SY.ui)||(["TEXTAREA","INPUT"].includes(document.activeElement?.tagName)&&!document.activeElement.closest("#v-review"));
const newPeer=id=>new Peer(id,window.PEER_OPTS||{debug:0});
function syStop(){clearInterval(SY.timer);clearTimeout(SY.again);SY.conns.clear();const p=SY.peer;SY.peer=null;SY.role=null;try{p?.destroy()}catch(e){}}
const syWords=o=>Object.keys(o.st||{}).length;
/* host side: gets the other device's data, merges, sends the result back */
function syServe(c,pair,done){c.on("data",raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}if(syBeat(c,m))return;
    if(m.t!=="state"||!m.s||typeof m.s.st!=="object")return;if(!pair&&syBusy())return c.send(JSON.stringify({t:"busy"}));
    try{const mine=syOut(),n0=syWords(mine),n1=syWords(m.s),o=syMerge(mine,{...DEFAULTS(),...m.s});o.sy=syBase(o,syRand(10));const sum={words:syWords(o),a:n0,b:n1};
      const sec=pair||undefined;c.send(JSON.stringify({t:"merged",s:o,sum,sec}));syApplyBase(o);done?.(sum)}catch(e){console.error(e);c.send(JSON.stringify({t:"fail"}))}})}
function syApplyBase(o){const sy=o.sy,n=S.total;syApply(o);S.sy=sy;save();SY.n=(SY.n||0)+1;if(!SY.ui&&S.total>n)toast(`Synced ${S.total-n} cards from your other device`)}
const sySend=c=>{const s=syOut();SY.sent=s;c.send(JSON.stringify({t:"state",s}))};
/* the answer can arrive after another card was rated, or while an essay is open: join it with what changed since sending, and wait if busy */
function syTake(o,force){if(!force&&syBusy()){SY.pend=o;clearTimeout(SY.pt);SY.pt=setTimeout(()=>{if(SY.pend===o)syTake(o)},3000);return}
  SY.pend=null;const now=syOut();if(SY.sent&&syHash({...now,sy:0})!==syHash({...SY.sent,sy:0})){const z=syBase(SY.sent,"mid"),sy=o.sy,r=syMerge({...now,sy:z},{...o,sy:z});r.sy=sy;syApplyBase(r);SY.mark=""}else syApplyBase(o);syPaint()}
/* already paired: whichever device opens first waits, the other one connects to it */
const SY_BLOCK="Found the other device, but this network blocks the connection. Try another Wi-Fi";
/* heartbeat: a phone that slept leaves a dead connection that still looks open, so check it and reconnect */
function syBeat(c,m){c.seen=Date.now();if(m.t==="ping"){c.send('{"t":"pong"}');return true}if(m.t==="pong"){c.beats=1;return true}return false}
setInterval(()=>{if(document.hidden)return;SY.conns.forEach(c=>{if(!c.open)return;if(c.beats&&Date.now()-c.seen>16e3){try{c.close()}catch(e){}SY.conns.delete(c);return}try{c.send('{"t":"ping"}')}catch(e){}});syPaint()},5e3);
async function syAuto(){const p=pairInfo();if(!p||SY.peer||SY.ui||!navigator.onLine||document.hidden)return;try{await loadJs("./peerjs.min.js")}catch(e){return}if(SY.peer||SY.ui)return;
  const retry=ms=>{clearTimeout(SY.again);SY.again=setTimeout(()=>{syStop();syAuto()},ms)},tick=f=>{clearInterval(SY.timer);SY.timer=setInterval(()=>{if(!document.hidden&&!syBusy()&&syMark()!==SY.mark)f()},5e3)};
  const id="pictvocab-"+p.s,h=SY.peer=newPeer(id);SY.role="wait";
  h.on("connection",c=>{SY.role="host";SY.conns.add(c);const lost=setTimeout(()=>{if(!c.open){SY.conns.delete(c);SY.note=SY_BLOCK;syPaint()}},12e3);syServe(c,null,()=>syPaint());c.on("close",()=>{clearTimeout(lost);if(!c.seen)SY.note=SY_BLOCK;SY.conns.delete(c);syPaint()});c.on("open",()=>{clearTimeout(lost);SY.note="";c.seen=Date.now();syPaint()})});
  h.on("open",()=>{if(SY.peer===h)tick(()=>SY.conns.forEach(c=>c.open&&c.send(JSON.stringify({t:"poke"}))))});h.on("disconnected",()=>{if(SY.peer===h&&!SY.conns.size)retry(5e3)});
  h.on("error",e=>{if(SY.peer!==h)return;if(e.type!=="unavailable-id"){if(!SY.conns.size){SY.note="Can't reach the sync service. Trying again";syPaint();retry(2e4)}return}
    try{h.destroy()}catch(x){}const g=SY.peer=newPeer();SY.role="join";
    g.on("open",()=>{const c=g.connect(id,{reliable:true}),lost=setTimeout(()=>{if(SY.peer===g&&!c.open){SY.note=SY_BLOCK;syStop();syPaint();retry(8e3)}},14e3);
      c.on("open",()=>{clearTimeout(lost);SY.note="";c.seen=Date.now();SY.conns.add(c);syPaint();if(!syBusy())sySend(c);tick(()=>SY.pend||sySend(c))});
      c.on("data",raw=>{let m;try{m=JSON.parse(raw)}catch(x){return}if(syBeat(c,m))return;if(m.t==="poke"){if(!syBusy()&&!SY.pend)sySend(c)}else if(m.t==="busy"){clearTimeout(SY.bt);SY.bt=setTimeout(()=>{if(c.open&&!syBusy()&&!SY.pend)sySend(c)},6e3)}else if(m.t==="merged"&&m.s?.st)syTake(m.s)});
      c.on("close",()=>{clearTimeout(lost);if(SY.peer===g){if(!c.beats&&!c.seen)SY.note=SY_BLOCK;syStop();retry(2e3);syPaint()}})});
    g.on("error",()=>{if(SY.peer===g){syStop();retry(5e3)}})})}
document.addEventListener("visibilitychange",()=>{if(document.hidden){SY.hid=Date.now();if(!isPC()&&!SY.ui&&SY.peer)syStop();return}if(!pairInfo()||SY.ui)return;const slept=Date.now()-(SY.hid||0)>1e4;
  if(!SY.peer||slept||(SY.peer.disconnected&&!SY.conns.size)){syStop();syAuto()}});addEventListener("online",()=>{if(!SY.conns.size)syStop();syAuto()});addEventListener("pagehide",()=>{if(SY.peer)syStop()});addEventListener("pageshow",e=>{if(e.persisted)syAuto()});
/* Sync button: sync right away, or drop whatever is stuck and connect again; always says how it ended */
const syAsk=()=>{let k=0;SY.conns.forEach(c=>{if(c.open){k++;try{SY.role==="join"?SY.pend||sySend(c):c.send(JSON.stringify({t:"poke"}))}catch(e){}}});return k};
async function syNow(){if(!pairInfo())return syOpen(isPC()?"show":"scan");if(SY.now)return;if(!navigator.onLine)return toast("You're offline");SY.now=1;syPaint();const t0=Date.now(),n0=SY.n||0,s0=S.total;
  const wait=ms=>new Promise(ok=>{const e=Date.now()+ms,i=setInterval(()=>{if((SY.n||0)>n0||Date.now()>e){clearInterval(i);ok((SY.n||0)>n0)}},150)});
  let ok=syAsk()?await wait(5000):false;if(!ok){SY.note="";syStop();syAuto();ok=await wait(2e4)}
  SY.now=0;syPaint();if(!ok)toast(SY.note||"Couldn't reach the other device. Open the app there, or try another Wi-Fi, then tap again");else if(S.total<=s0)toast("Synced. Both devices match")}

const syAgo=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?"just now":m<60?`${m} min ago`:m<1440?`${Math.round(m/60)} h ago`:`${Math.round(m/1440)} days ago`};
const syStatus=()=>{const p=pairInfo();if(!p)return"Not connected yet";const on=[...SY.conns].some(c=>c.open);return(on?"Connected now":SY.note||"Waiting for the other device. Open the app there too")+(S.sy?.at?` · last sync ${syAgo(S.sy.at)}`:"")};
function syPaint(){for(const k of["syStat","pcSync"]){const e=$(k),t=syStatus();if(e&&e.textContent!==t)e.textContent=t}const p=!!pairInfo();for(const k of["syNow","syTop","pcSyncB"]){const b=$(k);if(!b)continue;b.hidden=!p;b.disabled=!!SY.now;b.classList.toggle("busy",!!SY.now);if(k!=="syTop")b.textContent=SY.now?"Syncing…":"Sync now"}}
const fmtClock=t=>new Date(t).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
/* the copy from just before the first scan can be restored for one day */
function syUndoAt(){try{const u=JSON.parse(localStorage.getItem(UNDO_KEY));if(u&&Date.now()-u.at<864e5)return u.at;localStorage.removeItem(UNDO_KEY)}catch(e){}return 0}
function syPanel(){return`<div class="panel"><h3>Phone + computer</h3><span class="note">Study on both and keep one progress. Scan once; after that the two sync by themselves whenever the app is open on both.</span><span class="note" id="syStat">${syStatus()}</span>
    <div class="trow"><button class="${pairInfo()?"ghost":"primary"}" id="syShow">Show QR code</button><button class="ghost" id="syScan">Scan QR code</button></div>
    <button class="ghost" id="syNow" hidden>Sync now</button>${syUndoAt()?`<button class="ghost" id="syUndo">Undo pairing: go back to ${fmtClock(syUndoAt())}</button>`:""}${pairInfo()?`<button class="ghost" id="syOff">Disconnect devices</button>`:""}</div>`}
function syWire(){if(!$("syShow"))return;$("syShow").onclick=()=>syOpen("show");$("syScan").onclick=()=>syOpen("scan");
  $("syNow").onclick=syNow;
  if($("syUndo"))$("syUndo").onclick=()=>{try{const u=JSON.parse(localStorage.getItem(UNDO_KEY))?.s;if(!u?.st)throw 0;const k=S.aiKey;syStop();localStorage.removeItem(PAIR_KEY);S=Object.assign(DEFAULTS(),u,{aiKey:k});delete S.sy;if(S.day!==todayStr){S.day=todayStr;S.today=0}localStorage.removeItem(UNDO_KEY);save();fillFilter();header();cur=null;hist=[];buildQueue();next();renderProfile();toast("Went back. The devices are disconnected")}catch(e){toast("Couldn't undo")}};
  if($("syOff"))$("syOff").onclick=()=>{syStop();localStorage.removeItem(PAIR_KEY);renderProfile();toast("Disconnected. Progress stays on both devices")};syPaint()}
/* ---------- first pairing ---------- */
const SY_ERR={load:"Couldn't load. Check your internet and try again.",network:"Can't reach the pairing service. Check your internet and try again.","peer-unavailable":"That code isn't open on the other device. Show a new code and try again.","browser-incompatible":"This browser can't connect devices. Use Chrome.",slow:"The two devices can't reach each other. Put both on the same Wi-Fi and try again.",fail:"Something went wrong while joining the data. Nothing was changed on this device."};
async function syOpen(mode,code){syStop();SY.ui=1;const box=document.createElement("div");box.className="sybox";openSheet(mode==="show"?"Scan this with the other device":"Connect to the other device",box);
  let peer=null,cam=null,raf=0,to=0,over=false;const end=()=>{if(over)return;over=true;clearInterval(w);clearTimeout(to);cancelAnimationFrame(raf);cam?.getTracks().forEach(t=>t.stop());SY.ui=null;setTimeout(()=>{try{peer?.destroy()}catch(e){}syAuto()},900)};
  const w=setInterval(()=>{if(!box.isConnected||$("sheet").hidden)end()},400);
  const msg=(t,bad)=>{const m=box.querySelector(".symsg");if(m){m.textContent=t;m.style.color=bad?"#ff8a8a":""}};
  const good=sum=>{clearTimeout(to);cam?.getTracks().forEach(t=>t.stop());cam=null;sfx("fanfare");box.innerHTML=`<div class="sydone"><b>Connected</b><div>Both devices now have ${sum.words} studied words.</div><div class="note">Next time just open the app on both. They sync by themselves.</div><button class="primary" id="syOk">Done</button></div>`;$("syOk").onclick=()=>{closeSheet();end();if(!$("v-profile").hidden)renderProfile()}};
  const bad=k=>{clearTimeout(to);msg(SY_ERR[k]||SY_ERR.network,1)};
  try{await loadJs("./peerjs.min.js");if(mode==="show")await loadJs("./qrcode.js")}catch(e){box.innerHTML='<div class="symsg note"></div>';return bad("load")}if(over)return;
  if(mode==="show"){const cd=syRand(8),url=location.origin+location.pathname+"#pair="+cd,q=qrcode(0,"M");q.addData(url);q.make();
    box.innerHTML=`<div class="syqr">${q.createSvgTag({cellSize:6,margin:12,scalable:true})}</div><div class="sycode">${cd.slice(0,4)} ${cd.slice(4)}</div><ol class="note"><li>Open this app on the other device</li><li>Profile → Phone + computer → Scan QR code</li><li>Scan, or type the code above</li></ol><div class="symsg note">Getting ready…</div>`;
    peer=newPeer("pictvocab-p-"+cd);peer.on("open",()=>msg("Waiting for the other device…"));peer.on("error",e=>bad(e.type));
    peer.on("connection",c=>{msg("Joining the two…");const sec=syRand(26);syServe(c,sec,sum=>{localStorage.setItem(PAIR_KEY,JSON.stringify({s:sec}));good(sum)})});return}
  box.innerHTML=`<video class="sycam" playsinline muted hidden></video><div class="note" id="syHelp">On the other device: Profile → Phone + computer → Show QR code</div><label class="sbl">Or type the code<input id="syIn" class="syin" maxlength="9" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCD 2345"></label><button class="primary" id="syGo">Connect</button><div class="symsg note"></div>`;
  const join=raw=>{const cd=String(raw).toUpperCase().replace(/[^A-Z0-9]/g,"");if(cd.length!==8)return msg("The code has 8 letters and numbers.",1);if(peer)try{peer.destroy()}catch(e){}
    msg("Connecting…");clearTimeout(to);to=setTimeout(()=>bad("slow"),25e3);const p=peer=newPeer();p.on("error",e=>{if(p===peer)bad(e.type)});
    p.on("open",()=>{const c=p.connect("pictvocab-p-"+cd,{reliable:true});c.on("open",()=>{msg("Joining the two…");sySend(c)});
      c.on("data",r=>{let m;try{m=JSON.parse(r)}catch(e){return}if(m.t==="fail")return bad("fail");if(m.t==="merged"&&m.s?.st){localStorage.setItem(PAIR_KEY,JSON.stringify({s:m.sec}));syTake(m.s,1);good(m.sum)}})})};
  $("syGo").onclick=()=>join($("syIn").value);$("syIn").onkeydown=e=>{if(e.key==="Enter")join(e.target.value)};
  if(code){$("syIn").value=code;return join(code)}
  try{const v=box.querySelector("video");cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});if(over)return cam.getTracks().forEach(t=>t.stop());v.srcObject=cam;v.hidden=false;await v.play();
    let det=null;try{if("BarcodeDetector"in window&&(await BarcodeDetector.getSupportedFormats()).includes("qr_code"))det=new BarcodeDetector({formats:["qr_code"]})}catch(e){}if(!det)await loadJs("./jsqr.js");
    const cv=document.createElement("canvas"),cx=cv.getContext("2d",{willReadFrequently:true});let last=0;
    const loop=async t=>{if(over||!cam)return;if(t-last>180&&v.videoWidth){last=t;let s="";try{if(det)s=(await det.detect(v))[0]?.rawValue||"";else{const k=Math.min(1,640/v.videoWidth);cv.width=v.videoWidth*k;cv.height=v.videoHeight*k;cx.drawImage(v,0,0,cv.width,cv.height);s=jsQR(cx.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height)?.data||""}}catch(e){}
        const m=s.match(/#pair=([A-Z0-9]{8})$/);if(m&&cam){cam.getTracks().forEach(t=>t.stop());cam=null;v.hidden=true;sfx("pop");$("syIn").value=m[1];return join(m[1])}}raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
  catch(e){msg("No camera here. Type the code instead.")}}
