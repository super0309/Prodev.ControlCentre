import { Component, input } from "@angular/core";

/** <ui-spinner /> or <ui-spinner [size]="16" label="Đang lưu" /> */
@Component({
  selector: "ui-spinner",
  template: `<span role="status" class="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
    <svg class="animate-spin text-brand-500" [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".2" stroke-width="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
    </svg>
    @if (showLabel()) { <span>{{ label() }}</span> } @else { <span class="sr-only">{{ label() }}</span> }
  </span>`,
})
export class Spinner {
  readonly size = input(20);
  readonly label = input("Đang tải…");
  readonly showLabel = input(false);
}

/** Placeholder bars while data loads. <ui-skeleton [lines]="3" /> */
@Component({
  selector: "ui-skeleton",
  template: `<div class="animate-pulse space-y-2" aria-hidden="true">
    @for (w of widths(); track $index) {
      <div class="h-3 rounded bg-gray-200 dark:bg-white/10" [style.width]="w"></div>
    }
  </div>`,
})
export class Skeleton {
  readonly lines = input(3);
  widths() {
    return Array.from({ length: this.lines() }, (_, i) => (i === this.lines() - 1 && i > 0 ? "60%" : "100%"));
  }
}

/** <ui-empty-state title="Chưa có đơn" description="…"><button …>Tạo</button></ui-empty-state> */
@Component({
  selector: "ui-empty-state",
  template: `<div class="flex flex-col items-center justify-center px-4 py-10 text-center">
    <div class="mb-3 flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-white/5">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <path d="M3 7l9-4 9 4-9 4-9-4Z M3 7v10l9 4 9-4V7 M12 11v10" stroke-linejoin="round" />
      </svg>
    </div>
    <p class="font-medium text-gray-800 dark:text-white/90">{{ title() }}</p>
    @if (description()) { <p class="mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">{{ description() }}</p> }
    <div class="mt-4 empty:hidden"><ng-content /></div>
  </div>`,
})
export class EmptyState {
  readonly title = input("Chưa có dữ liệu");
  readonly description = input("");
}
