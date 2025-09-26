import { EPerfilEmpleado } from './../../enums/EPerfilEmpleado';
import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { IonButton} from "@ionic/angular/standalone";
import { ERolUsuario } from "src/app/enums/ERolUsuario";
import { QrService } from "src/app/services/qr-service";
import { MostrarSiEsRol } from "src/app/directives/mostrar-si-es-rol";
import { MostrarSiEsPerfil } from "src/app/directives/mostrar-si-es-perfil";

@Component({
	selector: "app-welcome",
	templateUrl: "./welcome.component.html",
	styleUrls: ["./welcome.component.scss"],
    standalone:true,
    imports: [IonButton, MostrarSiEsRol, MostrarSiEsPerfil]
})
export class WelcomeComponent implements OnInit {
    userName: string | null = null;
    ERolUsuario =ERolUsuario;
    EPerfilEmpleado=EPerfilEmpleado;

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
        const data = await this.qrService.scanQrRawValue();
        if (data == null) {
            return;
        }
        this.router.navigate([`/home/${data}`]);
    }

    async escanearQrMesa()
    {
        const data = await this.qrService.scanQrRawValue();
        if (data == null) {
            return;
        }
        this.router.navigate([`/home/detalle-mesa/${data}`]);
    }


}
