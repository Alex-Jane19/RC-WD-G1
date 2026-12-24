import { Auth } from '../core/auth';
import { inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Component } from '@angular/core';

@Component({
  imports: [RouterLink],
  selector: 'app-user-header',
  styleUrl: './user-header.css',
  templateUrl: './user-header.html',
})
export class UserHeader {
  readonly auth = inject(Auth);
}
