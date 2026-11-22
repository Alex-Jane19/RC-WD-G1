import { Component } from '@angular/core';
import { DeveloperCard } from './developer-card/developer-card';
import { UserHeader } from './user-header/user-header';
import { OrderTracker } from './order-tracker/order-tracker';
import { About } from './pages/about/about';
import { Contacts } from './pages/contacts/contacts';

@Component({
  imports: [DeveloperCard, UserHeader, OrderTracker, About, Contacts],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})

export class App {
  currentPage: 'home' | 'about' | 'contacts' = 'home';
}
