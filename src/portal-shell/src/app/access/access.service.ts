import { Injectable, computed, inject, signal } from "@angular/core";
import { Router } from "@angular/router";
import { AuthDriver, CONFIG } from "./driver";
import { AppEntry, Outcome, classify, sortedApps, summarize, tileState } from "./model";
import { CATALOG } from "../generated/catalog";

export interface Tile {
  app: AppEntry;
  state: ReturnType<typeof tileState>;
  outcome?: Outcome;
}

const ACTIVITY = "shell.lastActivity";
const EXPIRED = "shell.expired";

/**
 * Checks /me of every app independently and keeps the results only in memory, tied to the
 * signed-in account (ADMIN_ACCESS.md step 3). Also owns the 30-minute idle timeout (15 sec.4.3).
 */
@Injectable({ providedIn: "root" })
export class AccessService {
  private readonly driver = inject(AuthDriver);
  private readonly router = inject(Router);
  private readonly cfg = inject(CONFIG);

  readonly apps = sortedApps(CATALOG);
  readonly catalogVersion = CATALOG.version;
  private readonly outcomes = signal<Record<string, Outcome | undefined>>({});
  private epoch = 0;
  private timer?: number;

  readonly tiles = computed<Tile[]>(() =>
    this.apps.map((app) => {
      const outcome = this.outcomes()[app.code];
      return { app, outcome, state: tileState(outcome) };
    }),
  );
  readonly summary = computed(() => summarize(this.tiles().map((t) => t.state)));
  /** Name from the first API that accepted the user, else the account name of the sign-in. */
  readonly displayName = computed(() => {
    for (const t of this.tiles()) if (t.outcome?.kind === "ok") return t.outcome.identity.displayName;
    return this.driver.accountName();
  });

  /** Set after idle timeout or sign out; the sign-in page explains it and forces a fresh prompt. */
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
    const outcome = classify(app, res, (oid, tid) => this.driver.matches(oid, tid));
    if (outcome.kind === "reauth") {
      await this.expire();
      return;
    }
    this.outcomes.update((o) => ({ ...o, [app.code]: outcome }));
  }

  retryUnavailable() {
    for (const t of this.tiles()) if (t.state === "unavailable") void this.check(t.app);
  }

  // ------------------------------------------------------------ session lifetime

  startSession() {
    sessionStorage.removeItem(EXPIRED);
    if (this.isIdle()) {
      void this.expire();
      return;
    }
    this.touch();
    for (const e of ["pointerdown", "keydown", "touchstart"])
      window.addEventListener(e, this.onActivity, { passive: true });
  }

  private isIdle() {
    const last = Number(sessionStorage.getItem(ACTIVITY));
    return !!last && Date.now() - last >= this.cfg.idleMinutes * 60_000;
  }

  private last = 0;
  private readonly onActivity = () => {
    if (this.isIdle()) void this.expire();
    else if (Date.now() - this.last > 1000) this.touch();
  };

  private touch() {
    this.last = Date.now();
    sessionStorage.setItem(ACTIVITY, String(this.last));
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => void this.expire(), this.cfg.idleMinutes * 60_000);
  }

  private stop() {
    ++this.epoch;
    window.clearTimeout(this.timer);
    for (const e of ["pointerdown", "keydown", "touchstart"])
      window.removeEventListener(e, this.onActivity);
    this.outcomes.set({});
    sessionStorage.removeItem(ACTIVITY);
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
    if (this.driver.mode === "entra") {
      await this.driver.logout(); // leaves the page (Entra sign-out)
      return;
    }
    await this.driver.logout();
    await this.router.navigateByUrl("/dang-nhap", { replaceUrl: true });
  }
}
