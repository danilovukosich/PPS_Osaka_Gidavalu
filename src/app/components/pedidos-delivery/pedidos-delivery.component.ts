import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
	IonContent,
	IonItem,
	IonAvatar,
	IonLabel,
	IonList,
	IonIcon,
	IonItemOption,
	IonItemOptions,
	IonItemSliding,
	IonBadge,
	IonCard,
	IonCardHeader,
	IonCardTitle,
	IonCardContent,
	IonButton,
	ModalController,
} from '@ionic/angular/standalone';
import { PedidosService } from 'src/app/services/pedidos-service';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { addIcons } from 'ionicons';
import { checkmarkCircle, chevronForward, chatbubbleEllipses } from 'ionicons/icons';
import { PedidoDeliveryCompleto } from 'src/app/models/pedido-delivery-completo';
import { MapaDisplayComponent } from '../mapa-display/mapa-display.component';
import { PlaceResponse } from 'src/app/shared/PlaceResponse';
import { GoogleMapsService } from 'src/app/services/google-maps-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { RealtimeChannel } from '@supabase/supabase-js';
import { TABLA_PEDIDOS } from 'src/app/constantes';
import { ChatDeliveryComponent } from '../chat-delivery/chat-delivery.component';
import { SpinnerService } from 'src/app/services/spinner-service';

@Component({
	selector: 'app-pedidos-delivery',
	templateUrl: './pedidos-delivery.component.html',
	styleUrls: ['./pedidos-delivery.component.scss'],
	standalone: true,
	imports: [
		IonButton,
		IonCardContent,
		IonCardTitle,
		IonCardHeader,
		IonCard,
		IonBadge,
		IonLabel,
		IonAvatar,
		IonItem,
		IonContent,
		IonList,
		CommonModule,
		IonIcon,
		IonItemOption,
		IonItemOptions,
		IonItemSliding,
		MapaDisplayComponent,
	],
})
export class PedidosDeliveryComponent implements OnInit, OnDestroy {
	pedidosDelivery: PedidoDeliveryCompleto[] = [];
	pedidoEnCamino: PedidoDeliveryCompleto | null = null;
	destinoEntrega: PlaceResponse | undefined;
	EEstadoPedido = EEstadoPedido;
	private realtimeChannel: RealtimeChannel | null = null;

	constructor(
		private pedidosService: PedidosService,
		private googleMapsService: GoogleMapsService,
		private supabaseService: SupabaseService,
		private modalController: ModalController,
		private spinnerService: SpinnerService
	) {
		addIcons({ checkmarkCircle, chevronForward, chatbubbleEllipses });
	}

	async ngOnInit() {
		await this.cargarDatos();

		// Suscribirse a cambios en tiempo real de la tabla pedidos
		this.realtimeChannel = this.supabaseService.subscribeToChanges(async (change: any) => {
			console.log('Cambio detectado en pedidos:', change);
			// Recargar datos cuando hay cambios en la tabla
			await this.cargarDatos();
		}, TABLA_PEDIDOS);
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
			this.spinnerService.show();

			// Primero verificar si hay un pedido en camino
			this.pedidoEnCamino = await this.pedidosService.obtenerPedidoDeliveryEnCaminoDelEmpleadoLogueado();

			if (this.pedidoEnCamino) {
				// Si hay pedido en camino, cargar la dirección para el mapa
				await this.cargarDireccionDestino();
			} else {
				// Si no hay pedido en camino, cargar la lista de pedidos pendientes
				await this.cargarPedidosDelivery();
			}
		} catch (error) {
			console.error('Error al cargar datos:', error);
		} finally {
			this.spinnerService.hide();
		}
	}

	async cargarPedidosDelivery() {
		try {
			this.pedidosDelivery = await this.pedidosService.obtenerPedidosDeliveryCompletosPendientes();
			console.log('Pedidos delivery cargados:', this.pedidosDelivery);
		} catch (error) {
			console.error('Error al cargar pedidos delivery:', error);
		}
	}

	async cargarDireccionDestino() {
		if (!this.pedidoEnCamino?.direccionEntrega) return;

		try {
			this.destinoEntrega = await this.googleMapsService.placeByAddress(this.pedidoEnCamino.direccionEntrega);
		} catch (error) {
			console.error('Error al obtener ubicación del destino:', error);
		}
	}

	async confirmarEntrega(pedidoDelivery: PedidoDeliveryCompleto, slidingItem: any) {
		try {
			const userId = (await this.supabaseService.obtenerUsuarioLogueado()).data.user?.id;
			if (!userId || !pedidoDelivery.id) {
				console.error('Usuario no logueado o pedido sin ID');
				return;
			}

			// Iniciar la entrega
			await this.pedidosService.iniciarEntregaPedido(pedidoDelivery.id, userId);

			console.log('Entrega iniciada para el pedido:', pedidoDelivery);

			// Recargar datos para mostrar el pedido en camino
			await this.cargarDatos();
		} catch (error) {
			console.error('Error al iniciar entrega:', error);
		} finally {
			slidingItem.close();
		}
	}

	async completarEntrega() {
		if (!this.pedidoEnCamino?.id) {
			console.error('No hay pedido en camino');
			return;
		}

		try {
			await this.pedidosService.completarEntregaPedido(this.pedidoEnCamino.id);
			console.log('Entrega completada para el pedido:', this.pedidoEnCamino.id);

			// Limpiar el pedido en camino y recargar lista
			this.pedidoEnCamino = null;
			this.destinoEntrega = undefined;
			await this.cargarDatos();
		} catch (error) {
			console.error('Error al completar entrega:', error);
		}
	}

	formatearFecha(fecha: Date | undefined): string {
		if (!fecha) return '--/-- --:--';

		const date = new Date(fecha);
		const mes = String(date.getMonth() + 1).padStart(2, '0');
		const dia = String(date.getDate()).padStart(2, '0');
		const hora = String(date.getHours()).padStart(2, '0');
		const minutos = String(date.getMinutes()).padStart(2, '0');

		return `${mes}/${dia} ${hora}:${minutos}`;
	}

	formatearMonto(monto: number | undefined): string {
		if (!monto) return '$0.00';
		return `$${monto.toFixed(2)}`;
	}

	/**
	 * Abre el modal de chat en pantalla completa
	 */
	async abrirChat() {
		if (!this.pedidoEnCamino) {
			console.error('No hay pedido en camino');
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
				pedidoDeliveryId: this.pedidoEnCamino.id,
				clienteId: this.pedidoEnCamino.clienteId,
				repartidorId: userId,
				direccionEntrega: this.pedidoEnCamino.direccionEntrega,
				nombreCliente: this.pedidoEnCamino.nombres,
				apellidoCliente: this.pedidoEnCamino.apellidos,
				fotoCliente: this.pedidoEnCamino.foto,
			},
			cssClass: 'modal-fullscreen',
		});

		await modal.present();
	}
}
