import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PedidoDeliveryCompleto } from 'src/app/models/pedido-delivery-completo';
import { PedidosService } from 'src/app/services/pedidos-service';
import {
	IonContent,
	IonCard,
	IonCardHeader,
	IonCardTitle,
	IonCardContent,
	IonList,
	IonItem,
	IonLabel,
	IonNote,
	IonAccordionGroup,
	IonAccordion,
	IonButton,
	IonBadge,
	ModalController,
} from '@ionic/angular/standalone';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MapaDisplayComponent } from '../mapa-display/mapa-display.component';
import { PlaceResponse } from 'src/app/shared/PlaceResponse';
import { GoogleMapsService } from 'src/app/services/google-maps-service';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { ESectorPreparacion } from 'src/app/enums/ESectorPreparacion';
import { ChatDeliveryComponent } from '../chat-delivery/chat-delivery.component';
import { SupabaseService } from 'src/app/services/supabase-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { AuthService } from 'src/app/services/auth-service';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { RealtimeChannel } from '@supabase/supabase-js';
import { TABLA_PEDIDOS } from 'src/app/constantes';
import { PropinaService } from 'src/app/services/propina-service';
import { NgToastService } from 'ng-angular-popup';

@Component({
	selector: 'app-vista-delivery-cliente',
	templateUrl: './vista-delivery-cliente.component.html',
	styleUrls: ['./vista-delivery-cliente.component.scss'],
	imports: [
		IonContent,
		IonCard,
		IonCardHeader,
		IonCardTitle,
		IonCardContent,
		IonList,
		IonItem,
		IonLabel,
		IonNote,
		IonButton,
		IonBadge,
		CurrencyPipe,
		DatePipe,
		MapaDisplayComponent,
	],
})
export class VistaDeliveryClienteComponent implements OnInit, OnDestroy {
	montoPropina() {
		return (this.pedido?.monto! * this.pedido?.propina!) / 100;
	}
	pedido: PedidoDeliveryCompleto | undefined;
	ubicacion: PlaceResponse | undefined;
	EEstadoPedido = EEstadoPedido;
	ESectorPreparacion = ESectorPreparacion;
	ERolUsuario = ERolUsuario;
	private realtimeChannel: RealtimeChannel | null = null;

	constructor(
		private pedidosService: PedidosService,
		private googleMapsService: GoogleMapsService,
		private modalController: ModalController,
		private supabaseService: SupabaseService,
		private spinnerService: SpinnerService,
		private authService: AuthService,
		private notificacionesService: NotificacionesService,
		private router: Router,
		private propinaService: PropinaService,
		private toast: NgToastService
	) {}

	async ngOnInit() {
		try {
			await this.cargarDatos();

			// Suscribirse a cambios en tiempo real de la tabla pedidos
			this.realtimeChannel = this.supabaseService.subscribeToChanges(async (change: any) => {
				console.log('Cambio detectado en pedidos:', change);
				// Recargar datos cuando hay cambios en la tabla
				await this.cargarDatos();
			}, TABLA_PEDIDOS);
		} catch (error) {
			console.error('Error al cargar datos del pedido:', error);
		}
	}

	ngOnDestroy() {
		// Desuscribirse del canal de realtime al destruir el componente
		if (this.realtimeChannel) {
			this.realtimeChannel.unsubscribe();
			this.realtimeChannel = null;
		}
	}

	async cargarDatos() {
		try {
			this.pedido = await this.pedidosService.obtenerPedidoDeliveryActivoDeClienteLogueado();

			if (!this.pedido) {
				this.router.navigate(['/home/welcome']);
			}
			this.ubicacion = await this.googleMapsService.placeByAddress(this.pedido?.direccionEntrega!);
		} catch (error) {
			console.error('Error al cargar datos del pedido:', error);
		}
	}

	/**
	 * Abre el modal de chat con el delivery
	 */
	async abrirChat() {
		if (!this.pedido) {
			console.error('No hay pedido activo');
			return;
		}

		const userId = (await this.supabaseService.obtenerUsuarioLogueado()).data.user?.id;
		if (!userId) {
			console.error('Usuario no logueado');
			return;
		}

		const modal = await this.modalController.create({
			component: ChatDeliveryComponent,
			componentProps: {
				pedidoDeliveryId: this.pedido.id,
				clienteId: userId,
				repartidorId: this.pedido.repartidorId,
				direccionEntrega: this.pedido.direccionEntrega,
				nombreCliente: this.pedido.nombres,
				apellidoCliente: this.pedido.apellidos,
				fotoCliente: this.pedido.foto,
			},
			cssClass: 'modal-fullscreen',
		});

		await modal.present();
	}

	async onPagarPedido() {
		try {
			this.spinnerService.show();
			if (this.pedido) {
				this.pedido.estado == EEstadoPedido.PagoPendienteAprobacion;
				await this.pedidosService.actualizarEstadoPedido(this.pedido.id!, EEstadoPedido.PagoPendienteAprobacion);

				const user = await this.authService.obtenerUsuarioPorId(this.pedido.clienteId);
				const titulo = `El cliente ${user?.nombres} efectuó el pago`;
				const contenido = `Está pendiente de tu aprobación`;
				const noti = this.notificacionesService.construirNotificacion(titulo, contenido);
				await this.notificacionesService.sendPushNotificationPorRoles(noti, [ERolUsuario.Duenio, ERolUsuario.Supervisor]);
			}
		} catch (error) {
		} finally {
			this.spinnerService.hide();
		}
	}

	verEncuestas() {
		this.router.navigate(['home/resultado-encuestas']);
	}

	irAEncuestas() {
		this.router.navigate(['home/form-encuestas']);
	}

	async agregarPropina() {
		try {
			var result = await this.propinaService.asignarPropinaQr(this.pedido?.id!);
			if (!result) throw new Error('Error al asignar propina');
			this.toast.success('Propina asignada correctamente!');
		} catch (err: any) {
			this.toast.danger(err.message);
		}
	}

	abrirMenu() {
		this.router.navigate(['/home/pedido-cliente/-'], {
			state: { direccionSeleccionada: this.pedido?.direccionEntrega },
		});
	}
}
