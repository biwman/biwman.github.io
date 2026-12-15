"use strict";

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const config = window.OUR_WORLD;
const english = {
  title: "OUR WORLD — Turn-based historical strategy",
  description: "Lead one of nine civilizations from your first settlement to a mission to the Moon. Play OUR WORLD solo or online on Windows.",
  start: "Home", gallery: "Gallery", about: "About the game", eras: "Eras", download: "Download",
  genre: "Turn-based historical strategy", getGame: "Download game", explore: "About the game",
  movie: "Watch video", screens: "Screenshots", story: "History in your hands",
  lead: "Guide your civilization through nine eras, from your first settlement to a mission to the Moon.",
  summary: "OUR WORLD is a turn-based 4X strategy game. Choose one of nine civilizations and find a site for your first city. Play solo or invite friends to an online game for 2–7 players.",
  settle: "Build an empire",
  settleCopy: "As Egypt, make the most of fertile riverbanks. As the Inca, carve terraces into steep hillsides. Where you settle determines how you feed your people.",
  invent: "Chart a path of discovery",
  inventCopy: "Start with farming and mining. Centuries later, you can build an observatory and enlist Copernicus to advance a research project of your choice.",
  trade: "Trade or conquest?",
  tradeCopy: "Your factories need coal, but the nearest mine lies across the border. Will you negotiate a trade deal with your neighbor or try to take the deposit by force?",
  through: "Through the ages", getWindows: "Download for Windows", release: "Released",
  pending: "The public Windows build is coming soon.",
  unzip: "Extract the entire ZIP archive, then run", run: ".", top: "Back to top",
  skip: "Skip to content", nav: "Main", language: "Language", close: "Close",
  prev: "Previous screenshot", next: "Next screenshot", selectShot: "Select a screenshot",
  prevEra: "Previous era", nextEra: "Next era", selectEra: "Select an era",
  era: "Era", enlarge: "Enlarge"
};
const polish = {title: document.title, description: $('meta[name="description"]').content, era: "Epoka", enlarge: "Powiększ"};
for (const el of $$("[data-t]")) polish[el.dataset.t] = el.textContent;
for (const el of $$("[data-label]")) polish[el.dataset.label] = el.getAttribute("aria-label");

const shots = [
  ["sparta", "Sparta i Królewski Most", "Sparta and the Royal Bridge"],
  ["rome", "Rzymska piechota nad rzeką", "Roman infantry at the river"],
  ["greece", "Greckie miasta na północnym wybrzeżu", "Greek cities on the northern coast"],
  ["clash", "Starcie na skraju pustyni", "Skirmish at the edge of the desert"],
  ["athens", "Plan miasta Ateny", "Planning the city of Athens"],
  ["civilization", "Wybór cywilizacji", "Choosing a civilization"]
];
const eras = [
  ["neolithic", "Neolit", "Neolithic",
    "Załóż farmy na żyznych glebach i otwórz pierwsze kopalnie. Od tych zasobów zależy przyszłość Twojej osady.",
    "Establish farms on fertile soil and open your first mines. The future of your settlement depends on these resources."],
  ["ancient", "Starożytność", "Ancient",
    "Wznieś magazyny i gromadź nadwyżki z pól. Wytycz nowe szlaki handlowe, by produkty z Twoich miast dotarły do sąsiadów.",
    "Build warehouses for surplus grain. Open trade routes to carry goods from your cities to neighboring lands."],
  ["classical", "Epoka klasyczna", "Classical",
    "Poprowadź akwedukt do rosnącego miasta i zbuduj bibliotekę, by przyspieszyć kolejne odkrycia.",
    "Supply your growing city with fresh water by aqueduct and build a library to speed up research."],
  ["earlymedieval", "Wczesne średniowiecze", "Early Middle Ages",
    "Połącz brzegi rzeki mostem. Postaw przystań, by Twoi ludzie mogli szybciej podróżować drogą wodną.",
    "Span the river with a bridge. Build a harbor so your people can travel faster by water."],
  ["latemedieval", "Późne średniowiecze", "Late Middle Ages",
    "Rozwijaj rachunkowość kupiecką. Wyślij statki wzdłuż zbadanych wybrzeży, by połączyć przystanie szlakami handlowymi.",
    "Develop bookkeeping and send ships along charted coastlines to link your harbors with trade routes."],
  ["renaissance", "Renesans", "Renaissance",
    "Wyślij odkrywców za ocean. Dzięki postępom w optyce możesz też zbudować obserwatorium i skierować teleskopy ku gwiazdom.",
    "Send explorers across the ocean. Advances in optics let you build an observatory and turn your telescopes to the stars."],
  ["enlightenment", "Oświecenie", "Enlightenment",
    "Rozwijaj medycynę kliniczną i szukaj węgla głęboko pod ziemią. Stacje pomp zwiększą wydajność kopalń.",
    "Study clinical medicine and dig deep for coal. Pumping stations will help your mines produce more."],
  ["industrial", "Epoka przemysłowa", "Industrial Age",
    "Połącz dworce torami. Zarówno kolej, jak i fabryki potrzebują węgla. Jak podzielisz zapasy?",
    "Connect stations by rail. Your trains and factories both need coal. How will you divide your reserves?"],
  ["modern", "Epoka współczesna", "Modern Age",
    "Rozwiń elektronikę i astronautykę. Wyślij satelitę na orbitę, a potem przygotuj załogową wyprawę na Księżyc.",
    "Research electronics and spaceflight. Put a satellite in orbit, then prepare a crewed mission to the Moon."]
];

let language = "pl";
let words = polish;
let firstShot = 0;
let expanded = 0;
let eraIndex = 0;
const viewer = $("#viewer");
const wrapIndex = (index, entries) => (index + entries.length) % entries.length;
const localName = item => item[language === "pl" ? 1 : 2];
const fullPath = (index, small = false) => {
  const name = shots[index][0];
  const variant = name === "civilization" ? "-" + language : "";
  return "assets/screens/" + name + variant + (small ? "-small" : "") + ".webp";
};

function publicUrl(value, youtube = false) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return "";
    if (youtube && !/^(?:youtu\.be|(?:www\.|m\.|music\.)?youtube\.com)$/i.test(url.hostname)) return "";
    return url.href;
  } catch { return ""; }
}

const film = publicUrl(config.youtubeUrl, true);
if (film) {
  $("#movie").href = film;
  $("#movie").hidden = false;
  $("#explore").hidden = true;
}
const publicZip = publicUrl(config.downloadUrl);
const filePreview = location.protocol === "file:";
if (publicZip) {
  const zip = $("#zip");
  zip.href = publicZip;
  zip.download = "";
  zip.hidden = false;
  $("#pending").hidden = true;
  $(".instructions").hidden = false;
}

function makeButton(group, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.addEventListener("click", onClick);
  $(group).append(button);
  return button;
}
const thumbs = Array.from({length: 3}, (_, offset) => {
  const button = makeButton(".shots", () => {
    expanded = wrapIndex(firstShot + offset, shots);
    showFull();
    viewer.showModal();
  });
  button.className = "shot";
  button.innerHTML = '<span><img alt=""></span><svg aria-hidden="true"><use href="#i-expand"/></svg>';
  return button;
});
const dots = shots.map((_, i) => makeButton(".dots", () => moveGallery(i)));
function moveGallery(index) {
  firstShot = wrapIndex(index, shots);
  thumbs.forEach((button, offset) => {
    const i = wrapIndex(firstShot + offset, shots);
    const title = localName(shots[i]);
    button.setAttribute("aria-label", words.enlarge + " · " + title);
    button.querySelector("img").src = fullPath(i, true);
  });
  dots.forEach((dot, i) => {
    dot.setAttribute("aria-label", localName(shots[i]));
    dot.setAttribute("aria-pressed", i === firstShot);
  });
  $("#galleryStatus").textContent = localName(shots[firstShot]);
}
function showFull(delta = 0) {
  expanded = wrapIndex(expanded + delta, shots);
  $("#full").src = fullPath(expanded);
  $("#full").alt = $("#caption").textContent = localName(shots[expanded]);
  $("#position").textContent = (expanded + 1) + " / " + shots.length;
}
$(".close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", event => { if (event.target === viewer) viewer.close(); });

const eraButtons = eras.map(([id], index) => {
  if (index) $("#timeline").append(document.createElement("i"));
  const button = makeButton("#timeline", () => chooseEra(index));
  const icon = document.createElement("img");
  icon.src = "assets/eras/" + id + ".png";
  icon.alt = "";
  button.append(icon);
  return button;
});
function chooseEra(index) {
  eraIndex = wrapIndex(index, eras);
  const era = eras[eraIndex];
  $("#painting").src = "assets/eras/" + era[0] + ".webp";
  $("#eraCount").textContent = words.era + " 0" + (eraIndex + 1) + " / 09";
  $("#eraName").textContent = localName(era);
  $("#eraDescription").textContent = era[language === "pl" ? 3 : 4];
  eraButtons.forEach((button, i) => {
    button.title = localName(eras[i]);
    button.setAttribute("aria-label", button.title);
    button.setAttribute("aria-pressed", i === eraIndex);
  });
}
function bindNavigation(root, move) {
  root.querySelector(".prev").addEventListener("click", () => move(-1));
  root.querySelector(".next").addEventListener("click", () => move(1));
  root.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
    if (event.target.closest("#timeline")) eraButtons[eraIndex].focus({preventScroll:true});
    if (event.target.closest(".dots")) dots[firstShot].focus({preventScroll:true});
  });
  let origin;
  root.addEventListener("touchstart", event => {
    origin = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  root.addEventListener("touchend", event => {
    if (!origin || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - origin.clientX;
    const dy = event.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.7)) move(dx > 0 ? -1 : 1);
    origin = null;
  }, {passive:true});
}
bindNavigation($("#gallery"), delta => moveGallery(firstShot + delta));
bindNavigation(viewer, showFull);
bindNavigation($("#eras"), delta => chooseEra(eraIndex + delta));

function setLanguage(lang) {
  language = lang;
  words = lang === "en" ? english : polish;
  document.documentElement.lang = lang;
  document.title = words.title;
  $('meta[name="description"]').content = words.description;
  for (const el of $$("[data-t]")) el.textContent = words[el.dataset.t];
  for (const el of $$("[data-label]")) el.setAttribute("aria-label", words[el.dataset.label]);
  for (const el of $$("[data-lang]")) el.setAttribute("aria-pressed", el.dataset.lang === lang);
  const locale = lang === "pl" ? "pl-PL" : "en-GB";
  const size = (config.bytes / 1e9).toLocaleString(locale, {minimumFractionDigits:2, maximumFractionDigits:2});
  for (const el of $$("[data-size]")) el.textContent = size + " GB";
  $("time").dateTime = config.versionDate;
  $("time").textContent = new Date(config.versionDate + "T12:00:00Z").toLocaleDateString(locale, {dateStyle:"long", timeZone:"UTC"});
  moveGallery(firstShot);
  chooseEra(eraIndex);
}
const isLanguage = lang => lang === "en" || lang === "pl";
const queryLanguage = new URL(location.href).searchParams.get("lang");
let savedLanguage;
try { savedLanguage = localStorage.getItem("our-world-language"); } catch {}
const browserLanguage = navigator.language.startsWith("pl") || filePreview ? "pl" : "en";
setLanguage(isLanguage(queryLanguage) ? queryLanguage : isLanguage(savedLanguage) ? savedLanguage : browserLanguage);
for (const button of $$("[data-lang]")) {
  button.addEventListener("click", () => {
    const lang = button.dataset.lang;
    setLanguage(lang);
    try { localStorage.setItem("our-world-language", lang); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    try { history.replaceState(null, "", url); } catch {}
  });
}

const nav = $("nav");
const menuButton = $("#menu");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", open);
  $("#menu use").setAttribute("href", open ? "#i-close" : "#i-menu");
}
menuButton.addEventListener("click", () => {
  const opening = !nav.classList.contains("open");
  toggleMenu(opening);
  if (opening) nav.querySelector("a").focus({preventScroll:true});
});
document.addEventListener("click", event => {
  if (!menuButton.contains(event.target) && nav.classList.contains("open")) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menuButton.focus();
  }
});
document.addEventListener("focusin", event => {
  if (!event.target.closest("header") && nav.classList.contains("open")) toggleMenu(false);
});
const navLinks = $$("nav a");
const sections = navLinks.map(link => $(link.hash));
let currentSection = -1;
function markCurrent() {
  const end = document.querySelector("footer").getBoundingClientRect().bottom <= innerHeight + 10;
  const line = $("header").offsetHeight + Math.min(innerHeight * .3, 215);
  let index = 0;
  sections.forEach((section, i) => { if (section.getBoundingClientRect().top <= line || end) index = i; });
  if (index === currentSection) return;
  currentSection = index;
  for (const link of navLinks) link.removeAttribute("aria-current");
  navLinks[index].setAttribute("aria-current", "location");
}
window.addEventListener("scroll", markCurrent, {passive:true});
window.addEventListener("resize", markCurrent);
window.addEventListener("load", markCurrent);
markCurrent();
