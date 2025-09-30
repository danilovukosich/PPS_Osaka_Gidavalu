import { Component, OnInit } from '@angular/core';
import { IonContent, IonButton } from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';

@Component({
	selector: 'app-selector',
	templateUrl: './selector.component.html',
	styleUrls: ['./selector.component.scss'],
	standalone: true,
	imports: [IonContent, IonButton, RouterLink],
})
export class SelectorComponent implements OnInit {
	constructor(private router: Router) {}

	ngOnInit() {}
}
