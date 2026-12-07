// Browser checks of the ui-kit demo page (/__ui-kit, fixture build only) and of the Shell <-> AppSwitcher record.
// Needs: nginx DEV (local/nginx.ps1 start) + npm run start:fixture. SHOTS_DIR=… saves screenshots.
const { chromium } = require("playwright-core");
const fs = require("fs");
const BASE = process.env.SHELL_URL || "http://localhost:8080";
const OUT = process.env.SHOTS_DIR || "";
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name} ${extra}`);
const exe =
  process.env.CHROME_BIN ||
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));

(async () => {
  const browser = await chromium.launch({ executablePath: exe });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const text = (sel) => page.locator(sel).first().innerText();

  await page.goto(BASE + "/__ui-kit");
  await page.waitForSelector('[data-test="pipes"]');
  check("pipe vnd", (await text('[data-pipe="vnd"]')).replace(/\u00a0/g, " ") === "250.000 ₫");
  check("pipe vnDateTime", (await text('[data-pipe="dt"]')) === "06/12/2026 17:30");
  check("pipe mask", (await text('[data-pipe="mask"]')) === "••••••6789");
  check("status badges render", (await page.locator("ui-status-badge").count()) >= 12);
  check("unknown status shows raw value", (await page.locator('[data-status="SomethingNew"]').innerText()).includes("SomethingNew"));

  // ---- confirm dialog with required reason, busy state, result
  await page.click('[data-test="open-confirm"]');
  const confirmBtn = page.locator('[data-test="confirm"]');
  check("confirm disabled without reason", await confirmBtn.isDisabled());
  await page.fill("#ui-confirm-reason", "ngắn");
  check("confirm disabled with short reason", await confirmBtn.isDisabled());
  await page.fill("#ui-confirm-reason", "Lỗi hệ thống khi cấp quyền");
  check("confirm enabled with reason", await confirmBtn.isEnabled());
  await confirmBtn.click();
  await page.keyboard.press("Escape");
  check("ESC ignored while sending", await page.locator("ui-confirm-dialog").isVisible());
  await page.waitForSelector("ui-confirm-dialog", { state: "detached" });
  check("reason returned to caller", (await text('[data-test="last-reason"]')).includes("Lỗi hệ thống khi cấp quyền"));
  check("success toast", await page.locator('[data-toast="success"]').isVisible());

  await page.click('[data-test="open-confirm-fail"]');
  await page.fill("#ui-confirm-reason", "Thử lỗi xung đột");
  await page.click('[data-test="confirm"]');
  await page.waitForSelector("ui-confirm-dialog [role=alert]");
  const dlgErr = await text("ui-confirm-dialog [role=alert]");
  check("action error shown inside dialog, dialog stays", dlgErr.includes("ORDER_STATE_CONFLICT") && dlgErr.includes("0193a0de-demo-409"), dlgErr.replace(/\s+/g, " "));
  await page.keyboard.press("Escape");
  await page.waitForSelector("ui-confirm-dialog", { state: "detached" });

  await page.click('[data-test="toast-err"]');
  const errToast = await text('[data-toast="error"]');
  check("error toast has code + correlationId", errToast.includes("PROVIDER_UNAVAILABLE") && errToast.includes("0193a0de-demo-7000-8000-00000000c0de"));

  await page.hover('[data-test="tooltip"]');
  check("tooltip on hover", (await page.locator("[role=tooltip]").innerText()).includes("Xuất file Excel"));
  await page.mouse.move(0, 0);

  // ---- tabs with keyboard
  await page.click("#tab-spinner");
  await page.keyboard.press("ArrowRight");
  check("tabs: arrow key moves to next tab", (await page.getAttribute("#tab-skeleton", "aria-selected")) === "true");

  // ---- data table
  const rows = () => page.locator("ui-data-table tbody tr");
  const firstCode = () => text("ui-data-table tbody tr td:nth-child(2)");
  await page.waitForFunction(() => document.querySelectorAll("ui-data-table tbody tr").length === 10);
  check("table first page 10 rows", (await rows().count()) === 10);
  const p1 = await firstCode();
  await page.click('[data-test="next"]');
  await page.waitForFunction((c) => document.querySelector("ui-data-table tbody tr td:nth-child(2)")?.textContent?.trim() !== c, p1);
  check("cursor next page", (await firstCode()) !== p1);
  await page.click('[data-test="prev"]');
  await page.waitForFunction((c) => document.querySelector("ui-data-table tbody tr td:nth-child(2)")?.textContent?.trim() === c, p1);
  check("cursor previous page back to first", (await firstCode()) === p1);

  await page.click('[data-sort="total"]');
  await page.click('[data-sort="total"]');
  await page.waitForTimeout(400);
  const totals = await page.$$eval("ui-data-table tbody tr td:nth-child(5)", (tds) => tds.map((t) => Number(t.textContent.replace(/[^\d]/g, ""))));
  check("sort total descending", totals.every((v, i) => i === 0 || totals[i - 1] >= v), JSON.stringify(totals.slice(0, 4)));

  await page.selectOption('[data-filter="status"]', "Paid");
  await page.waitForTimeout(400);
  const st = await page.$$eval("ui-data-table tbody [data-status]", (els) => [...new Set(els.filter((e) => e.closest("td:nth-child(6)")).map((e) => e.dataset.status))]);
  check("filter status=Paid", st.length === 1 && st[0] === "Paid", JSON.stringify(st));
  await page.selectOption('[data-filter="status"]', "");

  await page.fill('[data-test="search"]', "Sinh viên");
  await page.waitForTimeout(700);
  const buyers = await page.$$eval("ui-data-table tbody tr td:nth-child(3)", (tds) => tds.map((t) => t.textContent));
  check("search", buyers.length > 0 && buyers.every((b) => b.includes("Sinh viên")), String(buyers.length));
  await page.fill('[data-test="search"]', "");
  await page.waitForTimeout(700);

  const boxes = page.locator('ui-data-table tbody input[type="checkbox"]');
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  check("bulk bar shows selection", (await text('[data-test="bulk"]')).includes("Đã chọn 2"));
  await page.click('[data-test="bulk-approve"]');
  await page.fill("#ui-confirm-reason", "Duyệt theo lô cuối ngày");
  await page.click('[data-test="confirm"]');
  await page.waitForSelector("ui-confirm-dialog", { state: "detached" });
  check("bulk action through confirm dialog", (await page.locator('[data-toast="success"]').allInnerTexts()).some((t) => t.includes("Đã duyệt 2")));

  await page.click('[data-test="export"]');
  check("export asks the API (no client file)", (await page.locator('[data-toast="info"]').allInnerTexts()).some((t) => t.includes("xuất Excel")));

  await page.check('[data-test="fail-next"]');
  await page.click('[data-sort="code"]');
  await page.waitForSelector('ui-data-table [data-test="error"]');
  check("table error state with correlationId", (await text('ui-data-table [data-test="error"]')).includes("Mã tra cứu"));
  await page.click('ui-data-table [data-test="error"] button');
  await page.waitForFunction(() => document.querySelectorAll("ui-data-table tbody tr").length > 0);
  check("retry recovers", (await rows().count()) > 0);

  // ---- config diff
  check("config diff summary", (await text('[data-test="diff-summary"]')).includes("1 thay đổi · 3 thêm · 1 bỏ"));
  check("config diff money", (await page.locator('[data-diff="changed"]').innerText()).includes("590.000"));

  // ---- AppSwitcher (record written by the demo for its fake user)
  await page.click('[data-test="app-switcher"]');
  const items = await page.$$eval("[data-switch]", (els) => els.map((e) => e.dataset.switch + ":" + (e.getAttribute("aria-disabled") ? "off" : e.getAttribute("aria-current") ? "current" : "on")));
  check("app switcher lists apps from record", JSON.stringify(items) === JSON.stringify(["PICKLECUP_ADMIN:on", "BILLING_ADMIN:current", "SALES:off"]), JSON.stringify(items));
  check("app switcher has Portal link", (await page.getAttribute('[data-test="to-portal"]', "href")) === "/");
  if (OUT) await page.screenshot({ path: OUT + "/10-demo-switcher.png" });
  await page.keyboard.press("Escape");

  if (OUT) await page.screenshot({ path: OUT + "/11-demo-light.png", fullPage: true });
  await page.click('[data-test="theme"]');
  await page.waitForTimeout(400);
  if (OUT) await page.screenshot({ path: OUT + "/12-demo-dark.png", fullPage: true });

  // ---- phone
  await page.setViewportSize({ width: 375, height: 800 });
  await page.waitForTimeout(300);
  check("table shows cards at 375px", (await page.locator("ui-data-table [data-card]").first().isVisible()) && !(await page.locator("ui-data-table table").isVisible()));
  check("no horizontal page overflow at 375px", !(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)));
  if (OUT) await page.screenshot({ path: OUT + "/13-demo-mobile-dark.png", fullPage: true });
  await page.click('[data-test="theme"]');

  // ---- Shell writes the record the other apps' switcher reads; sign-out clears it
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(BASE + "/dang-nhap");
  await page.click('[data-option="staff:director"]');
  await page.waitForURL(BASE + "/");
  await page.waitForFunction(() => !document.querySelector('[data-state="checking"]'));
  const rec = await page.evaluate(() => JSON.parse(sessionStorage.getItem("prodev.appAccess") || "null"));
  check("Shell records apps for the user", rec && rec.oid === "00000000-0000-4000-8000-000000000012" && JSON.stringify(rec.apps) === '{"BILLING_ADMIN":"enabled","SALES":"enabled"}', JSON.stringify(rec?.apps));
  await page.click('[data-test="app-switcher"]');
  const shellItems = await page.$$eval("[data-switch]", (els) => els.map((e) => e.dataset.switch));
  check("Shell header switcher", JSON.stringify(shellItems) === '["BILLING_ADMIN","SALES"]', JSON.stringify(shellItems));
  await page.keyboard.press("Escape");
  await page.click('[data-test="logout"]');
  await page.waitForURL("**/dang-nhap");
  check("sign-out clears the record", (await page.evaluate(() => sessionStorage.getItem("prodev.appAccess"))) === null);

  check("no page errors", errors.length === 0, errors.join(" | "));
  await browser.close();
  console.log(results.join("\n"));
  process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
})().catch((e) => {
  console.log(results.join("\n"));
  console.error(e);
  process.exit(2);
});
