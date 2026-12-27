/* ===== Computer layout (900 px and wider). The phone layout doesn't use any of this ===== */
const PCQ=matchMedia("(min-width:900px)"),isPC=()=>PCQ.matches,pcSeen=[];
const pcView=()=>["review","explore","mine","profile","prac","city"].find(v=>!$("v-"+v).hidden)||"review";
/* no emoji on the computer layout: words keep their text, buttons get line icons, card pictures stay */
const EMO=/[\u{1F000}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}\u231A-\u23FA\u2600-\u2660\u2662-\u2664\u2667-\u2712\u2716-\u27BF\u2B50\u2B55][\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]*/gu;
const PCI={"🔊":'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',"🎤":'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',"🕸️":'<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="12" cy="21" r="1.5"/><path d="m6.5 6.5 3.4 3.4M17.500 6.500l-3.400 3.400M12 15v4.500"/>'};
const pcIcon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PCI[k]}</svg>`;
function pcClean(root){if(!isPC())return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];if(root.nodeType===3)L.push(root);while(w.nextNode())L.push(w.currentNode);
  for(const n of L){EMO.lastIndex=0;if(!EMO.test(n.nodeValue))continue;const p=n.parentElement;if(!p||p.closest("#v-city,.thumb,.pic,.qimg,.scene,.achb b,script,style,textarea,.fcity,#toast"))continue;
    const t=n.nodeValue.replace(EMO,"").replace(/ {2,}/g," ");
    if(t.trim()){n.nodeValue=n.previousSibling?t:t.trimStart();continue}
    if(p.classList.contains("cd")){n.nodeValue=String(+(p.title.slice(8,10)));continue}
    const k=n.nodeValue.trim();if(p.tagName==="BUTTON"){if(PCI[k])p.innerHTML=pcIcon(k);continue}
    if(p.children.length)n.nodeValue="";else if(!p.closest("#sheet")||p.closest("#planBox"))p.classList.add("eico")}}
new MutationObserver(ms=>{if(isPC())for(const m of ms)for(const n of m.addedNodes)if(n.isConnected)pcClean(n)}).observe(document.body,{childList:true,subtree:true});
const pcName=s=>String(s||"").replace(EMO,"").trim();
function pcHeader(){if(!isPC())return;const o=$("filter").selectedOptions[0],g=goalTarget();$("pcTitle").textContent=pcName(o?.textContent||"Review");$("pcBar").innerHTML=`<i style="width:${Math.min(100,S.today/Math.max(1,g)*100)}%"></i>`;
  const d=examDays(),row=(n,v,c="")=>`<div class="${c}"><span>${n}</span><b>${v}</b></div>`;$("navSt").innerHTML=row("Streak",S.streak+(S.streak===1?" day":" days"),"fl")+row("Level",LV().L)+(d!=null?row("Exam in",d+" days"):"");
  const s=planStats(),bar=(n,a,b,c)=>`<div class="rb"><div><b style="font-weight:500">${n}</b><span>${a} / ${b}</span></div><i style="--c:${c};--p:${b?Math.min(100,a/b*100):0}"></i></div>`;
  $("pcRail").innerHTML=`<section><h2>Left today</h2>${bar("New words",Math.min(s.newN,s.newT),s.newT,"var(--new)")}${bar("Review",s.rvN,Math.max(s.rvT,revT()),"var(--confident)")}${bar("Practice tasks",s.ticked,s.items,"var(--learning)")}<button class="ghost" id="rPlan">Open today's plan</button></section>
    <section style="gap:0"><h2 style="margin-bottom:6px">Just seen</h2>${pcSeen.length?pcSeen.slice(0,innerHeight<760?3:5).map(x=>`<div class="seen"><span><b>${esc(x.w)}</b><small>${esc(x.th)}</small></span><em class="${x.ok?"":"no"}">${x.ok?"Got it":"Again"}</em></div>`).join(""):'<span class="note">Words you answer show up here.</span>'}</section>
    <section class="rcity"><div><h2>My city</h2><span class="note">${city().coins.toLocaleString("en")} coins</span></div><button class="ghost" id="rCity">Open city</button></section>`;
  $("rPlan").onclick=openPlan;$("rCity").onclick=openCity}
function pcCard(c){let l=$("pcl");l.innerHTML=`<h2>${esc(c.w)}</h2><span>${esc(posLabel(c.pos))}${levelOf(c)?", "+esc(levelOf(c)):""}</span>${S.l2==="en"?"":`<p>${esc(L2(c,"th"))}</p>`}<button type="button">Play sound</button>`;
  l.querySelector("button").onclick=e=>{e.stopPropagation();speak(c.w)};const y=$("pcSyn");y.textContent=c.syn&&c.syn!=="—"?c.syn:"";y.classList.toggle("eico",!y.textContent)}
function pcExplore(L){const sec=(t,ds,note)=>{if(!ds.length)return;const s=document.createElement("section");s.className="xs";s.innerHTML=`<h3 class="sech" style="margin:0">${t}</h3><div class="xg"></div>${note?`<p class="note">${note}</p>`:""}`;ds.forEach(d=>s.children[1].append(deckEl(d)));L.append(s)};
  const cam=DECKS.find(d=>d.id==="cambridge"),cs=cardsFor("cambridge"),sb=statusBar(cs),h=document.createElement("div");h.className="xh";
  h.innerHTML='<button class="ghost">Word Match</button><button class="ghost">Surprise me</button><button class="ghost">Scan notes</button>';h.children[0].onclick=()=>$("matchBtn").click();h.children[1].onclick=()=>$("surprise").click();h.children[2].onclick=openScan;$("v-explore").querySelector(".xh")?.remove();$("v-explore").append(h);
  const top=document.createElement("div");top.className="xtop";const he=document.createElement("section");he.className="xhero";
  he.innerHTML=`<h3>Cambridge IELTS</h3><p>${cs.length} words from your notes. Newest: ${CAM_HOT.w.slice(0,4).map(esc).join(", ")}</p><div>${sb.html}<span>${cs.length-sb.n.new} / ${cs.length}</span><button>Study</button></div>`;he.querySelector("button").onclick=()=>startDeck("cambridge");top.append(he,practiceEl());L.append(top);
  sec("My decks",[...(S.udecks||[]).slice().reverse(),...DECKS.filter(d=>d.notes&&d!==cam&&(d.id!=="wphr"||(S.extra.wphr||[]).length))]);
  sec("Topics",DECKS.filter(d=>d.ielts));sec("Levels",DECKS.filter(d=>d.lv),"+10 words asks the AI for new words in that group.");sec("Special topics",DECKS.filter(d=>!d.lv&&!d.ielts&&!d.notes))}
let pcSel="";
function pcMine(L){const raw=all(),a=mineDeck==="all"?uniq(raw):raw.filter(c=>c.deck===mineDeck),lvOk=c=>mineLv==="all"||(levelOf(c)||"Other")===mineLv,base=a.filter(lvOk);
  $("mineAdd")?.remove();const ab=document.createElement("button");ab.className="primary";ab.id="mineAdd";ab.textContent="Add words";ab.onclick=openAddWords;$("v-mine").append(ab);
  const f=document.createElement("div");f.className="mf";const ids=[...(S.udecks||[]),...DECKS].map(d=>d.id).concat("mine").filter((x,i,A)=>A.indexOf(x)===i&&(x===mineDeck||raw.some(c=>c.deck===x)));
  f.innerHTML=`<div class="tabs2">${MINE_TABS.map(([k,n])=>`<button data-t="${k}" aria-pressed="${k===mineTab}">${n} <small>${base.filter(c=>inTab(k,c)).length}</small></button>`).join("")}</div><label>Deck <select id="mD"><option value="all">All decks</option>${ids.map(i=>`<option value="${esc(i)}"${i===mineDeck?" selected":""}>${esc(deckOf(i).name)}</option>`).join("")}</select></label><label>Level <select id="mL">${["all",...LEVELS,"Other"].map(l=>`<option value="${l}"${l===mineLv?" selected":""}>${l==="all"?"All levels":l}</option>`).join("")}</select></label>`;
  L.append(f);f.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{mineTab=b.dataset.t;mineLimit=150;renderMine()});f.querySelector("#mD").onchange=e=>{mineDeck=e.target.value;mineLimit=150;renderMine()};f.querySelector("#mL").onchange=e=>{mineLv=e.target.value;mineLimit=150;renderMine()};
  const list=base.filter(c=>inTab(mineTab,c)).sort((x,y)=>mineTab==="new"?x.w.localeCompare(y.w):((S.st[x.w]?.due||0)-(S.st[y.w]?.due||0)));
  if(!list.length){const e=document.createElement("div");e.className="empty";e.textContent="No words here yet.";L.append(e);return}
  const nx=c=>{const s=S.st[c.w];if(!s||S.known.includes(c.w))return"";const m=s.due-Date.now();return m<=0?"Now":m<36e5?"In "+Math.ceil(m/6e4)+" min":m<864e5?"In "+Math.round(m/36e5)+" h":"In "+Math.round(m/864e5)+(Math.round(m/864e5)===1?" day":" days")};
  const col={new:"#9dbdff",learning:"var(--learning)",learned:"var(--confident)",known:"#b9c4c0"},nm={new:"New",learning:"Learning",learned:"Learned",known:"Known"};
  const row=c=>{const st=wordState(c);return`<tr tabindex="0" data-w="${esc(c.w)}"><th scope="row">${esc(c.w)}</th><td>${esc(posLabel(c.pos))}</td><td class="m">${esc(L2(c,"th"))}</td><td>${esc(levelOf(c)||"")}</td><td style="color:${col[st]}">${nm[st]}</td><td>${nx(c)}</td></tr>`};
  const box=document.createElement("div");box.className="mcols";box.innerHTML=`<div class="mtw"><table class="mt"><thead><tr>${["Word","Type","Meaning","Level","Status","Next review"].map(x=>`<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${list.slice(0,mineLimit).map(row).join("")}</tbody></table>${list.length>mineLimit?`<button class="ghost" id="mMore" style="margin:12px">Show more (${list.length-mineLimit})</button>`:""}</div><aside class="mside" aria-live="polite"></aside>`;L.append(box);
  if(box.querySelector("#mMore"))box.querySelector("#mMore").onclick=()=>{const t=box.querySelector(".mtw").scrollTop;mineLimit+=300;renderMine();document.querySelector(".mtw").scrollTop=t};
  const side=box.querySelector(".mside"),pick=w=>{const c=list.find(x=>x.w===w)||list[0];pcSel=c.w;box.querySelectorAll("tbody tr").forEach(r=>r.classList.toggle("on",r.dataset.w===c.w));const p=(h,t)=>t?`<div><h3>${h}</h3><p>${esc(t)}</p></div>`:"";
    side.innerHTML=`<div><h2>${esc(c.w)}</h2><span>${esc(posLabel(c.pos))}${levelOf(c)?", "+esc(levelOf(c)):""}</span></div>${S.l2==="en"?"":`<p style="font-size:20px">${esc(L2(c,"th"))}</p>`}${p("Meaning",c.def)}${p("Example",c.ex)}${p("Closest word",c.syn&&c.syn!=="—"?c.syn:"")}<div class="b"><button>Study this word</button><button>Play sound</button>${mineTab!=="known"?`<button>Study all ${list.length} words</button>`:""}</div>`;
    const b=side.querySelectorAll(".b button");b[0].onclick=()=>{go("review");if(cur)queue.unshift(cur);show(c,"card")};b[1].onclick=()=>speak(c.w);if(b[2])b[2].onclick=()=>{hist=[];cur=null;queue=list.slice().sort(()=>Math.random()-.5);go("review");next()}};
  box.querySelector("tbody").onclick=e=>{const r=e.target.closest("tr");if(r)pick(r.dataset.w)};box.querySelector("tbody").onkeydown=e=>{const r=e.target.closest("tr");if(!r)return;if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(r.dataset.w)}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){const n=e.key==="ArrowDown"?r.nextElementSibling:r.previousElementSibling;if(n){e.preventDefault();n.focus();pick(n.dataset.w)}}};
  pick(pcSel)}
/* Profile: numbers on top, calendar and sync on the left, settings on the right */
function pcProfile(){if(!isPC())return;const P=$("profile"),l=LV(),log=S.log||[],avg=log.length?Math.round(log.reduce((t,x)=>t+x.s,0)/log.length):"–",d=examDays(),st=document.createElement("div");st.className="pstat";
  st.innerHTML=[[S.streak+(S.streak===1?" day":" days"),"Streak"],["Level "+l.L,`${l.need-l.into} XP to next level`],[all().filter(c=>status(c)!=="new").length,"Words studied"],[avg,"Average writing score"],[d!=null?d+" days":"–","Until the exam"]].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join("");
  const W=document.createElement("div"),A=document.createElement("div"),B=document.createElement("div");W.className="pcols";const k=[...P.children],has=(e,q)=>e.matches(q)||e.querySelector(q);
  const lv=k.findIndex(e=>e.matches(".lvlcard"));k.forEach((e,n)=>{if(n<lv||has(e,".calp")||has(e,"#syShow")||has(e,".achs")||has(e,"#expBtn")||has(e,"#reset")||(!e.matches(".panel")&&!e.matches("p.note")))A.append(e);else B.append(e)});
  const sy=A.querySelector("#syShow")?.closest(".panel");if(sy)A.querySelector(".calp").after(sy);W.append(A,B);P.append(st,W)}
document.body.dataset.v="review";
{const b=$("navWr");b.onclick=()=>go("prac")}
function pcMode(){document.body.classList.toggle("pcm",isPC());if(isPC())pcClean(document.body);header();const v=pcView();document.body.dataset.v=v;if(v!=="review"&&v!=="city")go(v)}
pcMode();if(cur&&isPC()){pcCard(cur);$("hint").textContent=PC_HINT}PCQ.addEventListener("change",()=>{pcMode();if(cur)pcCard(cur)});
