import { Component } from '@angular/core';
import { OrderTracker } from '../../order-tracker/order-tracker';
import { DeveloperCard } from '../../developer-card/developer-card';

@Component({
  selector: 'app-home',
  imports: [OrderTracker, DeveloperCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}
