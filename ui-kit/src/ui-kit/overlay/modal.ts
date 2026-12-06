import { Dialog, DialogConfig, DialogRef } from "@angular/cdk/dialog";
import { ComponentType } from "@angular/cdk/portal";
import { Component, Injectable, inject, input } from "@angular/core";

/**
 * Frame for custom dialogs (forms, detail views): title, close button, body, footer.
 * Inside a component opened with ModalService.open():
 *   <ui-modal title="Cấp quyền thủ công"> …form… <div uiModalFooter>…buttons…</div> </ui-modal>
 * Block closing while saving with ref.disableClose = true (see ConfirmDialog).
 */
@Component({
  selector: "ui-modal",
  template: `
    <div class="flex max-h-[calc(100vh-2rem)] w-[min(var(--ui-modal-w,40rem),calc(100vw-2rem))] flex-col rounded-2xl bg-white shadow-theme-xl dark:bg-gray-900"
         role="dialog" aria-modal="true" [attr.aria-label]="title()">
      <div class="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-4 dark:border-gray-800">
        <h2 class="text-lg font-semibold text-gray-800 dark:text-white/90">{{ title() }}</h2>
        <button type="button" class="text-gray-400 hover:text-gray-700 disabled:opacity-40 dark:hover:text-white" aria-label="Đóng"
                [disabled]="ref?.disableClose" (click)="ref?.close()">✕</button>
      </div>
      <div class="overflow-y-auto px-6 py-4"><ng-content /></div>
      <div class="flex flex-col-reverse gap-3 border-t border-gray-200 px-6 py-4 empty:hidden sm:flex-row sm:justify-end dark:border-gray-800"><ng-content select="[uiModalFooter]" /></div>
    </div>
  `,
})
export class Modal {
  readonly title = input("");
  readonly ref = inject(DialogRef, { optional: true });
}

@Injectable({ providedIn: "root" })
export class ModalService {
  private readonly dialog = inject(Dialog);
  open<R = unknown, D = unknown, C = unknown>(component: ComponentType<C>, config: DialogConfig<D, DialogRef<R, C>> = {}) {
    return this.dialog.open<R, D, C>(component, {
      backdropClass: ["bg-gray-900/50", "backdrop-blur-[2px]"],
      restoreFocus: true,
      ...config,
    });
  }
}
