import { OverlayContainer } from '@angular/cdk/overlay';
import { TestBed } from '@angular/core/testing';
import { UiOverlayLayer } from './overlay-layer.service';

describe('UiOverlayLayer', () => {
  it('restores the original layer only after all acquisitions are released', () => {
    const container = TestBed.inject(OverlayContainer).getContainerElement();
    const service = TestBed.inject(UiOverlayLayer);
    container.style.zIndex = '900';
    const first = service.acquire();
    const second = service.acquire();
    expect(container.style.zIndex).toBe('1080');
    first();
    first();
    expect(container.style.zIndex).toBe('1080');
    second();
    expect(container.style.zIndex).toBe('900');
    container.style.zIndex = '';
  });

  it('does not overwrite a z-index changed by another owner while acquired', () => {
    const container = TestBed.inject(OverlayContainer).getContainerElement();
    const release = TestBed.inject(UiOverlayLayer).acquire();
    container.style.zIndex = '1300';
    release();
    expect(container.style.zIndex).toBe('1300');
    container.style.zIndex = '';
  });
});
