import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, catchError, of, startWith, switchMap } from 'rxjs';

import { BlogService } from './blog.service';
import { BlogFiltersService } from './blog-filters.service';
import { LikeButton } from './like-button/like-button';

@Component({
  selector: 'app-post-list',
  imports: [DatePipe, RouterLink, LikeButton],
  templateUrl: './post-list.html',
  styleUrl: './post-list.css',
})
export class PostList {
  private readonly blogService = inject(BlogService);
  private readonly filtersService = inject(BlogFiltersService);

  constructor() {
    this.blogService.reset();
  }
  // Reload trigger
  private readonly reload$ = new Subject<void>();

  // Load posts and handle errors
  readonly posts = toSignal(
    this.reload$.pipe(
      startWith(undefined),

      switchMap(() =>
        this.blogService.getPosts().pipe(
          catchError((error) => {
            console.error('Failed to load posts:', error);

            return of(null);
          }),

          startWith(undefined),
        ),
      ),
    ),
  );

  // Shared filters
  readonly selectedCategory = this.filtersService.selectedCategory;
  readonly searchQuery = this.filtersService.searchQuery;
  readonly sortOrder = this.filtersService.sortOrder;

  // Get unique categories
  readonly categories = computed(() => [
    'All posts',
    ...new Set(this.posts()?.map((post) => post.category)),
  ]);

  // Check if any filters are active
  readonly hasActiveFilters = computed(
    () =>
      this.selectedCategory() !== 'All posts' ||
      this.searchQuery() !== '' ||
      this.sortOrder() !== 'newest',
  );

  // Filter and sort posts
  readonly filteredPosts = computed(() => {
    const posts = this.posts() ?? [];
    const updates = this.blogService.postUpdates();
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();
    const order = this.sortOrder();

    return posts
      .map((post) => updates[post.id] ?? post)

      .filter((post) => category === 'All posts' || post.category === category)

      .filter((post) => post.title.toLowerCase().includes(query))

      .sort((a, b) => {
        switch (order) {
          case 'oldest':
            return a.date.getTime() - b.date.getTime();

          case 'popular':
            return b.likesCount - a.likesCount || b.date.getTime() - a.date.getTime();

          default:
            return b.date.getTime() - a.date.getTime();
        }
      });
  });

  // Statistics for currently displayed articles
  readonly postStats = computed(() => {
    const posts = this.filteredPosts();

    return {
      total: posts.length,
      likes: posts.reduce((sum, post) => sum + post.likesCount, 0),
    };
  });

  // Select category
  selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  // Reset all filters
  resetFilters(): void {
    this.filtersService.resetFilters();
  }

  // Retry loading posts
  retry(): void {
    this.reload$.next();
  }
}
