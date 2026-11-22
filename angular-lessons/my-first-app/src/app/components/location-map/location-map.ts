import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-location-map',
  styleUrl: './location-map.css',
  templateUrl: './location-map.html',
})
export class LocationMap {
  showMap: boolean = false;
  
  toggleMap(): void {
  this.showMap = !this.showMap;
}
}
