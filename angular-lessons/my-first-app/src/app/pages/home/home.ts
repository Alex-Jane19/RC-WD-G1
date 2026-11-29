import { Component, signal } from '@angular/core';
import { OrderTracker } from '../../order-tracker/order-tracker';
import { DeveloperCard } from '../../developer-card/developer-card';
import { CustomCounter } from '../../custom-counter/custom-counter';
import { Highlight } from '../../shared/directives/highlight';
import { NumbersOnly } from '../../shared/directives/numbers-only';

@Component({
  selector: 'app-home',
  imports: [OrderTracker, DeveloperCard, CustomCounter, Highlight, NumbersOnly],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  parentCount = signal<number>(10);
  parentSimpleCount = 10;
}
