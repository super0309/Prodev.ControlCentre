import { Component, input, output } from "@angular/core";

@Component({
  selector: "ui-access-frame",
  template: `
    <div class="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div class="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-white/[0.03]">
        <div class="mx-auto mb-4 flex size-14 items-center justify-center rounded-full" [class]="iconClass()">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            @if (icon() === "lock") { <rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /> }
            @else { <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /> }
          </svg>
        </div>
        <ng-content />
      </div>
    </div>
  `,
})
export class AccessFrame {
  readonly icon = input<"lock" | "clock">("lock");
  readonly iconClass = input("bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-400");
}

const title = "text-lg font-semibold text-gray-800 dark:text-white/90";
const text = "mt-2 text-sm text-gray-500 dark:text-gray-400";
const btn =
  "mt-6 inline-flex items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600";
const link =
  "mt-3 block text-sm text-gray-500 underline hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200";

/** 403 on a page or action: the user is in the app but lacks the role for this part. */
@Component({
  selector: "ui-forbidden-page",
  imports: [AccessFrame],
  template: `
    <ui-access-frame>
      <h1 class="${title}">Bạn không có quyền xem trang này</h1>
      <p class="${text}">Quyền của bạn trong {{ appName() }} không bao gồm chức năng này. Nếu cần, liên hệ quản trị viên để được cấp thêm.</p>
      @if (correlationId()) { <p class="mt-2 text-xs break-all text-gray-400">Mã tra cứu {{ correlationId() }}</p> }
      <a class="${btn}" [href]="homeUrl()">Về trang chính của ứng dụng</a>
      <a class="${link}" [href]="shellUrl()">Về Portal</a>
    </ui-access-frame>
  `,
})
export class ForbiddenPage {
  readonly appName = input("ứng dụng");
  readonly homeUrl = input("./");
  readonly shellUrl = input("/");
  readonly correlationId = input("");
}

/** /me returned 401/403: the account has no role for this app at all. */
@Component({
  selector: "ui-not-assigned-page",
  imports: [AccessFrame],
  template: `
    <ui-access-frame>
      <h1 class="${title}">Bạn chưa được cấp quyền, liên hệ quản trị viên</h1>
      <p class="${text}">Tài khoản {{ account() }} chưa được gán quyền vào {{ appName() }}.</p>
      <a class="${btn}" [href]="shellUrl()">Về Portal</a>
      <button type="button" class="${link} mx-auto" (click)="signOut.emit()">Đăng nhập bằng tài khoản khác</button>
    </ui-access-frame>
  `,
})
export class NotAssignedPage {
  readonly appName = input("ứng dụng này");
  readonly account = input("hiện tại");
  readonly shellUrl = input("/");
  readonly signOut = output<void>();
}

/**
 * Idle timeout, REAUTH_REQUIRED or signed out. "Đăng nhập lại" must call MSAL with prompt=login
 * (no silent sign-in, 15 sec.4.3); for REAUTH_REQUIRED add maxAge: 0 as well.
 */
@Component({
  selector: "ui-session-expired-page",
  imports: [AccessFrame],
  template: `
    <ui-access-frame icon="clock" iconClass="bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400">
      <h1 class="${title}">{{ reauth() ? "Thao tác này cần đăng nhập lại" : "Phiên đã hết, đăng nhập lại" }}</h1>
      <p class="${text}">
        {{ reauth()
          ? "Để bảo vệ thao tác nhạy cảm, vui lòng xác nhận lại tài khoản Microsoft của bạn."
          : "Bạn không thao tác trong " + minutes() + " phút nên phiên làm việc đã kết thúc." }}
      </p>
      <button type="button" class="${btn}" (click)="signIn.emit()" data-test="sign-in-again">Đăng nhập lại</button>
    </ui-access-frame>
  `,
})
export class SessionExpiredPage {
  readonly reauth = input(false);
  readonly minutes = input(30);
  readonly signIn = output<void>();
}
