// Offline summarizer and fill-in-the-blank generator (English / French)
const STOP=new Set("about after again because before being between could every their there these those through under where which while would should other first comme cette aussi entre leurs notre votre toute toutes parce avant après encore".split(" "));
const words=t=>(t.toLowerCase().match(/\p{L}{5,}/gu)||[]).filter(w=>!STOP.has(w));
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
function analyse(text){
  const freq={};words(text).forEach(w=>freq[w]=(freq[w]||0)+1);
  const sents=(text.replace(/\s+/g," ").match(/[^.!?]+[.!?]*/g)||[]).map(s=>s.trim()).filter(s=>s.length>40);
  const top=sents.map((s,i)=>{const w=words(s);return{s,i,score:w.reduce((n,x)=>n+freq[x],0)/Math.sqrt(w.length||1)}})
    .sort((a,b)=>b.score-a.score).slice(0,5);
  const keys=Object.keys(freq).sort((a,b)=>freq[b]-freq[a]).slice(0,20);
  const q=[];
  top.forEach(({s})=>{
    const k=words(s).filter(w=>!q.some(x=>x[1]===w)).sort((a,b)=>freq[b]-freq[a])[0];
    const wrong=shuffle(keys.filter(w=>w!==k)).slice(0,2);
    if(k&&wrong.length===2)q.push([s.replace(new RegExp("(?<!\\p{L})"+k+"(?!\\p{L})","giu"),"_____"),k,...wrong]);
  });
  return{summary:top.sort((a,b)=>a.i-b.i).map(x=>x.s).join(" "),ideas:keys.slice(0,5),q};
}
async function gemini(text,key){
  const prompt='Summarize this text and write 4 quiz questions, in its language. Return JSON {"summary":string,"ideas":[string],"q":[[question,correct,wrong,wrong]]}.\n\n'+text;
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json"}})});
  if(!r.ok)throw new Error("Gemini error "+r.status);
  return JSON.parse((await r.json()).candidates[0].content.parts[0].text);
}
