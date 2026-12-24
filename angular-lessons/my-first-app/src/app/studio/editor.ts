import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Auth, message, demo } from '../core/auth';
import { parseBlocks } from '../core/domain';
import { BlogService } from '../features/blog/blog.service';
import { ArticleContent } from '../features/blog/article-content/article-content';
import type { PostDto } from '../features/blog/post';

@Component({ imports: [FormsModule, RouterLink, ArticleContent], templateUrl: 'editor.html' })
export class Editor {
  private router = inject(Router);
  private http = inject(HttpClient);
  private blog = inject(BlogService);
  user = inject(Auth).user;
  id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  ready = signal(!this.id);
  demo = demo;
  preview = signal(false);
  busy = signal(false);
  error = signal('');
  title = '';
  excerpt = '';
  content = '';
  category = 'Development';
  imageUrl = 'evergreen/art/post0.webp';
  parse = parseBlocks;
  constructor() {
    if (this.id) void this.load();
  }
  async load() {
    try {
      const p = await firstValueFrom(this.blog.getPostById(Number(this.id)));
      if (!p || p.authorId !== this.user()?.id) {
        this.error.set('This post is unavailable for editing.');
        return;
      }
      this.title = p.title;
      this.category = p.category;
      this.excerpt = p.excerpt;
      this.content = p.content;
      this.imageUrl = p.imageUrl;
      this.ready.set(true);
    } catch (e) {
      this.error.set(message(e));
    }
  }
  format(area: HTMLTextAreaElement, kind: string) {
    const start = area.selectionStart,
      end = area.selectionEnd;
    const value = this.content.slice(start, end) || 'Your text';
    if (kind === '**' || kind === '*') {
      this.content = this.content.slice(0, start) + kind + value + kind + this.content.slice(end);
      area.value = this.content;
      area.focus();
      area.setSelectionRange(start + kind.length, start + kind.length + value.length);
      return;
    }
    const block = kind === 'code' ? '```TypeScript\n' + value + '\n```' : kind + value;
    this.content =
      this.content.slice(0, start) +
      (start ? '\n\n' : '') +
      block +
      '\n\n' +
      this.content.slice(end);
    area.value = this.content;
    area.focus();
    const pos = start + (start ? 2 : 0) + (kind === 'code' ? 14 : kind.length);
    area.setSelectionRange(pos, pos + value.length);
  }
  async upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    this.busy.set(true);
    this.error.set('');
    try {
      if (
        !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
        file.size > 5 * 1024 * 1024
      )
        throw Error();
      const img = await createImageBitmap(file);
      const c = document.createElement('canvas');
      const ratio = Math.min(1, 1600 / img.width, 1200 / img.height);
      c.width = Math.max(1, Math.round(img.width * ratio));
      c.height = Math.max(1, Math.round(img.height * ratio));
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      img.close();
      const url = c.toDataURL('image/webp', 0.82);
      if (!url.startsWith('data:image/webp') || url.length > 850000) throw Error();
      if (demo) this.imageUrl = url;
      else {
        const form = new FormData();
        form.append('cover', await (await fetch(url)).blob(), 'cover.webp');
        const saved = await firstValueFrom(
          this.http.post<{ imageUrl: string }>('/api/posts/upload-cover', form),
        );
        this.imageUrl = saved.imageUrl;
      }
    } catch {
      this.error.set('Choose a smaller JPEG, PNG or WebP image up to 5 MB.');
    } finally {
      input.value = '';
      this.busy.set(false);
    }
  }
  async publish() {
    if (this.busy()) return;
    const { title, content, category, excerpt, imageUrl } = this;
    if (title.trim().length < 3 || excerpt.trim().length < 5 || content.trim().length < 10) {
      this.error.set('Minimum lengths: title 3, excerpt 5, content 10 characters.');
      return;
    }
    this.busy.set(true);
    try {
      const p = await firstValueFrom(
        this.http.request<PostDto>(
          this.id ? 'PUT' : 'POST',
          '/api/posts' + (this.id ? '/' + this.id : ''),
          { body: { title, content, category, excerpt, imageUrl } },
        ),
      );
      await this.router.navigate(['/blog', p.id]);
    } catch (e) {
      this.error.set(message(e));
    } finally {
      this.busy.set(false);
    }
  }
}
