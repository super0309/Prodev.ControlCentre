import { Injectable, NgZone, inject, signal } from "@angular/core";

export interface IdleOptions {
  /** From the app config (config.json idleMinutes), default 30 (15 sec.4.3, A-07). */
  minutes?: number;
  /** sessionStorage key of the last activity, one per app, e.g. "billing.lastActivity". */
  storageKey: string;
  /**
   * Called once when the user has been idle too long. The app clears its MSAL cache
   * (msal.clearCache()), shows the session-expired page and signs in again with prompt=login.
   */
  onExpire: () => void | Promise<void>;
}

const EVENTS = ["pointerdown", "keydown", "touchstart", "wheel"] as const;

/**
 * Ends the session after N minutes without mouse, keyboard, touch or API call.
 * idle.start({ storageKey: "billing.lastActivity", minutes: cfg.idleMinutes, onExpire: () => session.expire() });
 * In the HTTP interceptor: idle.touch() on every API call.
 * The last activity is kept in sessionStorage, so a reload after a long break still expires.
 */
@Injectable({ providedIn: "root" })
export class IdleTimeoutService {
  private readonly zone = inject(NgZone);
  readonly expired = signal(false);
  private opts?: Required<IdleOptions>;
  private timer?: ReturnType<typeof setTimeout>;
  private last = 0;

  start(options: IdleOptions) {
    this.stop();
    this.opts = { minutes: 30, ...options };
    this.expired.set(false);
    if (this.isIdle()) {
      void this.expire();
      return;
    }
    this.touch();
    this.zone.runOutsideAngular(() => {
      for (const e of EVENTS) window.addEventListener(e, this.onEvent, { passive: true });
    });
  }

  /** Record activity now (user input or API call). Ignored when not started or already expired. */
  touch() {
    if (!this.opts || this.expired()) return;
    if (this.isIdle()) {
      void this.expire();
      return;
    }
    this.last = Date.now();
    sessionStorage.setItem(this.opts.storageKey, String(this.last));
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.zone.run(() => void this.expire()), this.opts.minutes * 60_000);
  }

  /** Stop watching (sign out). Clears the stored activity time. */
  stop() {
    clearTimeout(this.timer);
    for (const e of EVENTS) window.removeEventListener(e, this.onEvent);
    if (this.opts) sessionStorage.removeItem(this.opts.storageKey);
    this.opts = undefined;
  }

  private readonly onEvent = () => {
    if (Date.now() - this.last > 1000) this.zone.run(() => this.touch());
  };

  private isIdle() {
    const last = Number(sessionStorage.getItem(this.opts!.storageKey));
    return !!last && Date.now() - last >= this.opts!.minutes * 60_000;
  }

  private async expire() {
    if (!this.opts || this.expired()) return;
    const { onExpire } = this.opts;
    this.expired.set(true);
    this.stop();
    await onExpire();
  }
}
