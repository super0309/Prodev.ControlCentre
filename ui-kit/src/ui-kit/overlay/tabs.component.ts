import { Component, ElementRef, inject, input, model } from "@angular/core";

export interface TabItem {
  id: string;
  label: string;
  /** Small counter after the label, e.g. number of pending refunds. */
  badge?: number | string;
  disabled?: boolean;
}

/**
 * <ui-tabs [tabs]="tabs" [(active)]="tab" />
 * @switch (tab) { @case ('lich-su') { … } }
 * Arrow keys / Home / End move between tabs (WAI-ARIA tabs pattern). Scrolls horizontally on phones.
 */
@Component({
  selector: "ui-tabs",
  template: `
    <div role="tablist" class="flex gap-1 overflow-x-auto border-b border-gray-200 dark:border-gray-800" (keydown)="onKey($event)">
      @for (t of tabs(); track t.id) {
        <button type="button" role="tab" [id]="'tab-' + t.id" [attr.aria-selected]="t.id === active()"
                [attr.tabindex]="t.id === active() ? 0 : -1" [disabled]="t.disabled"
                class="-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition disabled:opacity-40"
                [class]="t.id === active()
                  ? 'border-brand-500 text-brand-500 dark:text-brand-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'"
                (click)="active.set(t.id)">
          {{ t.label }}
          @if (t.badge !== undefined && t.badge !== null && t.badge !== '') {
            <span class="rounded-full bg-gray-100 px-2 text-xs text-gray-600 dark:bg-white/10 dark:text-gray-300">{{ t.badge }}</span>
          }
        </button>
      }
    </div>
  `,
})
export class Tabs {
  readonly tabs = input.required<TabItem[]>();
  readonly active = model<string>("");
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  onKey(e: KeyboardEvent) {
    const enabled = this.tabs().filter((t) => !t.disabled);
    const i = enabled.findIndex((t) => t.id === this.active());
    const next =
      e.key === "ArrowRight" ? enabled[(i + 1) % enabled.length]
      : e.key === "ArrowLeft" ? enabled[(i - 1 + enabled.length) % enabled.length]
      : e.key === "Home" ? enabled[0]
      : e.key === "End" ? enabled[enabled.length - 1]
      : undefined;
    if (!next) return;
    e.preventDefault();
    this.active.set(next.id);
    queueMicrotask(() => this.el.nativeElement.querySelector<HTMLElement>("#tab-" + CSS.escape(next.id))?.focus());
  }
}
