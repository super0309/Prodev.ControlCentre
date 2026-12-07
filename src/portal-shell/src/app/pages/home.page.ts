import { Component, OnInit, inject } from "@angular/core";
import { AppIcon, AppSwitcher, AppTiles } from "@prodev/ui-kit";
import { AuthDriver } from "../access/driver";
import { AccessService } from "../access/access.service";
import { Theme } from "../layout/theme";

@Component({
  selector: "app-home-page",
  imports: [AppIcon, AppTiles, AppSwitcher],
  template: `
    <header class="sticky top-0 z-10 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="/" class="flex min-w-0 items-center gap-3">
          <img src="prodev.svg" alt="" width="32" height="32" />
          <span class="truncate font-semibold text-gray-800 dark:text-white/90">PRODEV Control Centre</span>
        </a>
        <div class="flex items-center gap-2">
          @if (driver.mode === "fixture") { <span class="badge-warning">DEV · số giả</span> }
          <ui-app-switcher [identity]="access.identity()" />
          <button type="button" class="icon-btn" (click)="theme.toggle()"
                  [attr.aria-label]="theme.dark() ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'">
            <ui-app-icon [name]="theme.dark() ? 'sun' : 'moon'" />
          </button>
          <span class="hidden max-w-48 truncate text-sm text-gray-700 sm:block dark:text-gray-300" data-test="user">
            {{ access.displayName() }}
          </span>
          <button type="button" class="btn-outline" (click)="access.logout()" data-test="logout" aria-label="Đăng xuất">
            <ui-app-icon name="logout" [size]="18" /><span class="hidden sm:inline">Đăng xuất</span>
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
              <ui-app-icon name="lock" />
            </div>
            <p class="font-medium text-gray-800 dark:text-white/90">Bạn chưa được cấp quyền, liên hệ quản trị viên.</p>
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Tài khoản hiện chưa có quyền vào ứng dụng quản trị nào.</p>
          </div>
        }
        @case ("error") {
          <div class="alert-error mt-6 flex flex-wrap items-center justify-between gap-3" role="alert" data-test="error">
            <span>Chưa kiểm tra được quyền truy cập do lỗi tạm thời. Vui lòng thử lại.</span>
            <button type="button" class="btn-outline" (click)="access.retryUnavailable()">
              <ui-app-icon name="refresh" [size]="16" /> Thử lại
            </button>
          </div>
        }
        @case ("partial") {
          <div class="alert-warning mt-6 flex flex-wrap items-center justify-between gap-3" role="status" data-test="partial">
            <span>Một số ứng dụng tạm thời không truy cập được.</span>
            <button type="button" class="btn-outline" (click)="access.retryUnavailable()">
              <ui-app-icon name="refresh" [size]="16" /> Thử lại
            </button>
          </div>
        }
      }

      <ui-app-tiles class="mt-6 block" [tiles]="access.tiles()" />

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
}
