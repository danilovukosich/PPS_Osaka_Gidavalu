import { Component, OnInit } from '@angular/core';
import { PedidoDeliveryCompleto } from 'src/app/models/pedido-delivery-completo';
import { PedidosService } from 'src/app/services/pedidos-service';
import {
	IonContent,
	IonCard,
	IonCardHeader,
	IonCardTitle,
	IonCardSubtitle,
	IonCardContent,
	IonList,
	IonItem,
	IonLabel,
	IonNote,
	IonAccordionGroup,
	IonAccordion,
} from '@ionic/angular/standalone';
import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { MapaDisplayComponent } from '../mapa-display/mapa-display.component';
import { PlaceResponse } from 'src/app/shared/PlaceResponse';
import { GoogleMapsService } from 'src/app/services/google-maps-service';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { ESectorPreparacion } from 'src/app/enums/ESectorPreparacion';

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
		IonCardSubtitle,
		IonCardContent,
		IonList,
		IonItem,
		IonLabel,
		IonNote,
		TitleCasePipe,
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
	constructor(private pedidosService: PedidosService, private googleMapsService: GoogleMapsService) {}

	async ngOnInit() {
		this.pedido = await this.pedidosService.obtenerPedidoDeliveryActivoDeClienteLogueado();
		this.ubicacion = await this.googleMapsService.placeByAddress(this.pedido?.direccionEntrega!);
	}
}
