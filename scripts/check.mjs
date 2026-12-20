import { readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (path) => readFile(resolve(root, path), "utf8");

const html = await read("index.html");
const css = await read("styles.css");
const script = await read("script.js");

const failures = [];
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const requiredProjectIds = [
  "vesper",
  "go-back-n-over-udp",
  "operating-systems-utilities-and-simulators",
  "stockmate-inventory-tracker",
  "questmap-pro",
  "no-proximity",
  "network-security-lab-portfolio",
];

for (const id of requiredProjectIds) {
  assert(html.includes(`id="${id}"`), `Missing project anchor: ${id}`);
}

assert((html.match(/<article class="project-detail[^"]*" data-project=/g) ?? []).length === 7, "Expected exactly seven project details");
assert((html.match(/data-project-target=/g) ?? []).length === 7, "Expected exactly seven project selectors");
for (const view of ["overview", "projects", "skills", "contact"]) {
  assert(html.includes(`data-view="${view}"`), `Missing app view: ${view}`);
  assert(html.includes(`data-view-target="${view}"`), `Missing navigation target: ${view}`);
}
assert(html.includes('data-filter="all"'), "Missing All filter");
assert(html.includes('data-filter="swe"'), "Missing Software Engineering filter");
assert(html.includes('data-filter="it"'), "Missing IT filter");
assert(html.includes("CompTIA Security+"), "Missing Security+ certification");
assert(html.includes("In progress"), "Security+ must remain in progress");
assert(html.includes("University of Manitoba"), "Missing education content");
assert(html.includes('href="#main-content"'), "Missing skip link");
assert(html.includes("aria-live=\"polite\""), "Missing filter status live region");
assert(html.includes('class="bottom-nav"'), "Missing mobile bottom navigation");
assert(css.includes("min-height: 44px"), "Expected 44px touch target rule");
assert(css.includes("prefers-reduced-motion"), "Missing reduced-motion support");
assert(script.includes('setPortfolioView("all")'), "Missing default All view");
assert(script.includes("routeHash()"), "Missing deep-link routing");
assert(html.includes("Verified runnable"), "Missing Go-Back-N verification state");
assert(html.includes("View case study"), "Missing evidence-only Go-Back-N case-study action");
assert(html.includes("Request source access"), "Missing private reviewer access action");
assert(html.includes("How authorized reviewers run it"), "Missing Go-Back-N reviewer path");
assert(html.includes("Team coursework · my scope"), "Missing StockMate team attribution");
assert(html.includes("What I implemented"), "Missing StockMate contribution disclosure");
assert(html.includes("219 + 20"), "Missing StockMate regression evidence");

const expectedProjectLinks = [
  "https://github.com/MasterZephyr/vesper-ai-operations",
  "https://github.com/MasterZephyr/questmap-pro",
  "https://questmap-pro.vercel.app",
  "https://github.com/MasterZephyr/go-back-n-over-udp",
  "https://github.com/MasterZephyr/operating-systems-utilities",
  "https://github.com/MasterZephyr/network-security-lab-portfolio",
];

for (const url of expectedProjectLinks) {
  assert(html.includes(`href="${url}"`), `Missing verified project link: ${url}`);
}

assert(!html.includes("Currently at brief and PRD/TRD stage"), "Unsupported No Proximity stage claim remains");
assert(html.includes("No supporting PRD, prototype, or source was recovered"), "Missing honest No Proximity hosting status");

for (const excluded of ["Hierarchical 3D Robot Renderer", "Muse", "invented users", "student ID"]) {
  assert(!html.toLowerCase().includes(excluded.toLowerCase()), `Excluded wording found: ${excluded}`);
}

for (const resume of [
  "assets/resumes/Damilola-Durodola-Software-Engineering-Resume.pdf",
  "assets/resumes/Damilola-Durodola-IT-Resume.pdf",
]) {
  const path = resolve(root, resume);
  const metadata = await stat(path);
  const signature = await readFile(path).then((buffer) => buffer.subarray(0, 4).toString("ascii"));
  assert(metadata.size > 10_000, `Resume appears too small: ${resume}`);
  assert(signature === "%PDF", `Resume is not a PDF: ${resume}`);
  const downloadLinks = html.split(`href="./${resume}" download`).length - 1;
  assert(downloadLinks === 2, `Expected two download links for ${resume}, found ${downloadLinks}`);
}

if (failures.length > 0) {
  console.error("Portfolio checks failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log("Portfolio checks passed: 7 projects, StockMate contribution evidence, verified project actions, 3 filters, 4 résumé download links, accessibility guards, and content exclusions.");
