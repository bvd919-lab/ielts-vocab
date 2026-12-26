/* ===== Write step by step: read the chart / plan first, then one paragraph at a time, then the whole essay =====
   Kept in S.wp[id].sb, separate from the "Full essay" text (S.wp[id].essay), so neither overwrites the other. */
const SB1=[["intro","Introduction",25,"Say what the chart shows, in your own words. Change the words in the question; don't copy it.","เขียนโจทย์ใหม่ด้วยคำของเรา บอกว่ากราฟแสดงอะไร ที่ไหน ช่วงปีไหน"],
  ["ov","Overview",35,"The 2 biggest things you notice. No numbers here.","จุดเด่นที่สุด 2 อย่าง ยังไม่ต้องใส่ตัวเลข"],
  ["b1","Body 1",50,"Describe the first group. Use numbers and years.","อธิบายกลุ่มแรก ใส่ตัวเลขกับปีจากกราฟ"],
  ["b2","Body 2",50,"Describe the rest, and compare it with the first group.","อธิบายส่วนที่เหลือ แล้วเทียบกับกลุ่มแรก"]];
const SB2=[["intro","Introduction",45,"Introduce the topic in your own words, then give your answer in one sentence.","เกริ่นเรื่องด้วยคำของเรา แล้วบอกคำตอบของเรา 1 ประโยค"],
  ["b1","Body 1",90,"One main idea: say it, explain why, then give an example.","1 ไอเดียหลัก: บอกไอเดีย → อธิบายเหตุผล → ยกตัวอย่าง"],
  ["b2","Body 2",90,"Your second main idea: say it, explain why, then give an example.","ไอเดียที่ 2: บอกไอเดีย → อธิบายเหตุผล → ยกตัวอย่าง"],
  ["con","Conclusion",35,"Repeat your answer in different words. No new ideas.","สรุปคำตอบเดิมด้วยคำใหม่ ห้ามเพิ่มไอเดียใหม่"]];
const sbSteps=a=>a.t===1?SB1:SB2,sbTh=()=>!S.l2||S.l2==="th";
const SB_PLAN={"Opinion":["Do you agree or disagree?","Reason 1 + example","Reason 2 + example"],"Discussion":["Your own opinion","View 1: why some people think this","View 2: why others disagree"],
  "Problem / Solution":["Your main point in one sentence","Causes (1–2)","Solutions (1–2)"],"Advantages / Disadvantages":["Which side is stronger?","Advantages (1–2) + example","Disadvantages (1–2) + example"],
  "Two-part question":["Your main point in one sentence","Answer to the first question","Answer to the second question"]};
/* the articles' own type (a.ty) describes the model question; the question you write about can be a different type */
function sbType(a){const q=a.q2.toLowerCase();return/discuss both/.test(q)?"Discussion":/agree or disagree/.test(q)?"Opinion":/outweigh/.test(q)?"Advantages / Disadvantages":/positive or negative/.test(q)?"Two-part question":/causes|solutions/.test(q)?"Problem / Solution":"Opinion"}
/* sentence starters: tap to put one in the box */
function sbStart(a,k){const K={line:"line graph",bar:"bar chart",pie:"pie charts",table:"table"}[a.ch2?.k]||"chart",pl=a.ch2?.k==="pie",y=sbYears(a);
  if(a.t===1)return{intro:[`The ${K} ${pl?"compare":"compares"} `,`The ${K} ${pl?"show":"shows"} how `],ov:["Overall, it is clear that ","The most noticeable change was "],
    b1:[y?`In ${y[0]}, `:"The highest figure was ","This figure then "],b2:["By contrast, ",y?`By ${y[1]}, `:"The lowest figure was "]}[k];
  const t=sbType(a);return{intro:["It is often argued that ",t==="Discussion"?"This essay will discuss both views before ":"In my opinion, "],
    b1:t==="Discussion"?["On the one hand, "]:t==="Problem / Solution"?["The main cause of this is "]:t==="Advantages / Disadvantages"?["The main advantage is that "]:["The main reason is that ","For example, "],
    b2:t==="Discussion"?["On the other hand, "]:t==="Problem / Solution"?["One possible solution is to "]:t==="Advantages / Disadvantages"?["However, one disadvantage is that "]:["Another reason is that ","For example, "],
    con:["In conclusion, ","To sum up, "]}[k]}
function sbYears(a){const c=a.ch2;if(!c)return null;const xs=(c.k==="line"||c.k==="table"?c.x:c.s.map(r=>r[0])).map(v=>(String(v).match(/\b(?:19|20)\d\d\b/)||[])[0]);return xs.length>1&&xs.every(Boolean)?[xs[0],xs[xs.length-1]]:null}
const SB_T=["Went up","Went down","Up, then down","Down, then up","About the same"];
function sbTrend(v){const f=v[0],l=v[v.length-1],mx=Math.max(...v),mn=Math.min(...v),r=mx||1,i=v.indexOf(mx),j=v.indexOf(mn);
  if((mx-mn)/r<.03)return 4;if(i>0&&i<v.length-1&&(mx-l)/r>=.1&&(mx-f)/r>=.1)return 2;if(j>0&&j<v.length-1&&(l-mn)/r>=.1&&(f-mn)/r>=.1)return 3;return l>f?0:1}
/* questions about the chart, worked out from its numbers (no AI) */
function sbQuiz(a){const c=a.ch2,Q=[],best=(L,hi)=>{const v=L.map(x=>x[1]),m=hi?Math.max(...v):Math.min(...v);return L.map((x,i)=>x[1]===m?i:-1).filter(i=>i>=0)};
  const pick=(q,L,hi)=>Q.push({q,o:L.map(x=>x[0]),ok:best(L,hi),f:L.map(x=>`${x[0]} ${x[1]}`).join(" · ")});
  if(c.k==="table"){c.x.forEach((x,i)=>{const L=c.s.map(r=>[r[0],r[1][i]]);pick(`Highest: ${x}?`,L,true);pick(`Lowest: ${x}?`,L,false)});return Q}
  const rows=c.k==="line"?c.s.map(r=>[r[0],r[1]]):c.x.map((x,i)=>[x,c.s.map(r=>r[1][i])]),pts=c.k==="line"?c.x:c.s.map(r=>r[0]),n=pts.length-1;
  rows.forEach(([nm,v])=>Q.push({q:`${nm}: what happened from ${pts[0]} to ${pts[n]}?`,o:n>1?SB_T:[SB_T[0],SB_T[1],SB_T[4]],ok:[n>1?sbTrend(v):{0:0,1:1,4:2}[sbTrend(v)]],f:v.map((z,i)=>`${pts[i]}: ${z}`).join(" → ")}));
  [0,n].forEach(i=>pick(`Which was highest in ${pts[i]}?`,rows.map(([nm,v])=>[nm,v[i]]),true));return Q}
/* model phrases that belong to this kind of paragraph */
function sbPhr(a,k){const P=wrParse(a),par=a.m.split(/\n\n+/),of=[];par.forEach((x,i)=>(x.match(/\[\[/g)||[]).forEach(()=>of.push(i)));
  const L=par.length-1,at=a.t===1?{intro:[0],ov:[1],b1:[2],b2:[3]}[k]:{intro:[0],b1:[1],b2:Array.from({length:Math.max(0,L-2)},(_,i)=>i+2),con:[L]}[k];
  return P.ph.map((p,i)=>[p,i]).filter(([p,i])=>at.includes(of[i]))}
const sbS=s=>(s.sb=s.sb||{st:0,p:{},fb:{},g:{},pl:[]});
const sbJoin=(a,sb)=>sbSteps(a).map(x=>(sb.p[x[0]]||"").trim()).filter(Boolean).join("\n\n");
/* checks that need no AI */
function sbLocal(k,t,min){const n=wc(t),o=[];if(n<min*.7)o.push(`${n} words so far. Aim for about ${min}.`);
  if(k==="ov"&&/\d/.test(t.replace(/\b(?:19|20)\d\d\b/g,"")))o.push("Leave the numbers for the body paragraphs.");
  if((k==="b1"||k==="b2")&&min===50&&!/\d/.test(t.replace(/\b(?:19|20)\d\d\b/g,"")))o.push("Add numbers from the chart.");return o}
function sbFacts(a){const c=a.ch2;if(!c)return"";const u=c.u?` (${esc(c.u)})`:"";
  const rows=c.k==="bar"||c.k==="pie"?c.x.map((x,i)=>[x,c.s.map(r=>`${r[0]}: ${r[1][i]}`)]):c.s.map(r=>[r[0],r[1].map((v,i)=>`${c.x[i]}: ${v}`)]);
  return`<details class="sbfacts"><summary>Numbers from the chart${u}</summary>${rows.map(([n,v])=>`<div class="note"><b>${esc(n)}</b> ${esc(v.join(" · "))}</div>`).join("")}</details>`}
function renderSB(a,s,box,task,showPh){const sb=sbS(s),ST=sbSteps(a),N=ST.length,st=Math.max(0,Math.min(sb.st,N+1)),go=n=>{sb.st=n;save();renderPrac()};
  const names=[a.t===1?"Chart":"Plan",...ST.map(x=>x[1]),"Finish"],done=i=>i===0?!!sb.g0:i<=N?wc(sb.p[ST[i-1][0]]||"")>=8:false;
  const nav=`<div class="sbnav">${names.map((n,i)=>`<button data-st="${i}" class="${i===st?"now":""}${done(i)?" ok":""}">${done(i)?"✓ ":""}${n}</button>`).join("")}</div>`;
  const tsk=`<details class="sbtask" ${a.t===1||st===0?"open":""}><summary>Question${a.t===1?" and chart":""}</summary>${task(a.q2,a.ch2)}</details>`;
  const wire=()=>{box.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>go(+b.dataset.st));const v=box.querySelector(".sbnav"),w=v?.querySelector(".now");if(w)v.scrollLeft=w.offsetLeft-v.offsetLeft-60};
  if(st===0&&a.t===1){const Q=sbQuiz(a);
    box.insertAdjacentHTML("beforeend",`${nav}${tsk}<h3 class="sech">Read the chart first</h3>${sbTh()?`<div class="note">อ่านกราฟให้ถูกก่อนเขียน แตะคำตอบ แอปเฉลยให้ทันที</div>`:""}<div id="sbQ">${Q.map((q,i)=>`<div class="sbq" data-q="${i}"><b>${esc(q.q)}</b><div class="chips2">${q.o.map((o,j)=>`<button class="sbo" data-o="${j}">${esc(o)}</button>`).join("")}</div><div class="note sbf"></div></div>`).join("")}</div><button class="primary" id="sbNext">Next: Introduction →</button>`);
    const paint=i=>{const v=sb.g[i],q=Q[i],d=box.querySelector(`[data-q="${i}"]`);if(v==null)return;const ok=q.ok.includes(v);
      d.querySelectorAll(".sbo").forEach((b,j)=>{b.disabled=true;b.classList.toggle("ok",q.ok.includes(j));b.classList.toggle("no",j===v&&!ok)});d.querySelector(".sbf").innerHTML=`<span class="${ok?"good":"bad"}">${ok?"Right":"Not quite"}</span> · ${esc(q.f)}`};
    Q.forEach((q,i)=>{paint(i);box.querySelectorAll(`[data-q="${i}"] .sbo`).forEach(b=>b.onclick=()=>{sb.g[i]=+b.dataset.o;if(Q.every((_,k)=>sb.g[k]!=null))sb.g0=1;save();sfx(q.ok.includes(sb.g[i])?"right":"again");paint(i)})});
    $("sbNext").onclick=()=>go(1);wire();return}
  if(st===0){const F=SB_PLAN[sbType(a)];
    box.insertAdjacentHTML("beforeend",`${nav}${tsk}<h3 class="sech">Plan before you write</h3><div class="note">${sbTh()?"จดสั้นๆ พอ ใช้ภาษาไทยได้ แอปจะโชว์โน้ตนี้ให้ดูตอนเขียนแต่ละย่อหน้า":"Short notes are enough. You'll see them while you write."}</div>
      ${F.map((f,i)=>`<label class="sbl">${esc(f)}<textarea class="wtxt sbp" data-i="${i}" rows="2">${esc(sb.pl[i]||"")}</textarea></label>`).join("")}<button class="primary" id="sbNext">Next: Introduction →</button>`);
    box.querySelectorAll(".sbp").forEach(t=>t.oninput=()=>{sb.pl[+t.dataset.i]=t.value;sb.g0=[0,1,2].every(i=>(sb.pl[i]||"").trim())?1:0;save()});
    $("sbNext").onclick=()=>go(1);wire();return}
  if(st===N+1){const txt=sbJoin(a,sb),n=wc(txt),min=a.t===1?150:250,miss=ST.filter((x,i)=>!done(i+1));
    box.insertAdjacentHTML("beforeend",`${nav}<h3 class="sech">Your whole essay</h3>${ST.map((x,i)=>`<button class="sbpar" data-st="${i+1}"><span class="note">${x[1]} · tap to edit</span>${sb.p[x[0]]?esc(sb.p[x[0]].trim()):`<i class="note">Not written yet</i>`}</button>`).join("")}
      <div class="note"><b style="color:${n>=min?"var(--confident)":"var(--learning)"}">${n}</b> words · min ${min}${n<min?". A short answer loses marks, so add a little to the body paragraphs.":""}</div>
      ${miss.length?`<div class="note">Still to write: ${miss.map(x=>x[1]).join(", ")}</div>`:""}
      <button class="primary" id="wChk">✨ Get my band</button>${getSampleSafe()?"":`<button class="ghost" id="wSkip">Mark as done without AI</button><p class="note">${NOAI}</p>`}`);
    $("wChk").onclick=()=>checkEssay(a,txt);if($("wSkip"))$("wSkip").onclick=()=>{s.skip=1;save();planAuto("write");toast("Marked as done");PR.mode="list";renderPrac()};wire();return}
  const[k,nm,min,en,th]=ST[st-1],ph=sbPhr(a,k),note=a.t===2?(k==="b1"?sb.pl[1]:k==="b2"?sb.pl[2]:sb.pl[0]):"";
  box.insertAdjacentHTML("beforeend",`${nav}${tsk}<h3 class="sech">${nm} <span class="note">about ${min} words</span></h3><div class="sbhint">${esc(en)}${sbTh()?`<div class="note">${esc(th)}</div>`:""}${(note||"").trim()?`<div class="note"><b>Your plan:</b> ${esc(note)}</div>`:""}</div>
    ${a.t===1&&k!=="intro"?sbFacts(a):""}
    <div class="note">Tap to start with:</div><div class="chips2">${sbStart(a,k).map((x,i)=>`<button class="sbo" data-start="${i}">${esc(x.trim())} …</button>`).join("")}</div>
    ${ph.length?`<div class="note">Phrases you can use:</div><div class="chips2">${ph.map(([p,i])=>`<button class="ph chip" data-i="${i}">${esc(p.p)}</button>`).join("")}</div>`:""}
    <textarea id="sbT" class="wtxt" style="min-height:130px" placeholder="Write only this paragraph…" spellcheck="false">${esc(sb.p[k]||"")}</textarea><div class="note" id="sbN"></div>
    <div id="sbFb"></div><button class="primary" id="sbChk">✨ Check this paragraph</button><button class="ghost" id="sbNext">Next: ${names[st+1]} →</button>`);
  const ta=$("sbT"),cnt=()=>{const n=wc(ta.value);$("sbN").innerHTML=`<b style="color:${n>=min*.7?"var(--confident)":"var(--learning)"}">${n}</b> words · aim for about ${min}`};cnt();
  ta.oninput=()=>{sb.p[k]=ta.value;clearTimeout(sbTm);sbTm=setTimeout(()=>{sbTm=0;save()},500);cnt()};
  box.querySelectorAll("[data-start]").forEach(b=>b.onclick=()=>{const x=sbStart(a,k)[+b.dataset.start],v=ta.value.replace(/\s+$/,"");ta.value=(v?v+" ":"")+x;ta.oninput();ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)});
  box.querySelectorAll(".ph").forEach(b=>b.onclick=()=>showPh(+b.dataset.i));
  const show=()=>{const f=sb.fb[k];if(!f)return;$("sbFb").innerHTML=`<div class="panel">${f.txt!==ta.value.trim()?`<div class="note">Feedback on your last version. Check again when you've fixed it.</div>`:""}
      ${f.good?`<div class="good">${esc(f.good)}</div>`:""}${f.fix.map(x=>`<div class="fix"><div class="bad">${esc(x.you||"")}</div><div class="good">${esc(x.better||"")}</div><div class="note">${esc(x.why_th||"")}</div></div>`).join("")}${f.miss?`<div class="note"><b>Add:</b> ${esc(f.miss)}</div>`:""}${f.ok?`<b>Good enough. Go to the next one.</b>`:""}</div>`};show();
  $("sbChk").onclick=()=>sbCheck(a,sb,ST[st-1],ta,show);
  $("sbNext").onclick=()=>{sb.p[k]=ta.value;go(st+1)};wire()}
/* typed text not saved yet when the app is closed or hidden: save it now */
let sbTm=0;const sbFlush=()=>{if(sbTm){clearTimeout(sbTm);sbTm=0;save()}};addEventListener("pagehide",sbFlush);document.addEventListener("visibilitychange",sbFlush);
/* fast answer: the main model with short thinking; if it hasn't answered in 8 s, ask the light model too and take whichever is first */
function aiFast(sample,prompt){return new Promise((res,rej)=>{const A=new AbortController(),B=new AbortController();let fin=false,open=1,second=false,err;
  const ok=v=>{if(fin)return;if(!v||typeof v!=="object")return bad({code:"invalid_json"});fin=true;clearTimeout(t);res(v);A.abort();B.abort()};
  const bad=e=>{if(fin)return;err=err||e;open--;if(!second&&!["bad_key","refused"].includes(e?.code))start2();if(!open){fin=true;clearTimeout(t);rej(err)}};
  const start2=()=>{if(second||fin)return;second=true;open++;sample.json(prompt,{modelTier:"quick",timeout:3e4,signal:B.signal}).then(ok,bad)};
  const t=setTimeout(start2,8e3);sample.json(prompt,{modelTier:"default",think:"low",timeout:3e4,signal:A.signal}).then(ok,bad)})}
async function sbCheck(a,sb,[k,nm,min,en],ta,show){const txt=ta.value.trim(),n=wc(txt),box=$("sbFb"),err=m=>box.innerHTML=`<div class="note" style="color:#ff8a8a">${esc(m)}</div>`;
  if(n<8)return err("Write one full sentence first.");
  const loc=sbLocal(k,txt,min),sample=getSampleSafe();if(!sample)return err([...loc,NOAI].join(" "));
  const btn=$("sbChk"),t0=Date.now(),lab=()=>{btn.textContent=`Checking… ${Math.round((Date.now()-t0)/1000)} s`};btn.disabled=true;lab();const tick=setInterval(lab,1000);
  const before=sbSteps(a).slice(0,sbSteps(a).findIndex(x=>x[0]===k)).map(x=>(sb.p[x[0]]||"").trim()).filter(Boolean).join("\n\n");
  const prompt=`You are a patient IELTS writing teacher. A Thai learner at about band 5 is writing an IELTS Academic Writing Task ${a.t} answer ONE PARAGRAPH AT A TIME. Check only the ${nm} paragraph.

Question: ${a.q2}${a.ch2?`\nChart data (JSON; x = labels, s = series): ${JSON.stringify(a.ch2)}`:""}
What this paragraph should do: ${en} Length: about ${min} words (it has ${n}).${before?`\nParagraphs already written, for context only:\n"""${before}"""`:""}

${nm} paragraph:
"""${txt}"""

Pick only the 3 most important problems, in this order: ${a.t===1?"(1) any statement that contradicts the chart data, (2)":"(1) the paragraph does not answer the question, (2)"} grammar that makes it hard to understand, (3) unnatural wording or spelling. Do not list small matters of style. If a statement is correct, do not call it wrong.
Do not rewrite the whole paragraph. Reply with JSON only:
{"good_th":"one short, specific thing done well, in Thai","fixes":[{"you":"exact text copied from the paragraph","better":"corrected text","why_th":"short simple reason in Thai"}],"missing_th":"one thing to add, in Thai, or empty string","ok":true if the paragraph does its job and has no serious error, else false}`;
  try{const r=await aiFast(sample,prompt);if(!r||!Array.isArray(r.fixes))throw{code:"invalid_json"};
    sb.fb[k]={txt,good:String(r.good_th||""),fix:r.fixes.slice(0,3),miss:[...loc,String(r.missing_th||"")].filter(Boolean).join(" "),ok:r.ok===true&&!loc.length};save();sfx(sb.fb[k].ok?"right":"pop");
    if(btn.isConnected)show()}
  catch(e){if(btn.isConnected)err([errMsg(e),...loc,"Your paragraph is saved."].join(" "))}
  finally{clearInterval(tick);btn.disabled=false;btn.textContent="✨ Check this paragraph"}}
