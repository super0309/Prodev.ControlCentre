// Contract tests of the Shell access rules. Run: npm test (Node 22.18+ loads the .ts with type stripping).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { classify, tileState, summarize, simulateMe, devAuthHeader, sortedApps } from "../../../ui-kit/src/ui-kit/apps/access-rules.ts";

const here = dirname(fileURLToPath(import.meta.url));
const shell = resolve(here, "..");
const repo = resolve(shell, "../..");
const read = (p) => JSON.parse(readFileSync(resolve(repo, p), "utf8"));
const catalog = read("AIContract/contracts/v1/app-catalog.json");
const access = read("AIContract/contracts/v1/examples/admin-access.json");
const dev = read("local/dev-fixtures.json");
const apps = sortedApps(catalog);
const always = () => true;
const body = (code) => access.apiResponses.find((r) => r.appCode === code).body;

function run(statusByApp) {
  const outcomes = apps.map((app) => {
    const status = statusByApp[app.code];
    return classify(app, { status, body: status === 200 ? body(app.code) : null, correlationId: "c" }, always);
  });
  const states = outcomes.map(tileState);
  return {
    enabled: apps.filter((_, i) => states[i] === "enabled").map((a) => a.code),
    unavailable: apps.filter((_, i) => states[i] === "unavailable").map((a) => a.code),
    summary: summarize(states),
  };
}

test("generated fixtures and ui-kit copy are up to date", () => {
  execFileSync(process.execPath, ["scripts/sync-contracts.mjs", "--check"], { cwd: shell, stdio: "pipe" });
});

test("all 12 shellScenarios of admin-access.json give the expected tiles", () => {
  assert.equal(access.shellScenarios.length, 12);
  for (const sc of access.shellScenarios) {
    const r = run(sc.statusByApp);
    assert.deepEqual(r.enabled.sort(), [...sc.enabled].sort(), sc.name + " enabled");
    assert.deepEqual(r.unavailable.sort(), [...sc.unavailable].sort(), sc.name + " unavailable");
  }
});

test("page summary follows the ADMIN_ACCESS.md table", () => {
  const by = Object.fromEntries(access.shellScenarios.map((s) => [s.name, run(s.statusByApp).summary]));
  assert.equal(by["denied"], "denied");
  assert.equal(by["billing-only"], "ready");
  assert.equal(by["billing-down"], "partial");
  assert.equal(by["sales-timeout"], "partial");
  assert.equal(run({ PICKLECUP_ADMIN: 403, BILLING_ADMIN: 503, SALES: 0 }).summary, "error");
  assert.equal(summarize(["enabled", "checking", "hidden"]), "checking");
});

test("200 counts only for the signed-in user with a role of that app", () => {
  const app = apps.find((a) => a.code === "BILLING_ADMIN");
  const ok = { status: 200, body: body("BILLING_ADMIN"), correlationId: "" };
  assert.equal(classify(app, ok, always).kind, "ok");
  assert.equal(classify(app, ok, () => false).kind, "denied", "identity of another account");
  const foreign = { ...ok, body: { ...ok.body, roles: ["Sales.Rep"] } };
  assert.equal(classify(app, foreign, always).kind, "denied", "role of another app");
  const broken = { ...ok, body: { oid: "x" } };
  assert.equal(classify(app, broken, always).kind, "unavailable", "invalid body");
  assert.equal(classify(app, { status: 502, body: "<html>", correlationId: "c" }, always).kind, "unavailable");
});

test("401 REAUTH_REQUIRED asks for a new sign-in, problem correlationId is kept", () => {
  const app = apps[0];
  const r = classify(app, { status: 401, body: { code: "REAUTH_REQUIRED", correlationId: "abc" }, correlationId: "x" }, always);
  assert.deepEqual(r, { kind: "reauth", correlationId: "abc" });
  const u = classify(app, { status: 503, body: { code: "INTERNAL", correlationId: "p-1" }, correlationId: "x" }, always);
  assert.equal(u.correlationId, "p-1");
  assert.equal(u.code, "INTERNAL");
});

test("simulated /me of every DEV staff member matches the catalog roles", () => {
  const expect = {
    "billing-viewer": ["BILLING_ADMIN"],
    "pc-admin": ["PICKLECUP_ADMIN"],
    "sales-rep-north": ["SALES"],
    director: ["BILLING_ADMIN", "SALES", "DISCOVERY"],
    "multi-role": ["PICKLECUP_ADMIN", "BILLING_ADMIN", "SALES"],
    "no-role": [],
  };
  for (const [key, codes] of Object.entries(expect)) {
    const staff = dev.staff.find((s) => s.key === key);
    const enabled = apps
      .filter((app) => {
        const res = simulateMe(app, staff);
        const o = classify(app, res, (oid, tid) => oid === staff.oid && tid === staff.tid);
        if (o.kind === "ok") assert.ok(o.identity.roles.every((r) => app.roles.includes(r)), "only roles of this API");
        return o.kind === "ok";
      })
      .map((a) => a.code);
    assert.deepEqual(enabled, codes, key);
  }
});

test("DevAuth header matches local/devauth.ps1 format and keeps Vietnamese", () => {
  const staff = dev.staff.find((s) => s.key === "billing-accountant");
  const h = devAuthHeader(staff);
  assert.match(h, /^Dev [A-Za-z0-9+/=]+$/);
  const json = JSON.parse(Buffer.from(h.slice(4), "base64").toString("utf8"));
  assert.deepEqual(json, { oid: staff.oid, tid: staff.tid, name: staff.name, roles: staff.roles });
});

test("production bundle carries no fixture data (run npm run build first)", (t) => {
  const dir = resolve(shell, "dist/portal-shell/browser");
  if (!existsSync(dir)) return t.skip("dist/portal-shell not built");
  const js = readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => readFileSync(resolve(dir, f), "utf8")).join("\n");
  for (const marker of [dev.tenant.tid, "billing-viewer", "scenario:", "sales-timeout", "devauth", "__ui-kit", "PCUP-2026"])
    assert.ok(!js.toLowerCase().includes(marker.toLowerCase()), "found " + marker);
  assert.ok(js.includes("login.microsoftonline.com"), "Entra driver present");
});
