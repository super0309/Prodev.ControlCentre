// DEV-only showcase of every ui-kit part (SO GIA - DEV). Also the target of tests/browser.cjs.
import { Component, inject, signal } from "@angular/core";
import {
  AppIcon,
  AppSwitcher,
  AppTiles,
  BulkActionsDef,
  CellDef,
  Column,
  ConfigDiff,
  ConfirmService,
  DataTable,
  EmptyState,
  FilterDef,
  ForbiddenPage,
  MaskPipe,
  NotAssignedPage,
  Pagination,
  SessionExpiredPage,
  Skeleton,
  Spinner,
  StatusBadge,
  TabItem,
  TableQuery,
  Tabs,
  ToastService,
  Tooltip,
  VnDateTimePipe,
  VndPipe,
  APP_CATALOG,
  sortedApps,
  writeAppAccess,
} from "@prodev/ui-kit";
import { Theme } from "../layout/theme";

interface DemoOrder {
  id: string;
  code: string;
  buyer: string;
  phone: string;
  total: number;
  status: string;
  refund: string | null;
  createdAt: string;
}

const STATUSES = ["PendingPayment", "Paid", "Expired", "Cancelled", "Refunded", "PartiallyRefunded"];
const REFUNDS = [null, "Requested", "Approved", "Completed", "OnHold", "Failed"];
const ALL: DemoOrder[] = Array.from({ length: 47 }, (_, i) => ({
  id: `ord-${String(i + 1).padStart(3, "0")}`,
  code: `PCUP-2026-${String(100001 + i)}`,
  buyer: ["BTC Giải Mùa Thu (giả)", "CLB Pickle Hà Nội (giả)", "Giải Sinh viên (giả)", "Nguyễn Văn A (giả)"][i % 4],
  phone: "09" + String(10000000 + i * 7919).slice(0, 8),
  total: [250000, 1490000, 3990000, 790000][i % 4] * (1 + (i % 3)),
  status: STATUSES[i % STATUSES.length],
  refund: REFUNDS[i % REFUNDS.length],
  createdAt: new Date(Date.UTC(2026, 11, 6, 2, 0) - i * 3_600_000 * 7).toISOString(),
}));

@Component({
  selector: "app-ui-kit-demo",
  imports: [
    AppIcon, AppSwitcher, AppTiles, BulkActionsDef, CellDef, ConfigDiff, DataTable, EmptyState, ForbiddenPage,
    MaskPipe, NotAssignedPage, Pagination, SessionExpiredPage, Skeleton, Spinner, StatusBadge, Tabs, Tooltip,
    VnDateTimePipe, VndPipe,
  ],
  template: `
    <header class="sticky top-0 z-10 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <span class="font-semibold text-gray-800 dark:text-white/90">ui-kit · demo <span class="badge-warning ml-2">DEV · số giả</span></span>
        <div class="flex items-center gap-2">
          <ui-app-switcher current="BILLING_ADMIN" [identity]="who" />
          <button type="button" class="icon-btn" (click)="theme.toggle()" data-test="theme"
                  [attr.aria-label]="theme.dark() ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'">
            <ui-app-icon [name]="theme.dark() ? 'sun' : 'moon'" />
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6">
      <section>
        <h2 class="demo-h">Định dạng (pipe)</h2>
        <dl class="card grid gap-x-6 gap-y-2 p-5 text-sm sm:grid-cols-2" data-test="pipes">
          <dt class="text-gray-500">vnd 250000</dt><dd data-pipe="vnd">{{ 250000 | vnd }}</dd>
          <dt class="text-gray-500">vnd -1490000</dt><dd>{{ -1490000 | vnd }}</dd>
          <dt class="text-gray-500">vnDateTime 2026-12-06T10:30:00Z</dt><dd data-pipe="dt">{{ "2026-12-06T10:30:00Z" | vnDateTime }}</dd>
          <dt class="text-gray-500">vnDateTime (date)</dt><dd>{{ "2026-12-31T18:00:00Z" | vnDateTime: "date" }}</dd>
          <dt class="text-gray-500">mask tài khoản</dt><dd data-pipe="mask">{{ "0123456789" | mask }}</dd>
          <dt class="text-gray-500">mask SĐT / email</dt><dd>{{ "0901234567" | mask: "phone" }} · {{ "nguyenvana@gmail.com" | mask: "email" }}</dd>
        </dl>
      </section>

      <section>
        <h2 class="demo-h">StatusBadge</h2>
        <div class="card flex flex-wrap gap-2 p-5">
          @for (s of statuses; track s) { <ui-status-badge domain="order" [value]="s" /> }
          @for (s of refunds; track s) { <ui-status-badge domain="refund" [value]="s" /> }
          <ui-status-badge domain="order" value="SomethingNew" />
        </div>
      </section>

      <section>
        <h2 class="demo-h">Hộp xác nhận, Toast, Tooltip</h2>
        <div class="card flex flex-wrap gap-3 p-5">
          <button type="button" class="btn-outline" data-test="open-confirm" (click)="approve()">Duyệt hoàn tiền (lý do bắt buộc)</button>
          <button type="button" class="btn-outline" data-test="open-confirm-fail" (click)="approveFail()">Thao tác lỗi trong hộp</button>
          <button type="button" class="btn-outline" data-test="toast-ok" (click)="toast.success('Đã lưu cấu hình')">Toast thành công</button>
          <button type="button" class="btn-outline" data-test="toast-err" (click)="toastError()">Toast lỗi (có mã tra cứu)</button>
          <button type="button" class="btn-outline" uiTooltip="Xuất file Excel từ máy chủ, không tạo ở trình duyệt" data-test="tooltip">Rê chuột xem tooltip</button>
        </div>
        @if (lastReason()) { <p class="mt-2 text-sm text-gray-600 dark:text-gray-400" data-test="last-reason">Lý do đã gửi: {{ lastReason() }}</p> }
      </section>

      <section>
        <h2 class="demo-h">Tabs, Spinner, Skeleton, EmptyState, Pagination</h2>
        <div class="card p-5">
          <ui-tabs [tabs]="tabs" [(active)]="tab" />
          <div class="pt-4" data-test="tab-panel">
            @switch (tab()) {
              @case ("spinner") { <ui-spinner [showLabel]="true" /> }
              @case ("skeleton") { <ui-skeleton [lines]="4" /> }
              @case ("empty") { <ui-empty-state title="Chưa có hóa đơn" description="Hóa đơn sẽ hiện khi đơn được thanh toán." /> }
              @case ("paging") { <ui-pagination [page]="page()" [total]="470" [pageSize]="10" (pageChange)="page.set($event)" /> }
            }
          </div>
        </div>
      </section>

      <section>
        <h2 class="demo-h">DataTable (cursor, sắp xếp, lọc, chọn nhiều, xuất Excel)</h2>
        <ui-data-table [columns]="columns" [rows]="rows()" [loading]="loading()" [error]="error()" [nextCursor]="nextCursor()"
                       [pageSize]="10" [selectable]="true" [filters]="filters" [exportable]="true"
                       searchPlaceholder="Tìm mã đơn, người mua" (queryChange)="load($event)" (export)="exportExcel($event)"
                       (retry)="failNext.set(false); load(lastQuery!)">
          <ng-template uiCell="code" let-row><span class="font-medium text-gray-800 dark:text-white/90">{{ row.code }}</span></ng-template>
          <ng-template uiCell="phone" let-row>{{ row.phone | mask: "phone" }}</ng-template>
          <ng-template uiBulkActions let-keys>
            <button type="button" class="btn-outline" data-test="bulk-approve" (click)="bulkApprove(keys)">Duyệt {{ keys.length }} hoàn tiền</button>
          </ng-template>
        </ui-data-table>
        <label class="mt-2 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <input type="checkbox" class="size-4 accent-brand-500" [checked]="failNext()" (change)="failNext.set(!failNext())" data-test="fail-next" />
          Lần tải sau trả lỗi 503 (xem trạng thái lỗi)
        </label>
      </section>

      <section>
        <h2 class="demo-h">ConfigDiff</h2>
        <ui-config-diff [before]="v3" [after]="v4" beforeLabel="Đang áp dụng (v3)" afterLabel="Bản nháp (v4)"
                        [moneyPaths]="['price']" [ignore]="['version']" [labels]="diffLabels" />
      </section>

      <section>
        <h2 class="demo-h">AppTiles (dùng chung với Shell)</h2>
        <ui-app-tiles [tiles]="tiles" />
      </section>

      <section>
        <h2 class="demo-h">Trang lỗi chung</h2>
        <div class="grid gap-4 lg:grid-cols-3">
          <div class="card"><ui-forbidden-page appName="Billing Centre" homeUrl="/billing/" correlationId="0193a0de-demo-7000-8000-000000000001" /></div>
          <div class="card"><ui-not-assigned-page appName="Sale Management" account="DEV Billing Viewer" /></div>
          <div class="card"><ui-session-expired-page (signIn)="toast.info('Gọi MSAL loginRedirect với prompt=login')" /></div>
        </div>
      </section>
    </main>
  `,
  styles: `.demo-h { margin-bottom: .75rem; font-weight: 600; color: var(--color-gray-800); } :host-context(.dark) .demo-h { color: rgb(255 255 255 / .9); }`,
})
export class UiKitDemoPage {
  readonly theme = inject(Theme);
  readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  readonly statuses = STATUSES;
  readonly refunds = REFUNDS.filter(Boolean) as string[];
  readonly lastReason = signal("");
  readonly tabs: TabItem[] = [
    { id: "spinner", label: "Spinner" },
    { id: "skeleton", label: "Skeleton" },
    { id: "empty", label: "EmptyState" },
    { id: "paging", label: "Pagination", badge: 47 },
  ];
  readonly tab = signal("spinner");
  readonly page = signal(5);

  // AppSwitcher demo: pretend the Shell recorded PickleCup + Billing (Sales unavailable) for this user.
  readonly who = { oid: "00000000-0000-4000-8000-0000000000aa", tid: "00000000-dead-4bee-8000-000000000001" };
  constructor() {
    writeAppAccess(this.who, { PICKLECUP_ADMIN: "enabled", BILLING_ADMIN: "enabled", SALES: "unavailable" });
  }
  readonly tiles = sortedApps(APP_CATALOG).map((app, i) =>
    i === 2
      ? { app, state: "unavailable" as const, outcome: { kind: "unavailable" as const, status: 503, code: "INTERNAL", correlationId: "demo-corr-1" } }
      : { app, state: "enabled" as const, outcome: { kind: "ok" as const, identity: { oid: this.who.oid, tid: this.who.tid, displayName: "Demo", roles: app.roles.slice(0, 1) } } },
  );

  // ------------------------------------------------------------ table (server simulated in memory)
  readonly columns: Column<DemoOrder>[] = [
    { key: "code", label: "Mã đơn", sortable: true, sticky: true },
    { key: "buyer", label: "Người mua", sortable: true },
    { key: "phone", label: "SĐT", hideOnMobile: true },
    { key: "total", label: "Tổng tiền", sortable: true, align: "right", format: "vnd" },
    { key: "status", label: "Trạng thái", format: "status", statusDomain: "order" },
    { key: "refund", label: "Hoàn tiền", format: "status", statusDomain: "refund", hideOnMobile: true },
    { key: "createdAt", label: "Tạo lúc", sortable: true, format: "datetime" },
  ];
  readonly filters: FilterDef[] = [
    { key: "status", label: "Trạng thái", options: STATUSES.map((s) => ({ value: s, label: s })) },
  ];
  readonly rows = signal<DemoOrder[]>([]);
  readonly loading = signal(false);
  readonly error = signal<unknown>(null);
  readonly nextCursor = signal<string | null>(null);
  readonly failNext = signal(false);
  lastQuery?: TableQuery;

  load(q: TableQuery) {
    this.lastQuery = q;
    this.loading.set(true);
    this.error.set(null);
    setTimeout(() => {
      this.loading.set(false);
      if (this.failNext()) {
        this.error.set({ status: 503, error: { code: "INTERNAL", correlationId: "demo-" + Date.now() } });
        return;
      }
      let list = ALL.filter(
        (o) =>
          (!q.q || (o.code + " " + o.buyer).toLowerCase().includes(q.q.toLowerCase())) &&
          (!q.filters["status"] || o.status === q.filters["status"]),
      );
      if (q.sort) {
        const desc = q.sort.startsWith("-");
        const key = q.sort.replace(/^-/, "") as keyof DemoOrder;
        list = [...list].sort((a, b) => ((a[key] ?? "") > (b[key] ?? "") ? 1 : -1) * (desc ? -1 : 1));
      }
      const start = q.cursor ? Number(atob(q.cursor)) : 0;
      this.rows.set(list.slice(start, start + q.pageSize));
      this.nextCursor.set(start + q.pageSize < list.length ? btoa(String(start + q.pageSize)) : null);
    }, 250);
  }

  exportExcel(q: TableQuery) {
    this.toast.info(`Đã gửi yêu cầu xuất Excel tới API (sort=${q.sort ?? "mặc định"}, lọc=${JSON.stringify(q.filters)})`);
  }

  async bulkApprove(keys: string[]) {
    const r = await this.confirm.ask({
      title: `Duyệt ${keys.length} yêu cầu hoàn tiền?`,
      message: "Tiền sẽ được chi theo lô. Thao tác có ghi audit.",
      tone: "danger",
      confirmText: "Duyệt",
      reason: { required: true },
      action: () => new Promise((res) => setTimeout(res, 600)),
    });
    if (r) this.toast.success(`Đã duyệt ${keys.length} yêu cầu`);
  }

  // ------------------------------------------------------------ dialogs
  async approve() {
    const r = await this.confirm.ask({
      title: "Duyệt hoàn tiền PCUP-2026-100002?",
      message: "Số tiền 1.490.000 ₫ sẽ được chi lại cho người mua.",
      tone: "danger",
      confirmText: "Duyệt hoàn tiền",
      reason: { required: true, minLength: 10, label: "Lý do duyệt", placeholder: "Ví dụ: lỗi hệ thống khi cấp quyền" },
      action: () => new Promise((res) => setTimeout(res, 800)),
    });
    if (r) {
      this.lastReason.set(r.reason);
      this.toast.success("Đã duyệt hoàn tiền");
    }
  }

  async approveFail() {
    await this.confirm.ask({
      title: "Kích hoạt bảng giá v4?",
      reason: { required: true },
      action: () =>
        Promise.reject({ status: 409, error: { code: "ORDER_STATE_CONFLICT", correlationId: "0193a0de-demo-409" } }),
    });
  }

  toastError() {
    this.toast.error({ status: 503, error: { code: "PROVIDER_UNAVAILABLE", correlationId: "0193a0de-demo-7000-8000-00000000c0de" } });
  }

  // ------------------------------------------------------------ diff
  readonly v3 = { version: 3, mode: "PerTournament", tiers: [{ maxTeams: 16, price: 490000 }, { maxTeams: 32, price: 990000 }], trialDays: 7 };
  readonly v4 = { version: 4, mode: "PerTournament", tiers: [{ maxTeams: 16, price: 590000 }, { maxTeams: 32, price: 990000 }, { maxTeams: 64, price: 1790000 }], allowUpgrade: true };
  readonly diffLabels = { "tiers[0].price": "Giá bậc 1", "tiers[2].maxTeams": "Số đội bậc 3", trialDays: "Số ngày dùng thử" };
}
