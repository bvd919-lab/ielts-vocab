/* ===== Word City: study to earn coins, build a 3D town (renderer in city.js) ===== */
const BT={house:{n:"House",cost:100,inc:10,max:3,d:"2 residents per floor"},park:{n:"Park",cost:150,inc:5,max:3,d:"People meet and chat here"},
  cafe:{n:"Café",cost:300,inc:25,max:3,d:"People come to eat"},office:{n:"Office",cost:800,inc:60,max:5,d:"One more floor each upgrade"},
  school:{n:"School",cost:1500,inc:120,max:3,d:"Students walk in and out",need:()=>uniq(all()).filter(c=>S.st[c.w]).length>=300,nt:"Learn 300 words"},
  tower:{n:"Skyscraper",cost:6000,inc:300,max:3,d:"The tallest building in town",need:()=>Math.max(S.streak||0,streakRuns().best)>=14,nt:"Reach a 14-day streak"},
  stadium:{n:"Stadium",cost:12000,inc:600,max:1,d:"Crowds on match days",need:()=>Object.values(S.wp||{}).some(x=>x.res&&x.res.ov>=7),nt:"Score band 7 in Writing"}};
const BICON={house:'<svg viewBox="0 0 40 40"><path d="M6 20 20 8l14 12v14H6z" fill="#e8836b"/><rect x="9" y="20" width="22" height="14" fill="#f4d6b5"/><rect x="17" y="24" width="7" height="10" fill="#5a3d2b"/></svg>',
  park:'<svg viewBox="0 0 40 40"><rect x="3" y="26" width="34" height="8" rx="3" fill="#6fbf63"/><circle cx="12" cy="18" r="7" fill="#58b86a"/><rect x="11" y="22" width="2.5" height="7" fill="#7a5233"/><circle cx="28" cy="20" r="6" fill="#3f9b55"/><rect x="27" y="24" width="2.5" height="5" fill="#7a5233"/></svg>',
  cafe:'<svg viewBox="0 0 40 40"><rect x="6" y="14" width="28" height="20" fill="#f0efe8"/><path d="M4 14h32l-3-6H7z" fill="#5fc9c0"/><rect x="9" y="19" width="12" height="8" fill="#9fd8ff"/><rect x="24" y="20" width="6" height="14" fill="#5a3d2b"/></svg>',
  office:'<svg viewBox="0 0 40 40"><rect x="11" y="5" width="18" height="30" fill="#4f6fb0"/>'+[9,15,21,27].map(y=>[14,19,24].map(x=>`<rect x="${x}" y="${y}" width="3" height="3.5" fill="#ffe7a3"/>`).join("")).join("")+'</svg>',
  school:'<svg viewBox="0 0 40 40"><rect x="4" y="18" width="32" height="16" fill="#f3e9d6"/><rect x="3" y="15" width="34" height="4" fill="#b56cf0"/><rect x="17" y="24" width="6" height="10" fill="#5a3d2b"/><rect x="31" y="6" width="1.5" height="12" fill="#ccc"/><rect x="32.5" y="6" width="5" height="3.5" fill="#ec6b62"/></svg>',
  tower:'<svg viewBox="0 0 40 40"><rect x="14" y="4" width="12" height="31" fill="#2f3f6b"/><rect x="19.5" y="0" width="1" height="4" fill="#ddd"/>'+[8,12,16,20,24,28].map(y=>`<rect x="16.5" y="${y}" width="7" height="2" fill="#ffe7a3"/>`).join("")+'</svg>',
  stadium:'<svg viewBox="0 0 40 40"><ellipse cx="20" cy="25" rx="16" ry="8" fill="#e8e3d8"/><ellipse cx="20" cy="24" rx="12" ry="5.5" fill="#58b86a"/></svg>'};
function city(){const c=S.city||(S.city={});if(!c.b){Object.assign(c,{coins:200,b:[{plot:0,type:"house",lvl:1},{plot:1,type:"park",lvl:1}],lastCol:"",tipDay:"",tips:0,earned:0})}return c}
function cityIncome(){return city().b.reduce((t,b)=>t+BT[b.type].inc*b.lvl,0)}
function cityPop(){const P={house:2,cafe:1,park:0,office:2,school:2,tower:4,stadium:1};return Math.min(34,city().b.reduce((t,b)=>t+(P[b.type]||0)*(b.type==="house"?b.lvl:1),0))}
function addCoins(n,why){const c=city();c.coins+=n;c.earned=(c.earned||0)+n;save();try{renderPlanBar();cityHUD()}catch(e){}}
let CITY=null,cityMod=null,placingType=null;
async function openCity(){go("city");}
async function cityShow(){cityHUD();const cv=$("cityCv");
  try{if(!cityMod){$("cityTag").textContent="Loading 3D city…";cityMod=await import("./city.js")}
    if(!CITY){CITY=cityMod.startCity(cv,{onPlace:placeBuilding,onSelect:selectBuilding,onTip:cityTip});CITY.setBuildings(city().b)}else CITY.resume();
    CITY.syncCars(Math.min(8,1+Math.floor(city().b.length/2)));
    const c=city();if(S.last===todayStr&&c.tipDay!==todayStr){c.tipDay=todayStr;c.tips=3;save()}CITY.setTips(c.tipDay===todayStr?c.tips:0);
    cityHUD()}
  catch(e){$("cityTag").textContent="3D isn't available on this device";console.error(e)}}
function cityHUD(){const c=city(),inc=cityIncome(),can=S.last===todayStr&&c.lastCol!==todayStr;
  if(!$("cityCoins"))return;$("cityCoins").textContent=c.coins.toLocaleString("en-GB");
  $("cityTag").textContent=`Population ${cityPop()} · ${c.b.length} building${c.b.length===1?"":"s"}`;
  const btn=$("cityCollect");btn.disabled=!can;btn.innerHTML=c.lastCol===todayStr?`Collected today ✓`:S.last===todayStr?`Collect today's income +${inc}`:`Study today to open your shops`;
  $("cityInc").textContent=`+${inc} a day · only on days you study`;
  $("cityPlace").hidden=!placingType;if(placingType)$("cityPlaceT").textContent=`Tap a green plot to build a ${BT[placingType].n.toLowerCase()}`}
function cityCollect(){const c=city();if(S.last!==todayStr||c.lastCol===todayStr)return;const inc=cityIncome();c.lastCol=todayStr;addCoins(inc);sfx("coin");setTimeout(()=>sfx("fanfare"),200);
  const r=$("cityCollect").getBoundingClientRect();confetti(70,r.left+r.width/2,r.top,.8);floatCoins($("cityCollect"),"+"+inc);cityHUD()}
function floatCoins(el,t){if(RM)return;const r=el.getBoundingClientRect(),d=document.createElement("span");d.className="cfloat";d.innerHTML=`<i class="coin"></i>${t}`;d.style.left=(r.left+r.width/2)+"px";d.style.top=r.top+"px";document.body.append(d);setTimeout(()=>d.remove(),1200)}
function cityTip(){const c=city();if(c.tips<=0)return;c.tips--;const n=5+Math.floor(Math.random()*11);addCoins(n);sfx("coin");vib(10);toast(`A resident tipped you ${n} coins`)}
function openBuild(){const box=document.createElement("div");box.className="bshop";const c=city();
  box.innerHTML=`<div class="note">You have <b>${c.coins.toLocaleString("en-GB")}</b> coins · each building earns money every day you study</div>`+Object.entries(BT).map(([k,v])=>{const lock=v.need&&!v.need(),poor=c.coins<v.cost;
    return`<button class="bitem${lock?" lock":""}" data-k="${k}" ${lock?"disabled":""}><span class="bic">${BICON[k]}</span><span class="bt"><b>${v.n}</b><span>${lock?"🔒 "+v.nt:`+${v.inc} a day · ${v.d}`}</span></span><span class="bpr${poor&&!lock?" poor":""}"><i class="coin"></i>${v.cost.toLocaleString("en-GB")}</span></button>`}).join("")+
    `<div class="note">How to earn: new word you pass +10 · review +2 · plan task +30 · reading +30 · essay checked +50 · full plan day +100 · level up +100</div>`;
  openSheet("Build",box);
  box.querySelectorAll(".bitem").forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(c.coins<BT[k].cost){sfx("again");toast(`You need ${BT[k].cost-c.coins} more coins. Keep studying!`);return}
    if(c.b.length>=cityMod.PLOTS.length){toast("Your town is full. Upgrade buildings instead");return}
    closeSheet();placingType=k;CITY&&CITY.setPlacing(k);cityHUD();sfx("pop")})}
function cancelPlace(){placingType=null;CITY&&CITY.setPlacing(null);cityHUD()}
function placeBuilding(i){const c=city(),k=placingType;if(!k)return;if(c.b.some(b=>b.plot===i))return;if(c.coins<BT[k].cost){cancelPlace();return}
  c.coins-=BT[k].cost;c.b.push({plot:i,type:k,lvl:1});save();placingType=null;CITY.setPlacing(null);CITY.setBuildings(c.b,i);CITY.syncCars(Math.min(8,1+Math.floor(c.b.length/2)));
  sfx("fanfare");vib(20);confetti(90);cityHUD();setTimeout(()=>toast(`${BT[k].n} built! +${BT[k].inc} coins a day`),500)}
function selectBuilding(i){const c=city(),b=c.b.find(x=>x.plot===i);if(!b)return;const v=BT[b.type],maxed=b.lvl>=v.max,cost=v.cost*b.lvl;
  const box=document.createElement("div");box.className="bshop";
  box.innerHTML=`<div class="bsel"><span class="bic big">${BICON[b.type]}</span><div><b>${v.n}</b><div class="note">Level ${b.lvl} / ${v.max} · earns +${v.inc*b.lvl} a day</div><div class="note">${v.d}</div></div></div>
    ${maxed?`<div class="panel"><b>Fully upgraded ✓</b></div>`:`<button class="primary" id="bUp" ${c.coins<cost?"disabled":""}>Upgrade to level ${b.lvl+1} · ${cost.toLocaleString("en-GB")} coins</button><div class="note">Next level earns +${v.inc*(b.lvl+1)} a day${b.type==="house"?" and brings 2 more residents":""}</div>`}`;
  openSheet(v.n,box);if($("bUp"))$("bUp").onclick=()=>{if(c.coins<cost)return;c.coins-=cost;b.lvl++;save();closeSheet();CITY.setBuildings(c.b,i);sfx("level");confetti(60);cityHUD();toast(`${v.n} upgraded to level ${b.lvl}`)}}
