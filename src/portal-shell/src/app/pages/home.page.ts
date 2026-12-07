import { Component, OnInit, inject } from "@angular/core";
import { AuthDriver } from "../access/driver";
import { AccessService } from "../access/access.service";
import { Icon } from "../layout/icon";
import { Theme } from "../layout/theme";

@Component({
  selector: "app-home-page",
  imports: [Icon],
  template: `
    <header class="sticky top-0 z-10 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="/" class="flex items-center gap-3 min-w-0">
          <img src="prodev.svg" alt="" width="32" height="32" />
          <span class="truncate font-semibold text-gray-800 dark:text-white/90">PRODEV Control Centre</span>
        </a>
        <div class="flex items-center gap-2">
          @if (driver.mode === "fixture") { <span class="badge-warning">DEV · số giả</span> }
          <button type="button" class="icon-btn" (click)="theme.toggle()"
                  [attr.aria-label]="theme.dark() ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'">
            <app-icon [name]="theme.dark() ? 'sun' : 'moon'" />
          </button>
          <span class="hidden sm:block max-w-48 truncate text-sm text-gray-700 dark:text-gray-300" data-test="user">
            {{ access.displayName() }}
          </span>
          <button type="button" class="btn-outline" (click)="access.logout()" data-test="logout">
            <app-icon name="logout" [size]="18" /><span class="hidden sm:inline">Đăng xuất</span>
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 class="text-title-lg font-semibold text-gray-800 dark:text-white/90">Ứng dụng của bạn</h1>
      <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Xin chào {{ access.displayName() }}. Bạn chỉ thấy các ứng dụng đã được cấp quyền.
      </p>

      @switch (access.summary()) {
        @case ("denied") {
          <div class="card mt-8 p-8 text-center" data-test="denied">
            <div class="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-white/5">
              <app-icon name="lock" />
            </div>
            <p class="font-medium text-gray-800 dark:text-white/90">Bạn chưa được cấp quyền, liên hệ quản trị viên.</p>
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Tài khoản hiện chưa có quyền vào ứng dụng quản trị nào.</p>
          </div>
        }
        @case ("error") {
          <div class="alert-error mt-6 flex flex-wrap items-center justify-between gap-3" role="alert" data-test="error">
            <span>Chưa kiểm tra được quyền truy cập do lỗi tạm thời. Vui lòng thử lại.</span>
            <button type="button" class="btn-outline" (click)="access.retryUnavailable()">
              <app-icon name="refresh" [size]="16" /> Thử lại
            </button>
          </div>
        }
        @case ("partial") {
          <div class="alert-warning mt-6 flex flex-wrap items-center justify-between gap-3" role="status" data-test="partial">
            <span>Một số ứng dụng tạm thời không truy cập được.</span>
            <button type="button" class="btn-outline" (click)="access.retryUnavailable()">
              <app-icon name="refresh" [size]="16" /> Thử lại
            </button>
          </div>
        }
      }

      <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-test="tiles">
        @for (t of access.tiles(); track t.app.code) {
          @switch (t.state) {
            @case ("checking") {
              <div class="card p-5 animate-pulse" [attr.data-tile]="t.app.code" data-state="checking" aria-busy="true">
                <div class="size-12 rounded-xl bg-gray-100 dark:bg-white/5"></div>
                <div class="mt-4 h-4 w-32 rounded bg-gray-100 dark:bg-white/5"></div>
                <div class="mt-2 h-3 w-20 rounded bg-gray-100 dark:bg-white/5"></div>
                <span class="sr-only">Đang kiểm tra quyền {{ t.app.name }}</span>
              </div>
            }
            @case ("enabled") {
              <a class="card tile p-5" [href]="t.app.path" [attr.data-tile]="t.app.code" data-state="enabled">
                <div class="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
                  <app-icon [name]="t.app.icon" [size]="24" />
                </div>
                <div class="mt-4 flex items-center justify-between gap-2">
                  <span class="text-lg font-semibold text-gray-800 dark:text-white/90">{{ t.app.name }}</span>
                  <app-icon name="arrow" class="text-gray-400" />
                </div>
                <div class="mt-1 text-xs text-gray-500 dark:text-gray-400 truncate">{{ roles(t) }}</div>
              </a>
            }
            @case ("unavailable") {
              <div class="card p-5 opacity-80" [attr.data-tile]="t.app.code" data-state="unavailable" aria-disabled="true">
                <div class="flex size-12 items-center justify-center rounded-xl bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400">
                  <app-icon name="alert" [size]="24" />
                </div>
                <div class="mt-4 text-lg font-semibold text-gray-500 dark:text-gray-400">{{ t.app.name }}</div>
                <div class="mt-1 text-sm text-gray-500 dark:text-gray-400">Tạm không truy cập được</div>
                @if (t.outcome?.kind === "unavailable") {
                  <div class="mt-2 text-xs text-gray-400 break-all">
                    {{ detail(t) }}
                  </div>
                }
              </div>
            }
          }
        }
      </div>

      <p class="mt-10 text-xs text-gray-400">Danh mục ứng dụng v{{ access.catalogVersion }}. Mỗi ứng dụng tự kiểm tra lại quyền khi mở.</p>
    </main>
  `,
})
export class HomePage implements OnInit {
  readonly driver = inject(AuthDriver);
  readonly access = inject(AccessService);
  readonly theme = inject(Theme);

  ngOnInit() {
    this.access.startSession();
    void this.access.checkAll();
  }

  roles(t: { outcome?: { kind: string } }) {
    const o = t.outcome as { kind: "ok"; identity: { roles: string[] } } | undefined;
    return o?.kind === "ok" ? o.identity.roles.join(", ") : "";
  }

  detail(t: { outcome?: unknown }) {
    const o = t.outcome as { status: number; code: string; correlationId: string };
    const parts = [o.status ? "HTTP " + o.status : "Không kết nối được"];
    if (o.code) parts.push(o.code);
    if (o.correlationId) parts.push("Mã tra cứu " + o.correlationId);
    return parts.join(" · ");
  }
}
