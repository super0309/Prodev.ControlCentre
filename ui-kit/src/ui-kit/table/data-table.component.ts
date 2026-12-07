import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  Directive,
  OnInit,
  TemplateRef,
  computed,
  contentChild,
  contentChildren,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import { Problem, toProblem } from "../access/problem";
import { EmptyState, Spinner } from "../feedback/feedback";
import { formatVnDate, formatVnDateTime, formatVnd } from "../format/format";
import { StatusBadge } from "../status/status-badge.component";
import { Pagination } from "./pagination.component";
import {
  CursorTrail,
  Sort,
  TableQuery,
  nextSort,
  pageCheckState,
  sortParam,
  toggleAll,
  toggleKey,
} from "./table-state";

export interface Column<T = any> {
  key: string;
  label: string;
  sortable?: boolean;
  align?: "left" | "right" | "center";
  /** Value of the cell; default row[key]. */
  value?: (row: T) => unknown;
  /** Built-in rendering. A <ng-template uiCell="key"> wins over this. */
  format?: "vnd" | "datetime" | "date" | "status";
  /** Status domain for format "status" (see status.ts). */
  statusDomain?: string;
  /** Not shown on the phone card. */
  hideOnMobile?: boolean;
  /** Keep this column visible while scrolling sideways (first data column). */
  sticky?: boolean;
}
export interface FilterDef {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

/** <ng-template uiCell="status" let-row>…</ng-template> */
@Directive({ selector: "ng-template[uiCell]" })
export class CellDef {
  readonly uiCell = input.required<string>();
  readonly template = inject(TemplateRef<{ $implicit: unknown }>);
}
/** <ng-template uiBulkActions let-keys>…buttons…</ng-template>, keys = selected row keys */
@Directive({ selector: "ng-template[uiBulkActions]" })
export class BulkActionsDef {
  readonly template = inject(TemplateRef<{ $implicit: string[] }>);
}

/**
 * Server-driven table: the page calls the list API on (queryChange) and passes rows back.
 * Cursor paging (nextCursor) or page numbers; sort; search; filters; multi-select with bulk actions;
 * loading / empty / error states; Excel export through the API; cards on phones.
 */
@Component({
  selector: "ui-data-table",
  imports: [NgTemplateOutlet, Pagination, Spinner, EmptyState, StatusBadge],
  template: `
    <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <!-- toolbar -->
      <div class="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center dark:border-gray-800">
        @if (searchable()) {
          <input type="search" [placeholder]="searchPlaceholder()" [value]="q()" (input)="onSearch($any($event.target).value)"
                 aria-label="Tìm kiếm" data-test="search"
                 class="h-10 w-full rounded-lg border border-gray-300 bg-transparent px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 focus:outline-hidden sm:max-w-xs dark:border-gray-700 dark:text-white/90" />
        }
        @for (f of filters(); track f.key) {
          <select [attr.aria-label]="f.label" [value]="filterValues()[f.key] || ''" (change)="onFilter(f.key, $any($event.target).value)"
                  [attr.data-filter]="f.key"
                  class="h-10 rounded-lg border border-gray-300 bg-transparent px-3 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
            <option value="">{{ f.label }}: tất cả</option>
            @for (o of f.options; track o.value) { <option [value]="o.value">{{ o.label }}</option> }
          </select>
        }
        <div class="flex-1"></div>
        @if (exportable()) {
          <button type="button" class="inline-flex h-10 items-center gap-2 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
                  [disabled]="exporting()" (click)="export.emit(exportQuery())" data-test="export">
            @if (exporting()) { <ui-spinner [size]="16" /> } Xuất Excel
          </button>
        }
      </div>

      <!-- bulk bar -->
      @if (selectable() && selected().size) {
        <div class="flex flex-wrap items-center gap-3 border-b border-gray-200 bg-brand-25 px-4 py-2.5 text-sm dark:border-gray-800 dark:bg-brand-500/10" data-test="bulk">
          <span class="font-medium text-gray-800 dark:text-white/90">Đã chọn {{ selected().size }}</span>
          <button type="button" class="text-brand-500 underline" (click)="clearSelection()">Bỏ chọn</button>
          <div class="flex flex-wrap gap-2">
            @if (bulk(); as b) { <ng-container *ngTemplateOutlet="b.template; context: { $implicit: selectedKeys() }" /> }
          </div>
        </div>
      }

      @if (problem(); as p) {
        <div class="p-6 text-center" role="alert" data-test="error">
          <p class="font-medium text-gray-800 dark:text-white/90">{{ p.message }}</p>
          @if (p.code || p.correlationId) {
            <p class="mt-1 text-xs break-all text-gray-500 dark:text-gray-400">
              @if (p.code) { Mã lỗi {{ p.code }} · } @if (p.correlationId) { Mã tra cứu {{ p.correlationId }} }
            </p>
          }
          <button type="button" class="mt-3 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:text-gray-300" (click)="retry.emit()">Thử lại</button>
        </div>
      } @else if (!loading() && !rows().length) {
        <ui-empty-state [title]="emptyTitle()" [description]="emptyDescription()" data-test="empty" />
      } @else {
        <!-- desktop / tablet: table, scrolls sideways if needed -->
        <div class="relative hidden overflow-x-auto sm:block" [attr.aria-busy]="loading()">
          <table class="w-full text-left text-sm">
            <thead class="border-b border-gray-200 dark:border-gray-800">
              <tr>
                @if (selectable()) {
                  <th class="w-10 px-4 py-3">
                    <input type="checkbox" class="size-4 accent-brand-500" aria-label="Chọn tất cả trên trang"
                           [checked]="check() === 'all'" [indeterminate]="check() === 'some'" (change)="onToggleAll()" />
                  </th>
                }
                @for (c of columns(); track c.key) {
                  <th class="px-4 py-3 text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                      [class.text-right]="c.align === 'right'" [class.text-center]="c.align === 'center'"
                      [class]="c.sticky ? 'sticky left-0 z-1 bg-white dark:bg-gray-900' : ''"
                      [attr.aria-sort]="sort()?.key === c.key ? (sort()!.dir === 'asc' ? 'ascending' : 'descending') : null">
                    @if (c.sortable) {
                      <button type="button" class="inline-flex items-center gap-1 hover:text-gray-800 dark:hover:text-white" (click)="onSort(c.key)" [attr.data-sort]="c.key">
                        {{ c.label }}
                        <span aria-hidden="true">{{ sort()?.key === c.key ? (sort()!.dir === 'asc' ? '▲' : '▼') : '↕' }}</span>
                      </button>
                    } @else { {{ c.label }} }
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track keyOf(row)) {
                <tr class="border-b border-gray-100 last:border-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.02]"
                    [class.bg-brand-25]="selected().has(keyOf(row))" [attr.data-row]="keyOf(row)">
                  @if (selectable()) {
                    <td class="px-4 py-3"><input type="checkbox" class="size-4 accent-brand-500" [attr.aria-label]="'Chọn dòng ' + keyOf(row)"
                        [checked]="selected().has(keyOf(row))" (change)="onToggle(row)" /></td>
                  }
                  @for (c of columns(); track c.key) {
                    <td class="px-4 py-3 whitespace-nowrap text-gray-700 dark:text-gray-300"
                        [class.text-right]="c.align === 'right'" [class.text-center]="c.align === 'center'"
                        [class]="c.sticky ? 'sticky left-0 z-1 bg-white dark:bg-gray-900' : ''"
                        (click)="rowClick.emit(row)">
                      <ng-container *ngTemplateOutlet="cellTpl; context: { $implicit: row, c: c }" />
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
          @if (loading()) {
            <div class="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-900/60"><ui-spinner [showLabel]="true" /></div>
          }
        </div>

        <!-- phone: one card per row -->
        <ul class="divide-y divide-gray-100 sm:hidden dark:divide-gray-800" [attr.aria-busy]="loading()">
          @if (loading() && !rows().length) { <li class="p-6 text-center"><ui-spinner [showLabel]="true" /></li> }
          @for (row of rows(); track keyOf(row)) {
            <li class="flex gap-3 p-4" [attr.data-card]="keyOf(row)">
              @if (selectable()) {
                <input type="checkbox" class="mt-1 size-4 accent-brand-500" [attr.aria-label]="'Chọn dòng ' + keyOf(row)"
                       [checked]="selected().has(keyOf(row))" (change)="onToggle(row)" />
              }
              <dl class="grid flex-1 grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm" (click)="rowClick.emit(row)">
                @for (c of mobileColumns(); track c.key) {
                  <dt class="text-gray-500 dark:text-gray-400">{{ c.label }}</dt>
                  <dd class="min-w-0 text-right break-words text-gray-800 dark:text-white/90">
                    <ng-container *ngTemplateOutlet="cellTpl; context: { $implicit: row, c: c }" />
                  </dd>
                }
              </dl>
            </li>
          }
        </ul>
      }

      @if (!problem() && (rows().length || paging() === 'cursor' && trail.hasPrevious)) {
        <div class="border-t border-gray-200 p-4 dark:border-gray-800">
          @if (paging() === "cursor") {
            <ui-pagination mode="cursor" [hasPrevious]="trail.hasPrevious" [hasNext]="!!nextCursor()" [cursorPage]="trail.index + 1"
                           (previous)="onPrevious()" (next)="onNext()" />
          } @else {
            <ui-pagination [page]="page()" [total]="total()" [pageSize]="pageSize()" (pageChange)="onPage($event)" />
          }
        </div>
      }
    </div>

    <ng-template #cellTpl let-row let-c="c">
      @if (cellFor(c.key); as t) {
        <ng-container *ngTemplateOutlet="t.template; context: { $implicit: row }" />
      } @else {
        @switch (c.format) {
          @case ("vnd") { {{ vnd(valueOf(row, c)) }} }
          @case ("datetime") { {{ dt(valueOf(row, c)) }} }
          @case ("date") { {{ d(valueOf(row, c)) }} }
          @case ("status") { <ui-status-badge [domain]="c.statusDomain ?? ''" [value]="$any(valueOf(row, c))" /> }
          @default { {{ valueOf(row, c) ?? "—" }} }
        }
      }
    </ng-template>
  `,
})
export class DataTable<T = any> implements OnInit {
  readonly columns = input.required<Column<T>[]>();
  readonly rows = input<T[]>([]);
  /** Field name or function giving a stable key (order id, refund id…). */
  readonly rowKey = input<string | ((row: T) => string)>("id");
  readonly loading = input(false);
  /** Anything thrown by the API call; shown as Problem with code + correlationId. */
  readonly error = input<unknown>(null);
  readonly paging = input<"cursor" | "page">("cursor");
  readonly nextCursor = input<string | null | undefined>(null);
  readonly total = input(0);
  readonly pageSize = input(20);
  readonly selectable = input(false);
  readonly searchable = input(true);
  readonly searchPlaceholder = input("Tìm kiếm");
  readonly filters = input<FilterDef[]>([]);
  readonly exportable = input(false);
  readonly exporting = input(false);
  readonly emptyTitle = input("Không có dữ liệu");
  readonly emptyDescription = input("");

  /** Fires at start and on every sort / search / filter / page change. Call the list API with it. */
  readonly queryChange = output<TableQuery>();
  /** Current filters and sort without paging. Call the export API (server builds the Excel file). */
  readonly export = output<TableQuery>();
  readonly selectionChange = output<string[]>();
  readonly rowClick = output<T>();
  readonly retry = output<void>();

  private readonly cells = contentChildren(CellDef);
  readonly bulk = contentChild(BulkActionsDef);

  readonly sort = signal<Sort | null>(null);
  readonly q = signal("");
  readonly filterValues = signal<Record<string, string>>({});
  readonly page = signal(1);
  readonly selected = signal<ReadonlySet<string>>(new Set());
  readonly trail = new CursorTrail();
  private searchTimer?: ReturnType<typeof setTimeout>;

  readonly problem = computed<Problem | null>(() => (this.error() ? toProblem(this.error()) : null));
  readonly mobileColumns = computed(() => this.columns().filter((c) => !c.hideOnMobile));
  readonly selectedKeys = computed(() => [...this.selected()]);
  readonly check = computed(() => pageCheckState(this.selected(), this.rows().map((r) => this.keyOf(r))));

  readonly vnd = (v: unknown) => formatVnd(v as number);
  readonly dt = (v: unknown) => formatVnDateTime(v as string);
  readonly d = (v: unknown) => formatVnDate(v as string);

  ngOnInit() {
    this.emit();
  }

  keyOf(row: T): string {
    const k = this.rowKey();
    return typeof k === "function" ? k(row) : String((row as Record<string, unknown>)[k]);
  }
  valueOf(row: T, c: Column<T>): unknown {
    return c.value ? c.value(row) : (row as Record<string, unknown>)[c.key];
  }
  cellFor(key: string) {
    return this.cells().find((c) => c.uiCell() === key);
  }

  /** Current query, e.g. to reload after a bulk action. */
  query(): TableQuery {
    return {
      cursor: this.paging() === "cursor" ? this.trail.current : undefined,
      page: this.paging() === "page" ? this.page() : undefined,
      pageSize: this.pageSize(),
      sort: sortParam(this.sort()),
      q: this.q() || undefined,
      filters: { ...this.filterValues() },
    };
  }
  exportQuery(): TableQuery {
    const { cursor: _c, page: _p, ...rest } = this.query();
    return rest;
  }

  private emit() {
    this.queryChange.emit(this.query());
  }
  private restart() {
    this.trail.reset();
    this.page.set(1);
    this.emit();
  }

  onSort(key: string) {
    this.sort.set(nextSort(this.sort(), key));
    this.restart();
  }
  onSearch(value: string) {
    this.q.set(value);
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.restart(), 300);
  }
  onFilter(key: string, value: string) {
    this.filterValues.update((f) => ({ ...f, [key]: value }));
    this.restart();
  }
  onNext() {
    const c = this.nextCursor();
    if (!c) return;
    this.trail.next(c);
    this.emit();
  }
  onPrevious() {
    this.trail.previous();
    this.emit();
  }
  onPage(p: number) {
    this.page.set(p);
    this.emit();
  }
  onToggle(row: T) {
    this.selected.set(toggleKey(this.selected(), this.keyOf(row)));
    this.selectionChange.emit(this.selectedKeys());
  }
  onToggleAll() {
    this.selected.set(toggleAll(this.selected(), this.rows().map((r) => this.keyOf(r))));
    this.selectionChange.emit(this.selectedKeys());
  }
  clearSelection() {
    this.selected.set(new Set());
    this.selectionChange.emit([]);
  }
}
