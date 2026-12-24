import { Routes } from '@angular/router';
import { guard, guestGuard } from './core/auth';
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./studio/public').then((m) => m.Landing),
  },
  { path: 'playground', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  { path: 'about', loadComponent: () => import('./studio/public').then((m) => m.AboutStudio) },
  { path: 'contacts', loadComponent: () => import('./studio/public').then((m) => m.ContactStudio) },
  {
    path: 'blog',
    loadComponent: () => import('./features/blog/post-list').then((m) => m.PostList),
  },
  {
    path: 'blog/:id',
    loadComponent: () => import('./features/blog/post-details').then((m) => m.PostDetails),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./studio/account').then((m) => m.SignIn),
  },
  {
    path: 'signup',
    canActivate: [guestGuard],
    loadComponent: () => import('./studio/account').then((m) => m.SignIn),
  },
  {
    path: 'profile',
    canActivate: [guard],
    loadComponent: () => import('./studio/account').then((m) => m.Profile),
  },
  ...['editor', 'editor/:id'].map((path) => ({
    path,
    canActivate: [guard],
    loadComponent: () => import('./studio/editor').then((m) => m.Editor),
  })),
  { path: '**', loadComponent: () => import('./studio/public').then((m) => m.Missing) },
];
