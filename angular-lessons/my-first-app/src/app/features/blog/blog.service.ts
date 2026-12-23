import { Injectable, inject, isDevMode, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, map, catchError, throwError } from 'rxjs';
import { MOCK_POSTS } from './mock-posts';
import type { Post, PostDto } from './post';

@Injectable({
  providedIn: 'root',
})
export class BlogService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/posts';

  private readonly useApi = isDevMode();

  // Updated posts after like changes
  private readonly updatedPosts = signal<Record<number, Post>>({});

  readonly postUpdates = this.updatedPosts.asReadonly();

  // Store updated post
  updatePostState(post: Post): void {
    this.updatedPosts.update(posts => ({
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
    if (!this.useApi) {
      return of(
        MOCK_POSTS.map(post => this.getMockPost(post))
      );
    }

    return this.http.get<PostDto[]>(this.apiUrl).pipe(
      map(posts => posts.map(post => this.toPost(post)))
    );
  }

  // Get a single post by ID
  getPostById(id: number): Observable<Post | undefined> {
    if (!this.useApi) {
      const post = MOCK_POSTS.find(post => post.id === id);

      return of(post ? this.getMockPost(post) : undefined);
    }

    return this.http.get<PostDto>(`${this.apiUrl}/${id}`).pipe(
      map(post => this.toPost(post)),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          return of(undefined);
        }

        return throwError(() => error);
      })
    );
  }

  // Like a post
  likePost(id: number): Observable<Post> {
    if (!this.useApi) {
      return this.updateMockLike(id, true);
    }

    return this.http.post<PostDto>(
      `${this.apiUrl}/${id}/like`,
      {}
    ).pipe(
      map(post => this.toPost(post))
    );
  }

  // Unlike a post
  unlikePost(id: number): Observable<Post> {
    if (!this.useApi) {
      return this.updateMockLike(id, false);
    }

    return this.http.delete<PostDto>(
      `${this.apiUrl}/${id}/like`
    ).pipe(
      map(post => this.toPost(post))
    );
  }

  // Get liked post IDs from localStorage
  private getLikedIds(): number[] {
    const data = localStorage.getItem('evergreen-liked-posts');

    return data ? JSON.parse(data) : [];
  }

  // Apply stored likes to a mock post
  private getMockPost(post: Post): Post {
    const isLiked = this.getLikedIds().includes(post.id);

    return {
      ...post,
      isLiked,
      likesCount: post.likesCount + (isLiked ? 1 : 0),
    };
  }

  // Update likes in production demo
  private updateMockLike(
    id: number,
    isLiked: boolean
  ): Observable<Post> {
    const post = MOCK_POSTS.find(post => post.id === id);

    if (!post) {
      return throwError(() => new Error('Post not found'));
    }

    const likedIds = new Set(this.getLikedIds());

    if (isLiked) {
      likedIds.add(id);
    } else {
      likedIds.delete(id);
    }

    localStorage.setItem(
      'evergreen-liked-posts',
      JSON.stringify([...likedIds])
    );

    return of(this.getMockPost(post));
  }
}