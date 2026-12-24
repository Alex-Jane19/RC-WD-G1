import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';

import { Subject, combineLatest, map, switchMap, catchError, of, startWith } from 'rxjs';

import { BlogService } from './blog.service';
import { LikeButton } from './like-button/like-button';
import type { Post } from './post';
import { RelatedArticles } from './related-articles/related-articles';
import { ReadingProgress } from '../../shared/reading-progress/reading-progress';
import { ArticleContent } from './article-content/article-content';

type PostState =
  | { status: 'loading' }
  | { status: 'success'; post: Post }
  | { status: 'not-found' }
  | { status: 'error' };

@Component({
  selector: 'app-post-details',
  imports: [RouterLink, DatePipe, LikeButton, RelatedArticles, ReadingProgress, ArticleContent],
  templateUrl: './post-details.html',
  styleUrl: './post-details.css',
})
export class PostDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly blogService = inject(BlogService);

  // Reload trigger
  private readonly reload$ = new Subject<void>();

  // Load article and handle different states
  readonly postState = toSignal(
    combineLatest([this.route.paramMap, this.reload$.pipe(startWith(undefined))]).pipe(
      map(([params]) => Number(params.get('id'))),

      switchMap((id) =>
        this.blogService.getPostById(id).pipe(
          map((post): PostState => (post ? { status: 'success', post } : { status: 'not-found' })),

          catchError((error) => {
            console.error('Failed to load article:', error);

            return of<PostState>({ status: 'error' });
          }),

          startWith<PostState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as PostState },
  );

  // Get current article
  readonly post = computed(() => {
    const state = this.postState();

    return state.status === 'success' ? state.post : null;
  });

  readonly minutes = computed(() => {
    const p = this.post();
    if (!p) return 0;
    const words = [
      p.excerpt,
      ...(p.blocks?.length
        ? p.blocks.map((b) => (b.type === 'code' ? b.code : b.text))
        : [p.content]),
    ]
      .join(' ')
      .trim()
      .split(/\s+/);
    return Math.max(1, Math.ceil(words.length / 220));
  });
  // Retry loading article
  retry(): void {
    this.reload$.next();
  }
}
