# Paginação básica de uma lista local

Este exemplo mantém a coleção e o estado de paginação na aplicação consumidora.
`UiPaginator` emite solicitações de mudança; a lista visível é calculada pela
aplicação. O resumo faz parte da composição padrão do componente.

```ts
import { Component, computed, signal } from '@angular/core';
import { UiPaginator } from '@daniel-enes/shared-ui';
import type {
  UiPaginationRange,
  UiPaginatorLabels,
} from '@daniel-enes/shared-ui';

interface Product {
  id: number;
  name: string;
}

@Component({
  selector: 'app-product-list',
  imports: [UiPaginator],
  templateUrl: './product-list.html',
})
export class ProductList {
  readonly products = signal<readonly Product[]>(
    Array.from({ length: 23 }, (_, index) => ({
      id: index + 1,
      name: `Produto ${index + 1}`,
    })),
  );
  readonly pageIndex = signal(0);
  readonly pageSize = signal(5);

  readonly visibleProducts = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.products().slice(start, start + this.pageSize());
  });

  readonly paginatorLabels: UiPaginatorLabels = {
    ariaLabel: 'Paginação de produtos',
    pagination: {
      pageLabel: pageNumber => `Página ${pageNumber}`,
      firstPage: { ariaLabel: 'Primeira página', text: 'Primeira' },
      previousPage: { ariaLabel: 'Página anterior', text: 'Anterior' },
      nextPage: { ariaLabel: 'Próxima página', text: 'Próxima' },
      lastPage: { ariaLabel: 'Última página', text: 'Última' },
    },
    pageSize: {
      label: 'Produtos por página',
      optionLabel: size => `${size} produtos`,
    },
    pageJump: { label: 'Ir para página', confirm: 'Ir' },
    summary: {
      format: (range: UiPaginationRange) =>
        `Exibindo ${range.start}–${range.end} de ${range.totalItems} produtos`,
      emptyText: 'Nenhum produto encontrado',
    },
  };

  readonly pageSizeOptions = [5, 10, 20];

  onPageIndexChange(pageIndex: number): void {
    this.pageIndex.set(pageIndex);
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
  }
}
```

```html
<ul>
  @for (product of visibleProducts(); track product.id) {
    <li>{{ product.name }}</li>
  }
</ul>

<ui-paginator
  [pageIndex]="pageIndex()"
  [pageSize]="pageSize()"
  [totalItems]="products().length"
  [pageSizeOptions]="pageSizeOptions"
  [labels]="paginatorLabels"
  [maxVisiblePages]="5"
  (pageIndexChange)="onPageIndexChange($event)"
  (pageSizeChange)="onPageSizeChange($event)"
/>
```

Quando o tamanho muda, `UiPaginator` também emite `pageIndexChange(0)` depois de
`pageSizeChange`; por isso, o handler de índice mantém a página no início. Para
dados filtrados localmente, use o total após o filtro e aplique o mesmo filtro aos
itens usados em `visibleProducts`.
