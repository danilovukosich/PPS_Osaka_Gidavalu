import { Component, OnInit } from '@angular/core';
import { IonContent, IonButton, IonHeader, IonToolbar, IonButtons } from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';
import { NavController } from '@ionic/angular';

@Component({
	selector: 'app-selector',
	templateUrl: './selector.component.html',
	styleUrls: ['./selector.component.scss'],
	standalone: true,
	imports: [IonContent, IonButton, RouterLink, IonHeader, IonToolbar, IonButtons],
})
export class SelectorComponent implements OnInit {
    constructor(private router: Router, private navCtrl: NavController) {}

    ngOnInit() {}

    volverAtras() {
        this.navCtrl.back()
    }
}
