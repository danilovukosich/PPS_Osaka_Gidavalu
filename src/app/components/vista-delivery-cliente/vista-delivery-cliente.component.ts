import { Component, OnInit } from '@angular/core';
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

@Component({
	selector: 'app-vista-delivery-cliente',
	templateUrl: './vista-delivery-cliente.component.html',
	styleUrls: ['./vista-delivery-cliente.component.scss'],
	imports: [
		IonAccordion,
		IonAccordionGroup,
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
		CurrencyPipe,
		DatePipe,
		MapaDisplayComponent,
	],
})
export class VistaDeliveryClienteComponent implements OnInit {
	pedido: PedidoDeliveryCompleto | undefined;
	ubicacion: PlaceResponse | undefined;
	EEstadoPedido = EEstadoPedido;
	ESectorPreparacion = ESectorPreparacion;

	constructor(
		private pedidosService: PedidosService,
		private googleMapsService: GoogleMapsService,
		private modalController: ModalController,
		private supabaseService: SupabaseService
	) {}

	async ngOnInit() {
		try {
			this.pedido = await this.pedidosService.obtenerPedidoDeliveryActivoDeClienteLogueado();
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
}
