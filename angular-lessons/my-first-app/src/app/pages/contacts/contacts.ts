import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { LocationMap } from '../../components/location-map/location-map';

@Component({
  imports: [FormsModule, LocationMap],
  selector: 'app-contacts',
  styleUrl: './contacts.css',
  templateUrl: './contacts.html',
})

export class Contacts {
  name: string = '';
  email: string = '';
  subject: string = '';
  message: string = '';

  isSubmitted: boolean = false;

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      return;
    }

    this.isSubmitted = true;
    form.resetForm(); 
  }
}