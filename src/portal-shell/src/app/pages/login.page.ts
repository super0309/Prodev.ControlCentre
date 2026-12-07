import { Component, inject, signal } from "@angular/core";
import { NgComponentOutlet } from "@angular/common";
import { Router } from "@angular/router";
import { AuthDriver } from "../access/driver";
import { AccessService } from "../access/access.service";
import { AppIcon } from "@prodev/ui-kit";
import { Theme } from "../layout/theme";

@Component({
  selector: "app-login-page",
  imports: [AppIcon, NgComponentOutlet],
  template: `
    <div class="min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <div class="w-full max-w-xl">
        <div class="flex items-center justify-between mb-8">
          <div class="flex items-center gap-3">
            <img src="prodev.svg" alt="" width="40" height="40" />
            <div>
              <div class="text-title-sm font-semibold text-gray-800 dark:text-white/90">PRODEV Control Centre</div>
              <div class="text-sm text-gray-500 dark:text-gray-400">Cổng quản trị nội bộ</div>
            </div>
          </div>
          <button type="button" class="icon-btn" (click)="theme.toggle()"
                  [attr.aria-label]="theme.dark() ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'">
            <ui-app-icon [name]="theme.dark() ? 'sun' : 'moon'" />
          </button>
        </div>

        <div class="card p-6 sm:p-8">
          <h1 class="text-title-lg font-semibold text-gray-800 dark:text-white/90">Đăng nhập</h1>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Dành cho nhân viên Prodev. Đăng nhập một lần để dùng PickleCup Admin, Billing Centre và Sale Management.
          </p>

          @if (access.expired()) {
            <div class="mt-5 alert-warning" role="status">
              Phiên làm việc đã kết thúc. Vui lòng đăng nhập lại.
            </div>
          }
          @if (driver.configProblem) {
            <div class="mt-5 alert-error" role="alert">{{ driver.configProblem }}</div>
          }

          @if (driver.mode === "entra") {
            <button type="button" class="btn-primary mt-6 w-full" [disabled]="!!driver.configProblem || busy()"
                    (click)="signIn('entra')">
              <svg width="18" height="18" viewBox="0 0 21 21" aria-hidden="true">
                <rect x="1" y="1" width="9" height="9" fill="#f25022" /><rect x="11" y="1" width="9" height="9" fill="#7fba00" />
                <rect x="1" y="11" width="9" height="9" fill="#00a4ef" /><rect x="11" y="11" width="9" height="9" fill="#ffb900" />
              </svg>
              {{ busy() ? "Đang chuyển tới Microsoft…" : "Đăng nhập bằng tài khoản Microsoft công ty" }}
            </button>
            <p class="mt-3 text-xs text-gray-500 dark:text-gray-400">
              Tài khoản Microsoft Entra ID của công ty. Quyền vào từng ứng dụng do quản trị viên cấp.
            </p>
          } @else if (driver.loginPanel) {
            <ng-container *ngComponentOutlet="driver.loginPanel" />
          }
        </div>
        <p class="mt-6 text-center text-xs text-gray-400">Khách hàng PickleCup đăng nhập tại picklecup.vn, không dùng cổng này.</p>
      </div>
    </div>
  `,
})
export class LoginPage {
  readonly driver = inject(AuthDriver);
  readonly access = inject(AccessService);
  readonly theme = inject(Theme);
  private readonly router = inject(Router);
  readonly busy = signal(false);


  async signIn(id: string) {
    this.busy.set(true);
    try {
      await this.driver.login(id, this.access.expired());
      if (this.driver.signedIn()) await this.router.navigateByUrl("/", { replaceUrl: true });
    } finally {
      this.busy.set(this.driver.mode === "entra"); // Entra keeps the spinner while the page leaves
    }
  }
}
