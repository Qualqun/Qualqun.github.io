const number = i => String(i + 1).padStart(2,"0");
const contents = byId("contents");
const workflow = byId("workflow");
const zoom = byId("zoom");
zoom.querySelector("button").ariaLabel = t("Fermer","Close");
zoom.onclick = event => {
  if (event.target === zoom) zoom.close();
};

const viewport = zoom.querySelector(".viewport");
const graphControls = zoom.querySelector(".graph-controls");
let scale = 1;
function magnify(value){
  const centerX = (viewport.scrollLeft + viewport.clientWidth/2)/scale;
  const centerY = (viewport.scrollTop + viewport.clientHeight/2)/scale;
  scale = Math.max(1,Math.min(5,value));
  viewport.style.setProperty("--scale",scale);
  viewport.scrollLeft = centerX*scale - viewport.clientWidth/2;
  viewport.scrollTop = centerY*scale - viewport.clientHeight/2;
  byId("fit").textContent = Math.round(scale*100)+"%";
  byId("minus").disabled = scale===1;
  byId("plus").disabled = scale===5;
}
byId("plus").onclick = ()=>magnify(scale+.5);
byId("minus").onclick = ()=>magnify(scale-.5);
byId("fit").onclick = ()=>magnify(1);
byId("fit").title = t("Réinitialiser le zoom","Reset zoom");
byId("plus").ariaLabel = t("Zoom avant","Zoom in");
byId("minus").ariaLabel = t("Zoom arrière","Zoom out");

function gallery(items, graph = false) {
  const box = document.createElement("figure");
  box.className = "demo";
  box.innerHTML = '<div class="frame"></div><figcaption aria-live="polite"></figcaption><div class="choices"></div>';
  const frame = box.querySelector(".frame");
  const caption = box.querySelector("figcaption");
  const choices = box.querySelector(".choices");
  function display(index) {
    const item = items[index];
    const previous = frame.querySelector("video");
    if (previous) {
      observer.unobserve(previous);
      visibleVideos.delete(previous);
      previous.pause();
    }
    frame.replaceChildren();
    caption.textContent = item.caption;
    [...choices.children].forEach((btn, i) => btn.setAttribute("aria-pressed", i === index));
    if (item.type === "video") {
      const video = document.createElement("video");
      video.controls = video.loop = video.playsInline = true;
      video.preload = "metadata";
      video.ariaLabel = item.caption;
      if (item.start) video.onloadedmetadata = () => video.currentTime = item.start;
      video.src = item.src;
      frame.append(video);
      observe(video);
    } else {
      const open = document.createElement("button");
      open.ariaLabel = t("Agrandir l’image","Enlarge image")+" · "+item.caption;
      const image = new Image();
      image.src = item.src;
      image.alt = item.caption;
      image.loading = "lazy";
      const visual = document.createElement("span");
      visual.className = "visual";
      visual.classList.toggle("marked",!!item.highlight);
      visual.append(image);
      open.append(visual);
      open.onclick = () => {
        graphControls.hidden = !graph;
        zoom.classList.toggle("graph",graph);
        const tabs = graphControls.querySelector(".choices");
        tabs.replaceChildren();
        function select(i){
          const media = items[i];
          zoom.querySelector(".visual").className = visual.className;
          if(graph) zoom.querySelector("img").onload = event=>{
            const {naturalWidth,naturalHeight} = event.target;
            viewport.style.setProperty("--fit-width",65*naturalWidth/naturalHeight+"dvh");
          };
          else zoom.querySelector("img").onload = null;
          zoom.querySelector("img").src = media.src;
          byId("caption").textContent = media.caption;
          [...tabs.children].forEach((tab,j)=>tab.setAttribute("aria-pressed",j===i));
          magnify(1);
        }
        if(graph) items.forEach((media,i)=>{
          const tab=document.createElement("button");
          tab.textContent=media.label;
          tab.onclick=()=>{select(i);display(i)};
          tabs.append(tab);
        });
        select(index);
        zoom.showModal();
      };
      frame.append(open);
    }
  }
  if (items.length > 1) items.forEach((item, index) => {
    const button = document.createElement("button");
    button.textContent = item.label;
    button.onclick = () => display(index);
    choices.append(button);
  });
  display(0);
  return box;
}

function highlight(code,line){
  const tokens = line.split(/(\/\/.*|"(?:\\.|[^"\\])*"|\b(?:public|private|partial|protected|class|static|override|void|var|new|struct|ushort|bool|float|return|int|if|else|foreach|in|ref|out|true|false)\b|\b[A-Z]\w*\b)/g);
  tokens.forEach((token,i)=>{
    if (i%2===0) return code.append(token);
    const span = document.createElement("span");
    span.className = token.startsWith("//") ? "comment" : token.startsWith('"') ? "literal" : /^[A-Z]/.test(token) ? "type" : "keyword";
    span.textContent = token;
    code.append(span);
  });
}

function codeViewer(chapter){
  const block = document.createElement("details");
  block.className = "source";
  block.innerHTML = `<summary>C# · ${chapter.codeTitle}</summary>
    <div class="code-tools"><button>${t("Tout déplier","Expand all")}</button>
    <button>${t("Tout replier","Collapse all")}</button></div>
    <pre tabindex="0"><code></code></pre>`;
  const code = block.querySelector("code");
  const lines = chapter.code.split("\n");
  const ranges = [];
  const stack = [];
  // The original C# listings put block braces on their own lines.
  const rows = lines.map((line,i)=>{
    const row = document.createElement("span");
    row.className = "code-row";
    row.dataset.line = i+1;
    highlight(row,line+(i===lines.length-1 ? "" : "\n"));
    code.append(row);
    if(line.trim()==="{") stack.push(i-1);
    if(/^\s*\}\)?[;,]?\s*$/.test(line) && stack.length){
      ranges.push({start:stack.pop(),end:i,collapsed:false});
    }
    return row;
  });
  function render(){
    const hidden = new Set();
    for (const range of ranges){
      range.button.setAttribute("aria-expanded",!range.collapsed);
      if(range.collapsed){
        for(let i=range.start+1;i<=range.end;i++) hidden.add(i);
      }
    }
    rows.forEach((row,i)=>row.hidden=hidden.has(i));
  }
  for(const range of ranges){
    const button = document.createElement("button");
    button.ariaLabel = t("Bloc ligne ","Block at line ")+(range.start+1);
    button.onclick = ()=>{
      range.collapsed = !range.collapsed;
      render();
    };
    range.button = button;
    rows[range.start].prepend(button);
  }
  block.querySelectorAll(".code-tools button").forEach((btn,i)=>{
    btn.onclick=()=>{
      ranges.forEach(range=>range.collapsed=!!i);
      render();
      block.querySelector("pre").scrollTo(0,0);
    };
  });
  render();
  return block;
}

chapters.forEach((chapter,i) => {
  const link = document.createElement("a");
  link.href = "#"+chapter.id;
  link.innerHTML = `<small>${number(i)}</small> ${chapter.label}`;
  contents.append(link);
  const section = document.createElement("section");
  section.id = chapter.id;
  section.className = "chapter";
  section.innerHTML = `
    <div class="story">
      <div class="eyebrow">${number(i)} / ${chapter.label}</div>
      <h2>${chapter.title}</h2>
      <p>${chapter.intro}</p>
      <h3>${chapter.question}</h3>
      <p>${chapter.body}</p>
      ${chapter.more ? `<details><summary>${chapter.detail}</summary><p>${chapter.more}</p></details>` : ""}
    </div>`;
  section.append(gallery(chapter.media,chapter.id==="combat"));
  if (chapter.code) section.append(codeViewer(chapter));
  if (chapter.steps) {
    const flow = document.createElement("ol");
    flow.className = "flow";
    for (const step of chapter.steps){
      const node = document.createElement("li");
      node.textContent = step;
      flow.append(node);
    }
    section.append(flow);
  }
  workflow.append(section);
});

let current = -1;
const sequence = byId("sequence");
const nav = contents.parentElement;
function menu(open){
  nav.classList.toggle("expanded",open);
  sequence.setAttribute("aria-expanded",open);
}
sequence.onclick = () => menu(!nav.classList.contains("expanded"));
contents.addEventListener("click",()=>menu(false));
document.addEventListener("click",event=>{if(!nav.contains(event.target)) menu(false)});
nav.addEventListener("keydown",event=>{
  if(event.key==="Escape"){menu(false);sequence.focus()}
});
nav.addEventListener("focusout",event=>{if(!nav.contains(event.relatedTarget)) menu(false)});
for(const [id,delta,label] of [["previous",-1,t("Chapitre précédent","Previous chapter")],["next",1,t("Chapitre suivant","Next chapter")]]){
  byId(id).ariaLabel=label;
  byId(id).onclick=()=>contents.children[current+delta]?.click();
}
function followReading(){
  const threshold = nav.offsetHeight + window.innerHeight * .24;
  let index = 0;
  for (const [i,section] of [...workflow.children].entries()){
    if(section.getBoundingClientRect().top <= threshold) index = i;
  }
  if (window.innerHeight + scrollY >= document.documentElement.scrollHeight-2) index = chapters.length-1;
  if (index===current) return;
  if (current>=0) contents.children[current].removeAttribute("aria-current");
  current=index;
  const link=contents.children[index];
  link.setAttribute("aria-current","location");
  sequence.querySelector("small").textContent=number(index)+" / "+number(chapters.length-1);
  sequence.querySelector("span").textContent=chapters[index].label;
  byId("previous").disabled=index===0;
  byId("next").disabled=index===chapters.length-1;
}
addEventListener("scroll",followReading,{passive:true});
addEventListener("resize",followReading);
followReading();
