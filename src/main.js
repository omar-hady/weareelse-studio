import { checkSample } from "./data.js";
import { parseHash } from "./route.js";
import { render } from "./views.js";

const root = document.querySelector("#app");

function draw() {
  const problems = checkSample();
  if (problems.length) {
    root.innerHTML = `<main class="door"><h1>Sample data failed its own check</h1><pre>${problems.join("\n")}</pre></main>`;
    return;
  }
  document.body.classList.remove("nav-open");
  const route = parseHash(location.hash);
  root.innerHTML = render(route);
  const dialog = document.querySelector("[role='dialog']");
  const focus = dialog?.querySelector("a, button");
  if (focus) focus.focus();
}

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || form.id !== "door-form") return;
  event.preventDefault();
  form.reset();
  location.hash = "#/now";
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (target.closest("[data-menu]")) {
    document.body.classList.toggle("nav-open");
    return;
  }
  if (target.closest("[data-close-menu], .nav-link")) {
    document.body.classList.remove("nav-open");
  }
});

document.addEventListener("click", (event) => {
  const backdrop = event.target;
  if (backdrop instanceof Element && backdrop.classList.contains("backdrop")) {
    const close = backdrop.querySelector("a.pill");
    if (close instanceof HTMLAnchorElement) close.click();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const close = document.querySelector("[role='dialog'] a.pill");
  if (close instanceof HTMLAnchorElement) {
    event.preventDefault();
    close.click();
  }
});

window.addEventListener("hashchange", draw);
if (!location.hash) location.hash = "#/door";
draw();
