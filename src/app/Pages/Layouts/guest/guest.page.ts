import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonIcon, IonButton, IonButtons, IonFooter } from '@ionic/angular/standalone';
import { Router } from '@angular/router';

@Component({
	selector: 'app-guest',
	templateUrl: './guest.page.html',
	styleUrls: ['./guest.page.scss'],
	standalone: true,
	imports: [IonButtons, IonButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule],
})
export class GuestPage {
	constructor(private router: Router) {}
	center = { lat: -34.6037, lng: -58.3816 };

	goTo(route: string) {
		this.router.navigate([route]);
	}
}
