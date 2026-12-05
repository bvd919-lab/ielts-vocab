/* ===== Second language: Thai (built in) or Burmese (translated by AI on demand, cached per word) ===== */
const L2N={th:{n:"Thai · ไทย",b:"TH"},my:{n:"Burmese · မြန်မာ",b:"MY"}};
function L2(c,f){if(S.l2!=="my")return c[f]||"";const m=S.my[c.w];if(m&&m[f]!=null)return m[f];myQueue(c);return f==="th"?"…":""}
let myBusy=false,myFail=0,myWant=new Map();
function myQueue(c){if(!c||S.my[c.w])return;myWant.set(c.w,c);clearTimeout(myQueue.t);myQueue.t=setTimeout(myFetch,120)}
async function myFetch(){if(myBusy||Date.now()-myFail<3e4||!myWant.size)return;const sample=getSampleSafe();if(!sample){myWant.clear();toast("Burmese needs the AI key (Profile > AI settings)");return}
  myBusy=true;const extra=(queue||[]).filter(x=>!S.my[x.w]).slice(0,8);extra.forEach(x=>myWant.set(x.w,x));
  const batch=[...myWant.values()].slice(0,12);batch.forEach(x=>myWant.delete(x.w));
  const prompt=`Translate these English vocabulary cards into natural, everyday Burmese (Myanmar language, Unicode, not Zawgyi) for a Burmese speaker preparing for IELTS.
${batch.map(x=>`${x.w} | ${x.pos||""} | definition: ${x.def||""}${x.ex?" | example: "+x.ex:""}`).join("\n")}
Reply with a JSON array only, one object per word in the same order:
{"word":"the English word exactly","th":"short Burmese meaning (1-5 words), the closest Burmese word for this sense","dth":"natural Burmese translation of the English definition, then the closest Burmese word in brackets","exth":"natural Burmese translation of the example sentence, or empty if no example"}`;
  try{const arr=await sample.json(prompt,{modelTier:"quick"});
    (Array.isArray(arr)?arr:[]).forEach(r=>{const w=String(r?.word||"").trim().toLowerCase(),src=batch.find(x=>x.w.toLowerCase()===w);if(!src||!r.th)return;
      S.my[src.w]={th:String(r.th).slice(0,80),dth:String(r.dth||"").slice(0,320),exth:String(r.exth||"").slice(0,320)}});save();
    if(cur&&S.my[cur.w])l2Refresh(cur)}
  catch(e){myFail=Date.now()}finally{myBusy=false;if(myWant.size)setTimeout(myFetch,300)}}
function l2Refresh(c){try{renderDef(c);$("bExTh").textContent=L2(c,"exth");$("thEx").hidden=!L2(c,"exth");
  const q=$("qDef");if(q&&!q.hidden&&q.dataset.l2)q.innerHTML=q.dataset.l2==="def"?`${esc(c.def)}<small>${esc(L2(c,"th"))}</small>`:`${esc(L2(c,"th"))}<small>Tap 🔊 above to hear it again</small>`}catch(e){}}
