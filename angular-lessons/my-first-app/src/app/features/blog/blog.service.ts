import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, map, catchError, throwError } from 'rxjs';

import type { Post, PostDto } from './post';

@Injectable({
  providedIn: 'root',
})
export class BlogService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/posts';

  reset() {
    this.updatedPosts.set({});
  }

  // Updated posts after like changes
  private readonly updatedPosts = signal<Record<number, Post>>({});

  readonly postUpdates = this.updatedPosts.asReadonly();

  // Store updated post
  updatePostState(post: Post): void {
    this.updatedPosts.update((posts) => ({
      ...posts,
      [post.id]: post,
    }));
  }

  // Convert API data to the application model
  private toPost(post: PostDto): Post {
    return {
      ...post,
      date: new Date(post.date),
    };
  }

  // Get all posts
  getPosts(): Observable<Post[]> {
    return this.http
      .get<PostDto[]>(this.apiUrl)
      .pipe(map((posts) => posts.map((post) => this.toPost(post))));
  }

  // Get a single post by ID
  getPostById(id: number): Observable<Post | undefined> {
    return this.http.get<PostDto>(`${this.apiUrl}/${id}`).pipe(
      map((post) => this.toPost(post)),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          return of(undefined);
        }

        return throwError(() => error);
      }),
    );
  }

  // Like a post
  likePost(id: number): Observable<Post> {
    return this.http
      .post<PostDto>(`${this.apiUrl}/${id}/like`, {})
      .pipe(map((post) => this.toPost(post)));
  }

  // Unlike a post
  unlikePost(id: number): Observable<Post> {
    return this.http
      .delete<PostDto>(`${this.apiUrl}/${id}/like`)
      .pipe(map((post) => this.toPost(post)));
  }
}
