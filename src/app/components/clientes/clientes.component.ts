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
} from "@ionic/angular/standalone";
import { ClientesService } from "src/app/services/clientes-service";
import { EEstadoAprobacion } from "src/app/enums/EEstadoAprobacion";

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
	],
})
export class ClientesComponent implements OnInit {
	@ViewChild(IonModal) modal!: IonModal;

	clientes: any[] = [];

	protected imageSelected?: Photo;
	protected imagePreviewUrl: string | null = null;

	EPerfilEmpleado = EPerfilEmpleado;

	constructor(private clientesService: ClientesService) {}

	async ngOnInit() {
		this.clientes =
			await this.clientesService.obtenerTodosLosClientesRegistrados();
		console.log(this.clientes);
	}

	onToggleEstado(cliente: any) {
		const nuevoEstado = cliente.estadoAprobacion
			? EEstadoAprobacion.Aprobado
			: EEstadoAprobacion.Pendiente;
		this.clientesService
			.cambiarEstadoCliente(cliente.id, nuevoEstado)
			.then(() => {
				console.log("Estado cambiado con éxito");
			})
			.catch((error) => {
				console.error("Error al cambiar estado:", error);
			});
	}
}
