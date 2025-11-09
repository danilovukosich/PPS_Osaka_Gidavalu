import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { GoogleMap, GoogleMapsModule } from '@angular/google-maps';
import { DireccionAutocompletarComponent } from '../direccion-autocompletar/direccion-autocompletar.component';
import { MapaDisplayComponent } from '../mapa-display/mapa-display.component';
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
import { PlaceResponse } from 'src/app/shared/PlaceResponse';
import { PedidoDelivery } from 'src/app/models/pedido-delivery';
import { Router } from '@angular/router';
import { NgToastService } from 'ng-angular-popup';
import { PedidosService } from 'src/app/services/pedidos-service';
@Component({
	selector: 'app-seleccionar-direccion-pedido-delivery',
	templateUrl: './seleccionar-direccion-pedido-delivery.component.html',
	styleUrls: ['./seleccionar-direccion-pedido-delivery.component.scss'],
	imports: [
		IonCard,
		IonCardContent,
		IonCardHeader,
		IonCardTitle,
		IonButton,
		GoogleMapsModule,
		DireccionAutocompletarComponent,
		MapaDisplayComponent,
	],
})
export class SeleccionarDireccionPedidoDeliveryComponent implements OnInit {
	@ViewChild('map')
	mapRef?: ElementRef<HTMLElement>;
	newMap?: GoogleMap;

	ubicacion: PlaceResponse | undefined;

	protected pedido?: PedidoDelivery;

	protected direccionIngresada: any;
	protected coordsIngresadas: any;

	placeAutocomplete?: any;
	marker: any;
	constructor(private pedidosService: PedidosService, private toast: NgToastService, private router: Router) {}

	async ngOnInit() {
		try {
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
