/* ---- Word City extras: NPC talk, missions, decor, island growth, Saturday festival ---- */
const DEC={tree:{n:"Big tree",cost:20},lamp:{n:"Street lamp",cost:30},bench:{n:"Bench",cost:40},flowers:{n:"Flower bed",cost:60},fountain:{n:"Fountain",cost:150},statue:{n:"Scholar statue",cost:300}};
const DICON={tree:'<svg viewBox="0 0 40 40"><rect x="18" y="24" width="4" height="10" fill="#7a5233"/><circle cx="20" cy="18" r="10" fill="#58b86a"/></svg>',
  lamp:'<svg viewBox="0 0 40 40"><rect x="19" y="10" width="2.5" height="26" fill="#3b4256"/><circle cx="20" cy="9" r="5" fill="#ffd27a"/></svg>',
  bench:'<svg viewBox="0 0 40 40"><rect x="6" y="18" width="28" height="4" fill="#9c6b3c"/><rect x="6" y="24" width="28" height="4" fill="#9c6b3c"/><rect x="8" y="28" width="3" height="7" fill="#555"/><rect x="29" y="28" width="3" height="7" fill="#555"/></svg>',
  flowers:'<svg viewBox="0 0 40 40"><rect x="5" y="26" width="30" height="8" fill="#9c6b3c"/><circle cx="11" cy="23" r="4" fill="#ff8fb1"/><circle cx="20" cy="22" r="4" fill="#ffd166"/><circle cx="29" cy="23" r="4" fill="#c49bff"/></svg>',
  fountain:'<svg viewBox="0 0 40 40"><ellipse cx="20" cy="30" rx="15" ry="5" fill="#cfd6dd"/><ellipse cx="20" cy="29" rx="12" ry="3.5" fill="#7fc7ff"/><rect x="18" y="14" width="4" height="15" fill="#cfd6dd"/><circle cx="20" cy="12" r="4" fill="#9fd8ff"/></svg>',
  statue:'<svg viewBox="0 0 40 40"><rect x="11" y="27" width="18" height="8" fill="#cfc8bb"/><rect x="16" y="12" width="8" height="15" rx="4" fill="#d4a94e"/><circle cx="20" cy="9" r="4" fill="#d4a94e"/></svg>'};
BLD.bakery={n:"Bakery",cost:400,inc:35,max:2,d:"Fresh bread. People queue for it",need:()=>(city().mdone||0)>=5,nt:"Complete 5 missions"};
BICON.bakery='<svg viewBox="0 0 40 40"><rect x="6" y="16" width="28" height="18" fill="#f6e3c8"/><path d="M4 16 20 6l16 10z" fill="#b5653a"/><rect x="9" y="21" width="12" height="7" fill="#9fd8ff"/><rect x="24" y="22" width="6" height="12" fill="#5a3d2b"/><ellipse cx="20" cy="14" rx="5" ry="2.5" fill="#d99a4e"/></svg>';
const MISSIONS=[{k:"new",n:10,t:"Pass 10 new words",r:100},{k:"new",n:20,t:"Pass 20 new words",r:160},{k:"cam",n:10,t:"Practise 10 Cambridge words",r:110},
  {k:"rev",n:30,t:"Pass 30 reviews",r:100},{k:"talk",n:3,t:"Talk to 3 residents",r:70},{k:"task",n:2,t:"Tick 2 tasks in Today's plan",r:120},
  {k:"essay",n:1,t:"Get an essay checked",r:150},{k:"collect",n:1,t:"Collect your daily income",r:50}];
function mcount(k,n=1){const r=dayRec();r.mc=r.mc||{};r.mc[k]=(r.mc[k]||0)+n;save();try{cityHUD()}catch(e){}}
function todayMissions(){const r=dayRec();if(!r.ms){let h=0;for(const ch of todayStr)h=(h*31+ch.charCodeAt(0))>>>0;const idx=[...MISSIONS.keys()],out=[];const ks=new Set();
    while(out.length<3&&idx.length){h=(h*1103515245+12345)>>>0;const j=idx.splice(h%idx.length,1)[0];if(ks.has(MISSIONS[j].k))continue;ks.add(MISSIONS[j].k);out.push(j)}r.ms=out;r.mclaim=[];save()}
  return r.ms.map(j=>({...MISSIONS[j],j,have:Math.min(MISSIONS[j].n,(r.mc||{})[MISSIONS[j].k]||0),claimed:(r.mclaim||[]).includes(j)}))}
function openMissions(){const box=document.createElement("div");box.className="bshop";box.id="misBox";openSheet("Today's missions",box);renderMissions()}
function renderMissions(){const box=$("misBox");if(!box)return;const ms=todayMissions();
  box.innerHTML=ms.map(m=>`<div class="mis${m.claimed?" done":""}"><div class="rowb"><b>${esc(m.t)}</b><span class="bpr"><i class="coin"></i>${m.r}</span></div>
    <div class="pbar"><i style="width:${m.have/m.n*100}%"></i></div><div class="rowb"><span class="note">${m.have}/${m.n}</span>${m.claimed?`<span class="note">Claimed ✓</span>`:m.have>=m.n?`<button class="primary sm" data-j="${m.j}">Claim</button>`:""}</div></div>`).join("")+
    `<div class="note">New missions every day. Complete 5 in total to unlock the Bakery (${Math.min(5,city().mdone||0)}/5).</div>`;
  box.querySelectorAll("[data-j]").forEach(b=>b.onclick=()=>{const j=+b.dataset.j,r=dayRec();if((r.mclaim||[]).includes(j))return;r.mclaim=(r.mclaim||[]).concat(j);const c=city();c.mdone=(c.mdone||0)+1;
    addCoins(MISSIONS[j].r);sfx("fanfare");confetti(80);if(c.mdone===5)setTimeout(()=>celebrate("🥐","Bakery unlocked!","Build it in Word City"),500);renderMissions();cityHUD()})}
function missionsReady(){return todayMissions().filter(m=>!m.claimed&&m.have>=m.n).length}
function islandLevel(){const n=uniq(all()).filter(c=>S.st[c.w]).length;return n>=1000?2:n>=500?1:0}
const isFestival=()=>new Date().getDay()===6;
function incomeToday(){return cityIncome()*(isFestival()&&dayRec().full?2:1)}
/* talk to a resident: they use one of your words in a sentence */
function cityNpc(i){const pool=uniq(all()).filter(c=>S.st[c.w]&&c.ex&&c.def);if(!pool.length){toast("Learn a few words first, then residents will chat with you");return}
  const cam=new Set(cardsFor("cambridge").map(c=>c.w));const w=pool.sort((a,b)=>(cam.has(b.w)-cam.has(a.w))||((S.st[a.w].b-S.st[b.w].b))||(Math.random()-.5)).slice(0,12);const c=pick2(w);
  CITY&&CITY.npcSay(i,8);const others=pool.filter(x=>x.w!==c.w&&L2(x,"th")!==L2(c,"th")).sort(()=>Math.random()-.5).slice(0,2);const opts=[c,...others].sort(()=>Math.random()-.5);
  const stem=c.w.split(" ")[0],s2=stem.length>4?stem.slice(0,-2):stem,re=new RegExp("(\\b"+s2.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[\\w'-]*)","i");
  const box=document.createElement("div");box.className="bshop";const name=pick2(["Mia","Ken","Ploy","Leo","Aung","Nina","Tom","Fah","Sara","Max"]);
  box.innerHTML=`<div class="talk"><div class="tav">${name[0]}</div><div class="tsay">“${esc(c.ex).replace(re,"<b>$1</b>")}” <button class="ib" id="tSay">🔊</button></div></div>
    <div class="note">What does <b>${esc(c.w)}</b> mean here?</div><div class="topts">${opts.map(o=>`<button class="ghost" data-w="${esc(o.w)}">${esc(L2(o,"th"))}</button>`).join("")}</div><div id="tRes"></div>`;
  openSheet(name+" says",box);speak(c.ex);$("tSay").onclick=()=>speak(c.ex);
  box.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{box.querySelectorAll("[data-w]").forEach(x=>{x.disabled=true;if(x.dataset.w===c.w)x.classList.add("tok")});const ok=b.dataset.w===c.w;
    const r=dayRec();r.talks=(r.talks||0)+1;mcount("talk");
    if(ok){const pay=r.talks<=10?15:2;addCoins(pay);sfx("right");$("tRes").innerHTML=`<div class="panel"><b>Correct! +${pay} coins</b><span class="note">${esc(c.w)} — ${esc(c.def)}</span></div>`}
    else{b.classList.add("tno");sfx("wrong");$("tRes").innerHTML=`<div class="panel"><b>${esc(c.w)} = ${esc(L2(c,"th"))}</b><span class="note">${esc(c.def)}</span></div>`}})}
function pick2(a){return a[Math.floor(Math.random()*a.length)]}
/* decor */
let decorType=null;
function placeDecor(slot){const c=city(),k=decorType;if(!k)return;c.d=c.d||[];if(c.d.some(d=>d.slot===slot))return;if(c.coins<DEC[k].cost){cancelPlace();return}
  c.coins-=DEC[k].cost;c.d.push({slot,type:k});save();decorType=null;placingType=null;CITY.setPlacing(null);CITY.setDecor(c.d,slot);sfx("pop");confetti(40);cityHUD()}
