import { Dialog, DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { Component, Injectable, computed, inject, signal } from "@angular/core";
import { firstValueFrom } from "rxjs";
import { Problem, toProblem } from "../access/problem";

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  /** "danger" paints the confirm button red (refund, revoke, delete). */
  tone?: "primary" | "danger";
  /** Ask for a reason (every API call that takes `reason`). */
  reason?: { required?: boolean; minLength?: number; label?: string; placeholder?: string };
  /**
   * Runs the API call inside the dialog. The dialog cannot be closed while it runs, shows the
   * Problem (message + code + correlationId) on failure and stays open so the user can retry.
   */
  action?: (reason: string) => Promise<unknown>;
}
export interface ConfirmResult {
  reason: string;
  result?: unknown;
}

@Component({
  selector: "ui-confirm-dialog",
  template: `
    <div class="w-[min(32rem,calc(100vw-2rem))] rounded-2xl bg-white p-6 shadow-theme-xl dark:bg-gray-900"
         role="alertdialog" aria-modal="true" aria-labelledby="ui-confirm-title">
      <h2 id="ui-confirm-title" class="text-lg font-semibold text-gray-800 dark:text-white/90">{{ o.title }}</h2>
      @if (o.message) { <p class="mt-2 text-sm text-gray-500 dark:text-gray-400 whitespace-pre-line">{{ o.message }}</p> }
      @if (o.reason) {
        <label class="mt-4 block text-sm font-medium text-gray-700 dark:text-gray-300" for="ui-confirm-reason">
          {{ o.reason.label ?? "Lý do" }} @if (required) { <span class="text-error-500">*</span> }
        </label>
        <textarea id="ui-confirm-reason" rows="3" [disabled]="busy()" [value]="reason()"
                  (input)="reason.set($any($event.target).value)" [attr.placeholder]="o.reason.placeholder ?? ''"
                  class="mt-1.5 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm text-gray-800 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 focus:outline-hidden dark:border-gray-700 dark:text-white/90"></textarea>
        @if (reasonHint()) { <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">{{ reasonHint() }}</p> }
      }
      @if (problem(); as p) {
        <div class="mt-4 rounded-lg border border-error-500 bg-error-50 p-3 text-sm text-gray-700 dark:border-error-500/30 dark:bg-error-500/15 dark:text-gray-300" role="alert">
          {{ p.message }}
          @if (p.code || p.correlationId) {
            <div class="mt-1 text-xs break-all">@if (p.code) { Mã lỗi <b>{{ p.code }}</b> · } @if (p.correlationId) { Mã tra cứu <b>{{ p.correlationId }}</b> }</div>
          }
        </div>
      }
      <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" class="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
                [disabled]="busy()" (click)="ref.close()">{{ o.cancelText ?? "Hủy" }}</button>
        <button type="button" data-test="confirm" class="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                [class]="o.tone === 'danger' ? 'bg-error-500 hover:bg-error-600' : 'bg-brand-500 hover:bg-brand-600'"
                [disabled]="busy() || !reasonOk()" (click)="confirm()">
          @if (busy()) { <span class="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span> }
          {{ o.confirmText ?? "Xác nhận" }}
        </button>
      </div>
    </div>
  `,
})
class ConfirmDialogComponent {
  readonly o = inject<ConfirmOptions>(DIALOG_DATA);
  readonly ref = inject<DialogRef<ConfirmResult>>(DialogRef);
  readonly reason = signal("");
  readonly busy = signal(false);
  readonly problem = signal<Problem | null>(null);
  readonly required = !!this.o.reason && this.o.reason.required !== false;
  private readonly min = this.o.reason?.minLength ?? (this.required ? 5 : 0);
  readonly reasonOk = computed(() => !this.o.reason || !this.required || this.reason().trim().length >= this.min);
  readonly reasonHint = computed(() =>
    this.required && !this.reasonOk() ? `Nhập ít nhất ${this.min} ký tự.` : "",
  );

  async confirm() {
    if (!this.reasonOk() || this.busy()) return;
    const reason = this.reason().trim();
    if (!this.o.action) {
      this.ref.close({ reason });
      return;
    }
    this.busy.set(true);
    this.ref.disableClose = true; // ESC and backdrop do nothing while sending
    this.problem.set(null);
    try {
      const result = await this.o.action(reason);
      this.ref.close({ reason, result });
    } catch (e) {
      this.problem.set(toProblem(e));
    } finally {
      this.busy.set(false);
      this.ref.disableClose = false;
    }
  }
}

/**
 * const ok = await confirm.ask({ title: "Duyệt hoàn tiền?", tone: "danger", reason: { required: true },
 *                                action: (reason) => firstValueFrom(api.approve(id, reason)) });
 * if (ok) toast.success("Đã duyệt");
 * Resolves null when cancelled.
 */
@Injectable({ providedIn: "root" })
export class ConfirmService {
  private readonly dialog = inject(Dialog);

  async ask(options: ConfirmOptions): Promise<ConfirmResult | null> {
    const ref = this.dialog.open<ConfirmResult, ConfirmOptions>(ConfirmDialogComponent, {
      data: options,
      backdropClass: ["bg-gray-900/50", "backdrop-blur-[2px]"],
      autoFocus: options.reason ? "#ui-confirm-reason" : "first-tabbable",
      restoreFocus: true,
    });
    return (await firstValueFrom(ref.closed)) ?? null;
  }
}
