import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UserHeader } from './user-header/user-header';
import { Navigation } from './navigation/navigation';

@Component({
  imports: [Navigation, UserHeader, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})

export class App {

}
