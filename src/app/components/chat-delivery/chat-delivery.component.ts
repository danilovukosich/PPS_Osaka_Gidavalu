import { Component, OnInit, Input, ViewChild, ElementRef } from '@angular/core';
import { IonContent, IonHeader, IonToolbar, IonButtons, IonButton, IonTitle, ModalController, IonAvatar } from '@ionic/angular/standalone';
import { NgToastComponent, NgToastService } from 'ng-angular-popup';
import { TABLA_MENSAJES_DELIVERY } from 'src/app/constantes';
import { MensajeDelivery } from 'src/app/models/mensaje-delivery';
import { HorarioReservaPipe } from 'src/app/pipes/horario-reserva-pipe';
import { ChatDeliveryService } from 'src/app/services/chat-delivery-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { AuthService } from 'src/app/services/auth-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Notificacion } from 'src/app/models/notificacion';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';

@Component({
	selector: 'app-chat-delivery',
	templateUrl: './chat-delivery.component.html',
	styleUrls: ['./chat-delivery.component.scss'],
	standalone: true,
	imports: [
		IonAvatar,
		IonContent,
		IonHeader,
		IonToolbar,
		IonButtons,
		IonButton,
		IonTitle,
		HorarioReservaPipe,
		CommonModule,
		FormsModule,
		NgToastComponent,
	],
})
export class ChatDeliveryComponent implements OnInit {
	@Input() pedidoDeliveryId!: string;
	@Input() clienteId!: string;
	@Input() repartidorId!: string;
	@Input() direccionEntrega!: string;
	@Input() nombreCliente!: string;
	@Input() apellidoCliente!: string;
	@Input() fotoCliente!: string;

	@ViewChild('scrollContainer') private scrollContainer!: ElementRef;

	mensajes: MensajeDelivery[] = [];
	mensaje!: string;
	userId: any;
	rolUsuario!: ERolUsuario;

	// Datos del delivery
	nombreDelivery: string = '';
	apellidoDelivery: string = '';
	fotoDelivery: string = '';

	constructor(
		private spinnerService: SpinnerService,
		private supabaseService: SupabaseService,
		private toast: NgToastService,
		private chatDeliveryService: ChatDeliveryService,
		private authService: AuthService,
		private notificacionesService: NotificacionesService,
		private modalController: ModalController
	) {}

	async ngOnInit() {
		try {
			await this.authService
				.getUsuarioActual()
				.then(({ data: { user } }) => {
					if (user) {
						this.userId = user.id;
					}
				})
				.catch(error => console.error(error));

			// Determinar el rol del usuario actual
			this.determinarRolUsuario();

			// Cargar datos del delivery
			await this.cargarDatosDelivery();

			// Cargar chat automáticamente (siempre se usa como modal)
			await this.cargarMensajes();

			// Hacer scroll al final después de cargar mensajes
			setTimeout(() => this.scrollToBottom(), 300);
		} catch (err: any) {
			this.toast.danger('Error al inicializar el chat: ' + err.message);
			console.log(err);
		}
	}

	/**
	 * Determina si el usuario actual es el cliente o el delivery
	 */
	private determinarRolUsuario() {
		if (this.userId === this.clienteId) {
			this.rolUsuario = ERolUsuario.ClienteRegistrado;
		} else if (this.userId === this.repartidorId) {
			this.rolUsuario = ERolUsuario.Empleado;
		} else {
			console.warn('El usuario no es parte de este chat');
		}
	}

	/**
	 * Carga los datos del delivery desde la base de datos
	 */
	private async cargarDatosDelivery() {
		try {
			if (this.repartidorId) {
				const delivery = await this.authService.obtenerUsuarioPorId(this.repartidorId);
				if (delivery) {
					this.nombreDelivery = delivery.nombres || '';
					this.apellidoDelivery = delivery.apellidos || '';
					this.fotoDelivery = delivery.foto || '';
				}
			}
		} catch (error) {
			console.error('Error al cargar datos del delivery:', error);
		}
	}

	/**
	 * Carga los mensajes del chat y se suscribe a cambios en tiempo real
	 */
	async cargarMensajes() {
		try {
			this.spinnerService.show();

			// Cargar mensajes ordenados por fecha
			this.mensajes = await this.chatDeliveryService.traerMensajesOrdenados(this.pedidoDeliveryId);

			// Suscribirse a cambios en tiempo real
			this.supabaseService.subscribeToChanges((change: any) => {
				this.chatDeliveryService.traerMensajesOrdenados(this.pedidoDeliveryId).then(res => {
					this.mensajes = res;
					// Auto-scroll cuando llegan nuevos mensajes
					setTimeout(() => this.scrollToBottom(), 100);
				});
			}, TABLA_MENSAJES_DELIVERY);
		} catch (err: any) {
			this.toast.danger('No se pudieron obtener los mensajes: ' + err.message);
			console.log(err);
		} finally {
			this.spinnerService.hide();
		}
	}

	/**
	 * Envía un mensaje en el chat
	 */
	async enviarMensaje() {
		try {
			if (!this.mensaje || this.mensaje.trim() === '') {
				this.toast.warning('Escriba algo antes de enviar un mensaje');
				return;
			}

			const nuevoMensaje: MensajeDelivery = {
				mensaje: this.mensaje.trim(),
				usuarioId: this.userId,
				pedidoDeliveryId: this.pedidoDeliveryId,
				rol: this.rolUsuario,
			};

			// Enviar mensaje
			await this.chatDeliveryService.mandarMensaje(nuevoMensaje);

			// Enviar notificación al otro usuario
			await this.enviarNotificacion();

			// Limpiar input
			this.mensaje = '';

			// Auto-scroll después de enviar
			setTimeout(() => this.scrollToBottom(), 100);
		} catch (error) {
			this.toast.danger('Error al enviar el mensaje');
			console.error('Error al enviar mensaje:', error);
		}
	}

	/**
	 * Envía una notificación push al otro usuario del chat
	 */
	private async enviarNotificacion() {
		try {
			const destinatarioId = this.rolUsuario === ERolUsuario.ClienteRegistrado ? this.repartidorId : this.clienteId;

			const tituloNotificacion =
				this.rolUsuario === ERolUsuario.ClienteRegistrado ? 'El cliente te envió un mensaje' : 'Tu delivery te envió un mensaje';

			const noti: Notificacion = {
				titulo: tituloNotificacion,
				contenido: this.mensaje.trim(),
			};

			await this.notificacionesService.sendPushNotificationPorId(noti, destinatarioId);
		} catch (error) {
			console.error('Error al enviar notificación:', error);
		}
	}

	/**
	 * Cierra el modal del chat
	 */
	async cerrarModalChat() {
		await this.modalController.dismiss();
		this.mensaje = '';
	}

	/**
	 * Determina el nombre del usuario que envió el mensaje
	 * @param msj Mensaje
	 * @returns String con el rol del usuario
	 */
	obtenerUsuarioEnvio(msj: MensajeDelivery): string {
		return msj.rol === ERolUsuario.ClienteRegistrado ? 'Cliente' : 'Delivery';
	}

	/**
	 * Obtiene el nombre completo del usuario que envió el mensaje
	 * @param msj Mensaje
	 * @returns Nombre completo del usuario
	 */
	obtenerNombreUsuario(msj: MensajeDelivery): string {
		if (msj.rol === ERolUsuario.ClienteRegistrado) {
			return `${this.nombreCliente} ${this.apellidoCliente}`;
		} else {
			return `${this.nombreDelivery} ${this.apellidoDelivery}`;
		}
	}

	/**
	 * Obtiene la foto del usuario que envió el mensaje
	 * @param msj Mensaje
	 * @returns URL de la foto del usuario
	 */
	obtenerFotoUsuario(msj: MensajeDelivery): string {
		const foto = msj.rol === ERolUsuario.ClienteRegistrado ? this.fotoCliente : this.fotoDelivery;
		return foto || '';
	}

	/**
	 * Verifica si el usuario tiene foto
	 * @param msj Mensaje
	 * @returns true si el usuario tiene foto
	 */
	tieneFoto(msj: MensajeDelivery): boolean {
		return this.obtenerFotoUsuario(msj) !== '';
	}

	/**
	 * Verifica si el mensaje fue enviado por el usuario actual
	 * @param msj Mensaje
	 * @returns true si el mensaje es del usuario actual
	 */
	esMiMensaje(msj: MensajeDelivery): boolean {
		return msj.usuarioId === this.userId;
	}

	/**
	 * Verifica si debe mostrar el nombre del usuario
	 * Solo se muestra si es el primer mensaje de una cadena (el anterior es de otro usuario o no existe)
	 * @param index Índice del mensaje en el array
	 * @returns true si debe mostrar el nombre
	 */
	mostrarNombreUsuario(index: number): boolean {
		if (index === 0) return true; // Primer mensaje siempre muestra nombre

		const mensajeActual = this.mensajes[index];
		const mensajeAnterior = this.mensajes[index - 1];

		// Mostrar nombre si el mensaje anterior es de otro usuario
		return mensajeActual.usuarioId !== mensajeAnterior.usuarioId;
	}

	/**
	 * Hace scroll automático hacia el final del contenedor de mensajes
	 */
	private scrollToBottom(): void {
		try {
			if (this.scrollContainer) {
				const element = this.scrollContainer.nativeElement;
				element.scrollTop = element.scrollHeight;
			}
		} catch (err) {
			console.error('Error al hacer scroll:', err);
		}
	}
}
