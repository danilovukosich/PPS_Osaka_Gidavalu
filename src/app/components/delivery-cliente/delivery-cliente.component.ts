import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, NgZone, OnInit, viewChild, ViewChild } from '@angular/core';
import { GoogleMapsModule, MapMarker } from '@angular/google-maps';
import { ActivatedRoute, Router } from '@angular/router';
import { GoogleMap } from '@capacitor/google-maps';
import { NgToastService } from 'ng-angular-popup';
import { PedidosService } from 'src/app/services/pedidos-service';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle } from '@ionic/angular/standalone';
import { PlaceResponse } from 'src/app/shared/PlaceResponse';
import { SeleccionarDireccionPedidoDeliveryComponent } from '../seleccionar-direccion-pedido-delivery/seleccionar-direccion-pedido-delivery.component';
import { PedidoDeliveryCompleto } from 'src/app/models/pedido-delivery-completo';
import { VistaDeliveryClienteComponent } from '../vista-delivery-cliente/vista-delivery-cliente.component';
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
		GoogleMapsModule,
		SeleccionarDireccionPedidoDeliveryComponent,
		VistaDeliveryClienteComponent,
	],
})
export class DeliveryClienteComponent implements OnInit {
	@ViewChild('map')
	mapRef?: ElementRef<HTMLElement>;
	newMap?: GoogleMap;

	ubicacion: PlaceResponse | undefined;

	protected pedido?: PedidoDeliveryCompleto;

	protected direccionIngresada: any;
	protected coordsIngresadas: any;

	placeAutocomplete?: any;
	marker: any;
	constructor(private pedidosService: PedidosService, private toast: NgToastService, private router: Router) {}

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
