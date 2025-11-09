import { Component, OnInit } from '@angular/core';
import { NgToastService } from 'ng-angular-popup';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { ESectorPreparacion } from 'src/app/enums/ESectorPreparacion';
import { Pedido } from 'src/app/models/pedido';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { PedidosService } from 'src/app/services/pedidos-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';

import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonCardSubtitle } from '@ionic/angular/standalone';
import { ColorPedidoPorEstado } from 'src/app/directives/color-pedido-por-estado';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Notificacion } from 'src/app/models/notificacion';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';
import { EFiltroPedidos } from 'src/app/enums/EFiltroPedidos';

@Component({
	selector: 'app-pedidos-duenio-supervisor',
	templateUrl: './pedidos-duenio-supervisor.component.html',
	styleUrls: ['./pedidos-duenio-supervisor.component.scss'],

	imports: [IonButton, IonContent, IonCard, IonCardHeader, IonCardContent, ColorPedidoPorEstado, DatePipe, DecimalPipe],
})
export class PedidosDuenioSupervisorComponent implements OnInit {
	pedidos: Pedido[] = [];
	EEstadoPedido = EEstadoPedido;
	ESectorPreparacion = ESectorPreparacion;
	constructor(
		private pedidoService: PedidosService,
		private spinner: SpinnerService,
		private toast: NgToastService,
		private notificacionesService: NotificacionesService
	) {}

	async ngOnInit() {
		this.pedidos = await this.pedidoService.obtenerPedidosPorEstados([EEstadoPedido.Pendiente], EFiltroPedidos.Delivery);
		debugger;
	}

	async aprobarPedido(pedido: Pedido) {
		try {
			this.spinner.show();
			await this.modificarEstadoPedido(pedido, EEstadoPedido.Confirmado);

			this.toast.success('Pedido aprobado correctamente!');
			await this.enviarNotificacionesSiCorresponden(pedido);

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
		try {
			this.spinner.show();
			await this.pedidoService.actualizarEstadoPedido(pedido.id!, estado);
		} catch (error) {
		} finally {
			this.spinner.hide();
		}
	}

	async enviarNotificacionesSiCorresponden(pedido: Pedido) {
		await this.enviarNotificacionCliente(pedido);
		await this.enviarNotificacionCocinaSiCorresponde(pedido);
		await this.enviarNotificacionBarraSiCorresponde(pedido);
	}

	async enviarNotificacionCliente(pedido: Pedido) {
		const noti: Notificacion = {
			titulo: 'Pedido aprobado',
			contenido: 'Tu pedido fue aprobado!',
		};
		await this.notificacionesService.sendPushNotificationPorId(noti, pedido.reserva.clienteId);
	}

	async enviarNotificacionCocinaSiCorresponde(pedido: Pedido) {
		if (this.pedidoTieneCocina(pedido)) {
			const noti: Notificacion = {
				contenido: 'Hay una nueva comanda para preparar',
				titulo: 'Nueva comanda',
			};
			await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Cocinero);
		}
	}
	async enviarNotificacionBarraSiCorresponde(pedido: Pedido) {
		if (this.pedidoTieneBarra(pedido)) {
			const noti: Notificacion = {
				contenido: 'Hay una nueva comanda para preparar',
				titulo: 'Nueva comanda',
			};
			await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Bartender);
		}
	}

	pedidoTieneCocina(pedido: Pedido): boolean {
		return pedido.comandas.some(c => c.sectorPreparacion === ESectorPreparacion.Cocina);
	}

	pedidoTieneBarra(pedido: Pedido): boolean {
		return pedido.comandas.some(c => c.sectorPreparacion === ESectorPreparacion.Barra);
	}
}
