import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Photo } from '@capacitor/camera';
import {
	IonContent,
	IonItem,
	IonModal,
	IonAvatar,
	IonLabel,
	IonList,
	IonIcon,
	IonItemOption,
	IonItemOptions,
	IonItemSliding,
} from '@ionic/angular/standalone';
import { ClientesService } from 'src/app/services/clientes-service';
import { EEstadoAprobacion } from 'src/app/enums/EEstadoAprobacion';
import { addIcons } from 'ionicons';
import { checkmarkCircle, trash, chevronForward } from 'ionicons/icons';
import { EmailService } from 'src/app/services/email-service';

@Component({
	selector: 'app-clientes',
	templateUrl: './clientes.component.html',
	styleUrls: ['./clientes.component.scss'],
	imports: [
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

	ERolUsuario = ERolUsuario;
	EEstadoAprobacion = EEstadoAprobacion;

	constructor(private clientesService: ClientesService, private emailService: EmailService) {
		addIcons({ checkmarkCircle, trash, chevronForward });
	}

	async ngOnInit() {
		this.clientes = await this.clientesService.obtenerTodosLosClientesRegistrados();
	}

	async aceptarCliente(cliente: any, slidingItem: any) {
		const subject = 'Cuenta Aprobada - Osaka Restaurant';
		const titulo = '¡Tu cuenta ha sido aprobada!';
		const mensaje =
			'Nos complace informarte que tu cuenta ha sido aprobada. Ahora puedes iniciar sesión y disfrutar de todos los beneficios que ofrecemos. ¡Gracias por unirte a Osaka Restaurant!';
		this.clientesService
			.cambiarEstadoCliente(cliente.id, EEstadoAprobacion.Aprobado)
			.then(async () => {
				cliente.estadoAprobacion = EEstadoAprobacion.Aprobado;
				slidingItem.close();
				await this.enviarEmailNotificacion(cliente, subject, titulo, mensaje);
			})
			.catch(error => {
				console.error('Error al cambiar estado:', error);
			});
	}

	async rechazarCliente(cliente: any, slidingItem: any) {
		const subject = 'Cuenta Rechazada - Osaka Restaurant';
		const titulo = 'Notificación sobre tu cuenta';
		const mensaje =
			'Lamentamos informarte que tu cuenta ha sido rechazada. Si tienes alguna pregunta o necesitas más información, no dudes en contactarnos. ¡Gracias por tu interés en Osaka Restaurant!';
		this.clientesService
			.cambiarEstadoCliente(cliente.id, EEstadoAprobacion.Rechazado)
			.then(async () => {
				await this.enviarEmailNotificacion(cliente, subject, titulo, mensaje);
				cliente.estadoAprobacion = EEstadoAprobacion.Rechazado;
				slidingItem.close();
			})
			.catch(error => {
				console.error('Error al cambiar estado:', error);
			});
	}

	async enviarEmailNotificacion(cliente: any, subject: string, titulo: string, mensaje: string) {
		try {
			await this.emailService.enviarEmailPersonalizado(
				'Osaka Restaurant',
				[cliente.email],
				subject,
				titulo,
				`Estimado ${cliente.nombres}`,
				mensaje
			);
			console.log('Email de notificación enviado correctamente');
		} catch (emailError) {
			console.error('Error enviando email de notificación:', emailError);
			// No interrumpimos el flujo si falla el email
		}
	}
}
