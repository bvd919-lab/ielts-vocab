/* ===== Streak calendar: one dot per day you practised ===== */
const dkey=d=>{const x=new Date(d);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
(()=>{if(!S.days||typeof S.days!=="object"||Array.isArray(S.days))S.days={};
  /* first run: fill in the current streak so the calendar isn't empty */
  if(!S.daysInit){S.daysInit=1;const last=Date.parse(S.last);if(!isNaN(last)&&S.streak>0)for(let i=0;i<S.streak;i++){const k=dkey(last-i*864e5);S.days[k]=S.days[k]||{c:0,old:1}}}})();
function logDay(field){const k=dkey(Date.now()),d=(S.days[k]=S.days[k]||{c:0});if(field==="c")d.c++;else d[field]=1}
function streakRuns(){const ks=Object.keys(S.days).sort();let best=0,run=0,prev=null;
  ks.forEach(k=>{const t=Date.parse(k+"T12:00:00");run=prev!=null&&Math.round((t-prev)/864e5)===1?run+1:1;best=Math.max(best,run);prev=t});
  return{best:Math.max(best,S.streak||0),total:ks.length}}
let calM=null;
function openCal(){calM=new Date();calM.setDate(1);const box=document.createElement("div");box.className="calbox";box.id="calBox";openSheet("Your streak",box);renderCal()}
function calHTML(m,compact){const y=m.getFullYear(),mo=m.getMonth(),first=new Date(y,mo,1).getDay(),n=new Date(y,mo+1,0).getDate(),today=dkey(Date.now());
  let cells="";for(let i=0;i<first;i++)cells+=`<span></span>`;
  for(let d=1;d<=n;d++){const k=dkey(new Date(y,mo,d)),r=S.days[k],c=r?.c||0,lv=!r?0:r.old?2:c>=50?4:c>=20?3:c>=1?2:1;
    cells+=`<span class="cd l${lv}${k===today?" today":""}${r?.f?" full":""}" title="${k}${r?` · ${c} cards`:""}">${r?.f?"⭐":r?(c>=50?"🔥":d):d}</span>`}
  return`<div class="calg${compact?" sm":""}">${"SMTWTFS".split("").map(x=>`<b>${x}</b>`).join("")}${cells}</div>`}
function renderCal(){const box=$("calBox");if(!box)return;const r=streakRuns(),y=calM.getFullYear(),mo=calM.getMonth();
  const inMonth=Object.keys(S.days).filter(k=>k.startsWith(y+"-"+String(mo+1).padStart(2,"0"))).length,cards=Object.entries(S.days).filter(([k])=>k.startsWith(y+"-"+String(mo+1).padStart(2,"0"))).reduce((t,[_,v])=>t+(v.c||0),0);
  box.innerHTML=`<div class="calstats"><div><b>🔥 ${S.streak}</b><span>Current streak</span></div><div><b>🏆 ${r.best}</b><span>Longest streak</span></div><div><b>📅 ${r.total}</b><span>Days practised</span></div></div>
    <div class="calhead"><button class="ib" id="calP" aria-label="Previous month">‹</button><b>${calM.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</b><button class="ib" id="calN" aria-label="Next month">›</button></div>
    ${calHTML(calM)}
    <div class="note">${inMonth} day${inMonth===1?"":"s"} practised this month${cards?` · ${cards} cards`:""}</div>
    <div class="callg"><span><i class="cd l2"></i>Practised</span><span><i class="cd l3"></i>20+ cards</span><span><i class="cd l4">🔥</i>50+ cards</span><span><i class="cd l3 full">⭐</i>Full plan day</span></div>
    ${S.streak?`<div class="panel"><b>${S.last===todayStr?"Today counts ✓":"Practise today to keep your 🔥 "+S.streak+"-day streak"}</b><span class="note">Review at least one card a day to keep the streak going.</span></div>`:""}`;
  $("calP").onclick=()=>{calM.setMonth(calM.getMonth()-1);renderCal()};$("calN").onclick=()=>{calM.setMonth(calM.getMonth()+1);renderCal()}}
