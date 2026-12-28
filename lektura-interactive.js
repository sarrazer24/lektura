const $=s=>document.querySelector(s),app=$("#app"),DAY=864e5,GAPS=[1,3,7,14,30];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let shelf=load("shelf",[]),cards=load("cards",{});

const coverImg=b=>`<img class="cover" alt="Cover of ${esc(b.title)}" ${b.cover?`src="https://covers.openlibrary.org/b/id/${+b.cover}-M.jpg"`:`data-find="${esc(b.title)}" data-by="${esc(b.author)}"`}>`;
const bookCard=b=>`<article class="card"><button type="button" class="book" data-title="${esc(b.title)}" data-author="${esc(b.author)}" data-cover="${b.cover||""}" data-work="${esc(b.work||"")}" aria-label="Open ${esc(b.title)}">${coverImg(b)}</button><h3>${esc(b.title)}</h3><p>${esc(b.author)}</p></article>`;
// Look up covers for books that don't have one stored
async function fillCovers(){
  const found=load("covers",{});
  for(const img of document.querySelectorAll("img[data-find]")){
    const {find,by}=img.dataset;img.removeAttribute("data-find");
    try{
      found[find]??=(await (await fetch(`https://openlibrary.org/search.json?limit=1&fields=cover_i&title=${encodeURIComponent(find)}&author=${encodeURIComponent(by)}`)).json()).docs[0]?.cover_i;
      if(found[find])img.src=`https://covers.openlibrary.org/b/id/${found[find]}-M.jpg`;
    }catch{}
  }
  save("covers",found);
}
const grid=list=>`<div class="grid">${list.map(bookCard).join("")}</div>`;

function quiz(list,el){
  list.forEach(([q,right,...wrong])=>{
    const d=document.createElement("div");d.className="card q";
    d.innerHTML=`<p>${esc(q)}</p>`+shuffle([right,...wrong]).map(o=>`<button>${esc(o)}</button>`).join("");
    d.onclick=e=>{
      if(e.target.tagName!=="BUTTON"||d.dataset.done)return;
      d.dataset.done=1;
      const ok=e.target.textContent===String(right);
      d.querySelectorAll("button").forEach(b=>{if(b.textContent===String(right))b.className="good"});
      if(!ok)e.target.className="bad";
      const box=ok?Math.min((cards[q]?.box??-1)+1,4):0;
      cards[q]={q:[q,right,...wrong],box,due:Date.now()+(ok?GAPS[box]*DAY:0)};
      save("cards",cards);
    };
    el.append(d);
  });
}
const result=(r,el)=>{el.innerHTML=`<h2>Summary</h2><p>${esc(r.summary)}</p><h2>Key ideas</h2><ul>${r.ideas.map(i=>`<li>${esc(i)}</li>`).join("")}</ul><h2>Quiz</h2>`;quiz(r.q,el)};

const views={
  discover(){
    app.innerHTML=`<section class="library-welcome"><h1>Your library, waiting to be explored.</h1><p>Choose a book from the shelves. Open it to discover its story.</p></section><section class="library-search"><input id="find" placeholder="Search by title or author, then press Enter" aria-label="Search books"><div id="found"></div></section><section class="library-shelves"><h2>On the shelves</h2><div id="library-grid">${grid(BOOKS)}</div><p id="library-loading" class="soft shelf-loading">Discovering more books for the library…</p></section>`;
    $("#find").onchange=async e=>{
      const out=$("#found");out.textContent="Searching…";
      try{
        const r=await fetch("https://openlibrary.org/search.json?limit=12&fields=key,title,author_name,cover_i&q="+encodeURIComponent(e.target.value));
        const {docs}=await r.json();
        out.innerHTML=docs.length?grid(docs.map(d=>({title:d.title,author:d.author_name?.[0]||"Unknown author",cover:d.cover_i,work:d.key.split("/").pop()}))):"No books found. Try another word.";
        fillCovers();
      }catch{out.textContent="Search failed. Check your connection and try again."}
    };
    // Add a second row of books from Open Library while keeping the first shelf visible immediately.
    fetch("https://openlibrary.org/search.json?subject=classics&limit=18&fields=key,title,author_name,cover_i")
      .then(r=>r.json()).then(({docs=[]})=>{
        const seen=new Set(BOOKS.map(b=>b.title.toLowerCase()));
        const extra=docs.filter(d=>d.title&&d.cover_i&&!seen.has(d.title.toLowerCase())).slice(0,12)
          .map(d=>({title:d.title,author:d.author_name?.[0]||"Unknown author",cover:d.cover_i,work:d.key?.split("/").pop()}));
        if(extra.length){$("#library-grid .grid")?.insertAdjacentHTML("beforeend",extra.map(bookCard).join(""));fillCovers();}
        const loading=$("#library-loading");if(loading)loading.remove();
      }).catch(()=>{const loading=$("#library-loading");if(loading)loading.textContent="Showing the books currently available in the library."});
  },
  book(id){
    const b=BOOKS.find(x=>x.id===id);if(!b)return views.discover();
    app.innerHTML=`<h1>${esc(b.title)}</h1><div id="out"></div>`;result(b,$("#out"));
  },
  async ai(id){
    app.innerHTML=`<h1>Book quiz</h1><p>Language: <a href="#ai/${esc(id)}/en">English</a> <a href="#ai/${esc(id)}/fr">Français</a> <a href="#ai/${esc(id)}/ar">العربية</a></p><div id="out" dir="auto">Writing your questions…</div>`;
    const out=$("#out"),lang=location.hash.split("/")[2]||"en";
    try{
      const r=await fetch(`/api/quiz?id=${encodeURIComponent(id)}&lang=${lang}`);
      const data=await r.json().catch(()=>({error:"AI quizzes need the Vercel deployment."}));
      if(!r.ok||data.error)throw new Error(data.error);
      result(data,out);
      out.insertAdjacentHTML("afterbegin",'<p class="soft">AI-generated, so it can contain mistakes.</p>');
    }catch(e){out.textContent=e.message}
  },
  study(){
    app.innerHTML=`<h1>Turn your reading into a quiz</h1><textarea id="text" placeholder="Paste a chapter or your notes (at least a few sentences)" aria-label="Text to study"></textarea><input id="key" type="password" placeholder="Optional: your free Gemini API key for AI summaries" aria-label="Gemini API key"><p class="soft">Without a key, everything runs in your browser. With a key, your text is sent to Google, and free-tier prompts may be used to improve its products.</p><button id="go">Make summary and quiz</button><div id="out"></div>`;
    $("#key").value=load("key","");
    $("#go").onclick=async()=>{
      const t=$("#text").value,key=$("#key").value.trim(),out=$("#out");save("key",key);
      if(t.length<200){out.textContent="Paste at least 200 characters.";return}
      out.textContent="Working…";
      try{result(key?await gemini(t,key):analyse(t),out)}
      catch(e){result(analyse(t),out);out.insertAdjacentHTML("afterbegin",`<p>${esc(e.message)}. Showing the offline version.</p>`)}
    };
  },
  review(){
    const due=Object.values(cards).filter(c=>c.due<=Date.now()).slice(0,10);
    app.innerHTML=`<h1>Today's review</h1><p>${due.length?"Questions come back after 1, 3, 7, 14 and 30 days.":"Nothing is due. Take a quiz and its questions will return here."}</p>`;
    quiz(due.map(c=>c.q),app);
  },
  shelf(){
    const liked=BOOKS.filter(b=>shelf.some(s=>s.title===b.title)).flatMap(b=>b.tags);
    const score=b=>b.tags.filter(t=>t!=="classic"&&liked.includes(t)).length;
    const rec=BOOKS.filter(b=>!shelf.some(s=>s.title===b.title)&&score(b)).sort((a,b)=>score(b)-score(a)).slice(0,3);
    app.innerHTML=`<h1>My shelf</h1>${shelf.length?grid(shelf.map(s=>BOOKS.find(b=>b.title===s.title)||s)):"<p>Your shelf is empty. Add a book from Discover.</p>"}${rec.length?"<h2>Recommended for you</h2>"+grid(rec):""}`;
  }
};
function route(){
  const [v,id]=(location.hash.slice(1)||"discover").split("/");
  document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.hash==="#"+v));
  (views[v]||views.discover)(id);
  fillCovers();
}
// One click: the book leaves the shelf, its cover swings open. Closing plays it backwards.
async function describe(work){
  const d=(await (await fetch(`https://openlibrary.org/works/${encodeURIComponent(work)}.json`)).json()).description;
  const text=String(d?.value??d??"").split(/\n\s*-{3,}|\(\[source/i)[0].replace(/\[([^\]]+)\](\([^)]*\)|\[\d+\])/g,"$1").trim();
  return text.length>420?text.slice(0,420).replace(/\s+\S*$/,"")+"…":text;
}
function openBook(source){
  if($("dialog.tome"))return;
  const {title,author,cover,work}=source.dataset,known=BOOKS.find(b=>b.title===title),thumb=source.querySelector("img");
  const onShelf=()=>shelf.some(s=>s.title===title);
  const quizHash=known?"#book/"+known.id:work?"#ai/"+work:"";
  const d=document.createElement("dialog");d.className="tome";d.setAttribute("aria-label",title);
  d.innerHTML=`<div class="volume">
    <article class="page"><button type="button" class="shut" aria-label="Close book">×</button>
      <h2>${esc(title)}</h2><p class="by">${esc(author)}</p>
      <p class="blurb">${esc(known?.summary||"Fetching the description…")}</p>
      ${known?`<ul>${known.ideas.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>`:""}
      <p class="actions">${quizHash?`<a href="${esc(quizHash)}">Take a quiz</a>`:""}<button type="button" class="keep">${onShelf()?"Remove from shelf":"Add to shelf"}</button></p>
    </article>
    <div class="lid"><div class="face front">${thumb.getAttribute("src")?`<img src="${esc(thumb.src)}" alt="">`:`<span>${esc(title)}</span>`}</div><div class="face inside"><span>✦</span><strong>${esc(title)}</strong><em>${esc(author)}</em></div></div>
  </div>`;
  document.body.append(d);d.showModal();
  const volume=d.querySelector(".volume"),lid=d.querySelector(".lid");
  const from=thumb.getBoundingClientRect(),to=lid.getBoundingClientRect(),wide=matchMedia("(min-width:600px)").matches;
  const start=`translate(${from.x+from.width/2-to.x-to.width/2}px,${from.y+from.height/2-to.y-to.height/2}px) scale(${from.width/to.width},${from.height/to.height})`;
  const time={duration:matchMedia("(prefers-reduced-motion:reduce)").matches?1:850,fill:"both",easing:"cubic-bezier(.45,.05,.2,1)"};
  const moves=[
    volume.animate([{transform:start},{transform:wide?"translateX(-25%)":"none",offset:.45},{transform:"none"}],time),
    lid.animate([{transform:"rotateY(0)"},{transform:"rotateY(0)",offset:.35},{transform:"rotateY(-180deg)"}],time),
    ...(wide?[]:[lid.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],time)])
  ];
  source.style.visibility="hidden";
  let closing=false;
  const tidy=()=>{source.style.visibility="";d.remove()};
  const shut=async()=>{
    if(closing)return;closing=true;d.classList.add("closing");
    moves.forEach(m=>m.reverse());
    await Promise.all(moves.map(m=>m.finished));
    d.close();tidy();
    if(location.hash==="#shelf"&&!onShelf())route();
  };
  d.addEventListener("cancel",e=>{e.preventDefault();shut()});
  d.addEventListener("close",tidy);
  d.addEventListener("click",e=>{
    if(e.target===d||e.target.closest(".shut"))shut();
    else if(e.target.closest(".actions a"))tidy();
    else if(e.target.closest(".keep")){
      shelf=onShelf()?shelf.filter(s=>s.title!==title):[...shelf,{title,author,cover:+cover||"",work}];
      save("shelf",shelf);e.target.textContent=onShelf()?"Remove from shelf":"Add to shelf";
    }
  });
  if(!known){
    const blurb=d.querySelector(".blurb"),none="No description yet. The quiz can still test what you remember.";
    (work?describe(work):Promise.resolve("")).then(t=>blurb.textContent=t||none).catch(()=>blurb.textContent=none);
  }
}
app.addEventListener("click",e=>{const b=e.target.closest(".book");if(b)openBook(b)});
addEventListener("hashchange",()=>{$("dialog.tome")?.remove();route()});route();
// A cover that fails to load falls back to the cloth binding with its title
app.addEventListener("error",e=>{if(e.target.matches("img.cover"))e.target.removeAttribute("src")},true);
