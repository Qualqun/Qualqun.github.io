const en = document.documentElement.lang === "en";
const t = (fr, english) => en ? english : fr;

const byId = id => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const language = document.getElementById("lang");
function syncLanguageLink(){
  language.hash = location.hash;
}
syncLanguageLink();
addEventListener("hashchange",syncLanguageLink);
if(byId("git")) byId("git").innerHTML = icons[12];
const visibleVideos = new Set();
const paused = new WeakSet();
function playback(video) {
  if (document.hidden || !visibleVideos.has(video) || paused.has(video)) {
    video.pause();
  } else if (!reduced.matches) {
    video.play().catch(() => {}); // Controls remain available if autoplay is blocked.
  }
}
const observer = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!target.isConnected) continue;
    if (isIntersecting) visibleVideos.add(target);
    else visibleVideos.delete(target);
    playback(target);
  }
}, {threshold:0.1});
function observe(video) {
  video.muted = true;
  video.onplay = () => paused.delete(video);
  video.onpause = () => {
    if (!document.hidden && visibleVideos.has(video)) paused.add(video);
  };
  observer.observe(video);
}
document.addEventListener("visibilitychange", () => visibleVideos.forEach(playback));
reduced.addEventListener("change", () => visibleVideos.forEach(v => {
  if (reduced.matches) v.pause();
  else playback(v);
}));
const hero = byId("reel");
const play = byId("play");
function syncButton(){
  play.textContent = hero.paused ? "▶" : "Ⅱ";
  play.ariaLabel = hero.paused ? t("Lire l’extrait","Play preview") : "Pause";
}
play.onclick = () => hero.paused ? hero.play().catch(syncButton) : hero.pause();
hero.addEventListener("play",syncButton);
hero.addEventListener("pause",syncButton);
syncButton();
if(hero.hasAttribute("src")) observe(hero);
else play.hidden = true;
