import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BlogService } from './blog.service';

@Component({
  selector: 'app-post-list',
  imports: [DatePipe, RouterLink],
  templateUrl: './post-list.html',
  styleUrl: './post-list.css',
})
export class PostList {
  private readonly blogService = inject(BlogService);

  readonly posts = toSignal(this.blogService.getPosts());

  readonly selectedCategory = signal('All posts');
  readonly searchQuery = signal('');
  readonly sortOrder = signal('newest');

  readonly categories = computed(() => [
    'All posts',
    ...new Set(this.posts()?.map(post => post.category)),
  ]);

  readonly filteredPosts = computed(() => {
    const posts = this.posts() ?? [];
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();
    const order = this.sortOrder();

    return posts
      .filter(post =>
        category === 'All posts' || post.category === category
      )
      .filter(post =>
        post.title.toLowerCase().includes(query)
      )
      .sort((a, b) =>
        order === 'newest'
          ? b.date.getTime() - a.date.getTime()
          : a.date.getTime() - b.date.getTime()
      );
  });

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }
}