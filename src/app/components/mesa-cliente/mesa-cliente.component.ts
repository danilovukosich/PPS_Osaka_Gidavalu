import { IonContent, IonButton, IonFab } from '@ionic/angular/standalone';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MesaService } from 'src/app/services/mesa-service';
import { CLAVE_ID, SELECT_MESA, TABLA_MESAS } from 'src/app/constantes';
import { Pedido } from 'src/app/models/pedido';
import { PedidosService } from 'src/app/services/pedidos-service';
import { Reserva } from 'src/app/models/reserva';
import { ReservaService } from 'src/app/services/reserva-service';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { SpinnerService } from 'src/app/services/spinner-service';

@Component({
	selector: 'app-mesa-cliente',
	templateUrl: './mesa-cliente.component.html',
	styleUrls: ['./mesa-cliente.component.scss'],
	standalone: true,
	imports: [IonFab, IonButton, IonContent],
})
export class MesaClienteComponent implements OnInit {
	mesaId!: any;
	mesa!: any;
	pedidoCliente: Pedido | undefined;
	reserva: Reserva | undefined;
	EEstadoPedido = EEstadoPedido;
	constructor(
		private route: ActivatedRoute,
		private mesaService: MesaService,
		private pedidoService: PedidosService,
		private reservaService: ReservaService,
		private router: Router,
		private spinner: SpinnerService
	) {
		this.route.paramMap.subscribe(params => {
			this.mesaId = params.get('mesaId');
			console.log('ID Mesa:', this.mesaId);
		});
	}

	async ngOnInit() {
		this.mesa = await this.mesaService.obtenerMesa(CLAVE_ID, this.mesaId, SELECT_MESA, TABLA_MESAS);
		this.pedidoCliente = await this.pedidoService.obtenerPedidoDeMesa(this.mesaId);
		this.reserva = await this.reservaService.obtenerReservaPorMesaId(this.mesaId);
		console.log(this.pedidoCliente);
	}

	hacerModificarPedido() {
		this.router.navigate([`/home/pedido-cliente/${this.mesaId}`]);
	}

	puedeCrearModificarPedido() {
		return this.pedidoCliente == undefined;
	}

	pedidoExiste() {
		return this.pedidoCliente != undefined;
	}

	async onPagarPedido(pedido: Pedido) {
		try {
			this.spinner.show();
			pedido.estado == EEstadoPedido.PagoPendienteAprobacion;
			this.pedidoCliente!.estado = EEstadoPedido.PagoPendienteAprobacion;
			await this.pedidoService.actualizarEstadoPedido(pedido.id!, EEstadoPedido.PagoPendienteAprobacion);
		} catch (error) {
		} finally {
			this.spinner.hide();
		}
	}

	async onPedirCuenta(pedido: Pedido) {
		try {
			this.spinner.show();
			pedido.estado == EEstadoPedido.CuentaSolicitada;
			this.pedidoCliente!.estado = EEstadoPedido.PagoPendienteAprobacion;
			await this.pedidoService.actualizarEstadoPedido(pedido.id!, EEstadoPedido.CuentaSolicitada);
		} catch (error) {
		} finally {
			this.spinner.hide();
		}
	}
	async onModificarPedido(pedido: Pedido) {
		this.hacerModificarPedido();
	}
}
