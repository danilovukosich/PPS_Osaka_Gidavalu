import { Component, OnInit } from '@angular/core';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton } from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { Notificacion } from 'src/app/models/notificacion';
import { Pedido } from 'src/app/models/pedido';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { PedidosService } from 'src/app/services/pedidos-service';
import { SpinnerService } from 'src/app/services/spinner-service';

@Component({
	selector: 'app-pedidos-mozo',
	templateUrl: './pedidos-mozo.component.html',
	styleUrls: ['./pedidos-mozo.component.scss'],
	imports: [IonButton, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent],
})
export class PedidosMozoComponent implements OnInit {
	pedidos: Pedido[] = [];
	EEstadoPedido = EEstadoPedido;
	constructor(
		private pedidoService: PedidosService,
		private spinner: SpinnerService,
		private toast: NgToastService,
		private notificacionesService: NotificacionesService
	) {}

	async ngOnInit() {
		try {
			this.spinner.show();
			this.pedidos = await this.pedidoService.obtenerPedidosPorEstados([
				EEstadoPedido.Pendiente,
				EEstadoPedido.CuentaSolicitada,
				EEstadoPedido.PendienteEntrega,
				EEstadoPedido.PagoPendienteAprobacion,
			]);
			console.log(this.pedidos);
		} catch (err: any) {
		} finally {
			this.spinner.hide();
		}
	}

	async aprobarPedido(pedido: Pedido) {
		try {
			this.spinner.show();
			await this.modificarEstadoPedido(pedido, EEstadoPedido.Confirmado);
			const noti: Notificacion = {
				titulo: 'Pedido aprobado',
				contenido: 'Tu pedido fue aprobado!',
			};
			await this.notificacionesService.sendPushNotificationPorId(noti, pedido.reserva.clienteId);
			this.toast.success('Pedido aprobado correctamente!');
			this.pedidos = this.pedidos.filter(p => p.id !== pedido.id);
		} catch (error: any) {
			this.toast.danger(`Error al actualizar pedido: ${error.message}`);
		} finally {
			this.spinner.hide();
		}
	}

	async rechazarPedido(pedido: Pedido) {
		try {
			this.spinner.show();
			await this.modificarEstadoPedido(pedido, EEstadoPedido.Rechazado);
			const noti: Notificacion = {
				titulo: 'Pedido rechazado',
				contenido: 'Tu pedido fue rechazado, entrá y modificalo',
			};
			await this.notificacionesService.sendPushNotificationPorId(noti, pedido.reserva.clienteId);
			this.toast.success('Pedido rechazado correctamente');
			this.pedidos = this.pedidos.filter(p => p.id !== pedido.id);
		} catch (error: any) {
			this.toast.danger(`Error al actualizar pedido: ${error.message}`);
		} finally {
			this.spinner.hide();
		}
	}

	async modificarEstadoPedido(pedido: Pedido, estado: EEstadoPedido) {
		await this.pedidoService.actualizarEstadoPedido(pedido.id!, estado);
	}
}
