// Unit tests of the pure parts of ui-kit (pipes, status, table, diff, problem, access rules, app access cache).
// Run: node --test ui-kit/tests   (Node 22.18+ loads .ts with type stripping; no install needed)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { formatVnd, formatVnDateTime, formatVnDate, maskAccount, maskPhone, maskEmail, mask } from "../src/ui-kit/format/format.ts";
import { statusInfo, registerStatusDomain, statusDomain } from "../src/ui-kit/status/status.ts";
import { nextSort, sortParam, toParams, CursorTrail, toggleKey, toggleAll, pageCheckState, pageItems, totalPages } from "../src/ui-kit/table/table-state.ts";
import { diffConfig, diffSummary, flatten } from "../src/ui-kit/diff/diff.ts";
import { toProblem, isReauthRequired } from "../src/ui-kit/access/problem.ts";
import { classify, tileState, summarize, sortedApps, simulateMe, devAuthHeader } from "../src/ui-kit/apps/access-rules.ts";
import { readAppAccess, writeAppAccess, markAppEnabled, clearAppAccess, APP_ACCESS_TTL_MS } from "../src/ui-kit/apps/access-cache.ts";

const kit = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repo = resolve(kit, "..");
const read = (p) => JSON.parse(readFileSync(resolve(repo, p), "utf8"));
const NBSP = / /g;

test("vnd: integer VND with dot groups and ₫", () => {
  assert.equal(formatVnd(250000), "250.000 ₫");
  assert.equal(formatVnd(1490000), "1.490.000 ₫");
  assert.equal(formatVnd(0), "0 ₫");
  assert.equal(formatVnd(-1490000), "-1.490.000 ₫");
  assert.equal(formatVnd("3990000"), "3.990.000 ₫");
  assert.equal(formatVnd(999.6), "1.000 ₫");
  for (const v of [null, undefined, "", "abc", NaN]) assert.equal(formatVnd(v), "—");
});

test("vnDateTime: UTC → dd/MM/yyyy HH:mm Vietnam time (UTC+7, no DST)", () => {
  assert.equal(formatVnDateTime("2026-12-06T10:30:00Z"), "06/12/2026 17:30");
  assert.equal(formatVnDateTime("2026-12-31T18:00:00Z"), "01/01/2027 01:00", "crosses the year");
  assert.equal(formatVnDateTime("2026-07-01T16:59:59Z", true), "01/07/2026 23:59:59");
  assert.equal(formatVnDateTime("2026-12-06T00:00:00Z"), "06/12/2026 07:00", "midnight UTC, 24h clock");
  assert.equal(formatVnDate("2026-12-31T17:00:00Z"), "01/01/2027");
  assert.equal(formatVnDateTime(Date.UTC(2026, 0, 2, 3, 4)), "02/01/2026 10:04");
  for (const v of [null, undefined, "", "not a date"]) assert.equal(formatVnDateTime(v), "—");
});

test("mask: account keeps last 4, phone keeps prefix + last 3, email keeps 2 + domain", () => {
  assert.equal(maskAccount("0123456789"), "••••••6789");
  assert.equal(maskAccount("1234 5678 9012"), "••••••••9012");
  assert.equal(maskAccount("123"), "•••");
  assert.equal(maskPhone("0901234567"), "090••••567");
  assert.equal(maskPhone("+84901234567"), "+84 90••••567");
  assert.equal(maskPhone("090.123.4567"), "090••••567");
  assert.equal(maskEmail("nguyenvana@gmail.com"), "ng••••••••@gmail.com");
  assert.equal(maskEmail("ab@x.vn"), "a•••@x.vn");
  assert.equal(mask("0123456789", "account"), "••••••6789");
  assert.equal(mask(null, "phone"), "—");
  assert.ok(!maskPhone("0901234567").includes("1234"), "middle digits hidden");
});

test("status: every contract enum value has a Vietnamese label; unknown values pass through", () => {
  // Business enums arrive with contracts 1.1.0 (PF-01B); on 1.0.0 only the fixed labels are checked.
  const schema = "AIContract/contracts/v1/schemas/common.schema.json";
  const common = existsSync(resolve(repo, schema)) ? read(schema).$defs : {};
  const pairs = [["order", "OrderStatus"], ["paymentAttempt", "PaymentAttemptStatus"], ["fulfillment", "FulfillmentStatus"], ["refund", "RefundStatus"]];
  for (const [domain, def] of pairs) {
    if (!common?.[def]) continue; // contracts 1.0.0 (before PR #1) has no business enums
    for (const v of common[def].enum) {
      const info = statusInfo(domain, v);
      assert.notEqual(info.label, v, `${domain}.${v} has a label`);
    }
    assert.deepEqual(Object.keys(statusDomain(domain)).sort(), [...common[def].enum].sort(), `${domain} matches ${def}`);
  }
  assert.deepEqual(statusInfo("order", "Paid"), { label: "Đã thanh toán", tone: "success" });
  assert.deepEqual(statusInfo("order", "Brand new"), { label: "Brand new", tone: "neutral" });
  assert.equal(statusInfo("order", null).label, "—");
  registerStatusDomain("demo", { A: { label: "Một", tone: "info" } });
  assert.equal(statusInfo("demo", "A").label, "Một");
});

test("table: sort cycle, query params, cursor trail, selection, page items", () => {
  let s = nextSort(null, "total");
  assert.deepEqual(s, { key: "total", dir: "asc" });
  s = nextSort(s, "total");
  assert.equal(sortParam(s), "-total");
  assert.equal(nextSort(s, "total"), null);
  assert.deepEqual(nextSort(s, "code"), { key: "code", dir: "asc" });

  assert.deepEqual(toParams({ pageSize: 20, cursor: "abc", page: 3, sort: "-createdAt", q: "  pcup ", filters: { status: "Paid", team: "" } }),
    { pageSize: "20", cursor: "abc", sort: "-createdAt", q: "pcup", status: "Paid" });
  assert.deepEqual(toParams({ pageSize: 10, page: 2, filters: {} }), { pageSize: "10", page: "2" });

  const t = new CursorTrail();
  assert.equal(t.current, undefined);
  assert.equal(t.hasPrevious, false);
  t.next("c1");
  t.next("c2");
  assert.equal(t.index, 2);
  assert.equal(t.previous(), "c1");
  assert.equal(t.previous(), undefined);
  assert.equal(t.previous(), undefined, "stays on first page");
  t.next("x");
  t.reset();
  assert.equal(t.index, 0);

  let sel = toggleKey(new Set(), "a");
  sel = toggleKey(sel, "b");
  assert.equal(pageCheckState(sel, ["a", "b", "c"]), "some");
  sel = toggleAll(sel, ["a", "b", "c"]);
  assert.equal(pageCheckState(sel, ["a", "b", "c"]), "all");
  sel = toggleAll(new Set([...sel, "z"]), ["a", "b", "c"]);
  assert.deepEqual([...sel], ["z"], "unselecting a page keeps rows of other pages");
  assert.equal(pageCheckState(new Set(), []), "none");

  assert.deepEqual(pageItems(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageItems(1, 20), [1, 2, 3, 4, "…", 20]);
  assert.deepEqual(pageItems(10, 20), [1, "…", 9, 10, 11, "…", 20]);
  assert.deepEqual(pageItems(20, 20), [1, "…", 17, 18, 19, 20]);
  assert.equal(totalPages(0, 20), 1);
  assert.equal(totalPages(41, 20), 3);
});

test("config diff: changed / added / removed by path, ignore list, arrays by index", () => {
  const v3 = { version: 3, mode: "PerTournament", tiers: [{ maxTeams: 16, price: 490000 }, { maxTeams: 32, price: 990000 }], trialDays: 7, flags: {} };
  const v4 = { version: 4, mode: "PerTournament", tiers: [{ maxTeams: 16, price: 590000 }, { maxTeams: 32, price: 990000 }, { maxTeams: 64, price: 1790000 }], allowUpgrade: true, flags: {} };
  const rows = diffConfig(v3, v4, ["version"]);
  const by = Object.fromEntries(rows.map((r) => [r.path, r]));
  assert.equal(by["tiers[0].price"].kind, "changed");
  assert.equal(by["tiers[0].price"].before, 490000);
  assert.equal(by["tiers[0].price"].after, 590000);
  assert.equal(by["tiers[2].price"].kind, "added");
  assert.equal(by["allowUpgrade"].kind, "added");
  assert.equal(by["trialDays"].kind, "removed");
  assert.equal(by["mode"].kind, "same");
  assert.equal(by["flags"].kind, "same", "empty object is a leaf");
  assert.ok(!by["version"], "ignored");
  assert.deepEqual(diffSummary(rows), { changed: 1, added: 3, removed: 1 });
  assert.deepEqual(diffConfig({ a: 1 }, { a: 1 }).filter((r) => r.kind !== "same"), []);
  assert.deepEqual([...flatten({ a: [1, { b: 2 }] })], [["a[0]", 1], ["a[1].b", 2]]);
});

test("problem: HttpErrorResponse, plain body and network error", () => {
  const http = { status: 409, error: { title: "Conflict", code: "ORDER_STATE_CONFLICT", correlationId: "corr-1" } };
  const p = toProblem(http);
  assert.equal(p.code, "ORDER_STATE_CONFLICT");
  assert.equal(p.correlationId, "corr-1");
  assert.match(p.message, /Trạng thái đơn đã thay đổi/);
  const gw = { status: 502, error: "<html>Bad gateway</html>", headers: { get: (n) => (n === "X-Correlation-Id" ? "from-header" : null) } };
  assert.equal(toProblem(gw).correlationId, "from-header", "gateway error without JSON body");
  assert.match(toProblem(gw).message, /Hệ thống đang gặp lỗi/);
  assert.match(toProblem(new TypeError("Failed to fetch")).message, /Không kết nối được/);
  assert.equal(toProblem({ status: 422, error: { detail: "Giá phải lớn hơn 0" } }).message, "Giá phải lớn hơn 0");
  assert.ok(isReauthRequired({ status: 401, error: { code: "REAUTH_REQUIRED" } }));
  assert.ok(!isReauthRequired({ status: 401, error: { code: "UNAUTHORIZED" } }));
});

test("access rules: the 10 shellScenarios of admin-access.json", () => {
  const catalog = read("AIContract/contracts/v1/app-catalog.json");
  const access = read("AIContract/contracts/v1/examples/admin-access.json");
  const apps = sortedApps(catalog);
  for (const sc of access.shellScenarios) {
    const states = apps.map((app) => {
      const status = sc.statusByApp[app.code];
      const body = status === 200 ? access.apiResponses.find((r) => r.appCode === app.code).body : null;
      return tileState(classify(app, { status, body, correlationId: "" }, () => true));
    });
    const pick = (s) => apps.filter((_, i) => states[i] === s).map((a) => a.code).sort();
    assert.deepEqual(pick("enabled"), [...sc.enabled].sort(), sc.name);
    assert.deepEqual(pick("unavailable"), [...sc.unavailable].sort(), sc.name);
    assert.notEqual(summarize(states), "checking");
  }
  const staff = { key: "x", oid: "00000000-0000-4000-8000-000000000013", tid: "00000000-dead-4bee-8000-000000000001", name: "Nhiều quyền", roles: ["Billing.Accountant", "Sales.Manager"] };
  assert.equal(simulateMe(apps[0], staff).status, 403);
  assert.deepEqual(simulateMe(apps[1], staff).body.roles, ["Billing.Accountant"]);
  assert.match(devAuthHeader(staff), /^Dev /);
});

test("app access cache: bound to oid+tid, expires, cleared, apps add themselves", () => {
  const mem = new Map();
  const s = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  const me = { oid: "00000000-0000-4000-8000-000000000001", tid: "00000000-dead-4bee-8000-000000000001" };
  const other = { ...me, oid: "00000000-0000-4000-8000-000000000002" };
  const t0 = 1_000_000;
  writeAppAccess(me, { BILLING_ADMIN: "enabled", SALES: "unavailable" }, t0, s);
  assert.deepEqual(readAppAccess(me, t0 + 1000, s).apps, { BILLING_ADMIN: "enabled", SALES: "unavailable" });
  assert.equal(readAppAccess({ oid: me.oid.toUpperCase(), tid: me.tid }, t0, s)?.oid, me.oid, "GUID case-insensitive");
  assert.equal(readAppAccess(other, t0, s), null, "another account sees nothing");
  assert.equal(readAppAccess(me, t0 + APP_ACCESS_TTL_MS, s), null, "expired");
  assert.equal(readAppAccess(me, t0 - 1, s), null, "clock went back");
  markAppEnabled(me, "PICKLECUP_ADMIN", t0 + 2000, s);
  assert.deepEqual(Object.keys(readAppAccess(me, t0 + 3000, s).apps).sort(), ["BILLING_ADMIN", "PICKLECUP_ADMIN", "SALES"]);
  assert.equal(readAppAccess(me, t0 + 3000, s).at, t0, "marking does not extend the Shell's record");
  markAppEnabled(other, "SALES", t0 + 4000, s);
  assert.deepEqual(readAppAccess(other, t0 + 4000, s).apps, { SALES: "enabled" }, "new user starts a fresh record");
  assert.equal(readAppAccess(me, t0 + 4000, s), null, "old user's record replaced");
  mem.set("prodev.appAccess", "{broken");
  assert.equal(readAppAccess(me, t0, s), null);
  clearAppAccess(s);
  assert.equal(mem.size, 0);
});

test("catalog.generated.ts matches AIContract app-catalog.json", () => {
  execFileSync(process.execPath, [resolve(kit, "scripts/sync-catalog.mjs"), "--check"], { stdio: "pipe" });
});
