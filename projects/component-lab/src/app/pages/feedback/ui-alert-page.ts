import { Component, signal } from '@angular/core';
import { UiAlert, type UiAlertVariant } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-ui-alert-page',
  imports: [UiAlert],
  templateUrl: './ui-alert-page.html',
})
export class UiAlertPage {
  protected readonly visible = signal(false);
  protected readonly dismissible = signal(true);
  protected readonly variant = signal<UiAlertVariant>('success');
  protected readonly title = signal('Operação realizada');
  protected readonly message = signal('As alterações foram salvas com sucesso.');
  protected readonly draftTitle = signal(this.title());
  protected readonly draftMessage = signal(this.message());
  protected readonly dismissedCount = signal(0);

  protected show(): void {
    this.visible.set(true);
  }

  protected hide(): void {
    this.visible.set(false);
  }

  protected toggleDismissible(): void {
    this.dismissible.update(value => !value);
  }

  protected setVariant(variant: UiAlertVariant): void {
    this.variant.set(variant);
  }

  protected updateDraftTitle(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.draftTitle.set(event.currentTarget.value);
    }
  }

  protected updateDraftMessage(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.draftMessage.set(event.currentTarget.value);
    }
  }

  protected applyChanges(): void {
    this.title.set(this.draftTitle());
    this.message.set(this.draftMessage());
  }

  protected onDismissed(): void {
    this.dismissedCount.update(count => count + 1);
    this.hide();
  }

  protected simulateNewOperation(): void {
    this.title.set('Registro atualizado');
    this.message.set('Os dados foram salvos com sucesso.');
    this.draftTitle.set(this.title());
    this.draftMessage.set(this.message());
    this.variant.set('success');
    this.visible.set(true);
  }
}
