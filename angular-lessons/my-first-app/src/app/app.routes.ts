import { Routes } from '@angular/router';
import { Home } from './pages/home/home';

// Lazy loading for About and Contacts pages

export const routes: Routes = [
  { path: '', component: Home },

  { path: 'about', loadComponent: () =>
      import('./pages/about/about').then(m => m.About),},

  { path: 'contacts', loadComponent: () =>
      import('./pages/contacts/contacts').then(m => m.Contacts),},

  { path: '**', redirectTo: '' },
];
