// Mobile menu
const menu = document.querySelector(".menu");
const nav = document.querySelector("#nav");
const setMenu = open => {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "Close" : "Menu";
};
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => e.target.closest("a") && setMenu(false));
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); }
});

// NAJDA journey: the ambulance moves from step to step
const journey = document.querySelector(".journey");
const steps = [...journey.querySelectorAll("li")];
const van = journey.querySelector(".van");
const fill = journey.querySelector(".track i");
const narrow = matchMedia("(max-width: 860px)");
let step = 0, timer = null, chosen = false;

function show(i) {
  step = i;
  const box = journey.getBoundingClientRect();
  const li = steps[i].getBoundingClientRect();
  const track = fill.parentElement.getBoundingClientRect();
  steps.forEach((s, k) => { s.classList.toggle("on", k <= i); s.classList.toggle("now", k === i); });
  if (narrow.matches) {
    van.style.transform = `translate(${li.left - box.left}px, ${li.top - box.top - 16}px)`;
    fill.style.transform = `scaleY(${Math.min(1, Math.max(0, (li.top + 14 - track.top) / track.height))})`;
  } else {
    van.style.transform = `translate(${li.left - box.left - 8}px, 44px)`;
    fill.style.transform = `scaleX(${(li.left - track.left) / track.width})`;
  }
}
const stop = () => { clearInterval(timer); timer = null; };
const play = () => { if (!timer && !chosen) timer = setInterval(() => show((step + 1) % steps.length), 3200); };
steps.forEach((s, i) => s.querySelector("button").addEventListener("click", () => { chosen = true; stop(); show(i); }));
new IntersectionObserver(([e]) => e.isIntersecting ? play() : stop(), { threshold: 0.2 }).observe(journey);
new ResizeObserver(() => show(step)).observe(journey);

// Certificates open in a viewer; without JavaScript they open as plain images
const viewer = document.querySelector(".viewer");
document.querySelectorAll(".certs a").forEach(a => a.addEventListener("click", e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const image = viewer.querySelector("img");
  image.src = a.href;
  image.alt = a.querySelector("img").alt;
  viewer.showModal();
}));
viewer.addEventListener("click", e => { if (e.target === viewer || e.target.closest("button")) viewer.close(); });

// Project videos play here; without JavaScript each link opens its own page
const player = document.querySelector(".player");
const film = player.querySelector("video");
document.querySelectorAll("[data-video]").forEach(a => a.addEventListener("click", e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (film.getAttribute("src") !== a.dataset.video) {
    film.poster = a.dataset.poster || a.getAttribute("href") + "poster.jpg";
    film.src = a.dataset.video;
    player.classList.toggle("flat", "flat" in a.dataset);
    player.classList.toggle("tall", "tall" in a.dataset);
  }
  player.showModal();
  film.play().catch(() => {});
}));
player.addEventListener("close", () => film.pause());
player.addEventListener("click", e => { if (e.target === player || e.target.closest("button")) player.close(); });
