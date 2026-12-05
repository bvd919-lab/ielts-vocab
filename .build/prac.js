/* ===== IELTS Practice: Writing articles (model → fill → write → AI check) and Reading gap-fill articles ===== */
const WR=(()=>{const a=[];for(let i=0;i<10;i++){a.push({...WR_T2[i],t:2,id:"w"+(2*i+1)});a.push({...WR_T1[i],t:1,id:"w"+(2*i+2)})}return a})();
const RD_TOP=["Environment","Technology","Health","Education","History","Science","Society","Business","Psychology","Urban life"];
const RD_QT=["Sentence completion","Summary completion","Note completion","Sentence completion"];
let PR={mode:"list",tab:"w",i:0,step:1},prTimer=null;
const wpS=id=>(S.wp[id]=S.wp[id]||{}),wDone=i=>{const s=S.wp[WR[i].id];return!!(s&&(s.res||s.skip))};
const wOpen=i=>i===0||wDone(i-1),rDone=i=>!!(S.rp[i]&&S.rp[i].sc!=null),rOpen=i=>i===0||rDone(i-1);
const wc=t=>(t.trim().match(/\S+/g)||[]).length;
function wrParse(a){if(a._p)return a._p;const ph=[];const plain=a.m.replace(/\[\[([^\]]+)\]\]/g,(_,x)=>{const[p,key,th,en,bad]=x.split("|");ph.push({p,key,th,en,bad});return p});
  return a._p={ph,plain}}
function wrHTML(a,mode){let i=0;return a.m.split(/\n\n+/).map(par=>"<p>"+par.split(/(\[\[[^\]]+\]\])/).map(seg=>{
  const m=seg.match(/^\[\[([^\]]+)\]\]$/);if(!m)return esc(seg);const k=i++,ph=wrParse(a).ph[k];
  if(mode==="fill"){const at=ph.p.indexOf(ph.key),pre=ph.p.slice(0,at),post=ph.p.slice(at+ph.key.length);
    return`<span class="fph">${esc(pre)}<input class="fin" data-i="${k}" autocomplete="off" autocapitalize="off" spellcheck="false" size="${Math.max(4,ph.key.length)}" placeholder="${esc(ph.key[0])}${"_".repeat(Math.max(1,ph.key.length-1))}">${esc(post)}</span>`}
  return`<button class="ph" data-i="${k}">${esc(ph.p)}</button>`}).join("")+"</p>").join("")}
/* ---- charts for Task 1 ---- */
const CH_C=["#5fc9c0","#b08cf5","#f2b25c","#7aa7ff","#ec6b62"];
function chartHTML(ch){if(!ch)return"";const leg=`<div class="chleg">${(ch.k==="pie"?ch.x:ch.s.map(s=>s[0])).map((n,i)=>`<span><i style="background:${CH_C[i%5]}"></i>${esc(n)}</span>`).join("")}</div>`;
  const head=`<div class="chti">${esc(ch.ti)}${ch.u&&ch.k!=="pie"&&ch.k!=="table"?` <span class="note">(${esc(ch.u)})</span>`:""}</div>`;
  if(ch.k==="table")return`<div class="chart">${head}<div class="tblw"><table class="tbl"><tr><th>${esc(ch.h||"")}</th>${ch.x.map(x=>`<th>${esc(x)}</th>`).join("")}</tr>${ch.s.map(([n,v])=>`<tr><td>${esc(n)}</td>${v.map(x=>`<td>${x.toLocaleString("en-GB")}</td>`).join("")}</tr>`).join("")}</table></div></div>`;
  if(ch.k==="pie"){const pie=(vals,lab)=>{let a=-Math.PI/2,out="";const tot=vals.reduce((t,v)=>t+v,0);
      vals.forEach((v,i)=>{const b=a+v/tot*2*Math.PI,l=b-a>Math.PI?1:0,x1=60+50*Math.cos(a),y1=60+50*Math.sin(a),x2=60+50*Math.cos(b),y2=60+50*Math.sin(b),m=(a+b)/2;
        out+=`<path d="M60 60L${x1.toFixed(1)} ${y1.toFixed(1)}A50 50 0 ${l} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z" fill="${CH_C[i%5]}" stroke="#1b1f1e" stroke-width="1.5"/>`;
        if(v>=6)out+=`<text x="${(60+33*Math.cos(m)).toFixed(1)}" y="${(60+33*Math.sin(m)+4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#10201c">${v}%</text>`;a=b});
      return`<div class="pie"><svg viewBox="0 0 120 120" width="140" height="140">${out}</svg><b>${esc(lab)}</b></div>`};
    return`<div class="chart">${head}<div class="pies">${ch.s.map(([n,v])=>pie(v,n)).join("")}</div>${leg}</div>`}
  const W=320,H=190,L=40,B=26,T=10,R=10,all=ch.s.flatMap(s=>s[1]),mx=Math.max(...all),st=Math.pow(10,Math.floor(Math.log10(mx||1)))/ (mx/Math.pow(10,Math.floor(Math.log10(mx||1)))<2.5?4:2),top=Math.ceil(mx/st)*st||1;
  const y=v=>T+(H-T-B)*(1-v/top),n=ch.x.length,cw=(W-L-R)/n;let g="";
  for(let v=0;v<=top+1e-9;v+=st)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#323a37"/><text x="${L-5}" y="${y(v)+4}" text-anchor="end" font-size="10" fill="#93a19c">${+v.toFixed(2)}</text>`;
  ch.x.forEach((x,i)=>g+=`<text x="${L+cw*(i+.5)}" y="${H-8}" text-anchor="middle" font-size="${n>5?9:10}" fill="#93a19c">${esc(x)}</text>`);
  if(ch.k==="line")ch.s.forEach(([_,v],k)=>{const pts=v.map((p,i)=>`${(L+cw*(i+.5)).toFixed(1)},${y(p).toFixed(1)}`);g+=`<polyline points="${pts.join(" ")}" fill="none" stroke="${CH_C[k]}" stroke-width="2.5"/>`+pts.map(p=>`<circle cx="${p.split(",")[0]}" cy="${p.split(",")[1]}" r="3" fill="${CH_C[k]}"/>`).join("")});
  else{const gs=ch.s.length,bw=cw*.7/gs;ch.s.forEach(([_,v],k)=>v.forEach((p,i)=>g+=`<rect x="${(L+cw*i+cw*.15+bw*k).toFixed(1)}" y="${y(p).toFixed(1)}" width="${(bw-2).toFixed(1)}" height="${(y(0)-y(p)).toFixed(1)}" rx="2" fill="${CH_C[k]}"/>`))}
  return`<div class="chart">${head}<svg viewBox="0 0 ${W} ${H}" width="100%">${g}</svg>${leg}</div>`}
/* ---- navigation ---- */
function openPrac(tab,i){PR={mode:i==null?"list":(tab==="w"?"wr":"rd"),tab:tab||PR.tab,i:i||0,step:1};if(PR.mode==="wr")PR.step=wStep(PR.i);go("prac")}
function wStep(i){const s=S.wp[WR[i].id]||{};return s.res?4:s.f?3:s.r?2:1}
function renderPrac(){clearInterval(prTimer);const B=$("prBody");B.innerHTML="";B.scrollTop=0;
  $("prBack").onclick=()=>{if(PR.mode==="list")go("explore");else{PR.mode="list";renderPrac()}};
  if(PR.mode==="wr")return renderWr();if(PR.mode==="rd")return renderRd();
  $("prTitle").textContent="IELTS Practice";
  const tabs=document.createElement("div");tabs.className="tabs2";tabs.innerHTML=`<button data-t="w" aria-pressed="${PR.tab==="w"}">✍️ Writing</button><button data-t="r" aria-pressed="${PR.tab==="r"}">📖 Reading</button>`;
  tabs.querySelectorAll("button").forEach(b=>b.onclick=()=>{PR.tab=b.dataset.t;renderPrac()});B.append(tabs);
  const L=document.createElement("div");L.className="arts";B.append(L);
  if(PR.tab==="w"){L.innerHTML=`<p class="note">Each article: read a band 7.5 model → fill its key phrases → write your own → AI check. Odd numbers are Task 2 essays, even numbers are Task 1 charts.</p>`+WR.map((a,i)=>{const s=S.wp[a.id]||{},open=wOpen(i),done=wDone(i),stp=wStep(i);
      return`<button class="art${open?"":" lock"}${!done&&open?" cur":""}" data-i="${i}"><span class="ai">${done?"✅":open?(stp>1?"✏️":"🆕"):"🔒"}</span><span class="at"><b>Article ${i+1}</b><span>Task ${a.t} · ${esc(a.ty)} · ${esc(a.tp)}</span>${!done&&open&&stp>1?`<span class="steps4">${[1,2,3,4].map(k=>`<i class="${k<stp?"on":""}"></i>`).join("")}</span>`:""}</span><span class="as">${s.res?`<b>${s.res.ov}</b>band`:open?(stp>1?"Continue →":"Start →"):""}</span></button>`}).join("")}
  else{const n=Math.max(1,(S.rp||[]).filter(x=>x&&x.sc!=null).length+1),cnt=Math.min(n+1,999);
    L.innerHTML=`<p class="note">Academic passages written for you by AI, with gap-fill questions like the real test. Answers must be copied exactly from the passage, so spelling counts.</p>`+Array.from({length:cnt},(_,i)=>{const r=S.rp[i],open=rOpen(i),done=rDone(i);
      return`<button class="art${open?"":" lock"}${!done&&open?" cur":""}" data-i="${i}"><span class="ai">${done?"✅":open?"📖":"🔒"}</span><span class="at"><b>Article ${i+1}</b><span>${esc(r?.data?.title||RD_TOP[i%10])} · ${RD_QT[i%4]}</span></span><span class="as">${done?`<b class="${r.sc/r.n>=.75?"v":"w"}">${r.sc}/${r.n}</b>${r.sc/r.n<.75?"Retry ↻":esc(fmtSecs(r.secs))}`:open?"Start →":""}</span></button>`}).join("")}
  L.querySelectorAll(".art").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(b.classList.contains("lock")){sfx("again");toast("Finish Article "+i+" first");return}
    PR.mode=PR.tab==="w"?"wr":"rd";PR.i=i;PR.step=PR.mode==="wr"?wStep(i):1;renderPrac()})}
const fmtSecs=s=>s?Math.floor(s/60)+":"+String(s%60).padStart(2,"0"):"";
/* ---- Writing article ---- */
function renderWr(){const a=WR[PR.i],s=wpS(a.id),B=$("prBody"),P=wrParse(a);$("prTitle").textContent="Article "+(PR.i+1);
  const top=document.createElement("div");top.className="wtop";
  top.innerHTML=`<div class="note">Task ${a.t} · ${esc(a.ty)} · ${esc(a.tp)}</div><div class="steps4 big">${["Read","Fill","Write","Check"].map((n,k)=>`<button class="${k+1<=PR.step?"on":""}${k+1===PR.step?" now":""}" data-s="${k+1}" ${k+1>wStep(PR.i)?"disabled":""}><i></i>${n}</button>`).join("")}</div>`;
  top.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{PR.step=+b.dataset.s;renderPrac()});B.append(top);
  const box=document.createElement("div");box.className="wbox";B.append(box);
  const pop=document.createElement("div");pop.className="phpop";pop.hidden=true;B.append(pop);
  const showPh=i=>{const ph=P.ph[i],saved=(S.extra.wphr||[]).some(c=>c.w===ph.p);sfx("pop");
    pop.innerHTML=`<button class="ib x" aria-label="Close">✕</button><b>${esc(ph.p)}</b> <button class="ib say">🔊</button><div>${esc(ph.th)}</div><div class="note">${esc(ph.en)}</div>${ph.bad?`<div class="bad">❌ ${esc(ph.bad)}</div><div class="good">✅ ${esc(ph.p)}</div>`:""}<button class="ghost sv"${saved?" disabled":""}>${saved?"✓ Saved":"＋ Save to ✍️ Writing phrases"}</button>`;
    pop.hidden=false;pop.querySelector(".x").onclick=()=>pop.hidden=true;pop.querySelector(".say").onclick=()=>speak(ph.p);pop.querySelector(".sv").onclick=e=>{savePhrase(a,ph);e.target.disabled=true;e.target.textContent="✓ Saved"}};
  const task=(q,ch)=>`<div class="tq"><div class="note">${a.t===1?"Writing Task 1 · 20 min · at least 150 words":"Writing Task 2 · 40 min · at least 250 words"}</div><div>${esc(q)}${a.t===1?" Summarise the information by selecting and reporting the main features, and make comparisons where relevant.":""}</div>${chartHTML(ch)}</div>`;
  if(PR.step===1){box.innerHTML=`${task(a.q,a.ch)}<div class="rowb"><h3 class="sech" style="margin:0">Band 7.5 model answer</h3><button class="ghost sm" id="wSay">🔊 Listen</button></div>
      <div class="essay">${wrHTML(a)}</div><div class="note">Tap a highlighted phrase to see what it means and the mistake Thai learners often make.</div>
      <button class="ghost" id="wSaveAll">＋ Save all ${P.ph.length} phrases</button><button class="primary" id="wNext">Next: fill the phrases →</button>`;
    box.querySelectorAll(".ph").forEach(b=>b.onclick=()=>showPh(+b.dataset.i));
    $("wSay").onclick=()=>speak(P.plain);
    $("wSaveAll").onclick=e=>{P.ph.forEach(ph=>savePhrase(a,ph,true));e.target.disabled=true;e.target.textContent="✓ Saved to ✍️ Writing phrases";sfx("coin");toast("Saved. They'll come back in your daily cards")};
    $("wNext").onclick=()=>{s.r=1;save();PR.step=2;renderPrac()};return}
  if(PR.step===2){const prev=s.f?.a||{};box.innerHTML=`<p class="note">The key words are missing. Fill them in from memory, then check. The first letter is shown.</p><div class="essay fill">${wrHTML(a,"fill")}</div>
      <div id="fRes"></div><button class="primary" id="fChk">Check</button>`;
    box.querySelectorAll(".fin").forEach(inp=>{if(prev[inp.dataset.i]!=null)inp.value=prev[inp.dataset.i]});
    $("fChk").onclick=()=>{const ans={};let sc=0;const wrong=[];box.querySelectorAll(".fin").forEach(inp=>{const i=+inp.dataset.i,ph=P.ph[i],ok=inp.value.trim().toLowerCase()===ph.key.toLowerCase();ans[i]=inp.value;
        inp.classList.toggle("ok",ok);inp.classList.toggle("no",!ok);if(ok)sc++;else{wrong.push(ph);inp.value=ph.key}inp.disabled=true});
      const first=!s.f;s.f={a:ans,sc};save();if(first)addXP(sc*2);sfx(sc===P.ph.length?"fanfare":sc>=P.ph.length/2?"right":"again");if(sc===P.ph.length)confetti(90);
      $("fRes").innerHTML=`<div class="panel"><b>${sc}/${P.ph.length} correct</b>${wrong.map(ph=>`<div class="note">• <b>${esc(ph.p)}</b> — ${esc(ph.th)}${ph.bad?` · not “${esc(ph.bad)}”`:""}</div>`).join("")}</div>`;
      $("fChk").textContent="Next: write your own →";$("fChk").onclick=()=>{PR.step=3;renderPrac()}};return}
  if(PR.step===3){const min=a.t===1?150:250,lim=a.t===1?20:40;
    box.innerHTML=`${task(a.q2,a.ch2)}<div class="note">Try to use phrases from the model (tap to see them):</div><div class="chips2">${P.ph.map((ph,i)=>`<button class="ph chip" data-i="${i}">${esc(ph.p)}</button>`).join("")}</div>
      <textarea id="wTxt" class="wtxt" placeholder="Write your answer here…" spellcheck="false">${esc(s.essay||"")}</textarea>
      <div class="rowb"><span class="note" id="wCnt"></span><span class="note" id="wTime"></span></div>
      <button class="primary" id="wChk">✨ Check with AI</button>${getSampleSafe()?"":`<button class="ghost" id="wSkip">Mark as done without AI</button><p class="note">${NOAI}</p>`}`;
    box.querySelectorAll(".ph").forEach(b=>b.onclick=()=>showPh(+b.dataset.i));
    const ta=$("wTxt"),upd=()=>{const n=wc(ta.value);$("wCnt").innerHTML=`<b style="color:${n>=min?"var(--confident)":"var(--learning)"}">${n}</b> words · min ${min}`;
      if(s.t0){const el=Math.floor((Date.now()-s.t0)/1e3),left=lim*60-el;$("wTime").textContent=left>=0?`⏱ ${fmtSecs(left)} left`:`⏱ ${fmtSecs(-left)} over time`}else $("wTime").textContent=`⏱ ${lim}:00 · starts when you type`};
    let tm;ta.oninput=()=>{if(!s.t0)s.t0=Date.now();s.essay=ta.value;clearTimeout(tm);tm=setTimeout(save,600);upd()};upd();prTimer=setInterval(()=>{if(!$("wTime"))return clearInterval(prTimer);upd()},1000);
    $("wChk").onclick=()=>checkEssay(a);if($("wSkip"))$("wSkip").onclick=()=>{s.skip=1;save();planAuto("write");toast("Marked as done");PR.mode="list";renderPrac()};return}
  renderWrResult(a,box)}
function savePhrase(a,ph,quiet){const L=(S.extra.wphr=S.extra.wphr||[]);if(L.some(c=>c.w===ph.p))return;
  const sent=(wrParse(a).plain.match(/[^.!?]+[.!?]/g)||[]).find(x=>x.includes(ph.p))||"";
  L.push({w:ph.p,p:"",pos:"phrase",th:ph.th,def:ph.en+(ph.bad?` · Not: “${ph.bad}”`:""),ex:sent.trim(),exth:"",syn:"",t:"room",e:["✍️","📝","💡"],lv:"C1"});save();if(!quiet)toast("Saved to ✍️ Writing phrases")}
function planAuto(k){const r=dayRec();r.rw=r.rw||{};if(!r.ck[k]){r.ck[k]=true;if(!r.rw[k]){r.rw[k]=1;petReward(2,1,"Task done")}}save();try{renderPlanBar();checkPlanDone()}catch(e){}}
const half=v=>{v=Math.max(0,Math.min(9,+v||0));return Math.round(v*2)/2};
function overall(r){const m=(r.tr+r.cc+r.lr+r.gra)/4,f=Math.floor(m),d=m-f;return d<.25?f:d<.75?f+.5:f+1}
async function checkEssay(a){const s=wpS(a.id),txt=(s.essay||"").trim(),n=wc(txt),sample=getSampleSafe();
  if(!sample){toast(NOAI);return}if(n<40){toast("Write a bit more first");return}
  const btn=$("wChk");btn.disabled=true;btn.textContent="Marking… up to a minute";
  const P=wrParse(a),ch=a.ch2?`\nChart data (JSON): ${JSON.stringify(a.ch2)}`:"";
  const prompt=`You are a strict, experienced IELTS examiner. Mark this IELTS Academic Writing Task ${a.t} answer using the official public band descriptors (updated May 2023). Do not inflate scores: most learners at this stage score 5–6.5. If the answer is under ${a.t===1?150:250} words (it has ${n}), lower ${a.t===1?"Task Achievement":"Task Response"} as the descriptors require.${a.t===1?" A Task 1 answer with no clear overview cannot get above 5 for Task Achievement.":""}
The writer is a Thai learner aiming for band 7.5.

Task: ${a.q2}${ch}

Answer:
"""${txt}"""

Target phrases the writer was asked to try: ${P.ph.map(p=>p.p).join("; ")}

Reply with JSON only:
{"tr":band 0-9 in 0.5 steps (${a.t===1?"Task Achievement":"Task Response"}),"cc":band,"lr":band,"gra":band,
"summary_th":"2-3 sentences in Thai: overall verdict and the single most important thing to fix",
"strengths_th":["up to 3 short points in Thai"],
"wording":[{"you":"exact unnatural phrase copied from the answer","better":"natural English a band 8 writer would use","why_th":"short Thai reason, e.g. wrong collocation"}],
"grammar":[{"you":"exact wrong text copied from the answer","better":"corrected text","why_th":"short Thai reason"}],
"used":["target phrases the writer actually used correctly"],
"tips_th":["up to 3 concrete Thai tips to reach band 7+ on this task type"],
"improved":"the writer's answer rewritten at band 7.5, keeping their ideas and structure, ${a.t===1?"160-190":"260-290"} words"}
Give up to 8 wording items (focus on word choice that sounds translated from Thai) and up to 6 grammar items.`;
  try{const r=await sample.json(prompt,{modelTier:"default"});if(!r||r.tr==null)throw{code:"invalid_json"};
    const res={tr:half(r.tr),cc:half(r.cc),lr:half(r.lr),gra:half(r.gra),sum:String(r.summary_th||""),str:(r.strengths_th||[]).slice(0,3).map(String),
      wd:(r.wording||[]).slice(0,8),gr:(r.grammar||[]).slice(0,6),used:(r.used||[]).map(String),tips:(r.tips_th||[]).slice(0,3).map(String),imp:String(r.improved||""),n,at:Date.now()};
    res.ov=overall(res);const prev=s.res?.ov;s.hist=(s.hist||[]).concat(res.ov);s.res=res;s.prev=prev;save();
    addXP(30);petReward(3,0,"Essay checked");planAuto("write");PR.step=4;renderPrac();
    setTimeout(()=>{if(prev!=null&&res.ov>prev){sfx("fanfare");confetti(140);celebrate("📈",`Band ${prev} → ${res.ov}`,"Your rewrite scored higher!")}else{sfx("level");confetti(70)}},300)}
  catch(e){btn.disabled=false;btn.textContent="✨ Check with AI";if(e?.code!=="cancelled")toast(errMsg(e))}}
function renderWrResult(a,box){const s=wpS(a.id),r=s.res;if(!r){PR.step=3;return renderWr()}
  const crit=[[a.t===1?"Task achievement":"Task response",r.tr],["Coherence & cohesion",r.cc],["Vocabulary",r.lr],["Grammar",r.gra]];
  box.innerHTML=`<div class="wres"><span class="pb-ring big" style="--p:${r.ov/9*100}"><b>${r.ov}</b></span><div><b class="dsp">Estimated band ${r.ov}</b><div class="note">${s.prev!=null?`Last time ${s.prev} · `:""}${r.n} words · AI estimate, not an official score</div></div></div>
    <div class="panel">${crit.map(([n,v])=>`<div class="crit"><span>${n}</span><span class="pbar"><i style="width:${v/9*100}%"></i></span><b>${v}</b></div>`).join("")}</div>
    ${r.sum?`<div class="panel"><div>${esc(r.sum)}</div>${r.str.map(x=>`<div class="note">👍 ${esc(x)}</div>`).join("")}</div>`:""}
    ${r.wd.length?`<h3 class="sech">🗣️ Unnatural wording</h3>${r.wd.map(x=>`<div class="fix"><div class="bad">${esc(x.you||"")}</div><div class="good">${esc(x.better||"")}</div><div class="note">${esc(x.why_th||"")}</div></div>`).join("")}`:""}
    ${r.gr.length?`<h3 class="sech">🔧 Grammar</h3>${r.gr.map(x=>`<div class="fix"><div class="bad">${esc(x.you||"")}</div><div class="good">${esc(x.better||"")}</div><div class="note">${esc(x.why_th||"")}</div></div>`).join("")}`:""}
    <div class="panel"><b>✅ Phrases from the model you used: ${r.used.length}/${wrParse(a).ph.length}</b>${r.used.length?`<div class="note">${r.used.map(esc).join(" · ")}</div>`:""}</div>
    ${r.tips.length?`<div class="panel"><b>How to reach band 7+</b>${r.tips.map(x=>`<div class="note">• ${esc(x)}</div>`).join("")}</div>`:""}
    ${r.imp?`<button class="ghost" id="wImp">Show band 7.5 version</button><div class="essay" id="wImpT" hidden>${r.imp.split(/\n+/).map(p=>`<p>${esc(p)}</p>`).join("")}</div>`:""}
    <div class="trow"><button class="ghost" id="wRe" style="flex:1">✏️ Rewrite</button><button class="primary" id="wNx" style="flex:1">${PR.i<WR.length-1?"Next article →":"All articles"}</button></div>`;
  if($("wImp"))$("wImp").onclick=e=>{$("wImpT").hidden=!$("wImpT").hidden;e.target.textContent=$("wImpT").hidden?"Show band 7.5 version":"Hide band 7.5 version"};
  $("wRe").onclick=()=>{PR.step=3;renderPrac();setTimeout(()=>$("wTxt")?.focus(),100)};
  $("wNx").onclick=()=>{if(PR.i<WR.length-1){PR.i++;PR.step=wStep(PR.i)}else PR.mode="list";renderPrac()}}
/* ---- Reading article ---- */
const rnorm=t=>String(t||"").toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' -]/g," ").replace(/\s+/g," ").trim();
const noArt=t=>t.replace(/^(the|a|an) /,"");
async function genReading(i){const sample=getSampleSafe();if(!sample)throw{code:"nokey"};
  const top=RD_TOP[i%10],qt=RD_QT[i%4],mine=uniq(cardsFor("cambridge").concat(cardsFor(LISTEN_DECK))).filter(c=>S.st[c.w]&&!/\s/.test(c.w)).sort(()=>Math.random()-.5).slice(0,4).map(c=>c.w);
  const prompt=`Write an ORIGINAL IELTS Academic Reading passage in the style of the Cambridge IELTS books. Topic area: ${top}. Choose a specific, interesting sub-topic (a study, a discovery, a historical development…) that a general audience can follow.
- 550–650 words, 5 or 6 paragraphs labelled A, B, C… Difficulty: IELTS band 7 (C1 vocabulary, complex sentences).
${mine.length?`- Use these words naturally somewhere in the passage: ${mine.join(", ")}.`:""}
- Then write 8 ${qt} questions${qt==="Summary completion"?" (one summary paragraph split into 8 consecutive sentences, each with one gap)":qt==="Note completion"?" (short note-style lines under 2–3 headings, each with one gap)":""}. Each gap must be filled with NO MORE THAN TWO WORDS copied exactly from the passage. Questions must PARAPHRASE the passage (use different words, like the real test), follow passage order, and test specific details, not general ideas. Answers should be nouns or noun phrases where possible.
Reply with JSON only:
{"title":"short title","paras":[{"l":"A","t":"paragraph text"}],"instr":"Complete the ${qt==="Summary completion"?"summary":qt==="Note completion"?"notes":"sentences"} below.","items":[{"head":"note heading or empty","q":"question text with ____ where the gap is","a":"exact answer words from the passage","alt":["other acceptable forms, e.g. singular/plural or with/without hyphen"],"p":"A","ev":"the exact sentence from the passage that contains the answer","pp":"the question's words = the passage's words that mean the same"}]}`;
  const r=await sample.json(prompt,{modelTier:"default"});const paras=(r?.paras||[]).filter(p=>p&&p.t);const full=rnorm(paras.map(p=>p.t).join(" "));
  const items=(r?.items||[]).filter(x=>x&&/_{2,}/.test(x.q||"")&&x.a&&wc(String(x.a))<=2&&full.includes(rnorm(x.a)));
  if(paras.length<4||items.length<5)throw{code:"invalid_json"};
  return{title:String(r.title||top),paras,instr:String(r.instr||"Complete the sentences below."),items,qt,top}}
async function renderRd(){const i=PR.i,B=$("prBody");$("prTitle").textContent="Article "+(i+1);S.rp=S.rp||[];let R=S.rp[i];
  if(!R||!R.data){B.innerHTML=`<div class="thinking">Writing Article ${i+1} for you… this can take up to a minute</div>`;
    try{const data=await genReading(i);R=S.rp[i]={data,ans:{},sc:null,n:data.items.length};save();if(PR.mode!=="rd"||PR.i!==i)return}
    catch(e){B.innerHTML=`<div class="panel"><p>${e?.code==="nokey"?NOAI:esc(errMsg(e))}</p><button class="primary" id="rdRetry">Try again</button></div>`;if($("rdRetry"))$("rdRetry").onclick=renderRd;return}}
  const d=R.data,checked=R.sc!=null&&R.shown;
  B.innerHTML=`<div class="note">${esc(d.top||RD_TOP[i%10])} · ${esc(d.qt||RD_QT[i%4])} · <span id="rdTime"></span></div>
    <div class="passage" id="psg"><h3>${esc(d.title)}</h3>${d.paras.map(p=>`<p data-p="${esc(p.l)}"><b class="pl">${esc(p.l)}</b> ${esc(p.t)}</p>`).join("")}</div>
    <div class="panel rq"><b>${esc(d.instr)}</b><div class="note">Write <b>NO MORE THAN TWO WORDS</b> from the passage for each answer.</div>
    ${d.items.map((x,k)=>`${x.head&&(k===0||d.items[k-1].head!==x.head)?`<div class="rqh">${esc(x.head)}</div>`:""}<div class="rqi" data-k="${k}"><span class="rqn">${k+1}</span><span>${esc(x.q).replace(/_{2,}/,`<input class="fin rin" data-k="${k}" autocomplete="off" autocapitalize="off" spellcheck="false" size="12">`)}</span></div><div class="rfb" id="rfb${k}"></div>`).join("")}</div>
    <div id="rdRes"></div><button class="primary" id="rdChk">Check answers</button>`;
  B.querySelectorAll(".rin").forEach(inp=>{const v=R.ans[inp.dataset.k];if(v!=null)inp.value=v;inp.oninput=()=>{R.ans[inp.dataset.k]=inp.value;if(!R.t0)R.t0=Date.now();save()}});
  if(!R.t0)R.t0=Date.now();const tick=()=>{const el=$("rdTime");if(!el)return clearInterval(prTimer);const t=R.secs&&R.shown?R.secs:Math.floor((Date.now()-R.t0)/1e3);el.textContent="⏱ "+fmtSecs(t)+(R.shown?"":" · aim for 20:00")};tick();prTimer=setInterval(tick,1000);
  $("rdChk").onclick=()=>checkRd(R);if(checked)checkRd(R,true)}
function checkRd(R,again){const d=R.data,B=$("prBody");let sc=0;
  d.items.forEach((x,k)=>{const inp=B.querySelector(`.rin[data-k="${k}"]`),u=rnorm(inp.value),ok=u&&wc(u)<=2&&[x.a,...(x.alt||[])].some(a=>noArt(rnorm(a))===noArt(u));if(ok)sc++;
    inp.classList.toggle("ok",ok);inp.classList.toggle("no",!ok);inp.disabled=true;
    $("rfb"+k).innerHTML=ok?"":`<span class="v">✓ ${esc(x.a)}</span> · <button class="lnk" data-k="${k}">Paragraph ${esc(x.p||"?")} ↗</button>${wc(u)>2?" · too many words":""}${x.pp?`<div class="note">🔁 ${esc(x.pp)}</div>`:""}`});
  if(!again){R.secs=Math.floor((Date.now()-R.t0)/1e3);const first=R.sc==null;R.sc=sc;R.best=Math.max(R.best||0,sc);R.shown=1;save();
    addXP(sc*5);if(first){petReward(2,0,"Reading done");planAuto("read")}sfx(sc/d.items.length>=.75?"fanfare":"right");if(sc/d.items.length>=.75)confetti(120)}
  const n=d.items.length,est=bandFrom(Math.round(sc/n*40));
  $("rdRes").innerHTML=`<div class="wres"><span class="pb-ring big" style="--p:${sc/n*100}"><b>${sc}/${n}</b></span><div><b class="dsp">${sc}/${n} correct · ${fmtSecs(R.secs)}</b><div class="note">≈ band ${est} pace (rough guide: ${Math.round(sc/n*40)}/40)</div></div></div>`;
  B.querySelectorAll(".lnk").forEach(b=>b.onclick=()=>showEv(d.items[+b.dataset.k]));
  const btn=$("rdChk");btn.textContent=PR.i<998?"Next article →":"Back";btn.onclick=()=>{PR.i++;renderPrac()};
  if(!$("rdRe")){const re=document.createElement("button");re.className="ghost";re.id="rdRe";re.textContent="↻ Retry this article";re.onclick=()=>{R.ans={};R.shown=0;R.t0=Date.now();save();renderPrac()};btn.before(re)}}
function bandFrom(x){return[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[0,3.5]].find(([m])=>x>=m)[1]}
function showEv(x){const psg=$("psg");psg.querySelectorAll("mark").forEach(m=>m.replaceWith(...m.childNodes));
  const p=[...psg.querySelectorAll("p")].find(el=>el.dataset.p===x.p)||[...psg.querySelectorAll("p")].find(el=>rnorm(el.textContent).includes(rnorm(x.a)));if(!p)return;
  const ev=String(x.ev||"");const html=p.innerHTML,evE=esc(ev);if(ev&&html.includes(evE))p.innerHTML=html.replace(evE,`<mark>${evE}</mark>`);
  else{const aE=esc(x.a),re=new RegExp(aE.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");p.innerHTML=html.replace(re,m=>`<mark>${m}</mark>`)}
  p.scrollIntoView({behavior:RM?"auto":"smooth",block:"center"})}
function practiceEl(){const el=document.createElement("div");el.className="pracbox";
  const wi=Math.max(0,WR.findIndex((_,i)=>!wDone(i))),ri=(S.rp||[]).filter(x=>x&&x.sc!=null).length,wd=WR.filter((_,i)=>wDone(i)).length;
  el.innerHTML=`<h3 class="sech" style="margin:0">IELTS Practice</h3><div class="prc2">
    <button class="prc" data-t="w" style="--g1:#6b3fa0;--g2:#2f3f8f"><span class="e">✍️</span><b>Writing</b><span>${wd}/20 done · Article ${wi+1} next</span></button>
    <button class="prc" data-t="r" style="--g1:#1f6f6a;--g2:#1d3d52"><span class="e">📖</span><b>Reading</b><span>${ri} done · Article ${ri+1} next</span></button></div>`;
  el.querySelectorAll(".prc").forEach(b=>b.onclick=()=>{PR={mode:"list",tab:b.dataset.t,i:0,step:1};go("prac")});return el}
