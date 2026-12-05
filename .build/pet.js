/* ===== Study Buddy: a pet RPG that grows as you study ===== */
const PET_LINES={dragon:{n:"Dragon",f:["🥚","🦎","🐲","🐉","🐉"]},bird:{n:"Phoenix",f:["🥚","🐣","🐥","🦅","🦚"]},cat:{n:"Lion",f:["🥚","🐱","🐈","🐆","🦁"]}};
const PET_STAGE=[["Egg",1],["Hatchling",3],["Young",8],["Adult",15],["Legend",25]];
const ZONES=[
 {n:"Whispering Woods",ic:"🌲",bg:["#2f6b3f","#13301c"],foe:"🐺",fn:"Word Wolf",lv:1,hp:5,loot:"🎀"},
 {n:"Spelling Desert",ic:"🏜️",bg:["#a0703a","#4a2f14"],foe:"🦂",fn:"Typo Scorpion",lv:3,hp:6,loot:"🧢"},
 {n:"Synonym Sea",ic:"🌊",bg:["#2a5f8f","#102a45"],foe:"🦈",fn:"Shark of Synonyms",lv:5,hp:7,loot:"🎩"},
 {n:"Mount Meaning",ic:"🏔️",bg:["#5a6d86","#232d3d"],foe:"👹",fn:"Ogre of Meaning",lv:7,hp:8,loot:"🎓"},
 {n:"Grammar Castle",ic:"🏰",bg:["#5b4a8a","#261d40"],foe:"🧛",fn:"Count Grammar",lv:9,hp:9,loot:"👑",unlock:"cat"},
 {n:"Volcano of Verbs",ic:"🌋",bg:["#9a3b2a","#3d140c"],foe:"👾",fn:"Verb Invader",lv:12,hp:10,loot:"⛑️"},
 {n:"Lexis Space Station",ic:"🌌",bg:["#2b2f6b","#0d0f2a"],foe:"👽",fn:"Alien Lexis",lv:15,hp:11,loot:"🪖"},
 {n:"Frozen Fjord",ic:"❄️",bg:["#4b8fa8","#173a47"],foe:"☃️",fn:"Snow Spell",lv:18,hp:12,loot:"🎧"},
 {n:"Haunted Library",ic:"🕸️",bg:["#4a4a4a","#161616"],foe:"👻",fn:"Library Ghost",lv:21,hp:13,loot:"🪄"},
 {n:"Band 7.5 Summit",ic:"🏆",bg:["#8a6d1f","#3a2c08"],foe:"💀",fn:"Exam Lord",lv:25,hp:15,loot:"💎"}];
function pet(){const p=S.pet||(S.pet={});if(!p.sp)Object.assign(p,{sp:"dragon",name:"Buddy",xp:0,food:5,en:2,fed:Date.now(),hats:[],hat:"",zone:0,lines:["dragon"],rc:0,wins:0});return p}
const petNeed=L=>50+15*L;
function petLv(){const p=pet();let L=1,x=p.xp;while(x>=petNeed(L)){x-=petNeed(L);L++}return{L,into:x,need:petNeed(L)}}
function petStage(L){let i=0;PET_STAGE.forEach(([_,m],k)=>{if(L>=m)i=k});return i}
function petFace(){const p=pet(),L=petLv().L;return PET_LINES[p.sp].f[petStage(L)]}
function petMood(){const h=(Date.now()-pet().fed)/36e5;return h<12?["😄","Happy",100]:h<36?["🙂","Fine",70]:h<72?["😟","Hungry",35]:["😢","Very hungry",10]}
function petReward(food,en,why){const p=pet();p.food+=food||0;p.en=Math.min(5,p.en+(en||0));save();if(why&&(food||en))toast(`${why}: ${food?"+"+food+" 🍖 ":""}${en?"+"+en+" ⚡":""}`);try{renderPlanBar()}catch(e){}}
function openPet(){const box=document.createElement("div");box.className="petbox";box.id="petBox";openSheet("Study Buddy",box);renderPet()}
function renderPet(){const box=$("petBox");if(!box)return;const p=pet(),l=petLv(),st=petStage(l.L),m=petMood(),z=ZONES[Math.min(p.zone,ZONES.length-1)];
  const nextSt=PET_STAGE[st+1];
  box.innerHTML=`<div class="pet-scene" style="--z1:${z.bg[0]};--z2:${z.bg[1]}">
      <div class="pet-top"><span class="pet-chip">🍖 ${p.food}</span><span class="pet-chip">⚡ ${p.en}/5</span><span class="pet-chip">${m[0]} ${m[1]}</span></div>
      <button class="pet-av${st===4?" legend":""}" id="petAv" aria-label="Pat your buddy"><span class="pet-hat">${p.hat||""}</span><span class="pet-body">${petFace()}</span></button>
      <div class="pet-shadow"></div>
      <div class="pet-name"><b id="petName">${esc(p.name)}</b> · ${PET_STAGE[st][0]} ${PET_LINES[p.sp].n} · Lv ${l.L}</div>
    </div>
    <div class="panel">
      <div class="rowb"><span class="note">Buddy XP</span><span class="note">${l.into}/${l.need}${nextSt?` · ${nextSt[0]} at Lv ${nextSt[1]}`:""}</span></div>
      <div class="pbar"><i style="width:${l.into/l.need*100}%"></i></div>
      <div class="rowb"><span class="note">Fullness</span><span class="note">${m[1]}</span></div>
      <div class="pbar hun"><i style="width:${m[2]}%"></i></div>
      <div class="trow"><button class="primary" id="petFeed" ${p.food?"":"disabled"}>🍖 Feed (+15 XP)</button><button class="ghost" id="petFeed5" ${p.food>=5?"":"disabled"}>Feed ×5</button></div>
      <div class="note">Earn food by studying: every new word you pass = 🍖, every 5 reviews = 🍖, each plan task = 🍖🍖 + ⚡</div>
    </div>
    <h3 class="sech">Adventure · costs ⚡ 1</h3>
    <div class="zones">${ZONES.map((zz,i)=>{const lock=l.L<zz.lv||i>p.zone,done=i<p.zone;
      return`<button class="zone${lock?" lock":""}${done?" done":""}" data-z="${i}" style="--z1:${zz.bg[0]};--z2:${zz.bg[1]}"><span class="zi">${zz.ic}</span><span class="zt"><b>${i+1}. ${zz.n}</b><span>${lock?(i>p.zone?"Clear the zone before":"Buddy needs Lv "+zz.lv):done?"Cleared ✓ · replay for food":"Boss: "+zz.foe+" "+zz.fn}</span></span><span class="zl">${done?zz.loot:lock?"🔒":zz.foe}</span></button>`}).join("")}</div>
    <h3 class="sech">Wardrobe</h3>
    <div class="hats"><button class="hat${!p.hat?" on":""}" data-h="">✖️</button>${p.hats.map(h=>`<button class="hat${p.hat===h?" on":""}" data-h="${h}">${h}</button>`).join("")}${p.hats.length?"":`<span class="note">Beat bosses to win hats</span>`}</div>
    <h3 class="sech">Buddies</h3>
    <div class="hats">${Object.entries(PET_LINES).map(([k,v])=>{const has=p.lines.includes(k);return`<button class="hat line${p.sp===k?" on":""}${has?"":" lockd"}" data-sp="${k}" title="${v.n}">${has?v.f[Math.max(1,petStage(l.L))]:"🔒"}<small>${v.n}</small></button>`}).join("")}</div>
    <div class="note">🦅 Phoenix unlocks at 300 words learned · 🦁 Lion unlocks by beating Grammar Castle</div>
    <button class="ghost" id="petRename">✏️ Rename</button>`;
  $("petAv").onclick=()=>{const a=$("petAv");a.classList.remove("pat");void a.offsetWidth;a.classList.add("pat");sfx("pop");hearts(a,"💕")};
  $("petFeed").onclick=()=>feedPet(1);$("petFeed5").onclick=()=>feedPet(5);
  $("petRename").onclick=()=>{const n=prompt("Name your buddy",p.name);if(n&&n.trim()){p.name=n.trim().slice(0,16);save();renderPet()}};
  box.querySelectorAll(".zone").forEach(b=>b.onclick=()=>{const i=+b.dataset.z;if(b.classList.contains("lock")){sfx("again");toast(i>p.zone?"Clear the zone before first":"Feed your buddy to Lv "+ZONES[i].lv);return}
    if(p.en<1){toast("No ⚡ energy. Finish a plan task to get more");return}startBattle(i)});
  box.querySelectorAll(".hat[data-h]").forEach(b=>b.onclick=()=>{p.hat=b.dataset.h;save();sfx("pop");renderPet()});
  box.querySelectorAll(".line").forEach(b=>b.onclick=()=>{const k=b.dataset.sp;if(!p.lines.includes(k)){toast(k==="bird"?"Learn 300 words to unlock":"Beat Grammar Castle to unlock");return}p.sp=k;save();sfx("pop");renderPet()})}
function hearts(el,ch,n=6){if(RM)return;const r=el.getBoundingClientRect();for(let i=0;i<n;i++){const h=document.createElement("span");h.className="fly";h.textContent=ch;
  h.style.left=(r.left+r.width/2+(Math.random()-.5)*r.width*.8)+"px";h.style.top=(r.top+r.height*.35)+"px";h.style.animationDelay=(i*60)+"ms";document.body.append(h);setTimeout(()=>h.remove(),1400)}}
function feedPet(n){const p=pet();n=Math.min(n,p.food);if(!n)return;const before=petLv(),bs=petStage(before.L);p.food-=n;p.xp+=15*n;p.fed=Date.now();save();
  sfx("coin");vib(10);const a=$("petAv");if(a){a.classList.remove("eat");void a.offsetWidth;a.classList.add("eat");hearts(a,"🍖",Math.min(6,n+2))}
  const after=petLv();setTimeout(()=>{renderPet();
    if(petStage(after.L)>bs){sfx("fanfare");confetti(140);celebrate(petFace(),`${p.name} evolved!`,`Now a ${PET_STAGE[petStage(after.L)][0]} ${PET_LINES[p.sp].n}`)}
    else if(after.L>before.L){sfx("level");confetti(60);toast(`${p.name} reached Lv ${after.L}!`)}},450)}
/* ---- battle: answer word questions to attack ---- */
let BT=null;
function battleQs(n){let pool=uniq(all()).filter(c=>S.st[c.w]&&c.def&&c.th);if(pool.length<8)pool=uniq(all()).filter(c=>c.def&&c.th);
  const pick=pool.slice().sort(()=>Math.random()-.5).slice(0,n);
  return pick.map((c,i)=>{const others=pool.filter(o=>o.w!==c.w).sort(()=>Math.random()-.5);
    if(i%2===0){const opts=[c.w,...others.slice(0,3).map(o=>o.w)].sort(()=>Math.random()-.5);return{q:c.def,hint:"Which word means this?",opts,a:c.w}}
    const opts=[c.th,...others.filter(o=>o.th!==c.th).slice(0,3).map(o=>o.th)].sort(()=>Math.random()-.5);return{q:c.w,hint:"What does it mean?",opts,a:c.th,big:1}})}
function startBattle(i){const p=pet(),z=ZONES[i],st=petStage(petLv().L);p.en--;save();
  BT={i,z,hp:z.hp,max:z.hp,php:3+st,pmax:3+st,qs:battleQs(z.hp+6),k:0,dmg:1+(st>=3?1:0)};renderBattle()}
function renderBattle(){const box=$("petBox");if(!box||!BT)return;const p=pet(),q=BT.qs[BT.k];
  if(!q){endBattle(false);return}
  box.innerHTML=`<div class="arena" style="--z1:${BT.z.bg[0]};--z2:${BT.z.bg[1]}">
      <div class="ar-foe"><div class="hpb"><i style="width:${BT.hp/BT.max*100}%"></i></div><span class="ar-n">${BT.z.fn}</span><span class="ar-e" id="foeE">${BT.z.foe}</span></div>
      <div class="ar-me"><span class="ar-e me" id="meE">${p.hat?`<span class="pet-hat sm">${p.hat}</span>`:""}${petFace()}</span><div class="hpb me"><i style="width:${BT.php/BT.pmax*100}%"></i></div><span class="ar-n">${esc(p.name)} · ❤️ ${BT.php}</span></div>
    </div>
    <div class="bq"><div class="note">${q.hint}</div><div class="bqq${q.big?" big":""}">${esc(q.q)}</div>
      <div class="bopts">${q.opts.map(o=>`<button class="choice" data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div></div>
    <button class="ghost" id="runAway">🏃 Run away</button>`;
  box.querySelectorAll(".bopts .choice").forEach(b=>b.onclick=()=>answerBattle(b,q));
  $("runAway").onclick=()=>{BT=null;renderPet()}}
function floatDmg(el,t,cls){const r=el.getBoundingClientRect(),d=document.createElement("span");d.className="dmg "+(cls||"");d.textContent=t;d.style.left=(r.left+r.width/2)+"px";d.style.top=(r.top)+"px";document.body.append(d);setTimeout(()=>d.remove(),1000)}
function answerBattle(btn,q){const box=$("petBox");box.querySelectorAll(".bopts .choice").forEach(b=>b.disabled=true);
  const ok=btn.dataset.o===q.a;
  if(ok){btn.classList.add("right");const crit=Math.random()<.2,d=BT.dmg*(crit?2:1);BT.hp=Math.max(0,BT.hp-d);sfx("right");
    const me=$("meE"),foe=$("foeE");me.classList.add("atk");setTimeout(()=>{foe.classList.add("hit");floatDmg(foe,(crit?"CRIT -":"-")+d,crit?"crit":"");vib(15)},220)}
  else{btn.classList.add("wrong");box.querySelectorAll(".bopts .choice").forEach(b=>{if(b.dataset.o===q.a)b.classList.add("right")});BT.php--;sfx("wrong");
    const me=$("meE"),foe=$("foeE");foe.classList.add("atkf");setTimeout(()=>{me.classList.add("hit");floatDmg(me,"-1","bad");vib([20,40,20])},220)}
  setTimeout(()=>{if(!BT)return;if(BT.hp<=0)endBattle(true);else if(BT.php<=0)endBattle(false);else{BT.k++;renderBattle()}},ok?900:1500)}
function endBattle(win){const box=$("petBox"),p=pet(),i=BT.i,z=BT.z,first=win&&i===p.zone;BT=null;let msg="";
  if(win){p.wins++;p.food+=first?6:3;if(first){p.zone=i+1;if(!p.hats.includes(z.loot))p.hats.push(z.loot);if(z.unlock&&!p.lines.includes(z.unlock))p.lines.push(z.unlock)}
    msg=first?`You won ${z.loot}${z.unlock?" and unlocked 🦁 Lion":""} + 6 🍖`:"+3 🍖";save();sfx("fanfare");confetti(160)}
  else{sfx("again");save()}
  box.innerHTML=`<div class="arena end" style="--z1:${z.bg[0]};--z2:${z.bg[1]}"><div class="endic">${win?"🏆":"💫"}</div><div class="endt">${win?"Victory!":"Your buddy fainted"}</div>
    <div class="note" style="color:#fff">${win?msg:"Learn more words, then try again. Wrong answers show the right word, so you learn either way."}</div></div>
    <button class="primary" id="btBack">Back to ${esc(p.name)}</button>`;
  $("btBack").onclick=renderPet;if(win&&first)setTimeout(()=>celebrate(z.loot,`${z.n} cleared!`,msg),600)}
function petTick(kind){const p=pet(),d=dayRec();
  if(kind==="new"){p.food++;if(d.nw%10===0)p.en=Math.min(5,p.en+1)}
  if(kind==="review"){p.rc=(p.rc||0)+1;if(p.rc%5===0)p.food++}
  if(kind==="bird"&&!p.lines.includes("bird")&&uniq(all()).filter(c=>S.st[c.w]).length>=300){p.lines.push("bird");setTimeout(()=>celebrate("🐣","Phoenix unlocked!","You learned 300 words. Switch buddies in Study Buddy"),500)}
  save()}
