import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class BlogFiltersService {
  readonly selectedCategory = signal('All posts');
  readonly searchQuery = signal('');
  readonly sortOrder = signal('newest');

  resetFilters(): void {
    this.selectedCategory.set('All posts');
    this.searchQuery.set('');
    this.sortOrder.set('newest');
  }
}