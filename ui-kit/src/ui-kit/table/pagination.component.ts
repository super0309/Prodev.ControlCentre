import { Component, computed, input, output } from "@angular/core";
import { pageItems, totalPages } from "./table-state";

/**
 * Page mode:   <ui-pagination [page]="p" [total]="total" [pageSize]="20" (pageChange)="load($event)" />
 * Cursor mode: <ui-pagination mode="cursor" [hasPrevious]="trail.hasPrevious" [hasNext]="!!nextCursor"
 *                (previous)="…" (next)="…" />
 */
@Component({
  selector: "ui-pagination",
  template: `
    <nav class="flex flex-wrap items-center justify-between gap-3 text-sm" aria-label="Phân trang">
      <button type="button" class="pg-btn" [disabled]="!canPrev()" (click)="prev()" data-test="prev">‹ Trước</button>
      @if (mode() === "page") {
        <ul class="hidden items-center gap-1 sm:flex">
          @for (it of items(); track $index) {
            @if (it === "…") { <li class="px-2 text-gray-400">…</li> }
            @else {
              <li><button type="button" class="pg-num" [attr.aria-current]="it === page() ? 'page' : null"
                          [class.pg-active]="it === page()" (click)="pageChange.emit(+it)">{{ it }}</button></li>
            }
          }
        </ul>
        <span class="text-gray-500 sm:hidden dark:text-gray-400">Trang {{ page() }}/{{ pages() }}</span>
      } @else {
        <span class="text-gray-500 dark:text-gray-400">Trang {{ cursorPage() }}</span>
      }
      <button type="button" class="pg-btn" [disabled]="!canNext()" (click)="next_()" data-test="next">Sau ›</button>
    </nav>
  `,
  styles: `
    .pg-btn { display:inline-flex; align-items:center; border-radius:.5rem; border:1px solid var(--color-gray-300);
      padding:.5rem .875rem; font-weight:500; color:var(--color-gray-700); }
    .pg-btn:disabled { opacity:.45; cursor:not-allowed }
    .pg-num { min-width:2.25rem; height:2.25rem; border-radius:.5rem; color:var(--color-gray-700); }
    .pg-num:hover { background:var(--color-gray-100) }
    .pg-active, .pg-active:hover { background:var(--color-brand-500); color:#fff }
    :host-context(.dark) .pg-btn { border-color:var(--color-gray-700); color:var(--color-gray-300) }
    :host-context(.dark) .pg-num { color:var(--color-gray-300) }
    :host-context(.dark) .pg-num:hover { background:rgb(255 255 255 / .05) }
    :host-context(.dark) .pg-active { color:#fff; background:var(--color-brand-500) }
  `,
})
export class Pagination {
  readonly mode = input<"page" | "cursor">("page");
  readonly page = input(1);
  readonly total = input(0);
  readonly pageSize = input(20);
  readonly hasPrevious = input(false);
  readonly hasNext = input(false);
  /** Cursor mode: 1-based index shown to the user. */
  readonly cursorPage = input(1);
  readonly pageChange = output<number>();
  readonly previous = output<void>();
  readonly next = output<void>();

  readonly pages = computed(() => totalPages(this.total(), this.pageSize()));
  readonly items = computed(() => pageItems(this.page(), this.pages()));
  canPrev() {
    return this.mode() === "page" ? this.page() > 1 : this.hasPrevious();
  }
  canNext() {
    return this.mode() === "page" ? this.page() < this.pages() : this.hasNext();
  }
  prev() {
    if (this.mode() === "page") this.pageChange.emit(this.page() - 1);
    else this.previous.emit();
  }
  next_() {
    if (this.mode() === "page") this.pageChange.emit(this.page() + 1);
    else this.next.emit();
  }
}
