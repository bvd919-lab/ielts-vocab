/* ===== Listening sentences: the user's own YouTube link + their own audioscript.
   Everything (link, transcript, timings) stays in this device's storage, nothing goes into the repo. ===== */
let YTP=null,ytReady=null,dTimer=null,DV={mode:"list"};
const dx=()=>{S.dict=S.dict||{items:[]};return S.dict};
const ytId=u=>{u=String(u||"").trim();const m=u.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/);return m?m[1]:(/^[\w-]{11}$/.test(u)?u:null)};
function ytLoad(){if(ytReady)return ytReady;ytReady=new Promise((res,rej)=>{if(window.YT&&YT.Player)return res();
  const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();res()};
  const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.onerror=()=>{ytReady=null;rej(new Error("yt"))};document.head.append(s)});return ytReady}
/* split an audioscript into sentences; "WOMAN: …" style labels become the speaker */
function dSplit(text){const out=[];let spk="";
  String(text).replace(/\r/g,"").split(/\n+/).forEach(line=>{line=line.trim();if(!line)return;
    const m=line.match(/^([A-Z][A-Za-z .'’-]{0,24}):\s*(.*)$/);if(m){spk=m[1].trim();line=m[2]}
    const safe=line.replace(/\b(Mr|Mrs|Ms|Dr|St|No|Prof|etc|e\.g|i\.e)\./gi,"$1§").replace(/(\d)\.(\d)/g,"$1§$2");
    (safe.match(/[^.!?]+[.!?]+["'’”)\]]*|[^.!?]+$/g)||[]).forEach(x=>{x=x.replace(/§/g,".").trim();if(x)out.push({spk,x})})});
  const res=[];out.forEach(o=>{const p=res[res.length-1];if(p&&p.spk===o.spk&&o.x.split(/\s+/).length<3)p.x+=" "+o.x;else res.push({...o})});return res}
const dNorm=w=>w.toLowerCase().replace(/[’]/g,"'").replace(/^[^a-z0-9']+|[^a-z0-9']+$/g,"");
const DSTOP=new Set("the a an and or but if so to of in on at for with from by as is are was were be been being am do does did have has had will would can could should may might must shall this that these those there here it its i you he she we they me him her us them my your his our their what which who whom whose when where why how not no yes very just really well right okay ok oh um er yeah then than also about into over some any all more most much many such only own same too out up down off again once each other both few nor now".split(" "));
let DWORDS=null;const dWords=()=>DWORDS||(DWORDS=new Set(uniq(all()).map(c=>c.w.toLowerCase())));
/* which words become blanks (same every time for a sentence) */
function dBlanks(x){const toks=x.split(/\s+/),c=[];toks.forEach((t,i)=>{const n=dNorm(t);if(!n||DSTOP.has(n))return;
    const dig=/\d/.test(n),cap=i>0&&/^[A-Z]/.test(t.replace(/^[^A-Za-z0-9]+/,""));if(!dig&&n.length<4)return;
    c.push({i,n,sc:(dWords().has(n)?3:0)+(dig?3:0)+(cap?2:0)+Math.min(n.length,10)/4})});
  const k=toks.length<8?1:toks.length<16?2:3;return c.sort((a,b)=>b.sc-a.sc).slice(0,k).sort((a,b)=>a.i-b.i)}
function dSeed(n){let s=n*9301+49297;return()=>((s=(s*9301+49297)%233280)/233280)}
/* word-by-word comparison for dictation */
function dDiff(exp,got){const E=exp.split(/\s+/).filter(Boolean),G=got.split(/\s+/).filter(Boolean),e=E.map(dNorm),g=G.map(dNorm);
  const L=Array.from({length:e.length+1},()=>new Array(g.length+1).fill(0));
  for(let i=e.length-1;i>=0;i--)for(let j=g.length-1;j>=0;j--)L[i][j]=e[i]&&e[i]===g[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const out=[];let i=0,j=0,ok=0;while(i<e.length||j<g.length){
    if(i<e.length&&j<g.length&&e[i]&&e[i]===g[j]){out.push(`<span class="dk">${esc(E[i])}</span>`);ok++;i++;j++}
    else if(j<g.length&&(i>=e.length||L[i][j+1]>=L[i+1][j])){out.push(`<span class="dx">${esc(G[j])}</span>`);j++}
    else{if(e[i])out.push(`<span class="dm">${esc(E[i])}</span>`);else ok++;i++}}
  const tot=e.filter(Boolean).length||1;return{html:out.join(" "),pct:Math.round(ok/tot*100)}}

function dItem(){return dx().items.find(x=>x.id===DV.id)}
function dStop(){clearInterval(dTimer);dTimer=null;try{YTP&&YTP.pauseVideo()}catch(e){}}
function dPlay(s,e,rate){if(!YTP||!YTP.seekTo)return;clearInterval(dTimer);try{YTP.setPlaybackRate(rate||1)}catch(_){}
  YTP.seekTo(Math.max(0,s),true);YTP.playVideo();if(e!=null)dTimer=setInterval(()=>{try{if(YTP.getCurrentTime()>=e){YTP.pauseVideo();clearInterval(dTimer)}}catch(_){clearInterval(dTimer)}},60)}
function dSeg(it,i){const z=it.sents[i];return[z.s-0.15+(z.ds||0),z.e+0.25+(z.de||0)]}
async function dMount(it){const box=$("dPlayerBox");if(!box)return;box.hidden=false;
  if(YTP&&YTP._vid===it.yt&&box.querySelector("iframe"))return;
  box.innerHTML='<div id="dPlayer"></div>';$("dMsg").textContent="Loading the video…";
  try{await ytLoad()}catch(e){$("dMsg").textContent="Couldn't load YouTube. Check your internet and try again.";return}
  YTP=new YT.Player("dPlayer",{videoId:it.yt,width:"100%",height:"100%",playerVars:{playsinline:1,rel:0,modestbranding:1,controls:1,origin:location.origin},
    events:{onReady:()=>{YTP._vid=it.yt;if($("dMsg"))$("dMsg").textContent=""},
      onError:e=>{if($("dMsg"))$("dMsg").textContent=(e.data===101||e.data===150)?"The owner of this video doesn't allow it to play inside other apps. Try another link.":"This video can't be played. Check the link."}}})}

function openDict(){DV={mode:"list"};go("dict")}
function renderDict(){const B=$("dBody"),T=$("dTitle");dStop();const pb=$("dPlayerBox");if(pb)pb.hidden=!(DV.mode==="mark"||DV.mode==="prac");if($("dMsg")&&pb&&pb.hidden)$("dMsg").textContent="";
  if(DV.mode==="list"){T.textContent="Listening · Sentences";const L=dx().items;
    B.innerHTML=`<p class="note">Use your own Cambridge recording: paste a YouTube link and the audioscript from your book. Mark where each sentence ends once, then practise sentence by sentence. Everything stays on this phone.</p>
      ${L.map(it=>{const n=it.sents.length,m=it.sents.filter(z=>z.e!=null).length,d=Object.keys(it.best||{}).length;
        return `<div class="dcard"><b>${esc(it.title)}</b><span class="note">${n} sentences · ${m<n?`timing ${m}/${n}`:`practised ${d}/${n}`}</span>
          <div class="drow"><button class="primary sm" data-go="${it.id}">${m<n?"Mark timings":"Practise"}</button>${m===n?`<button class="ghost sm" data-re="${it.id}">Re-mark</button>`:""}<button class="ghost sm" data-del="${it.id}">Delete</button></div></div>`}).join("")||""}
      <button class="primary" id="dAdd">+ Add a recording</button>`;
    $("dAdd").onclick=()=>{DV={mode:"add"};renderDict()};
    B.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{const it=dx().items.find(x=>x.id===b.dataset.go);const m=it.sents.filter(z=>z.e!=null).length;
      DV={mode:m<it.sents.length?"mark":"prac",id:it.id,i:m<it.sents.length?m:(it.last||0),lv:S.dlv||"easy"};renderDict()});
    B.querySelectorAll("[data-re]").forEach(b=>b.onclick=()=>{const it=dx().items.find(x=>x.id===b.dataset.re);it.sents.forEach(z=>{delete z.s;delete z.e;delete z.ds;delete z.de});save();DV={mode:"mark",id:it.id,i:0};renderDict()});
    B.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(!confirm("Delete this recording and its timings?"))return;dx().items=dx().items.filter(x=>x.id!==b.dataset.del);save();renderDict()});
    return}
  if(DV.mode==="add"){T.textContent="Add a recording";
    B.innerHTML=`<label class="dlab">Name<input id="dT" placeholder="Cambridge 16 · Test 1 · Part 1" maxlength="60"></label>
      <label class="dlab">YouTube link<input id="dU" placeholder="https://youtu.be/…" inputmode="url"></label>
      <label class="dlab">Audioscript<textarea id="dX" rows="10" placeholder="Paste the audioscript from the back of your book. Lines like WOMAN: … are fine."></textarea></label>
      <p class="note">Tip: take a photo of the audioscript page, copy the text from the photo, and paste it here.</p>
      <div class="note" id="dErr" style="color:#ff8a8a"></div><button class="primary" id="dMake">Next: mark the timings</button>`;
    ["dT","dU","dX"].forEach(k=>$(k).oninput=()=>$("dErr").textContent="");
    $("dMake").onclick=()=>{const t=$("dT").value.trim(),y=ytId($("dU").value),sn=dSplit($("dX").value);
      if(!t)return $("dErr").textContent="Give it a name";if(!y)return $("dErr").textContent="That doesn't look like a YouTube link";if(sn.length<2)return $("dErr").textContent="Paste the audioscript (at least two sentences)";
      const it={id:"d"+Date.now().toString(36),title:t,yt:y,sents:sn,best:{}};dx().items.push(it);save();DV={mode:"mark",id:it.id,i:0};renderDict()};
    return}
  const it=dItem();if(!it){DV={mode:"list"};return renderDict()}
  T.textContent=it.title;
  const shell=inner=>inner;
  if(DV.mode==="mark"){const i=DV.i,N=it.sents.length,z=it.sents[i],nx=it.sents[i+1],started=i>0||z.s!=null;
    B.innerHTML=`<div class="dmark"><div class="note" id="dMkProg"></div><div class="dnow" id="dMkNow"></div><div class="note" id="dMkNext"></div>
      <p class="note" id="dMkHelp"></p>
      <div class="drow"><button class="ghost sm" id="dPP">▶ Play / pause</button><button class="ghost sm" id="dBack5">↺ 5 s</button><button class="ghost sm" id="dUndo">Undo</button></div>
      <button class="primary dbig" id="dMk"></button></div>`;
    dMount(it);renderMarkLight(it);
    const now=()=>{try{return YTP.getCurrentTime()}catch(e){return null}};
    $("dPP").onclick=()=>{try{YTP.getPlayerState()===1?YTP.pauseVideo():(YTP.setPlaybackRate(1),YTP.playVideo())}catch(e){}};
    $("dBack5").onclick=()=>{const t=now();if(t!=null){YTP.seekTo(Math.max(0,t-5),true);YTP.playVideo()}};
    $("dMk").onclick=()=>{const t=now(),j=DV.i,c=it.sents[j],n=it.sents[j+1];if(t==null||!YTP.getPlayerState||YTP.getPlayerState()!==1){toast("Play the video first");return}
      if(j===0&&c.s==null){c.s=t;save();renderMarkLight(it);return}
      c.e=t;if(n)n.s=t;save();sfx("pop");
      if(n){DV.i=j+1;renderMarkLight(it)}else{dStop();toast("Timings saved");DV={mode:"prac",id:it.id,i:0,lv:S.dlv||"easy"};renderDict()}};
    return}
  /* practice */
  const i=DV.i,N=it.sents.length,z=it.sents[i],lv=DV.lv||"easy",rate=S.drate||1,bl=dBlanks(z.x),toks=z.x.split(/\s+/),best=(it.best||{})[i];
  it.last=i;
  let body="";
  if(lv==="hard")body=`<textarea id="dIn" rows="3" placeholder="Type the whole sentence you hear"></textarea>`;
  else{let k=0;body=`<div class="dsent">${toks.map((t,j)=>{const b=bl.find(q=>q.i===j);if(!b)return esc(t);const pre=t.match(/^[^A-Za-z0-9]*/)[0],post=t.match(/[^A-Za-z0-9']*$/)[0];
      const n=k++;return esc(pre)+(lv==="easy"?`<button class="dgap" data-k="${n}">____</button>`:`<input class="dgapi" data-k="${n}" autocomplete="off" autocapitalize="off" spellcheck="false" size="${Math.max(4,b.n.length)}">`)+esc(post)}).join(" ")}</div>`;
    if(lv==="easy"){const r=dSeed(i+1),pool=[];it.sents.forEach((q,qi)=>{if(qi!==i)dBlanks(q.x).forEach(b=>pool.push(b.n))});
      const opts=[...bl.map(b=>b.n)];while(opts.length<bl.length+3&&pool.length){const w=pool.splice(Math.floor(r()*pool.length),1)[0];if(!opts.includes(w))opts.push(w)}
      opts.sort(()=>r()-0.5);body+=`<div class="dopts">${opts.map(o=>`<button class="dopt" data-w="${esc(o)}">${esc(o)}</button>`).join("")}</div>`}}
  B.innerHTML=shell(`<div class="dtabs">${["easy","medium","hard"].map(x=>`<button class="${x===lv?"on":""}" data-lv="${x}">${x[0].toUpperCase()+x.slice(1)}</button>`).join("")}</div>
    <div class="drow" style="justify-content:space-between"><span class="note">Sentence ${i+1} of ${N}${best?` · last: ${best.p}%`:""}</span><button class="ghost sm" id="dRate">${rate===1?"1×":"0.75×"}</button></div>
    <button class="primary dbig" id="dPlay">▶ Play sentence</button>
    ${z.spk?`<div class="note">${esc(z.spk)}</div>`:""}${body}
    <div class="drow"><button class="ghost sm" id="dPrev" ${i?"":"disabled"}>‹ Prev</button><button class="primary sm" id="dChk">Check</button><button class="ghost sm" id="dNext" ${i<N-1?"":"disabled"}>Next ›</button></div>
    <div id="dRes"></div>
    <details class="dadj"><summary class="note">Sentence cut in the wrong place?</summary><div class="drow">
      <span class="note">Start</span><button class="ghost sm" data-adj="ds,-0.25">◀</button><button class="ghost sm" data-adj="ds,0.25">▶</button>
      <span class="note">End</span><button class="ghost sm" data-adj="de,-0.25">◀</button><button class="ghost sm" data-adj="de,0.25">▶</button></div></details>`);
  dMount(it);
  const play=()=>{const[s,e]=dSeg(it,i);dPlay(s,e,S.drate||1)};
  $("dPlay").onclick=play;
  $("dRate").onclick=()=>{S.drate=(S.drate||1)===1?0.75:1;save();$("dRate").textContent=S.drate===1?"1×":"0.75×"};
  B.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>{DV.lv=S.dlv=b.dataset.lv;save();renderDict()});
  $("dPrev").onclick=()=>{DV.i=Math.max(0,i-1);save();renderDict()};$("dNext").onclick=()=>{DV.i=Math.min(N-1,i+1);save();renderDict()};
  B.querySelectorAll("[data-adj]").forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.adj.split(",");z[k]=Math.round(((z[k]||0)+ +v)*100)/100;save();play()});
  let sel=0;const gaps=[...B.querySelectorAll(".dgap")];
  const mark=()=>gaps.forEach((g,n)=>g.classList.toggle("cur",n===sel));mark();
  gaps.forEach((g,n)=>g.onclick=()=>{sel=n;mark()});
  B.querySelectorAll(".dopt").forEach(o=>o.onclick=()=>{if(!gaps.length)return;gaps[sel].textContent=o.dataset.w;gaps[sel].dataset.v=o.dataset.w;sel=Math.min(gaps.length-1,sel+1);mark()});
  $("dChk").onclick=()=>{let p,html;
    if(lv==="hard"){const v=$("dIn").value.trim();if(!v){$("dRes").innerHTML='<div class="note" style="color:#ff8a8a">Type what you hear first</div>';return}
      const d=dDiff(z.x,v);p=d.pct;html=`<div class="dsent">${d.html}</div><div class="note"><span class="dk">green</span> right · <span class="dm">grey</span> missed · <span class="dx">red</span> wrong or extra</div>`}
    else{const vals=lv==="easy"?gaps.map(g=>g.dataset.v||""):[...B.querySelectorAll(".dgapi")].map(x=>x.value);
      if(vals.some(v=>!v.trim())){$("dRes").innerHTML='<div class="note" style="color:#ff8a8a">Fill every gap first</div>';return}
      let ok=0;vals.forEach((v,n)=>{const good=dNorm(v)===bl[n].n;if(good)ok++;const el=lv==="easy"?gaps[n]:B.querySelectorAll(".dgapi")[n];el.classList.add(good?"ok":"bad");if(!good)el.insertAdjacentHTML("afterend",`<span class="dfix">${esc(bl[n].n)}</span>`)});
      p=Math.round(ok/vals.length*100);html=""}
    it.best=it.best||{};it.best[i]={p,lv,t:Date.now()};save();sfx(p===100?"coin":"pop");
    $("dRes").innerHTML=`<div class="dres ${p===100?"good":""}"><b>${p}%</b>${html}<div class="dfull">${esc(z.x)}</div>
</div>`};
}
/* update the mark screen without touching the player, so the video keeps playing */
function renderMarkLight(it){const i=DV.i,z=it.sents[i],nx=it.sents[i+1],N=it.sents.length,started=i>0||z.s!=null;
  $("dMkProg").textContent=`Mark timings · sentence ${i+1} of ${N}`;
  $("dMkNow").innerHTML=(z.spk?`<span class="dspk">${esc(z.spk)}</span>`:"")+esc(z.x);
  $("dMkNext").textContent=nx?"Next: "+nx.x:"";
  $("dMkHelp").innerHTML=started?"Tap <b>End of sentence</b> the moment this sentence finishes.":"Play the video, then tap <b>Sentence 1 starts</b> when the first sentence begins.";
  $("dMk").textContent=started?(nx?"End of sentence":"End of last sentence"):"Sentence 1 starts";
  $("dUndo").hidden=!(i>0||z.s!=null);
  $("dUndo").onclick=()=>{let t;if(DV.i===0){t=0;delete it.sents[0].s}else{const p=it.sents[DV.i-1];delete p.e;t=p.s;DV.i--}save();renderMarkLight(it);try{YTP.seekTo(Math.max(0,t-1),true);YTP.playVideo()}catch(e){}}}
