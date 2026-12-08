import { Component } from '@angular/core';
import { UiButton, UiModal } from 'shared-ui';

@Component({
  selector: 'app-ui-modal-page',
  imports: [UiButton, UiModal],
  templateUrl: './ui-modal-page.html',
})
export class UiModalPage {
  protected showModal = false;
}
