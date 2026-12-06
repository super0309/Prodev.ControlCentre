import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition } from "@angular/cdk/overlay";
import { Component, computed, input, signal } from "@angular/core";
import { readAppAccess } from "./access-cache";
import { AppEntry, sortedApps } from "./access-rules";
import { AppIcon } from "./app-icon";
import { APP_CATALOG } from "./catalog.generated";

interface SwitchItem {
  app: AppEntry;
  state: "current" | "enabled" | "unavailable";
}

/**
 * Header button of all four admin apps (19 sec.3.3, D-01). Lists the apps the user may open, from the
 * short-lived record the Shell wrote (access-cache.ts), plus "Trang chủ Portal".
 * <ui-app-switcher current="BILLING_ADMIN" [identity]="session.user()" />
 * Navigation is a full page load (window.location), never a shared router or a token hand-off.
 * Unknown (no fresh record for this oid+tid): only the current app and the Portal link; the Portal re-checks.
 */
@Component({
  selector: "ui-app-switcher",
  imports: [CdkConnectedOverlay, CdkOverlayOrigin, AppIcon],
  template: `
    <button type="button" cdkOverlayOrigin #origin="cdkOverlayOrigin" (click)="toggle()"
            class="flex size-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
            aria-label="Chuyển ứng dụng" aria-haspopup="menu" [attr.aria-expanded]="open()" data-test="app-switcher">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        @for (p of dots; track $index) { <circle [attr.cx]="p[0]" [attr.cy]="p[1]" r="2" /> }
      </svg>
    </button>
    <ng-template cdkConnectedOverlay [cdkConnectedOverlayOrigin]="origin" [cdkConnectedOverlayOpen]="open()"
                 [cdkConnectedOverlayPositions]="positions" [cdkConnectedOverlayHasBackdrop]="true"
                 cdkConnectedOverlayBackdropClass="cdk-overlay-transparent-backdrop"
                 (backdropClick)="open.set(false)" (detach)="open.set(false)" (overlayKeydown)="onKey($event)">
      <div role="menu" class="w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-900"
           data-test="app-switcher-panel">
        <div class="px-2 pb-2 text-xs font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400">Ứng dụng</div>
        <div class="grid grid-cols-3 gap-1">
          @for (it of items(); track it.app.code) {
            @if (it.state === "unavailable") {
              <span role="menuitem" aria-disabled="true" class="flex flex-col items-center gap-1.5 rounded-xl p-2.5 text-center text-xs text-gray-400 opacity-70"
                    [attr.data-switch]="it.app.code" title="Tạm không truy cập được">
                <span class="flex size-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-white/5"><ui-app-icon [name]="it.app.icon" /></span>
                {{ it.app.name }}
              </span>
            } @else {
              <a role="menuitem" [href]="it.app.path" [attr.aria-current]="it.state === 'current' ? 'page' : null" [attr.data-switch]="it.app.code"
                 class="flex flex-col items-center gap-1.5 rounded-xl p-2.5 text-center text-xs font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                 [class.bg-brand-25]="it.state === 'current'">
                <span class="flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400"><ui-app-icon [name]="it.app.icon" /></span>
                {{ it.app.name }}
              </a>
            }
          }
        </div>
        @if (!known()) {
          <p class="px-2 pt-2 text-xs text-gray-500 dark:text-gray-400">Mở Portal để xem mọi ứng dụng bạn được dùng.</p>
        }
        <a role="menuitem" [href]="shellUrl()" class="mt-2 flex items-center justify-between rounded-lg border-t border-gray-100 px-2 pt-3 text-sm font-medium text-brand-500 dark:border-gray-800 dark:text-brand-400"
           data-test="to-portal">
          Trang chủ Portal <ui-app-icon name="arrow" [size]="16" />
        </a>
      </div>
    </ng-template>
  `,
})
export class AppSwitcher {
  /** Code of the app this header belongs to (app-catalog.json), "" for the Shell. */
  readonly current = input("");
  /** oid + tid of the signed-in user, from the app's own /me. null while unknown. */
  readonly identity = input<{ oid: string; tid: string } | null>(null);
  readonly shellUrl = input("/");
  readonly open = signal(false);
  private readonly stamp = signal(0);

  readonly dots = [5, 12, 19].flatMap((y) => [5, 12, 19].map((x) => [x, y]));
  readonly positions: ConnectedPosition[] = [
    { originX: "end", originY: "bottom", overlayX: "end", overlayY: "top", offsetY: 8 },
    { originX: "start", originY: "bottom", overlayX: "start", overlayY: "top", offsetY: 8 },
  ];

  private readonly record = computed(() => {
    this.stamp(); // re-read on every open
    const who = this.identity();
    return who ? readAppAccess(who) : null;
  });
  readonly known = computed(() => !!this.record());
  readonly items = computed<SwitchItem[]>(() => {
    const rec = this.record();
    return sortedApps(APP_CATALOG).flatMap((app): SwitchItem[] => {
      if (app.code === this.current()) return [{ app, state: "current" }];
      const s = rec?.apps[app.code];
      return s ? [{ app, state: s }] : [];
    });
  });

  toggle() {
    this.stamp.update((n) => n + 1);
    this.open.update((o) => !o);
  }
  onKey(e: KeyboardEvent) {
    if (e.key === "Escape") this.open.set(false);
  }
}
