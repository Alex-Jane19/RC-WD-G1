import { Component, input } from '@angular/core';
import {
  toObservable,
  toSignal,
} from '@angular/core/rxjs-interop';

import {
  Observable,
  distinctUntilChanged,
  switchMap,
} from 'rxjs';

@Component({
  selector: 'app-reading-progress',
  imports: [],
  templateUrl: './reading-progress.html',
  styleUrl: './reading-progress.css',
})
export class ReadingProgress {

  // Article content element
  readonly target = input.required<HTMLElement>();

  // Create a custom Observable
  private readonly progress$ = toObservable(this.target).pipe(
    switchMap(element =>
      new Observable<number>(subscriber => {

        // Calculate reading progress
        const calculateProgress = () => {
          const scrollTop = window.scrollY;

          const articleBottom =
            element.getBoundingClientRect().bottom + scrollTop;

          const scrollDistance =
            articleBottom - window.innerHeight;

          const progress = scrollDistance > 0
            ? (scrollTop / scrollDistance) * 100
            : 0;

          const normalizedProgress = Math.min(
            100,
            Math.max(0, progress)
          );

          subscriber.next(Math.round(normalizedProgress));
        };

        // Track scrolling and window resizing
        window.addEventListener(
          'scroll',
          calculateProgress,
          { passive: true }
        );

        window.addEventListener(
          'resize',
          calculateProgress
        );

        // Track changes in content dimensions
        const observer = new ResizeObserver(
          calculateProgress
        );

        observer.observe(element);
        observer.observe(document.body);

        // Calculate initial progress
        calculateProgress();

        // Teardown logic
        return () => {
          window.removeEventListener(
            'scroll',
            calculateProgress
          );

          window.removeEventListener(
            'resize',
            calculateProgress
          );

          observer.disconnect();
        };
      })
    ),

    distinctUntilChanged()
  );

  // Convert Observable to Signal
  readonly progress = toSignal(this.progress$, {
    initialValue: 0,
  });
}