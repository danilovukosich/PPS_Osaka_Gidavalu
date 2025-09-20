import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { IonButton} from "@ionic/angular/standalone";
import { QrService } from "src/app/services/qr-service";

@Component({
	selector: "app-welcome",
	templateUrl: "./welcome.component.html",
	styleUrls: ["./welcome.component.scss"],
    standalone:true,
    imports: [ IonButton]
})
export class WelcomeComponent implements OnInit {
    userName: string | null = null;

	constructor(private router: Router, private qrService:QrService) {}

	ngOnInit() {
		const userData = localStorage.getItem("user");
		if (userData) {
			const user = JSON.parse(userData);
			this.userName = user.nombre ?? "Usuario";
		}
	}

    async escanearQrEntrada()
    {
        await this.qrService.scanRedirectUrl();
    }


}
