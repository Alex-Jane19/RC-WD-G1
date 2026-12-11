import { Component, signal } from '@angular/core';
import { OrderTracker } from '../../order-tracker/order-tracker';
import { DeveloperCard } from '../../developer-card/developer-card';
import { CustomCounter } from '../../custom-counter/custom-counter';
import { Highlight } from '../../shared/directives/highlight';
import { NumbersOnly } from '../../shared/directives/numbers-only';
import { TruncatePipe } from '../../pipes/truncate-pipe';
import { MaskPipe } from '../../pipes/mask-pipe';

@Component({
  selector: 'app-home',
  imports: [OrderTracker, DeveloperCard, CustomCounter, Highlight, NumbersOnly, TruncatePipe, MaskPipe],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  parentCount = signal<number>(10);
  parentSimpleCount = 10;

  longDescription =
  'Evergreen Studio creates modern and user-friendly web applications.';
  cardNumber = '4149499100001234';
  phoneNumber = '+380501234567';
}
