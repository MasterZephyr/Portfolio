import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("/home/dami/.npm-global/lib/node_modules/openclaw/node_modules/playwright-core");

const baseUrl = process.env.PORTFOLIO_BASE_URL ?? "http://127.0.0.1:4173";
const root = resolve(import.meta.dirname, "..");
const qaDir = process.env.PORTFOLIO_QA_DIR ? resolve(process.env.PORTFOLIO_QA_DIR) : resolve(root, "qa");
const executablePath = "/home/dami/.cache/ms-playwright/chromium-1223/chrome-linux64/chrome";
const failures = [];
const results = [];

const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const browser = await chromium.launch({ executablePath, headless: true });
await mkdir(qaDir, { recursive: true });

try {
  for (const viewport of [
    { name: "desktop", width: 1440, height: 1000 },
    { name: "tablet", width: 820, height: 1180 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      colorScheme: "dark",
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];

    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));

    const response = await page.goto(baseUrl, { waitUntil: "networkidle" });
    assert(response?.ok(), `${viewport.name}: home page did not return 2xx`);
    assert((await page.title()).includes("Damilola Durodola"), `${viewport.name}: page title missing owner name`);
    assert(await page.locator('[data-view="overview"]:visible').count() === 1, `${viewport.name}: overview is not the initial view`);
    assert(await page.locator('.app-view:visible').count() === 1, `${viewport.name}: more than one app view is visible initially`);

    await page.screenshot({ path: resolve(qaDir, `${viewport.name}-overview.png`), fullPage: true });

    await page.keyboard.press("Tab");
    assert(await page.locator(".skip-link").evaluate((element) => element === document.activeElement), `${viewport.name}: skip link is not the first keyboard target`);
    assert(await page.locator(".skip-link").isVisible(), `${viewport.name}: focused skip link is not visible`);
    await page.keyboard.press("Enter");
    assert(page.url().endsWith("#main-content"), `${viewport.name}: skip link did not reach main content`);
    await page.locator(".skip-link").evaluate((element) => { element.style.display = "none"; });

    const desktopNavVisible = await page.locator(".desktop-nav").isVisible();
    const bottomNavVisible = await page.locator(".bottom-nav").isVisible();
    if (viewport.name === "mobile") {
      assert(!desktopNavVisible && bottomNavVisible, "mobile: expected bottom navigation only");
    } else {
      assert(desktopNavVisible && !bottomNavVisible, `${viewport.name}: expected desktop navigation only`);
    }

    const navSelector = viewport.name === "mobile" ? ".bottom-nav" : ".desktop-nav";

    await page.locator(`${navSelector} [data-view-target="projects"]`).click();
    assert(await page.locator('[data-view="projects"]:visible').count() === 1, `${viewport.name}: Projects view did not activate`);
    assert(await page.locator('.app-view:visible').count() === 1, `${viewport.name}: view switching left multiple views visible`);

    const initialProjects = await page.locator("[data-project-target]:visible").count();
    const visibleDetails = await page.locator("[data-project]:visible").count();
    assert(initialProjects === 7, `${viewport.name}: All filter should show 7 project selectors, found ${initialProjects}`);
    assert(visibleDetails === 1, `${viewport.name}: project explorer should show one detail, found ${visibleDetails}`);

    const expectedProjectLinks = {
      vesper: ["https://github.com/MasterZephyr/vesper-ai-operations"],
      "go-back-n-over-udp": [
        "https://github.com/MasterZephyr/go-back-n-over-udp",
        "mailto:ddurodola9@gmail.com?subject=Go-Back-N%20Reviewer%20Access",
      ],
      "operating-systems-utilities-and-simulators": ["https://github.com/MasterZephyr/operating-systems-utilities"],
      "stockmate-inventory-tracker": [],
      "questmap-pro": ["https://github.com/MasterZephyr/questmap-pro", "https://questmap-pro.vercel.app/"],
      "network-security-lab-portfolio": ["https://github.com/MasterZephyr/network-security-lab-portfolio"],
    };

    for (const [project, urls] of Object.entries(expectedProjectLinks)) {
      await page.locator(`[data-project-target="${project}"]`).click();
      const projectLinks = page.locator(`[data-project="${project}"] .project-links a`);
      const links = await projectLinks.evaluateAll((elements) =>
        elements.map((element) => element.href),
      );
      assert(JSON.stringify(links) === JSON.stringify(urls), `${viewport.name}: project links do not match for ${project}`);
      for (let index = 0; index < (await projectLinks.count()); index += 1) {
        await projectLinks.nth(index).click({ trial: true });
      }
    }

    await page.locator('[data-project-target="go-back-n-over-udp"]').click();
    const reviewerPath = page.locator('[data-project="go-back-n-over-udp"] .reviewer-path');
    assert(!(await reviewerPath.evaluate((element) => element.open)), `${viewport.name}: reviewer path should start collapsed`);
    await reviewerPath.locator("summary").click();
    assert(await reviewerPath.evaluate((element) => element.open), `${viewport.name}: reviewer path did not expand`);
    assert(await reviewerPath.locator("li").count() === 3, `${viewport.name}: reviewer path should contain three run steps`);

    await page.locator('[data-project-target="stockmate-inventory-tracker"]').click();
    const stockMateContribution = page.locator('[data-project="stockmate-inventory-tracker"] .reviewer-path');
    assert(!(await stockMateContribution.evaluate((element) => element.open)), `${viewport.name}: StockMate contribution details should start collapsed`);
    await stockMateContribution.locator("summary").click();
    assert(await stockMateContribution.evaluate((element) => element.open), `${viewport.name}: StockMate contribution details did not expand`);
    assert(await stockMateContribution.locator("li").count() === 3, `${viewport.name}: StockMate contribution details should contain three items`);
    await page.evaluate(() => document.activeElement?.blur());
    await page.screenshot({ path: resolve(qaDir, `${viewport.name}-stockmate.png`), fullPage: true });

    await page.locator('[data-project-target="no-proximity"]').click();
    assert(await page.locator('[data-project="no-proximity"] .project-links').count() === 0, `${viewport.name}: No Proximity should not expose a hosted link`);

    await page.locator('[data-filter="swe"]').click();
    const sweProjects = await page.locator("[data-project-target]:visible").count();
    assert(sweProjects === 5, `${viewport.name}: SWE filter should show 5 projects, found ${sweProjects}`);

    await page.locator('[data-filter="it"]').click();
    const itProjects = await page.locator("[data-project-target]:visible").count();
    assert(itProjects === 4, `${viewport.name}: IT filter should show 4 projects, found ${itProjects}`);

    await page.locator('[data-project-target="network-security-lab-portfolio"]').click();
    assert(page.url().endsWith("#network-security-lab-portfolio"), `${viewport.name}: selected project did not update the deep link`);
    assert(await page.locator('[data-project="network-security-lab-portfolio"]:visible').count() === 1, `${viewport.name}: selected project detail did not activate`);
    await page.evaluate(() => document.activeElement?.blur());
    await page.screenshot({ path: resolve(qaDir, `${viewport.name}-projects.png`), fullPage: true });

    await page.locator('[data-filter="all"]').click();
    await page.locator(`${navSelector} [data-view-target="skills"]`).click();
    assert(await page.locator('[data-view="skills"]:visible').count() === 1, `${viewport.name}: Skills view did not activate`);
    assert(await page.locator('[data-skill-audience]:visible').count() === 2, `${viewport.name}: All view should expose both skill panels`);
    await page.screenshot({ path: resolve(qaDir, `${viewport.name}-skills.png`), fullPage: true });

    for (const audience of ["swe", "it"]) {
      await page.locator(`${navSelector} [data-view-target="projects"]`).click();
      await page.locator(`[data-filter="${audience}"]`).click();
      await page.locator(`${navSelector} [data-view-target="skills"]`).click();
      assert(await page.locator('[data-skill-audience]:visible').count() === 1, `${viewport.name}: ${audience.toUpperCase()} view should expose one skill panel`);

      const filteredSkillWidths = await page.evaluate(() => {
        const grid = document.querySelector(".skills-grid")?.getBoundingClientRect();
        const panel = document.querySelector("[data-skill-audience]:not([hidden])")?.getBoundingClientRect();
        return { grid: grid?.width ?? 0, panel: panel?.width ?? 0 };
      });
      assert(
        filteredSkillWidths.panel >= filteredSkillWidths.grid - 2,
        `${viewport.name}: ${audience.toUpperCase()} skill panel left an empty grid column`,
      );
    }

    await page.locator(`${navSelector} [data-view-target="projects"]`).click();
    await page.locator('[data-filter="all"]').click();

    await page.locator(`${navSelector} [data-view-target="contact"]`).click();
    assert(await page.locator('[data-view="contact"]:visible').count() === 1, `${viewport.name}: Contact view did not activate`);
    await page.waitForTimeout(50);
    await page.screenshot({ path: resolve(qaDir, `${viewport.name}-contact.png`), fullPage: true });

    await page.goto(`${baseUrl}/#stockmate-inventory-tracker`, { waitUntil: "networkidle" });
    assert(await page.locator('[data-view="projects"]:visible').count() === 1, `${viewport.name}: project deep link did not open Projects view`);
    assert(await page.locator('[data-project="stockmate-inventory-tracker"]:visible').count() === 1, `${viewport.name}: project deep link did not select StockMate`);

    await page.goto(`${baseUrl}/#overview`, { waitUntil: "networkidle" });

    const layout = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      activeViewHeight: document.querySelector('.app-view[data-active="true"]')?.getBoundingClientRect().height ?? 0,
      resumeButtons: [...document.querySelectorAll("#resumes .button")].map((element) => {
        const rect = element.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }),
      visibleNavTargets: [...document.querySelectorAll(".bottom-nav a")].filter((element) => element.getClientRects().length > 0).map((element) => element.getBoundingClientRect().height),
    }));

    assert(layout.documentWidth <= layout.viewportWidth, `${viewport.name}: horizontal overflow detected`);
    if (viewport.name === "mobile") {
      assert(layout.resumeButtons.every((button) => button.height >= 44), "mobile: résumé touch target below 44px");
      assert(layout.visibleNavTargets.every((height) => height >= 44), "mobile: bottom navigation target below 44px");
    }

    const resumes = [
      { label: /^Software Engineering résumé/, filename: "Damilola-Durodola-Software-Engineering-Resume.pdf" },
      { label: /^IT\b/, filename: "Damilola-Durodola-IT-Resume.pdf" },
    ];
    for (const { filename } of resumes) {
      const path = `/assets/resumes/${filename}`;
      const assetResponse = await context.request.get(`${baseUrl}${path}`);
      assert(assetResponse.ok(), `${viewport.name}: résumé endpoint failed: ${path}`);
      assert(assetResponse.headers()["content-type"] === "application/pdf", `${viewport.name}: résumé content type is not PDF: ${path}`);
    }

    for (const view of ["overview", "contact"]) {
      await page.locator(`${navSelector} [data-view-target="${view}"]`).click();
      for (const { label, filename } of resumes) {
        const link = page.locator(`[data-view="${view}"]`).getByRole("link", { name: label });
        const description = `${viewport.name} ${view}: ${filename}`;
        const linkCount = await link.count();
        assert(linkCount === 1, `${description} should have one download button`);
        if (linkCount !== 1) continue;

        const href = `./assets/resumes/${filename}`;
        const hasExpectedPath = await link.getAttribute("href") === href;
        const hasDownloadAttribute = await link.getAttribute("download") !== null;
        assert(hasExpectedPath, `${description} has the wrong download path`);
        assert(hasDownloadAttribute, `${description} is missing the download attribute`);
        if (!hasExpectedPath || !hasDownloadAttribute) continue;

        const [download] = await Promise.all([page.waitForEvent("download", { timeout: 10_000 }), link.click()]);
        assert(download.suggestedFilename() === filename, `${description} downloaded the wrong filename`);
        assert(await download.failure() === null, `${description} failed to download`);
      }
    }

    assert(consoleErrors.length === 0, `${viewport.name}: console errors: ${consoleErrors.join(" | ")}`);
    assert(pageErrors.length === 0, `${viewport.name}: page errors: ${pageErrors.join(" | ")}`);

    results.push({
      viewport,
      projects: { all: initialProjects, swe: sweProjects, it: itProjects },
      layout,
      consoleErrors,
      pageErrors,
    });

    await context.close();
  }
} finally {
  await browser.close();
}

await writeFile(
  resolve(qaDir, "browser-qa.json"),
  `${JSON.stringify({ checkedAt: new Date().toISOString(), baseUrl, results, failures }, null, 2)}\n`,
);

if (failures.length > 0) {
  console.error(`Browser QA failed:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}

console.log("Browser QA passed: compact view shell, StockMate contribution details, verified project links, project explorer, 7/5/4 filters, full-width filtered skill panels, deep links, all four résumé download buttons, mobile bottom navigation, touch targets, and no runtime errors.");
