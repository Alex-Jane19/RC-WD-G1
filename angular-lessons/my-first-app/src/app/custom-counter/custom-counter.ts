import { Component, model } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-custom-counter',
  styleUrl: './custom-counter.css',
  templateUrl: './custom-counter.html',
})
export class CustomCounter {
  count = model<number>(0);

  increment(): void {
    this.count.update((value) => value + 1);
  }
}
