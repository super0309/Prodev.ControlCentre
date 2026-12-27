// DEV-only sign-in (SO GIA - DEV). Replaces driver-provider.ts in the "fixture" configurations.
// Two ways to sign in:
//   staff:<key>       a staff member of local/dev-fixtures.json. /me is simulated from the catalog roles,
//                     or, with "Goi API that", sent to the real APIs through Nginx with a DevAuth header.
//   scenario:<name>   the 8 shellScenarios of contracts/v1/examples/admin-access.json, no API involved.
import { Component, Injectable, Provider, computed, inject, signal } from "@angular/core";
import { Router } from "@angular/router";
import { AuthDriver, LoginOption, fetchMe } from "./driver";
import { AppEntry, FixtureStaff, MeResponse, devAuthHeader, simulateMe } from "@prodev/ui-kit";
import { FIXTURES } from "../generated/fixtures";

const KEY = "shell.fixture.login";
const REAL = "shell.fixture.realApi";
/** The box as ticked at the last login. Tabs signed in before real data became the default have no choice
 *  stored, so their old "0" is replaced by real data the next time the Shell loads. */
const CHOICE = "shell.fixture.realApiChoice";
/**
 * The login above is per tab (sessionStorage). It is mirrored here for 12 h so a tab opened later — new tab,
 * bookmark, Ctrl+click, pasted link, in the Shell or in an app (PickleCup Admin, Sales, Billing Admin) — is signed
 * in too (owner 27/12). Only "Đăng xuất" removes it; an idle-expired tab keeps its own expiry.
 * Format { login, realApi: "1" | "0", at: epoch ms }; apps read it in their auth-provider.fixture.ts.
 */
const SHARED = "shell.fixture.shared";
const SHARED_TTL_MS = 12 * 60 * 60_000;
function adoptSharedLogin() {
  if (sessionStorage.getItem(KEY) !== null || sessionStorage.getItem("shell.expired") === "1") return;
  try {
    const shared = JSON.parse(localStorage.getItem(SHARED) ?? "null");
    if (!shared || typeof shared.login !== "string" || !shared.login || typeof shared.at !== "number"
      || Date.now() - shared.at > SHARED_TTL_MS) return;
    const real = shared.realApi === "0" ? "0" : "1";
    sessionStorage.setItem(REAL, real);
    sessionStorage.setItem(CHOICE, real);
    sessionStorage.setItem(KEY, shared.login);
  } catch {
    // corrupt record: stay signed out
  }
}
adoptSharedLogin();
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

@Component({
  selector: "app-fixture-login",
  template: `
    <div class="mt-5 alert-warning">
      <b>Chế độ DEV (dữ liệu giả).</b> Chọn một nhân viên hoặc kịch bản.
      Bản production đăng nhập bằng Microsoft Entra ID.
    </div>
    <label class="mt-4 flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
      <input type="checkbox" class="mt-0.5 size-4 accent-brand-500" data-test="real-api"
             [checked]="driver.realApi()" (change)="driver.realApi.set($any($event.target).checked)" />
      <span>
        Gọi API thật qua Nginx (<code>localhost:8080/api/…/me</code>, header DevAuth).
        Bỏ chọn thì Shell tự giả lập <code>/me</code> theo role, không cần API chạy.
      </span>
    </label>
    @for (g of groups(); track g.name) {
      <h2 class="mt-6 mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">{{ g.name }}</h2>
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
        @for (o of g.options; track o.id) {
          <button type="button" class="option min-w-0" (click)="signIn(o.id)" [attr.data-option]="o.id">
            <span class="block font-medium text-gray-800 dark:text-white/90">{{ o.label }}</span>
            <span class="block truncate text-xs text-gray-500 dark:text-gray-400">{{ o.detail }}</span>
          </button>
        }
      </div>
    }
  `,
})
class FixtureLogin {
  readonly driver = inject(AuthDriver) as FixtureDriver;
  private readonly router = inject(Router);
  readonly groups = computed(() => {
    const map = new Map<string, LoginOption[]>();
    for (const o of this.driver.loginOptions()) map.set(o.group, [...(map.get(o.group) ?? []), o]);
    return [...map].map(([name, options]) => ({ name, options }));
  });

  async signIn(id: string) {
    await this.driver.login(id);
    await this.router.navigateByUrl("/", { replaceUrl: true });
  }
}

@Injectable()
class FixtureDriver extends AuthDriver {
  readonly mode = "fixture" as const;
  override loginPanel = FixtureLogin;
  // Local DEV runs every API, so real data is the default; untick to simulate /me without APIs.
  readonly realApi = signal(sessionStorage.getItem(CHOICE) !== "0");
  private current = sessionStorage.getItem(KEY) ?? "";

  async initialize() {
    sessionStorage.setItem(REAL, this.realApi() ? "1" : "0");
  }

  private staff(): FixtureStaff | undefined {
    return FIXTURES.staff.find((s) => "staff:" + s.key === this.current);
  }
  private scenario() {
    return FIXTURES.scenarios.find((s) => "scenario:" + s.name === this.current);
  }

  signedIn() {
    return !!(this.staff() || this.scenario());
  }

  accountName() {
    const sc = this.scenario();
    return this.staff()?.name ?? (sc ? "Kịch bản " + sc.name : "");
  }

  loginOptions(): LoginOption[] {
    return [
      ...FIXTURES.staff.map((s) => ({
        id: "staff:" + s.key,
        label: s.name,
        detail: s.roles.length ? s.roles.join(", ") : "không có role",
        group: "Nhân viên DEV (local/dev-fixtures.json)",
      })),
      ...FIXTURES.scenarios.map((s) => ({
        id: "scenario:" + s.name,
        label: s.name,
        detail: Object.entries(s.statusByApp)
          .map(([app, st]) => `${app} ${st || "timeout"}`)
          .join(" · "),
        group: `Kịch bản Shell (admin-access ${FIXTURES.contractVersion})`,
      })),
    ];
  }

  async login(optionId: string) {
    sessionStorage.setItem(REAL, this.realApi() ? "1" : "0");
    sessionStorage.setItem(CHOICE, this.realApi() ? "1" : "0");
    sessionStorage.setItem(KEY, optionId);
    localStorage.setItem(SHARED, JSON.stringify({ login: optionId, realApi: this.realApi() ? "1" : "0", at: Date.now() }));
    this.current = optionId;
  }

  async callMe(app: AppEntry): Promise<MeResponse> {
    const sc = this.scenario();
    if (sc) {
      const status = sc.statusByApp[app.code] ?? 403;
      await delay(status === 0 ? 1500 : 250 + 100 * app.order);
      if (status === 200) return { status, body: FIXTURES.meBodies[app.code], correlationId: "" };
      if (status === 0) return { status: 0, body: null, correlationId: crypto.randomUUID() };
      return {
        status,
        body: { status, code: status === 503 ? "INTERNAL" : "FORBIDDEN", correlationId: crypto.randomUUID() },
        correlationId: "",
      };
    }
    const staff = this.staff();
    if (!staff) return { status: 401, body: null, correlationId: "" };
    if (sessionStorage.getItem(REAL) === "1") return fetchMe(app.meUrl, devAuthHeader(staff));
    await delay(200 + 100 * app.order);
    return simulateMe(app, staff);
  }

  matches(oid: string, tid: string) {
    if (this.scenario()) return true;
    const s = this.staff();
    return !!s && s.oid.toLowerCase() === oid.toLowerCase() && s.tid.toLowerCase() === tid.toLowerCase();
  }

  async clearLocal() {
    sessionStorage.removeItem(KEY);
    this.current = "";
  }

  async logout() {
    localStorage.removeItem(SHARED);
    await this.clearLocal();
  }
}

export const driverProviders: Provider[] = [{ provide: AuthDriver, useClass: FixtureDriver }];
