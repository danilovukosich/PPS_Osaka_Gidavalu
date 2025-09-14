import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import {
	IonContent,
	IonHeader,
	IonTitle,
	IonToolbar,
	IonFooter,
} from "@ionic/angular/standalone";
import { Router } from "@angular/router";

@Component({
	selector: "app-splash",
	templateUrl: "./splash.page.html",
	styleUrls: ["./splash.page.scss"],
	standalone: true,
	imports: [
		IonFooter,
		IonContent,
		IonHeader,
		IonTitle,
		IonToolbar,
		CommonModule,
		FormsModule,
	],
})
export class SplashPage {
	constructor(private router: Router) {}

	ngOnInit() {
		setTimeout(() => {
			this.router.navigateByUrl("/landing", { replaceUrl: true });
		}, 3000); // dura 10 segundos
	}
}
