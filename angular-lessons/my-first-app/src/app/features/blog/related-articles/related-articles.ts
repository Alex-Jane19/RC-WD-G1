import { Component, computed, input } from '@angular/core';

import { httpResource } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import type { Post, PostDto } from '../post';

@Component({
  selector: 'app-related-articles',
  imports: [RouterLink, DatePipe],
  templateUrl: './related-articles.html',
  styleUrl: './related-articles.css',
})
export class RelatedArticles {
  // Current article received from PostDetails
  readonly currentPost = input.required<Post>();

  // Load articles using httpResource
  readonly postsResource = httpResource<PostDto[]>(() => '/api/posts');

  // Prepare articles for both environments
  private readonly posts = computed<Post[]>(() => {
    if (!this.postsResource.hasValue()) {
      return [];
    }

    return this.postsResource.value().map((post) => ({
      ...post,
      date: new Date(post.date),
    }));
  });

  // Find related articles
  readonly relatedPosts = computed(() => {
    const current = this.currentPost();

    return this.posts()
      .filter((post) => post.id !== current.id)
      .sort((a, b) => {
        const aMatches = a.category === current.category;
        const bMatches = b.category === current.category;

        if (aMatches !== bMatches) {
          return aMatches ? -1 : 1;
        }

        return b.date.getTime() - a.date.getTime();
      })
      .slice(0, 2);
  });
}
