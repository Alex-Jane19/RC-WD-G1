import { isDevMode } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpResponse,
  HttpErrorResponse,
} from '@angular/common/http';
import { tap } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {

  // Disable logging in production
  if (!isDevMode()) {
    return next(req);
  }

  // Record request start time
  const startTime = performance.now();

  const method = req.method;
  const url = req.url.split('?')[0];

  // Log outgoing request
  console.log(`[HTTP] ${method} ${url}`);

  return next(req).pipe(
    tap({
      // Log successful response
      next: event => {
        if (event instanceof HttpResponse) {
          const duration = Math.round(
            performance.now() - startTime
          );

          console.log(
            `[HTTP] ${event.status} ${method} ${url} — ${duration} ms`
          );
        }
      },

      // Log failed response
      error: (error: HttpErrorResponse) => {
        const duration = Math.round(
          performance.now() - startTime
        );

        console.error(
          `[HTTP ERROR] ${error.status} ${method} ${url} — ${duration} ms`
        );
      },
    })
  );
};