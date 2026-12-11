import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'ui-results-region',
  templateUrl: './results-region.html',
  styleUrl: './results-region.scss',
})
export class UiResultsRegion {
  private readonly regionElement = viewChild<ElementRef<HTMLElement>>('region');
  private readonly focusRequests = signal(0);
  private lastHandledFocusRequest = 0;

  readonly label = input.required<string>();
  readonly busy = input(false);

  constructor() {
    afterRenderEffect(() => {
      const request = this.focusRequests();

      if (request === this.lastHandledFocusRequest) {
        return;
      }

      this.lastHandledFocusRequest = request;
      this.regionElement()?.nativeElement.focus();
    });
  }

  focus(): void {
    this.focusRequests.update(request => request + 1);
  }
}
