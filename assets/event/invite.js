/* ==========================================================================
   Taste of Recovery 2027 — chef invitation (chef-invitation.html)
   --------------------------------------------------------------------------
   Personalise a link with ?to=Maria Delgado&program=Hope House and the
   envelope, greeting and trophy plate use that chef's name and program.
   The 3D trophy is the guest app's viewer; it follows whichever trophy box
   is on screen.
   ========================================================================== */

import { mountTrophy, engrave } from "../../torapp/js/trophy.js";

const $ = (s) => document.querySelector(s);
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Who it's for ------------------------------------------------------------- */
const params = new URLSearchParams(location.search);
const clean = (v, max) => String(v || "").replace(/\s+/g, " ").trim().slice(0, max);
const to = clean(params.get("to"), 40);
const program = clean(params.get("program"), 40);
const chefName = to ? (/^chef\b/i.test(to) ? to : "Chef " + to) : "";

if (chefName) {
  $("#env-name").textContent = chefName;
  $("#hero-name").textContent = chefName;
  $("#letter-name").textContent = chefName;
  document.title = `${chefName}, you're invited | Taste of Recovery 2027`;
}
$("#eng-name").value = chefName;
$("#eng-program").value = program;

/* The envelope --------------------------------------------------------------- */
const screen = $("#envelope-screen");
document.body.classList.add("sealed");
let opened = false;

function burst() {
  const box = $("#sparks");
  const n = reduced ? 0 : 48;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i");
    if (i % 4 === 0) s.className = "star";
    const a = Math.random() * Math.PI * 2;
    const d = 120 + Math.random() * Math.min(window.innerWidth, 640) * 0.55;
    s.style.setProperty("--x", `${Math.cos(a) * d}px`);
    s.style.setProperty("--y", `${Math.sin(a) * d - 40}px`);
    s.style.setProperty("--r", `${Math.random() * 540 - 270}deg`);
    s.style.animationDelay = `${Math.random() * 0.25}s`;
    box.appendChild(s);
  }
  setTimeout(() => { box.innerHTML = ""; }, 2000);
}

function openEnvelope() {
  if (opened) return;
  opened = true;
  $("#envelope").classList.add("is-open");
  burst();
  setTimeout(() => {
    screen.classList.add("is-gone");
    document.body.classList.remove("sealed");
    revealVisible();
    $("#main").focus?.({ preventScroll: true });
  }, reduced ? 200 : 1900);
}
$("#env-open").addEventListener("click", openEnvelope);
$("#envelope").addEventListener("click", openEnvelope);
document.addEventListener("keydown", (e) => { if (!opened && (e.key === "Enter" || e.key === " " || e.key === "Escape")) { e.preventDefault(); openEnvelope(); } });
$("#env-open").focus({ preventScroll: true });

/* Countdown ------------------------------------------------------------------ */
const galaAt = Date.parse("2027-06-17T18:00:00-06:00");
function tick() {
  let s = Math.max(0, Math.floor((galaAt - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  $("#countdown").innerHTML = [[d, "Days"], [h, "Hours"], [m, "Min"], [s, "Sec"]]
    .map(([v, l]) => `<div><b>${String(v).padStart(l === "Days" ? 1 : 2, "0")}</b><small>${l}</small></div>`).join("");
}
tick();
setInterval(tick, 1000);

/* The trophy follows whichever box is on screen ------------------------------- */
const boxes = [$("#trophy"), $("#trophy-engrave")];
mountTrophy(boxes[0]);
let current = boxes[0];
const trophyIO = new IntersectionObserver((entries) => {
  const best = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (best && best.target !== current) { current = best.target; mountTrophy(current); }
}, { threshold: [0.35, 0.6] });
boxes.forEach((b) => trophyIO.observe(b));

/* Engrave your name ------------------------------------------------------------ */
const plateText = () => [
  clean($("#eng-name").value, 28) || "YOUR NAME HERE",
  clean($("#eng-program").value, 28),
];
$("#engrave-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (current !== boxes[1]) { current = boxes[1]; mountTrophy(current); }
  const [n, p] = plateText();
  engrave(n, true, p);
  document.activeElement.blur();
  if (window.innerWidth < 860) boxes[1].scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
});

/* Draw a course ------------------------------------------------------------------ */
const COURSES = ["Amuse-bouche", "Crudo", "Soup", "Salad", "Pasta", "Vegetable", "Fish", "Intermezzo", "Main", "Dessert"];
const win = $(".draw-window");
const btn = $("#draw-btn");
btn.addEventListener("click", () => {
  if (btn.disabled) return;
  btn.disabled = true;
  win.classList.remove("is-landed");
  win.classList.add("is-spinning");
  const final = Math.floor(Math.random() * COURSES.length);
  const show = (i) => {
    $("#draw-n").textContent = "Course " + String(i + 1).padStart(2, "0");
    $("#draw-course").textContent = COURSES[i];
  };
  let i = Math.floor(Math.random() * COURSES.length);
  let delay = 45;
  const steps = reduced ? 0 : 22 + ((final - i + COURSES.length) % COURSES.length);
  let n = 0;
  const step = () => {
    if (n >= steps) {
      show(final);
      win.classList.remove("is-spinning");
      void win.offsetWidth;
      win.classList.add("is-landed");
      btn.textContent = "Draw again";
      btn.disabled = false;
      return;
    }
    i = (i + 1) % COURSES.length;
    show(i);
    n++;
    delay *= n > steps - 8 ? 1.32 : 1.03;
    setTimeout(step, delay);
  };
  step();
});

/* Reveal on scroll ------------------------------------------------------------------ */
const reveals = [...document.querySelectorAll(".reveal")];
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
}, { threshold: 0.15 });
function revealVisible() { reveals.forEach((el) => io.observe(el)); }
