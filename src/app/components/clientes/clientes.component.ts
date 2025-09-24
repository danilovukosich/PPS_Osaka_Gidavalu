import { EPerfilEmpleado } from "src/app/enums/EPerfilEmpleado";
import { CommonModule } from "@angular/common";
import { Component, OnInit, ViewChild } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { Photo } from "@capacitor/camera";
import {
	IonContent,
	IonItem,
	IonModal,
	IonAvatar,
	IonLabel,
	IonList,
	IonToggle,
	IonIcon,
	IonItemOption,
	IonItemOptions,
	IonItemSliding,
} from "@ionic/angular/standalone";
import { ClientesService } from "src/app/services/clientes-service";
import { EEstadoAprobacion } from "src/app/enums/EEstadoAprobacion";
import { addIcons } from "ionicons";
import { checkmark, trash, chevronForward } from "ionicons/icons";

@Component({
	selector: "app-clientes",
	templateUrl: "./clientes.component.html",
	styleUrls: ["./clientes.component.scss"],
	imports: [
		IonToggle,
		IonLabel,
		IonAvatar,
		IonItem,
		IonContent,
		IonList,
		FormsModule,
		ReactiveFormsModule,
		CommonModule,
		IonIcon,
		IonItemOption,
		IonItemOptions,
		IonItemSliding,
	],
})
export class ClientesComponent implements OnInit {
	@ViewChild(IonModal) modal!: IonModal;

	clientes: any[] = [];

	protected imageSelected?: Photo;
	protected imagePreviewUrl: string | null = null;

	EPerfilEmpleado = EPerfilEmpleado;
	EEstadoAprobacion = EEstadoAprobacion;

	constructor(private clientesService: ClientesService) {
		addIcons({ checkmark, trash, chevronForward });
	}

	async ngOnInit() {
		this.clientes =
			await this.clientesService.obtenerTodosLosClientesRegistrados();
		console.log(this.clientes);
	}

	aceptarCliente(cliente: any, slidingItem: any) {
		this.clientesService
			.cambiarEstadoCliente(cliente.id, EEstadoAprobacion.Aprobado)
			.then(() => {
				cliente.estadoAprobacion = EEstadoAprobacion.Aprobado;
				slidingItem.close();
			})
			.catch((error) => {
				console.error("Error al cambiar estado:", error);
			});
	}

	rechazarCliente(cliente: any, slidingItem: any) {
		this.clientesService
			.cambiarEstadoCliente(cliente.id, EEstadoAprobacion.Rechazado)
			.then(() => {
				cliente.estadoAprobacion = EEstadoAprobacion.Rechazado;
				slidingItem.close();
			})
			.catch((error) => {
				console.error("Error al cambiar estado:", error);
			});
	}
}
