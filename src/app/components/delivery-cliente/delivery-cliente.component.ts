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
import { PedidoDelivery } from 'src/app/models/pedido-delivery';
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
	@ViewChild('map')
	mapRef?: ElementRef<HTMLElement>;
	newMap?: GoogleMap;

	ubicacion: PlaceResponse | undefined;

	protected pedido?: PedidoDelivery;

	protected direccionIngresada: any;
	protected coordsIngresadas: any;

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

	async ngOnInit() {
		try {
			this.pedido = await this.pedidosService.obtenerPedidoDeliveryActivoDeClienteLogueado();
			console.log(this.pedido);
		} catch (error: any) {
			this.toast.danger(`Error: ${error.message}`);
		}
	}

	onMapaClickeado($event: PlaceResponse) {
		this.ubicacion = $event;
	}

	irAlMenu() {
		this.router.navigate(['/home/pedido-cliente/-'], {
			state: { direccionSeleccionada: this.ubicacion?.address },
		});
	}
}
