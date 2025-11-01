import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
	IonContent,
	IonHeader,
	IonTitle,
	IonToolbar,
	IonIcon,
	IonButton,
	IonButtons,
	IonFooter,
	IonInput,
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { GoogleMap } from '@angular/google-maps';

@Component({
	selector: 'app-guest',
	templateUrl: './guest.page.html',
	styleUrls: ['./guest.page.scss'],
	standalone: true,
	imports: [IonInput, IonButtons, IonButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, GoogleMap],
})
export class GuestPage implements OnInit {
	constructor(private router: Router) {}
	center = { lat: -34.6037, lng: -58.3816 };

	ngOnInit() {
		// const autocomplete = new google.maps.places.Autocomplete(inputElement, {
		// 	types: ['address'],
		// 	componentRestrictions: { country: 'ar' },
		// });
	}

	goTo(route: string) {
		this.router.navigate([route]);
	}
}
