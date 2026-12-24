import { Auth } from '../../../core/auth';
import { Component, inject, input, linkedSignal, signal } from '@angular/core';

import { finalize } from 'rxjs';
import { BlogService } from '../blog.service';
import type { Post } from '../post';

@Component({
  selector: 'app-like-button',
  imports: [],
  templateUrl: './like-button.html',
  styleUrl: './like-button.css',
})
export class LikeButton {
  private readonly blogService = inject(BlogService);

  readonly post = input.required<Post>();

  readonly currentPost = linkedSignal(() => this.post());

  readonly isLoading = signal(false);
  readonly hasError = signal(false);

  private auth = inject(Auth);
  toggleLike(): void {
    if (!this.auth.user()) {
      void this.auth.login();
      return;
    }
    if (this.isLoading()) {
      return;
    }

    const post = this.currentPost();

    this.isLoading.set(true);
    this.hasError.set(false);

    const request$ = post.isLiked
      ? this.blogService.unlikePost(post.id)
      : this.blogService.likePost(post.id);

    request$.pipe(finalize(() => this.isLoading.set(false))).subscribe({
      next: (updatedPost) => {
        this.blogService.updatePostState(updatedPost);

        if (updatedPost.id === this.post().id) {
          this.currentPost.set(updatedPost);
        }
      },
      error: (error) => {
        console.error('Failed to update like:', error);
        this.hasError.set(true);
      },
    });
  }
}
