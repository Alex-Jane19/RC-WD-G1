import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { LocationMap } from '../components/location-map/location-map';
import { BlogService } from '../features/blog/blog.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, catchError, of } from 'rxjs';

@Component({ imports: [RouterLink, DatePipe], templateUrl: 'landing.html' })
export class Landing {
  posts = toSignal(
    inject(BlogService)
      .getPosts()
      .pipe(
        map((ps) => ps.sort((a, b) => +b.date - +a.date).slice(0, 3)),
        catchError(() => of(null)),
      ),
  );
}
@Component({ imports: [RouterLink], templateUrl: 'about.html' })
export class AboutStudio {}
@Component({ imports: [RouterLink], templateUrl: 'missing.html' })
export class Missing {}
@Component({ imports: [FormsModule, LocationMap], templateUrl: 'contact.html' })
export class ContactStudio {
  status = signal('');
  send(f: NgForm) {
    const { name, email, subject, message } = f.value;
    if (f.invalid || ![name, subject, message].every((v) => v?.trim())) {
      this.status.set('Please complete all fields and check your email.');
      return;
    }
    this.status.set(
      'Finish sending in your email app. If it did not open, use the address shown here.',
    );
    location.href =
      'mailto:hello@evergreen.studio?subject=' +
      encodeURIComponent(subject) +
      '&body=' +
      encodeURIComponent(message + '\n\n' + name + ' · ' + email);
  }
}
