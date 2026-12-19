const en = document.documentElement.lang === "en";
const assetBase = en ? "" : "../";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const get = id => document.getElementById(id);
const language = document.getElementById("lang");
function syncLanguageLink(){
  language.hash = location.hash;
}
syncLanguageLink();
addEventListener("hashchange",syncLanguageLink);
const projects = [
  [6,"SampleNav3D","Unity","C# · Pathfinding",2026],
  [7,"Devil Pact","s&box","C# · Game jam",2026],
  [8,"Sunbreeze","Unreal","C++ · Game jam",2025],
  [9,"Flow","Unity","C# · Game jam",2025],
  [0,"ExtractionZ","Unity","ECS · Netcode",2025],
  [10,"Cat Running","Unity","C# · Game jam",2025],
  [1,"Muscle Bird","Unity","C#",2024],
  [2,"The Fallen One","SFML","C++",2024],
  [3,"Vorace","SFML","C",2023],
  [4,"Quaterback","SFML","C++",2023],
  [5,"Grand Theft Moto","LÖVE","Lua",2022]
];
const featuredProjects = ["Devil Pact","SampleNav3D","ExtractionZ"].map(name =>
  projects.find(project => project[1] === name)
);
const facts = [
  [8,56,"Deux équipes de trois s’affrontent pour extraire la matière noire au milieu d’une horde de mutants.","Two teams of three race to extract dark matter while fighting off mutants."],
  [9,8,"Un jeu de trajectoires où des oiseaux surmusclés sèment le chaos.","Launch muscle-bound birds and leave a trail of destruction."],
  [10,56,"Un boss rush solo face à deux cavaliers de l’Apocalypse, Pandémie et Famine.","Face Pandemic and Famine in a solo boss rush."],
  [9,56,"Un pirate, un deck de sorts et un trésor à retrouver dans ce roguelike.","Build a deck of spells and reclaim your pirate treasure in this roguelike."],
  [10,8,"Un duel local qui mêle la stratégie des échecs au football américain.","A local duel combining chess tactics with American football."],
  [7,56,"Traverse la ville à moto pour récupérer ton diabolo volé.","Ride through the city to recover your stolen diabolo."],
  [1,en?"3 months":"3 mois","Mon projet de fin d’études explore la recherche de chemins dans un volume 3D sous Unity.","My graduation project explores pathfinding through 3D volumes in Unity."],
  [4,14,"Survis aux vagues de démons et passe un pacte avec la Mort pour revenir plus fort.","Survive waves of demons and bargain with Death to come back stronger."],
  [12,3,"Traverse un été brûlant et un hiver glacial pour réunir les saisons.","Cross a scorching summer and a frozen winter to reunite the seasons."],
  [11,2,"Protège la fontaine de Jouvence à travers trois époques.","Guard the Fountain of Youth across three timelines."],
  [7,3,"Incarne un chat et déloge les souris qui ont envahi le grenier.","Play as a cat and chase the mice out of the attic."]
];
function projectPath(name) {
  return (en ? "ENG/" : "") + name.toLowerCase().replaceAll(" ","")+".html";
}
const people = '<circle cx="9" cy="7" r="3"/><path d="M2 20v-2a7 6 0 0 1 14 0v2M16 4a3 3 0 0 1 0 6m2 3q4 1 4 7"/>';
const clock = '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>';
const glyph = shape => '<svg viewBox="0 0 24 24" aria-hidden="true">'+shape+'</svg>';
function card(i,name,tech,detail,year) {
  const [team,days,fr,eng]=facts[i];
  const duration = typeof days==="string" ? days : days%7 ?
    days+(en?" days":" jours") : days/7+(en?" weeks":" semaines");
  const tags=[tech,...detail.split(" · ")].map(t=>'<b>'+t+'</b>').join("");
  return `<div class="shot">
    <video muted playsinline loop preload="none" poster="${assetBase}${media[i][0]}" aria-hidden="true"></video>
    <time>${year}</time><div class="summary">${en?eng:fr}</div></div>
    <div class="info"><div class="title">${name}<span>↗</span></div>
    <div class="tags">${tags}</div>
    <div class="facts">${glyph(people)}${team===1?"Solo":team+(en?" people":" personnes")}${glyph(clock)}${duration}</div></div>`;
}
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icons[el.dataset.icon]);
const skillNames=["C++","C#","Lua","SQL","Unreal Engine\u00a05","Unity 6","SFML","LÖVE","SQLite","TortoiseSVN","Wwise","Tiled","s&box"];
const groups=[
  [en?"Languages":"Langages",[0,1,2,3]],
  [en?"Engines & frameworks":"Moteurs et frameworks",[5,4,12,6,7]],
  [en?"Tools":"Outils",[8,9,10,11]]
];
const skillLogo=id=>`<i aria-hidden="true" class="logo logo-${id}">${id===12?'<strong>s&</strong>':icons[id].replace('src="Asset/','src="'+assetBase+'Asset/')}</i>`;
get("tools").innerHTML=groups.map(([name,ids])=>
  `<div class="group"><h3>${name}</h3><div class="skills">${ids.map(id=>
    `<div>${skillLogo(id)}${skillNames[id]}</div>`).join("")}</div></div>`
).join("");

get("tools").querySelectorAll("img").forEach(img=>img.loading="eager");
const reel=get("reel"), play=get("play");
let current=0, autoplay=!reduced.matches, visible=true;
function controls(){
  play.textContent=reel.paused?"▶":"Ⅱ";
  play.title=reel.paused?(en?"Play":"Lire"):"Pause";
}
function playback(){
  if(visible && autoplay && !document.hidden) reel.play().catch(controls);
  else reel.pause();
  controls();
}
function selectClip(offset){
  current=(current+offset+featuredProjects.length)%featuredProjects.length;
  const [i,name]=featuredProjects[current];
  get("game").textContent=name+" ↗";
  get("game").href=projectPath(name);
  reel.poster=assetBase+media[i][0];
  reel.src=assetBase+media[i][1];
  playback();
}
get("prev").title=en?"Previous game":"Jeu précédent";
get("next").title=en?"Next game":"Jeu suivant";
get("prev").onclick=()=>selectClip(-1);
get("next").onclick=()=>selectClip(1);
play.onclick=()=>{autoplay=reel.paused;playback()};
reel.onplay=reel.onpause=controls;
reel.onended=()=>selectClip(1);
reel.ontimeupdate=()=>{
  if(!reel.paused && reel.currentTime>=10) selectClip(1);
};
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  playback();
}).observe(reel);
reel.preload="metadata";
reel.muted=true;

selectClip(0);

const filters = get("filters"), toggle = get("all"), cards = get("cards");
const previews=new IntersectionObserver(entries=>{
  for(const {target:video,isIntersecting} of entries){
    if(!video.isConnected) continue;
    video.inView=isIntersecting;
    updatePreview(video);
  }
});
function updatePreview(video){
  if(!video.inView || document.hidden || reduced.matches){
    video.pause();
    return;
  }
  if(!video.src) video.src=video.dataset.src;
  video.play().catch(()=>{});
}
function refreshVideos(){
  playback();
  cards.querySelectorAll("video[data-src]").forEach(updatePreview);
}
document.addEventListener("visibilitychange",refreshVideos);
reduced.addEventListener("change",()=>{
  autoplay=!reduced.matches;
  refreshVideos();
});
const every = en ? "All" : "Tous";
function show(engine = every) {
  const featured = filters.hidden;
  document.querySelector("#projects h2").textContent = featured ?
    (en ? "Featured projects" : "Projets phares") : (en ? "All projects" : "Tous les projets");
  toggle.textContent = featured ? (en ? "View all →" : "Tout voir →") : (en ? "← Selection" : "← Sélection");
  toggle.setAttribute("aria-expanded",!featured);
  for (const button of filters.children) button.setAttribute("aria-pressed",button.textContent === engine);
  previews.disconnect();
  cards.querySelectorAll("video").forEach(v=>v.pause());
  cards.replaceChildren();
  const list = featured ? featuredProjects : projects.filter(p=>engine === every || p[2] === engine);
  for (const [i,name,tech,detail,year] of list) {
    const link = document.createElement("a");
    link.className = "card";
    link.href = projectPath(name);
    link.innerHTML = card(i,name,tech,detail,year);
    const video = link.querySelector("video");
    cards.append(link);
    // Sunbreeze's local MP4 is incomplete. Keep its poster until it is replaced.
    if(i!==8){
      video.muted=true;
      video.dataset.src=assetBase+media[i][1];
      previews.observe(video);
    }
  }
}
for (const engine of new Set([every,...projects.map(p=>p[2])])) {
  const button = document.createElement("button");
  button.textContent = engine;
  button.onclick = () => show(engine);
  filters.append(button);
}
toggle.onclick = () => { filters.hidden = !filters.hidden; show(); };
show();
