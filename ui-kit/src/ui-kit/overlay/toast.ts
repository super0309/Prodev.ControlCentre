import { Component, Injectable, inject, signal } from "@angular/core";
import { Problem, toProblem } from "../access/problem";

export type ToastKind = "success" | "error" | "warning" | "info";
export interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
  code?: string;
  correlationId?: string;
}

/**
 * toast.success("Đã lưu cấu hình");
 * toast.error(err)              // any HttpErrorResponse / Problem: shows message + code + correlationId
 * toast.error("Không gửi được", err)
 * Place <ui-toast-host /> once in the root component.
 */
@Injectable({ providedIn: "root" })
export class ToastService {
  readonly items = signal<ToastItem[]>([]);
  private seq = 0;

  success(message: string) {
    return this.push("success", message, 5000);
  }
  info(message: string) {
    return this.push("info", message, 5000);
  }
  warning(message: string) {
    return this.push("warning", message, 8000);
  }
  /** Errors stay until closed: support needs the code and correlationId. */
  error(messageOrError: unknown, error?: unknown) {
    const p: Problem | null =
      typeof messageOrError === "string" ? (error === undefined ? null : toProblem(error)) : toProblem(messageOrError);
    const message = typeof messageOrError === "string" ? messageOrError : p!.message;
    return this.push("error", message, 0, p?.code, p?.correlationId);
  }

  dismiss(id: number) {
    this.items.update((list) => list.filter((t) => t.id !== id));
  }

  private push(kind: ToastKind, message: string, ttl: number, code?: string, correlationId?: string) {
    const id = ++this.seq;
    this.items.update((list) => [...list.slice(-4), { id, kind, message, code, correlationId }]);
    if (ttl) setTimeout(() => this.dismiss(id), ttl);
    return id;
  }
}

const tone: Record<ToastKind, string> = {
  success: "border-success-500 bg-success-50 dark:border-success-500/30 dark:bg-success-500/15",
  error: "border-error-500 bg-error-50 dark:border-error-500/30 dark:bg-error-500/15",
  warning: "border-warning-500 bg-warning-50 dark:border-warning-500/30 dark:bg-warning-500/15",
  info: "border-blue-light-500 bg-blue-light-50 dark:border-blue-light-500/30 dark:bg-blue-light-500/15",
};

@Component({
  selector: "ui-toast-host",
  template: `
    <div class="pointer-events-none fixed inset-x-0 bottom-0 z-[100000] flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:right-0 sm:items-end"
         aria-live="polite">
      @for (t of toast.items(); track t.id) {
        <div class="pointer-events-auto w-full max-w-sm rounded-xl border p-3 text-sm text-gray-800 shadow-theme-lg dark:text-white/90"
             [class]="tone[t.kind]" [attr.role]="t.kind === 'error' ? 'alert' : 'status'" [attr.data-toast]="t.kind">
          <div class="flex items-start gap-3">
            <p class="flex-1">{{ t.message }}</p>
            <button type="button" class="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white"
                    aria-label="Đóng thông báo" (click)="toast.dismiss(t.id)">✕</button>
          </div>
          @if (t.code || t.correlationId) {
            <div class="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              @if (t.code) { <span>Mã lỗi <b>{{ t.code }}</b></span> }
              @if (t.correlationId) {
                <span class="break-all">Mã tra cứu <b>{{ t.correlationId }}</b></span>
                <button type="button" class="underline" (click)="copy(t.correlationId)">Sao chép</button>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ToastHost {
  readonly toast = inject(ToastService);
  readonly tone = tone;
  copy(text: string) {
    void navigator.clipboard?.writeText(text).then(() => this.toast.info("Đã sao chép mã tra cứu"));
  }
}
