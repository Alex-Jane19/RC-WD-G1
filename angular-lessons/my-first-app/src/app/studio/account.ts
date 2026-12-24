import { HasRoleDirective } from '../core/has-role';
import { FieldError, matchingPasswords, availableEmail } from './validation';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormsModule, FormBuilder, Validators as V } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Auth, demo, message } from '../core/auth';
import { BlogService } from '../features/blog/blog.service';
import type { Post } from '../features/blog/post';

@Component({ imports: [ReactiveFormsModule, RouterLink, FieldError], templateUrl: 'sign.html' })
export class SignIn {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(Auth);
  demo = demo;
  signup = this.route.snapshot.routeConfig?.path === 'signup';
  returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
  pending = signal(false);
  error = signal('');
  form = inject(FormBuilder).nonNullable.group(
    {
      name: [
        '',
        this.signup
          ? [
              V.required,
              (c) => (c.value.trim().length < 2 ? { shortName: true } : null),
              V.maxLength(60),
            ]
          : [],
      ],
      email: [
        '',
        [
          V.required,
          V.email,
          V.maxLength(254),
          (c) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value) ? null : { email: true }),
        ],
        this.signup ? [availableEmail(inject(HttpClient))] : [],
      ],
      password: ['', [V.required, V.pattern(/\S/), V.minLength(8), V.maxLength(128)]],
      repeat: ['', this.signup ? [V.required] : []],
    },
    { validators: this.signup ? [matchingPasswords] : [] },
  );
  constructor() {
    const cd = inject(ChangeDetectorRef);
    this.form.statusChanges.pipe(takeUntilDestroyed()).subscribe(() => cd.markForCheck());
  }
  async submit() {
    const data = this.form.getRawValue();
    if (this.pending() || this.form.pending) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('');
      return;
    }
    this.pending.set(true);
    this.error.set('');
    try {
      await this.auth.request(this.signup ? 'signup' : 'login', {
        name: data.name,
        email: data.email,
        password: data.password,
      });
      const dest = this.returnUrl;
      await this.router.navigateByUrl(
        dest && /^\/(blog|editor|profile)(\/\d+)?$/.test(dest) ? dest : '/profile',
      );
    } catch (e) {
      this.error.set(message(e));
    } finally {
      this.pending.set(false);
    }
  }
}
@Component({
  imports: [FormsModule, RouterLink, DatePipe, HasRoleDirective],
  templateUrl: 'profile.html',
})
export class Profile {
  auth = inject(Auth);
  private blog = inject(BlogService);
  private http = inject(HttpClient);
  mode = signal('');
  status = signal('');
  name = this.auth.user()?.name ?? '';
  current = '';
  password = '';
  repeat = '';
  posts = signal<Post[] | null>(null);
  busy = signal(false);
  demo = demo;
  constructor() {
    void this.load();
  }
  others = signal<Post[]>([]);
  async switchRole() {
    if (!demo || this.busy()) return;
    this.busy.set(true);
    try {
      await this.auth.request('demo-role');
      await this.load();
    } catch (e) {
      this.status.set(message(e));
    } finally {
      this.busy.set(false);
    }
  }
  async load() {
    try {
      const all = await firstValueFrom(this.blog.getPosts());
      this.others.set(
        this.auth.user()?.role === 'admin'
          ? all.filter((p) => p.authorId && p.authorId !== this.auth.user()?.id)
          : [],
      );
      this.posts.set(
        all.filter((p) => p.authorId === this.auth.user()?.id).sort((a, b) => +b.date - +a.date),
      );
    } catch (e) {
      this.status.set(message(e));
    }
  }
  open(value: string) {
    this.mode.set(value);
    this.status.set('');
    this.current = this.password = this.repeat = '';
    this.name = this.auth.user()?.name ?? '';
  }
  async save() {
    if (this.busy()) return;
    if (this.mode() === 'password' && this.password !== this.repeat) {
      this.status.set('Passwords do not match.');
      return;
    }
    this.busy.set(true);
    try {
      await this.auth.request(
        this.mode(),
        this.mode() === 'profile'
          ? { name: this.name }
          : { current: this.current, password: this.password },
      );
      this.open('');
      this.status.set('Changes saved.');
    } catch (e) {
      this.status.set(message(e));
    } finally {
      this.busy.set(false);
    }
  }
  async remove(p: Post) {
    if (!confirm('Delete “' + p.title + '”? This cannot be undone.')) return;
    this.busy.set(true);
    try {
      await firstValueFrom(this.http.delete('/api/posts/' + p.id));
      this.others.update((list) => list.filter((item) => item.id !== p.id));
      this.posts.update((ps) => ps?.filter((item) => item.id !== p.id) ?? []);
      this.status.set('Article deleted.');
    } catch (e) {
      this.status.set(message(e));
    } finally {
      this.busy.set(false);
    }
  }
}
