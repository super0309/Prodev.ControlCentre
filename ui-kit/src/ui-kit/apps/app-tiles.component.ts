import { Component, input } from "@angular/core";
import { AppEntry, Outcome, TileState } from "./access-rules";
import { AppIcon } from "./app-icon";

export interface AppTile {
  app: AppEntry;
  state: TileState;
  outcome?: Outcome;
}

/** The Shell's centre grid (19 sec.3.3). Hidden tiles are not rendered; unavailable ones are disabled. */
@Component({
  selector: "ui-app-tiles",
  imports: [AppIcon],
  template: `
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-test="tiles">
      @for (t of tiles(); track t.app.code) {
        @switch (t.state) {
          @case ("checking") {
            <div class="ui-tile animate-pulse" [attr.data-tile]="t.app.code" data-state="checking" aria-busy="true">
              <div class="size-12 rounded-xl bg-gray-100 dark:bg-white/5"></div>
              <div class="mt-4 h-4 w-32 rounded bg-gray-100 dark:bg-white/5"></div>
              <div class="mt-2 h-3 w-20 rounded bg-gray-100 dark:bg-white/5"></div>
              <span class="sr-only">Đang kiểm tra quyền {{ t.app.name }}</span>
            </div>
          }
          @case ("enabled") {
            <a class="ui-tile ui-tile-link" [href]="t.app.path" [attr.data-tile]="t.app.code" data-state="enabled">
              <div class="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
                <ui-app-icon [name]="t.app.icon" [size]="24" />
              </div>
              <div class="mt-4 flex items-center justify-between gap-2">
                <span class="text-lg font-semibold text-gray-800 dark:text-white/90">{{ t.app.name }}</span>
                <ui-app-icon name="arrow" class="text-gray-400" />
              </div>
              <div class="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">{{ roles(t) }}</div>
            </a>
          }
          @case ("unavailable") {
            <div class="ui-tile opacity-80" [attr.data-tile]="t.app.code" data-state="unavailable" aria-disabled="true">
              <div class="flex size-12 items-center justify-center rounded-xl bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400">
                <ui-app-icon name="alert" [size]="24" />
              </div>
              <div class="mt-4 text-lg font-semibold text-gray-500 dark:text-gray-400">{{ t.app.name }}</div>
              <div class="mt-1 text-sm text-gray-500 dark:text-gray-400">Tạm không truy cập được</div>
              <div class="mt-2 text-xs break-all text-gray-400">{{ detail(t) }}</div>
            </div>
          }
        }
      }
    </div>
  `,
  styles: `
    .ui-tile { display:block; border-radius:1rem; border:1px solid var(--color-gray-200); background:#fff; padding:1.25rem; }
    .ui-tile-link { transition: border-color .15s, box-shadow .15s; }
    .ui-tile-link:hover { border-color:var(--color-brand-300); box-shadow:var(--shadow-theme-md); }
    .ui-tile-link:focus-visible { outline:2px solid var(--color-brand-500); outline-offset:2px; }
    :host-context(.dark) .ui-tile { border-color:var(--color-gray-800); background:rgb(255 255 255 / .03); }
    :host-context(.dark) .ui-tile-link:hover { border-color:var(--color-brand-800); }
  `,
})
export class AppTiles {
  readonly tiles = input.required<AppTile[]>();

  roles(t: AppTile) {
    return t.outcome?.kind === "ok" ? t.outcome.identity.roles.join(", ") : "";
  }
  detail(t: AppTile) {
    if (t.outcome?.kind !== "unavailable") return "";
    const o = t.outcome;
    const parts = [o.status ? "HTTP " + o.status : "Không kết nối được"];
    if (o.code) parts.push(o.code);
    if (o.correlationId) parts.push("Mã tra cứu " + o.correlationId);
    return parts.join(" · ");
  }
}
