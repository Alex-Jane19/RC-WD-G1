import { Component } from '@angular/core';
import { LocationMap } from '../../components/location-map/location-map';

@Component({
  imports: [LocationMap],
  selector: 'app-about',
  styleUrl: './about.css',
  templateUrl: './about.html',
})
export class About {
  companyName: string = 'Evergreen Studio';
  tagline: string = 'Building better digital experiences';
  description: string = 'We create modern and user-friendly web applications.';
  foundedYear: number = 2024;
}
