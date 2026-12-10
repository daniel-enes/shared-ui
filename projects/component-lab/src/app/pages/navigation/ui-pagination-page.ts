import { computed, Component, signal } from '@angular/core';
import { UiPagination } from 'shared-ui';

interface DemoRecord {
  id: number;
  name: string;
}

@Component({
  selector: 'app-ui-pagination-page',
  imports: [UiPagination],
  templateUrl: './ui-pagination-page.html',
})
export class UiPaginationPage {
  protected readonly simplePageIndex = signal(0);
  protected readonly manyPageIndex = signal(49);
  protected readonly selectablePageIndex = signal(2);
  protected readonly selectablePageSize = signal(10);

  protected readonly simplePageSize = 10;
  protected readonly simpleTotalItems = 45;
  protected readonly manyPageSize = 10;
  protected readonly manyTotalItems = 1234;
  protected readonly selectableTotalItems = 83;
  protected readonly pageSizeOptions = [5, 10, 20, 50];

  protected readonly records: DemoRecord[] = Array.from(
    { length: 43 },
    (_, index) => ({
      id: index + 1,
      name: `Registro ${index + 1}`,
    }),
  );
  protected readonly recordsPageIndex = signal(0);
  protected readonly recordsPageSize = signal(5);
  protected readonly visibleRecords = computed(() => {
    const start = this.recordsPageIndex() * this.recordsPageSize();
    return this.records.slice(start, start + this.recordsPageSize());
  });
  protected readonly events = signal<string[]>([]);

  protected readonly emptyPageIndex = signal(0);

  protected onSimplePageIndexChange(pageIndex: number): void {
    this.simplePageIndex.set(pageIndex);
    this.recordEvent(`Simple example: pageIndexChange(${pageIndex})`);
  }

  protected onManyPageIndexChange(pageIndex: number): void {
    this.manyPageIndex.set(pageIndex);
    this.recordEvent(`Many pages: pageIndexChange(${pageIndex})`);
  }

  protected onSelectablePageIndexChange(pageIndex: number): void {
    this.selectablePageIndex.set(pageIndex);
    this.recordEvent(`Page size selector: pageIndexChange(${pageIndex})`);
  }

  protected onSelectablePageSizeChange(pageSize: number): void {
    this.selectablePageSize.set(pageSize);
    this.recordEvent(`Page size selector: pageSizeChange(${pageSize})`);
  }

  protected onRecordsPageIndexChange(pageIndex: number): void {
    this.recordsPageIndex.set(pageIndex);
    this.recordEvent(`Local data: pageIndexChange(${pageIndex})`);
  }

  protected onRecordsPageSizeChange(pageSize: number): void {
    this.recordsPageSize.set(pageSize);
    this.recordEvent(`Local data: pageSizeChange(${pageSize})`);
  }

  protected onEmptyPageIndexChange(pageIndex: number): void {
    this.emptyPageIndex.set(pageIndex);
  }

  private recordEvent(event: string): void {
    this.events.update(events => [...events, event].slice(-10));
  }
}
