import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-category-page',
  templateUrl: './category-page.html',
})
export class CategoryPage {
  protected readonly categoryTitle =
    inject(ActivatedRoute).snapshot.title?.split(' | ')[0] ?? 'Components';
}
