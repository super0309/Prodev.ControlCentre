import { Component, computed, input } from "@angular/core";
import { StatusDomain, Tone, statusInfo } from "./status";

const toneClass: Record<Tone, string> = {
  success: "bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500",
  warning: "bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-orange-400",
  error: "bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500",
  info: "bg-blue-light-50 text-blue-light-500 dark:bg-blue-light-500/15 dark:text-blue-light-500",
  neutral: "bg-gray-100 text-gray-700 dark:bg-white/5 dark:text-white/80",
};

/** <ui-status-badge domain="refund" [value]="r.status" /> */
@Component({
  selector: "ui-status-badge",
  template: `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
    [class]="cls()" [attr.data-status]="value()"><span class="size-1.5 rounded-full bg-current"></span>{{ info().label }}</span>`,
})
export class StatusBadge {
  readonly domain = input.required<StatusDomain | string>();
  readonly value = input<string | null | undefined>();
  readonly info = computed(() => statusInfo(this.domain(), this.value()));
  readonly cls = computed(() => toneClass[this.info().tone]);
}
