import { Injectable, computed, inject, signal } from "@angular/core";
import { Router } from "@angular/router";
import {
  APP_CATALOG,
  AppEntry,
  AppTile,
  CachedState,
  IdleTimeoutService,
  Outcome,
  classify,
  clearAppAccess,
  sortedApps,
  summarize,
  tileState,
  writeAppAccess,
} from "@prodev/ui-kit";
import { AuthDriver, CONFIG } from "./driver";

const EXPIRED = "shell.expired";

/**
 * Checks /me of every app independently (ADMIN_ACCESS.md). Results live in memory, plus the short-lived
 * per-user record (ui-kit access-cache) the AppSwitcher of the other apps reads. Idle timeout via ui-kit.
 */
@Injectable({ providedIn: "root" })
export class AccessService {
  private readonly driver = inject(AuthDriver);
  private readonly router = inject(Router);
  private readonly cfg = inject(CONFIG);
  private readonly idle = inject(IdleTimeoutService);

  readonly apps = sortedApps(APP_CATALOG);
  readonly catalogVersion = APP_CATALOG.version;
  private readonly outcomes = signal<Record<string, Outcome | undefined>>({});
  private epoch = 0;

  readonly tiles = computed<AppTile[]>(() =>
    this.apps.map((app) => {
      const outcome = this.outcomes()[app.code];
      return { app, outcome, state: tileState(outcome) };
    }),
  );
  readonly summary = computed(() => summarize(this.tiles().map((t) => t.state)));
  /** Identity confirmed by the first API that accepted the user. */
  readonly identity = computed(() => {
    for (const t of this.tiles()) if (t.outcome?.kind === "ok") return t.outcome.identity;
    return null;
  });
  readonly displayName = computed(() => this.identity()?.displayName ?? this.driver.accountName());

  /** Set after idle timeout or REAUTH_REQUIRED; the sign-in page explains it and forces a fresh prompt. */
  expired() {
    return sessionStorage.getItem(EXPIRED) === "1";
  }

  async checkAll() {
    this.outcomes.set({});
    await Promise.all(this.apps.map((app) => this.check(app)));
  }

  async check(app: AppEntry) {
    const epoch = this.epoch;
    this.outcomes.update((o) => ({ ...o, [app.code]: undefined }));
    const res = await this.driver.callMe(app);
    if (epoch !== this.epoch) return; // signed out meanwhile: drop the stale answer
    this.idle.touch(); // an API call counts as activity (15 sec.4.3)
    const outcome = classify(app, res, (oid, tid) => this.driver.matches(oid, tid));
    if (outcome.kind === "reauth") {
      await this.expire();
      return;
    }
    this.outcomes.update((o) => ({ ...o, [app.code]: outcome }));
    this.saveRecord();
  }

  retryUnavailable() {
    for (const t of this.tiles()) if (t.state === "unavailable") void this.check(t.app);
  }

  /** Once every app answered: record enabled/unavailable apps for the AppSwitcher of the other apps. */
  private saveRecord() {
    if (this.summary() === "checking") return;
    const who = this.identity();
    if (!who) {
      clearAppAccess();
      return;
    }
    const apps: Record<string, CachedState> = {};
    for (const t of this.tiles()) if (t.state === "enabled" || t.state === "unavailable") apps[t.app.code] = t.state;
    writeAppAccess(who, apps);
  }

  startSession() {
    sessionStorage.removeItem(EXPIRED);
    this.idle.start({
      storageKey: "shell.lastActivity",
      minutes: this.cfg.idleMinutes,
      onExpire: () => this.expire(),
    });
  }

  private stop() {
    ++this.epoch;
    this.idle.stop();
    this.outcomes.set({});
    clearAppAccess();
  }

  /** Idle timeout or REAUTH_REQUIRED: forget everything locally, next sign-in uses prompt=login. */
  async expire() {
    this.stop();
    sessionStorage.setItem(EXPIRED, "1");
    await this.driver.clearLocal();
    await this.router.navigateByUrl("/dang-nhap", { replaceUrl: true });
  }

  async logout() {
    this.stop();
    await this.driver.logout(); // Entra: leaves the page (sign-out redirect)
    if (this.driver.mode !== "entra") await this.router.navigateByUrl("/dang-nhap", { replaceUrl: true });
  }
}
