import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { MOCK_POSTS } from './mock-posts';
import type { Post } from './post';

@Injectable({
  providedIn: 'root',
})
export class BlogService {

  getPosts(): Observable<Post[]> {
    return of(MOCK_POSTS).pipe(delay(400));
  }

  getPostById(id: number): Observable<Post | undefined> {
    return of(MOCK_POSTS.find(post => post.id === id)).pipe(delay(400));
  }

}