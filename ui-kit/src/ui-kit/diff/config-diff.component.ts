import { Component, computed, input, signal } from "@angular/core";
import { formatVnd } from "../format/format";
import { DiffRow, diffConfig, diffSummary } from "./diff";

/**
 * <ui-config-diff [before]="active" [after]="draft" beforeLabel="Đang áp dụng (v3)" afterLabel="Bản nháp (v4)"
 *                 [labels]="{ 'tiers[0].price': 'Giá bậc 1' }" [moneyPaths]="['price']" [ignore]="['version','updatedAt']" />
 */
@Component({
  selector: "ui-config-diff",
  template: `
    <div class="rounded-2xl border border-gray-200 dark:border-gray-800">
      <div class="flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 text-sm dark:border-gray-800">
        <span class="font-medium text-gray-800 dark:text-white/90" data-test="diff-summary">
          {{ summary().changed }} thay đổi · {{ summary().added }} thêm · {{ summary().removed }} bỏ
        </span>
        <label class="ml-auto inline-flex items-center gap-2 text-gray-600 dark:text-gray-400">
          <input type="checkbox" class="size-4 accent-brand-500" [checked]="showSame()" (change)="showSame.set(!showSame())" />
          Hiện cả trường không đổi
        </label>
      </div>
      @if (!visible().length) {
        <p class="p-6 text-center text-sm text-gray-500 dark:text-gray-400">Hai phiên bản giống nhau.</p>
      } @else {
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="text-xs text-gray-500 dark:text-gray-400">
              <tr class="border-b border-gray-200 dark:border-gray-800">
                <th class="px-4 py-2 font-medium">Trường</th>
                <th class="px-4 py-2 font-medium">{{ beforeLabel() }}</th>
                <th class="px-4 py-2 font-medium">{{ afterLabel() }}</th>
              </tr>
            </thead>
            <tbody>
              @for (r of visible(); track r.path) {
                <tr class="border-b border-gray-100 last:border-0 dark:border-gray-800" [attr.data-diff]="r.kind">
                  <td class="px-4 py-2 align-top">
                    <div class="font-medium text-gray-800 dark:text-white/90">{{ label(r.path) }}</div>
                    @if (labels()[r.path]) { <div class="text-xs text-gray-400">{{ r.path }}</div> }
                  </td>
                  <td class="px-4 py-2 align-top" [class]="r.kind === 'changed' || r.kind === 'removed' ? 'text-error-600 line-through decoration-error-500/50 dark:text-error-500' : 'text-gray-500 dark:text-gray-400'">
                    {{ r.kind === "added" ? "—" : show(r.path, r.before) }}
                  </td>
                  <td class="px-4 py-2 align-top" [class]="r.kind === 'changed' || r.kind === 'added' ? 'font-medium text-success-600 dark:text-success-500' : 'text-gray-500 dark:text-gray-400'">
                    {{ r.kind === "removed" ? "—" : show(r.path, r.after) }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class ConfigDiff {
  readonly before = input<unknown>(null);
  readonly after = input<unknown>(null);
  readonly beforeLabel = input("Phiên bản cũ");
  readonly afterLabel = input("Phiên bản mới");
  /** Vietnamese names for paths. */
  readonly labels = input<Record<string, string>>({});
  /** Paths (or last path segments) holding VND amounts. */
  readonly moneyPaths = input<string[]>([]);
  readonly ignore = input<string[]>([]);
  readonly showSame = signal(false);

  readonly rows = computed<DiffRow[]>(() => diffConfig(this.before(), this.after(), this.ignore()));
  readonly summary = computed(() => diffSummary(this.rows()));
  readonly visible = computed(() => this.rows().filter((r) => this.showSame() || r.kind !== "same"));

  label(path: string) {
    return this.labels()[path] ?? path;
  }
  show(path: string, v: unknown): string {
    const leaf = path.replace(/\[\d+\]/g, "").split(".").pop() ?? path;
    if (typeof v === "number" && (this.moneyPaths().includes(path) || this.moneyPaths().includes(leaf))) return formatVnd(v);
    if (v === null || v === undefined) return "—";
    if (typeof v === "boolean") return v ? "Có" : "Không";
    if (typeof v === "object") return JSON.stringify(v);
    return String(v);
  }
}
