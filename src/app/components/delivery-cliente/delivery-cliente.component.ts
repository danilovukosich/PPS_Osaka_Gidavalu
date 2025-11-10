import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, OnInit, ViewChild } from '@angular/core';
import { GoogleMapsModule, MapMarker } from '@angular/google-maps';
import { Router } from '@angular/router';
import { GoogleMap } from '@capacitor/google-maps';
import { NgToastService } from 'ng-angular-popup';
import { PedidosService } from 'src/app/services/pedidos-service';
import { PlaceResponse } from 'src/app/shared/PlaceResponse';
import { SeleccionarDireccionPedidoDeliveryComponent } from '../seleccionar-direccion-pedido-delivery/seleccionar-direccion-pedido-delivery.component';
import { PedidoDeliveryCompleto } from 'src/app/models/pedido-delivery-completo';
import { VistaDeliveryClienteComponent } from '../vista-delivery-cliente/vista-delivery-cliente.component';
import { SpinnerService } from 'src/app/services/spinner-service';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';

@Component({
	selector: 'app-delivery-cliente',
	templateUrl: './delivery-cliente.component.html',
	styleUrls: ['./delivery-cliente.component.scss'],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	imports: [GoogleMapsModule, SeleccionarDireccionPedidoDeliveryComponent, VistaDeliveryClienteComponent],
})
export class DeliveryClienteComponent implements OnInit {
	@ViewChild('map')
	mapRef?: ElementRef<HTMLElement>;
	newMap?: GoogleMap;

	ubicacion: PlaceResponse | undefined;

	protected pedido?: PedidoDeliveryCompleto;
	protected isLoading = true;

	protected direccionIngresada: any;
	protected coordsIngresadas: any;

	placeAutocomplete?: any;
	marker: any;
	constructor(
		private pedidosService: PedidosService,
		private toast: NgToastService,
		private router: Router,
		private spinner: SpinnerService
	) {}

	async ngOnInit() {
		try {
			this.spinner.show();
			this.isLoading = true;

			this.pedido = await this.pedidosService.obtenerPedidoDeliveryActivoDeClienteLogueado();
			console.log(this.pedido);

			// Si el pedido está finalizado (estado 9), lo consideramos como "sin pedido activo"
			if (this.pedido && this.pedido.estado === EEstadoPedido.Finalizado) {
				this.pedido = undefined;
			}
		} catch (error: any) {
			this.toast.danger(`Error: ${error.message}`);
		} finally {
			this.isLoading = false;
			this.spinner.hide();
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
