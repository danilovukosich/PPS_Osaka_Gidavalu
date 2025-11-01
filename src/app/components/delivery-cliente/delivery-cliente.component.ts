import { CurrencyPipe } from '@angular/common';
import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, NgZone, OnInit, viewChild, ViewChild } from '@angular/core';
import { GoogleMapsModule, MapMarker } from '@angular/google-maps';
import { ActivatedRoute, Router } from '@angular/router';
import { GoogleMap } from '@capacitor/google-maps';
import { NgToastService } from 'ng-angular-popup';
import { Pedido } from 'src/app/models/pedido';
import { PedidosService } from 'src/app/services/pedidos-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { environment } from 'src/environments/environment';
import {
	IonContent,
	IonCard,
	IonCardContent,
	IonCardHeader,
	IonCardTitle,
	IonItem,
	IonLabel,
	IonNote,
	IonButton,
} from '@ionic/angular/standalone';
import { DireccionAutocompletarComponent } from '../direccion-autocompletar/direccion-autocompletar.component';
import { MapaDisplayComponent } from '../mapa-display/mapa-display.component';
import { PlaceResponse } from 'src/app/shared/PlaceResponse';
import { GoogleMapsService } from 'src/app/services/google-maps-service';
@Component({
	selector: 'app-delivery-cliente',
	templateUrl: './delivery-cliente.component.html',
	styleUrls: ['./delivery-cliente.component.scss'],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	imports: [
		IonCard,
		IonCardContent,
		IonCardHeader,
		IonCardTitle,
		IonItem,
		IonLabel,
		IonNote,
		IonContent,
		CurrencyPipe,
		IonButton,
		GoogleMapsModule,
		DireccionAutocompletarComponent,
		MapaDisplayComponent,
	],
})
export class DeliveryClienteComponent implements OnInit {
	irAlMenu() {
		throw new Error('Method not implemented.');
	}
	@ViewChild('map')
	mapRef?: ElementRef<HTMLElement>;
	newMap?: GoogleMap;

	ubicacion: PlaceResponse | undefined;

	private clienteId: string = '';
	protected pedido?: Pedido;

	protected direccionIngresada: any;
	protected coordsIngresadas: any;
	private markerId: any;

	placeAutocomplete?: any;
	marker: any;
	constructor(
		private pedidosService: PedidosService,
		private spinner: SpinnerService,
		private toast: NgToastService,
		private route: ActivatedRoute,
		private router: Router,
		private mapsService: GoogleMapsService,
		private ngZone: NgZone
	) {}

	ngOnInit() {
		try {
			this.route.paramMap.subscribe(async params => {
				this.clienteId = params.get('clienteId') ?? '';
				console.log('ID Cliente:', this.clienteId);
				if (this.clienteId == '') throw new Error('No se pudo leer clienteId o el mismo no fue proporcionado');
				this.pedido = this.pedidosService.obtenerPedidoDeliveryActivoDeCliente(this.clienteId);
			});
		} catch (error: any) {
			this.toast.danger(`Error: ${error.message}`);
		}
	}

	onMapaClickeado($event: PlaceResponse) {
		this.ubicacion = $event;
	}
}
