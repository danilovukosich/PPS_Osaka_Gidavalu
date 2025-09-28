import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonIcon, IonButton } from '@ionic/angular/standalone';

@Component({
	selector: 'app-confirmacion',
	templateUrl: './confirmacion.page.html',
	styleUrls: ['./confirmacion.page.scss'],
	standalone: true,
	imports: [IonButton, IonIcon, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, RouterLink],
})
export class ConfirmacionPage implements OnInit {
	constructor() {}

	ngOnInit() {}
}
