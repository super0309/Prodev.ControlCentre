const { chromium } = require("playwright-core");
// Needs: nginx DEV (local/nginx.ps1 start) + npm run start:fixture. Browser: CHROME_BIN or local Chrome/Edge.
const OUT = process.env.SHOTS_DIR || "";
const BASE = process.env.SHELL_URL || "http://localhost:8080";
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name} ${extra}`);

async function tiles(page) {
  await page.waitForFunction(() => !document.querySelector('[data-state="checking"]'), null, { timeout: 8000 });
  return page.$$eval("[data-tile]", (els) => els.map((e) => e.dataset.tile + ":" + e.dataset.state));
}
async function signIn(page, option, real = false) {
  await page.goto(BASE + "/");
  await page.waitForURL("**/dang-nhap");
  const box = page.locator('[data-test="real-api"]');
  if ((await box.isChecked()) !== real) await box.click();
  await page.click(`[data-option="${option}"]`);
  await page.waitForURL(BASE + "/");
}
async function signOut(page) {
  await page.click('[data-test="logout"]');
  await page.waitForURL("**/dang-nhap");
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => require("fs").existsSync(p)) });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } }); // one context: tabs share storage
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto(BASE + "/");
  check("unauthenticated / goes to /dang-nhap", await page.waitForURL("**/dang-nhap", { timeout: 5000 }).then(() => true, () => false), page.url());
  if (OUT) await page.screenshot({ path: OUT + "/01-login.png", fullPage: true });

  const staffCases = {
    "staff:billing-viewer": ["BILLING_ADMIN:enabled"],
    "staff:pc-admin": ["PICKLECUP_ADMIN:enabled"],
    "staff:sales-rep-north": ["SALES:enabled"],
    "staff:director": ["BILLING_ADMIN:enabled", "SALES:enabled"],
    "staff:multi-role": ["PICKLECUP_ADMIN:enabled", "BILLING_ADMIN:enabled", "SALES:enabled"],
    "staff:no-role": [],
  };
  for (const [opt, want] of Object.entries(staffCases)) {
    await signIn(page, opt);
    const got = await tiles(page);
    check(opt, JSON.stringify(got) === JSON.stringify(want), JSON.stringify(got));
    if (opt === "staff:multi-role") if (OUT) await page.screenshot({ path: OUT + "/02-home-multi.png", fullPage: true });
    if (opt === "staff:no-role") {
      check("no-role shows denied message", await page.isVisible('[data-test="denied"]'));
      if (OUT) await page.screenshot({ path: OUT + "/03-denied.png", fullPage: true });
    }
    await signOut(page);
  }

  const scen = {
    "billing-only": ["BILLING_ADMIN:enabled"],
    "multi-app": ["PICKLECUP_ADMIN:enabled", "BILLING_ADMIN:enabled"],
    "wrong-audience": ["BILLING_ADMIN:enabled"],
    "denied": [],
    "billing-down": ["PICKLECUP_ADMIN:enabled", "BILLING_ADMIN:unavailable", "SALES:enabled"],
    "sales-timeout": ["BILLING_ADMIN:enabled", "SALES:unavailable"],
  };
  for (const [name, want] of Object.entries(scen)) {
    await signIn(page, "scenario:" + name);
    const got = await tiles(page);
    check("scenario " + name, JSON.stringify(got) === JSON.stringify(want), JSON.stringify(got));
    if (name === "billing-down") {
      check("billing-down shows partial banner", await page.isVisible('[data-test="partial"]'));
      if (OUT) await page.screenshot({ path: OUT + "/04-billing-down.png", fullPage: true });
    }
    await signOut(page);
  }

  // Real APIs through Nginx: none running yet -> 503 problem+json from Nginx -> every tile unavailable.
  await signIn(page, "staff:multi-role", true);
  const real = await tiles(page);
  check("real API mode, APIs down -> error state", (await page.isVisible('[data-test="error"]')) && real.every((t) => t.endsWith(":unavailable")), JSON.stringify(real));
  const detail = await page.textContent('[data-tile="BILLING_ADMIN"]');
  check("unavailable tile shows status + correlation id", /HTTP 503/.test(detail) && /Mã tra cứu/.test(detail), detail.replace(/\s+/g, " ").trim());
  if (OUT) await page.screenshot({ path: OUT + "/05-real-api-down.png", fullPage: true });
  await signOut(page);

  // Tile navigates to the app path; reload keeps the session; logout clears it.
  await signIn(page, "staff:billing-viewer");
  await tiles(page);
  check("enabled tile links to /billing/", (await page.getAttribute('[data-tile="BILLING_ADMIN"]', "href")) === "/billing/");
  await page.reload();
  check("reload keeps session", (await tiles(page)).length === 1 && page.url() === BASE + "/");
  // A tab opened later (new tab, bookmark, Ctrl+click) shares the DEV login (owner 27/12).
  const later = await context.newPage();
  await later.goto(BASE + "/");
  const laterTiles = await tiles(later).catch(() => []);
  check("new tab shares DEV login", later.url() === BASE + "/" && laterTiles.includes("BILLING_ADMIN:enabled"), later.url() + " " + JSON.stringify(laterTiles));
  await later.close();
  // dark + mobile
  await page.click('button[aria-label^="Chuyển sang nền"]');
  await page.waitForTimeout(400); // colour transition
  await page.setViewportSize({ width: 375, height: 760 });
  if (OUT) await page.screenshot({ path: OUT + "/06-mobile-dark.png", fullPage: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check("no horizontal overflow at 375px", !overflow);
  await signOut(page);
  await page.goto(BASE + "/");
  check("after logout / goes to sign-in", await page.waitForURL("**/dang-nhap", { timeout: 5000 }).then(() => true, () => false), page.url());
  const afterLogout = await context.newPage();
  await afterLogout.goto(BASE + "/");
  check("after logout a new tab is signed out", await afterLogout.waitForURL("**/dang-nhap", { timeout: 5000 }).then(() => true, () => false), afterLogout.url());
  await afterLogout.close();

  check("no page errors", errors.length === 0, errors.join(" | "));
  await browser.close();
  console.log(results.join("\n"));
  process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
})().catch((e) => {
  console.log(results.join("\n"));
  console.error(e);
  process.exit(2);
});
