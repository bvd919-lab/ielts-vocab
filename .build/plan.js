/* ===== Today's plan: daily goals, exam countdown, Cambridge test tracker ===== */
const PLANS={light:{n:"Light",h:"~1 h a day",nw:10},medium:{n:"Medium",h:"~2 h a day",nw:15},heavy:{n:"Heavy",h:"~3 h a day",nw:20}};
const LISTEN_DECK="i-listen";
function planDay(){const d=new Date().getDay(),p=S.plan||"heavy";
  if(d===0)return{kind:"Rest day",nw:Math.round(PLANS[p].nw/2),items:[["listen","🎧","Optional: 1 Listening part (10 min)","Easy day — reviews and a few new words only"]]};
  if(d===6)return{kind:"Mock test day",nw:PLANS[p].nw,items:[
    ["listen","🎧","Full Cambridge Listening test (40 min)","Then write every new word into your notes and 📷 Scan them in"],
    ["read","📖","Full Cambridge Reading test (60 min)","Mark it, then check why each wrong answer was wrong"],
    ["write","✍️","Writing Task 1 + Task 2, timed (60 min)","Send it for marking"],
    ...(p==="heavy"?[["speak","🗣️","Speaking mock: Parts 1–3 (15 min, recorded)","Listen back and note mistakes"]]:[])]};
  const W={1:"Task 2 (40 min)",2:"Task 1 (20 min)",3:"Task 2 (40 min)",4:"Task 1 (20 min)",5:"Rewrite this week's essay"}[d];
  if(p==="light")return{kind:"Weekday",nw:10,items:[
    ["listen","🎧","1 Listening part (10 min)","Section 3 or 4 for harder vocabulary"],
    ...(d===2||d===4?[["read","📖","1 Reading passage (20 min)","Timed, then check mistakes"]]:[]),
    ...(d===1||d===3?[["write","✍️","Writing "+W,"Short and focused is fine"]]:[])]};
  if(p==="medium")return{kind:"Weekday",nw:15,items:[
    ["listen","🎧","2 Listening parts (20 min)","Write down words you miss, check spelling"],
    ["read","📖","1 Reading passage (20 min)","Timed, then check every mistake"],
    ...(d%2===1?[["write","✍️","Writing "+W,""]]:[]),
    ["speak","🗣️","Speaking 10 min: 1 Part 2 cue card aloud",""]]};
  return{kind:"Weekday",nw:20,items:[
    ["listen","🎧","1 full Listening test, 4 parts (40 min)","Check answers with the audioscript; copy new words"],
    ["read","📖","1 Reading passage (20 min) + review mistakes",""],
    ["write","✍️","Writing "+W,""],
    ["speak","🗣️","Speaking 15 min: Part 2 cue card + Part 3, recorded",""]]}}
const dayRec=()=>{if(!S.pd||S.pd.day!==todayStr)S.pd={day:todayStr,nw:0,ck:{},full:0};return S.pd};
function newLeft(){return Math.max(0,planDay().nw-dayRec().nw)}
function dueAll(){const now=Date.now();return uniq(all()).filter(c=>!S.known.includes(c.w)&&S.st[c.w]&&S.st[c.w].due<=now)}
function planPool(){const a=uniq(all()).filter(c=>!S.known.includes(c.w)&&!S.st[c.w]),sh=x=>x.sort(()=>Math.random()-.5);
  const L=sh(a.filter(c=>c.deck===LISTEN_DECK)),C=sh(a.filter(c=>c.deck==="cambridge")),
    H=sh(a.filter(c=>c.deck!==LISTEN_DECK&&c.deck!=="cambridge"&&["B2","C1","C2"].includes(levelOf(c))));
  const out=[];while(L.length||C.length){if(L.length)out.push(L.shift());if(L.length)out.push(L.shift());if(C.length)out.push(C.shift())}
  return out.concat(H)}
function planQueue(){const due=dueAll().sort((a,b)=>S.st[a.w].due-S.st[b.w].due),nw=planPool().slice(0,newLeft()),q=[];
  // mix: two reviews, then one new word
  while(due.length||nw.length){if(due.length)q.push(due.shift());if(due.length)q.push(due.shift());if(nw.length)q.push(nw.shift())}
  return q}
function planStats(){const r=dayRec(),p=planDay(),due=dueAll().length,items=p.items.length,ticked=p.items.filter(i=>r.ck[i[0]]).length;
  const newDone=Math.min(r.nw,p.nw)>=p.nw,revDone=due===0;
  return{p,due,newN:r.nw,newT:p.nw,newDone,revDone,items,ticked,all:(newDone?1:0)+(revDone?1:0)+ticked,tot:items+2}}
function bumpNew(){dayRec().nw++;renderPlanBar();checkPlanDone()}
function checkPlanDone(){const s=planStats(),r=dayRec();if(s.all>=s.tot&&!r.full){r.full=1;save();setTimeout(()=>{try{celebrate("🎯","Today's plan complete!","Every goal for today is done")}catch(e){}},400)}}
function renderPlanBar(){const b=$("planBar");if(!b)return;const s=planStats(),days=examDays();
  b.innerHTML=`<span class="pb-ring" style="--p:${s.all/s.tot*100}"><b>${s.all}/${s.tot}</b></span>
    <span class="pb-t"><b>Today's plan</b><span>🆕 ${Math.min(s.newN,s.newT)}/${s.newT} new · 🔁 ${s.due} due · ✅ ${s.ticked}/${s.items} tasks</span></span>
    <span class="pb-x">${days!=null?`<b>${days}</b>days`:""}</span>`}
function examDays(){const t=Date.parse((S.exam||"")+"T09:00:00");return isNaN(t)?null:Math.max(0,Math.ceil((t-Date.now())/864e5))}
const CAM_BOOKS=[11,12,13,14,15,16,17,18,19],camKey=(b,t)=>b+"-"+t;
function openPlan(){const box=document.createElement("div");box.className="planbox";box.id="planBox";openSheet("Today's plan",box);renderPlan()}
function renderPlan(){const box=$("planBox");if(!box)return;const s=planStats(),r=dayRec(),days=examDays(),p=S.plan||"heavy";
  const learned=uniq(all()).filter(c=>S.st[c.w]).length,byExam=days!=null?learned+days*PLANS[p].nw:null;
  const camDone=CAM_BOOKS.reduce((t,b)=>t+[1,2,3,4].filter(x=>S.cam[camKey(b,x)]).length,0),camLeft=CAM_BOOKS.length*4-camDone,weeks=days!=null?Math.max(1,days/7):null;
  const row=(done,ic,t,sub,act)=>`<div class="pl-row${done?" done":""}">${act||`<span class="pl-ck">${done?"✓":""}</span>`}<span class="pl-ic">${ic}</span><span class="pl-t"><b>${esc(t)}</b>${sub?`<span>${esc(sub)}</span>`:""}</span></div>`;
  box.innerHTML=`<div class="pl-hero"><div><div class="note">IELTS Academic · target ${esc(S.target||"7.5")}</div><div class="pl-big">${days!=null?days+" days to go":"Set your exam date"}</div>
      <div class="note">${s.p.kind} · ${PLANS[p].n} plan (${PLANS[p].h})</div></div><span class="pb-ring big" style="--p:${s.all/s.tot*100}"><b>${s.all}/${s.tot}</b></span></div>
    <h3 class="sech">Today</h3>
    <div class="pl-list">
      ${row(s.newDone,"🆕",`Learn ${s.newT} new words (${Math.min(s.newN,s.newT)}/${s.newT})`,"Mostly 🎧 Listening hard words + your Cambridge notes")}
      ${row(s.revDone,"🔁",s.due?`Finish your reviews (${s.due} due)`:"All reviews done","Words come back every 1–3 days")}
      ${s.p.items.map(([k,ic,t,sub])=>`<button class="pl-row tick${r.ck[k]?" done":""}" data-k="${k}"><span class="pl-ck">${r.ck[k]?"✓":""}</span><span class="pl-ic">${ic}</span><span class="pl-t"><b>${esc(t)}</b>${sub?`<span>${esc(sub)}</span>`:""}</span></button>`).join("")}
    </div>
    <button class="primary" id="plGo">${s.newDone&&s.revDone?"Practise more words":"Start today's words"}</button>
    <h3 class="sech">Where you need to be</h3>
    <div class="panel">
      <div class="rowb"><span>📚 Words learned</span><b>${learned}${byExam?` → ~${byExam} by exam day`:""}</b></div>
      <div class="rowb"><span>📘 Cambridge tests done</span><b>${camDone}/${CAM_BOOKS.length*4}</b></div>
      ${weeks?`<div class="note">To finish books 11–19 before the exam: about <b>${Math.ceil(camLeft/weeks*10)/10}</b> tests a week. ${p==="heavy"?"Heavy plan: 1 Listening test each weekday + full tests on Saturday covers this.":"Do at least the Saturday mock test every week."}</div>`:""}
      <div class="camgrid"><span></span>${[1,2,3,4].map(t=>`<span class="note">T${t}</span>`).join("")}
        ${CAM_BOOKS.map(b=>`<span class="note">C${b}</span>${[1,2,3,4].map(t=>`<button class="cam${S.cam[camKey(b,t)]?" on":""}" data-c="${camKey(b,t)}" aria-label="Cambridge ${b} Test ${t}">${S.cam[camKey(b,t)]?"✓":""}</button>`).join("")}`).join("")}</div>
      <div class="note">Tap a box when you finish that test.</div>
    </div>
    <h3 class="sech">Settings</h3>
    <div class="panel">
      <div class="rowb"><span>Exam date</span><input type="date" id="plExam" value="${esc(S.exam||"")}"></div>
      <div class="rowb"><span>Target band</span><select id="plTarget">${["6.5","7.0","7.5","8.0"].map(v=>`<option${v===(S.target||"7.5")?" selected":""}>${v}</option>`).join("")}</select></div>
      <div class="rowb"><span>Study plan</span><select id="plPlan">${Object.entries(PLANS).map(([k,v])=>`<option value="${k}"${k===p?" selected":""}>${v.n} · ${v.h} · ${v.nw} new words</option>`).join("")}</select></div>
      <div class="note">From band 5 to 7.5 takes roughly 500 hours of focused study. The Heavy plan is the one that fits that goal by April.</div>
    </div>`;
  box.querySelectorAll(".tick").forEach(b=>b.onclick=()=>{const k=b.dataset.k;r.ck[k]=!r.ck[k];if(r.ck[k]){sfx("ok");vib(8)}save();renderPlan();renderPlanBar();checkPlanDone()});
  box.querySelectorAll(".cam").forEach(b=>b.onclick=()=>{const k=b.dataset.c;if(S.cam[k])delete S.cam[k];else{S.cam[k]=1;sfx("coin")}save();renderPlan()});
  $("plGo").onclick=()=>{closeSheet();startDeck("plan")};
  $("plExam").onchange=e=>{S.exam=e.target.value;save();renderPlan();renderPlanBar()};
  $("plTarget").onchange=e=>{S.target=e.target.value;save();renderPlan()};
  $("plPlan").onchange=e=>{S.plan=e.target.value;save();if(S.filter==="plan"){queue=[]}renderPlan();renderPlanBar()}}
