import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonCardSubtitle } from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
import { TABLA_PEDIDOS } from 'src/app/constantes';
import { ColorPedidoPorEstado } from 'src/app/directives/color-pedido-por-estado';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { EEstadoReserva } from 'src/app/enums/EEstadoReserva';
import { EFiltroPedidos } from 'src/app/enums/EFiltroPedidos';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { ESectorPreparacion } from 'src/app/enums/ESectorPreparacion';
import { Notificacion } from 'src/app/models/notificacion';
import { Pedido } from 'src/app/models/pedido';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { PedidosService } from 'src/app/services/pedidos-service';
import { ReservaService } from 'src/app/services/reserva-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';

@Component({
	selector: 'app-pedidos-mozo',
	templateUrl: './pedidos-mozo.component.html',
	styleUrls: ['./pedidos-mozo.component.scss'],
	imports: [IonButton, IonContent, IonCard, IonCardHeader, IonCardContent, ColorPedidoPorEstado, DatePipe, DecimalPipe],
})
export class PedidosMozoComponent implements OnInit, ViewWillEnter {
	pedidos: Pedido[] = [];
	EEstadoPedido = EEstadoPedido;
	ESectorPreparacion = ESectorPreparacion;
	constructor(
		private pedidoService: PedidosService,
		private spinner: SpinnerService,
		private toast: NgToastService,
		private notificacionesService: NotificacionesService,
		private supabaseService: SupabaseService,
		private reservaService: ReservaService
	) {}

	async ngOnInit() {
		try {
			this.spinner.show();
			await this.cargarPedidos();
			this.supabaseService.subscribeToChanges(async change => {
				await this.cargarPedidos();
			}, TABLA_PEDIDOS);
			console.log(this.pedidos);
		} catch (err: any) {
		} finally {
			this.spinner.hide();
		}
	}

	async cargarPedidos() {
		this.pedidos = await this.pedidoService.obtenerPedidosPorEstados(
			[
				EEstadoPedido.Pendiente,
				EEstadoPedido.CuentaSolicitada,
				EEstadoPedido.PendienteEntrega,
				EEstadoPedido.PagoPendienteAprobacion,
			],
			EFiltroPedidos.Local
		);
	}

	async ionViewWillEnter() {
		// Recargar pedidos cada vez que el usuario entra a esta vista
		await this.cargarPedidos();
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

	async confirmarPago(pedido: Pedido) {
		await this.modificarEstadoPedido(pedido, EEstadoPedido.Finalizado);
		await this.reservaService.modificarReserva(pedido.reserva.id!, { estado: EEstadoReserva.Finalizada });

		const titulo = `Mesa ${pedido.reserva.mesa?.numeroMesa} liberada`;
		const contenido = `El pago fue aprobado`;
		const noti = this.notificacionesService.construirNotificacion(titulo, contenido);
		await this.notificacionesService.sendPushNotificationPorRoles(noti, [ERolUsuario.Duenio, ERolUsuario.Supervisor]);
	}

	async llevarCuenta(pedido: Pedido) {
		await this.modificarEstadoPedido(pedido, EEstadoPedido.PendientePago);
	}

	async entregarPedido(pedido: Pedido) {
		await this.modificarEstadoPedido(pedido, EEstadoPedido.Entregado);
	}
	obtenerMontoFinal(pedido: Pedido) {
		const montoConDescuento = pedido!.monto - pedido!.monto * ((pedido!.descuento ?? 0) / 100);
		const montoPropina = montoConDescuento * ((pedido!.propina ?? 0) / 100);
		return montoConDescuento + montoPropina;
	}
}
