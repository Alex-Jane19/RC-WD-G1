import { Routes } from '@angular/router';
import { Home } from './pages/home/home';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },

  {
    path: 'about',
    loadComponent: () =>
      import('./pages/about/about').then(m => m.About),
  },

  {
    path: 'blog',
    loadComponent: () =>
      import('./features/blog/post-list').then(m => m.PostList),
  },

  {
    path: 'blog/:id',
    loadComponent: () =>
      import('./features/blog/post-details').then(m => m.PostDetails),
  },

  {
    path: 'contacts',
    loadComponent: () =>
      import('./pages/contacts/contacts').then(m => m.Contacts),
  },

  {
    path: '**',
    redirectTo: '',
  },
];