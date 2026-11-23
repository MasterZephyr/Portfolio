const viewLinks = [...document.querySelectorAll("[data-view-target]")];
const views = [...document.querySelectorAll("[data-view]")];
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const projectButtons = [...document.querySelectorAll("[data-project-target]")];
const projectDetails = [...document.querySelectorAll("[data-project]")];
const skillPanels = [...document.querySelectorAll("[data-skill-audience]")];
const projectCount = document.querySelector("[data-project-count]");
const projectStage = document.querySelector(".project-stage");
const year = document.querySelector("[data-year]");

const knownViews = new Set(views.map((view) => view.dataset.view));
const knownProjects = new Set(projectDetails.map((project) => project.dataset.project));

function setActiveView(viewName, { updateHash = false, scroll = true } = {}) {
  if (!knownViews.has(viewName)) return;

  views.forEach((view) => {
    const isActive = view.dataset.view === viewName;
    view.dataset.active = String(isActive);
    view.setAttribute("aria-hidden", String(!isActive));
  });

  viewLinks.forEach((link) => {
    if (link.dataset.viewTarget === viewName) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  document.body.dataset.activeView = viewName;

  if (updateHash) history.pushState(null, "", `#${viewName}`);
  if (scroll) window.scrollTo({ top: 0, behavior: "auto" });
}

function setActiveProject(projectId, { updateHash = false, reveal = false } = {}) {
  if (!knownProjects.has(projectId)) return;

  const selectedButton = projectButtons.find((button) => button.dataset.projectTarget === projectId);
  if (selectedButton?.hidden) setPortfolioView("all");

  projectButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.projectTarget === projectId));
  });

  if (updateHash) history.pushState(null, "", `#${projectId}`);

  projectDetails.forEach((project) => {
    const isActive = project.dataset.project === projectId;
    project.classList.toggle("is-active", isActive);
    project.setAttribute("aria-hidden", String(!isActive));
  });

  selectedButton?.scrollIntoView({ block: "nearest", inline: "nearest" });
  if (updateHash) history.pushState(null, "", `#${projectId}`);

  if (reveal && window.matchMedia("(max-width: 700px)").matches) {
    projectStage?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function setPortfolioView(viewName) {
  let visibleProjects = 0;

  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === viewName));
  });

  projectButtons.forEach((button) => {
    const audiences = button.dataset.audience.split(" ");
    const shouldShow = viewName === "all" || audiences.includes(viewName);
    button.hidden = !shouldShow;
    if (shouldShow) visibleProjects += 1;
  });

  skillPanels.forEach((panel) => {
    panel.hidden = viewName !== "all" && panel.dataset.skillAudience !== viewName;
  });

  const selectedButton = projectButtons.find((button) => button.getAttribute("aria-pressed") === "true");
  if (!selectedButton || selectedButton.hidden) {
    const firstVisible = projectButtons.find((button) => !button.hidden);
    if (firstVisible) setActiveProject(firstVisible.dataset.projectTarget);
  }

  projectCount.textContent = String(visibleProjects);
  document.body.dataset.portfolioView = viewName;
}

function routeHash() {
  const target = window.location.hash.slice(1) || "overview";

  if (knownProjects.has(target)) {
    setActiveView("projects", { scroll: false });
    setActiveProject(target);
    window.scrollTo({ top: 0 });
    return;
  }

  if (target === "resumes") {
    setActiveView("overview", { scroll: false });
    requestAnimationFrame(() => document.querySelector("#resumes")?.scrollIntoView({ block: "center" }));
    return;
  }

  setActiveView(knownViews.has(target) ? target : "overview", { scroll: false });
  window.scrollTo({ top: 0 });
}

viewLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const hash = link.getAttribute("href");
    history.pushState(null, "", hash);
    routeHash();
  });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setPortfolioView(button.dataset.filter));
});

projectButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveProject(button.dataset.projectTarget, { updateHash: true, reveal: true });
  });
});

window.addEventListener("popstate", routeHash);

year.textContent = String(new Date().getFullYear());
setPortfolioView("all");
routeHash();
