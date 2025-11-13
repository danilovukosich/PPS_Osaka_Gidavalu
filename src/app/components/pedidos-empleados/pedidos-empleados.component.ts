import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';
import { Pedido } from 'src/app/models/pedido';
import { PedidosService } from 'src/app/services/pedidos-service';
import { RolPerfilService } from 'src/app/services/rol-perfil-service';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonCardSubtitle } from '@ionic/angular/standalone';
import { DatePipe, DecimalPipe } from '@angular/common';
import { EEstadoComanda } from 'src/app/enums/EEstadoComanda';
import { Comanda } from 'src/app/models/comanda';
import { ESectorPreparacion } from 'src/app/enums/ESectorPreparacion';
import { SupabaseService } from 'src/app/services/supabase-service';
import { TABLA_COMANDAS, TABLA_PEDIDOS } from 'src/app/constantes';
import { SpinnerService } from 'src/app/services/spinner-service';
import { NgToastService } from 'ng-angular-popup';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { EFiltroPedidos } from 'src/app/enums/EFiltroPedidos';

@Component({
	selector: 'app-pedidos-empleados',
	templateUrl: './pedidos-empleados.component.html',
	styleUrls: ['./pedidos-empleados.component.scss'],
	imports: [IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonCardSubtitle, DatePipe],
})
export class PedidosEmpleadosComponent implements OnInit {
	pedidos: Pedido[] = [];
	perfilEmpleado?: EPerfilEmpleado = undefined;
	EEstadoComanda = EEstadoComanda;

	constructor(
		private pedidoService: PedidosService,
		private rolPerfilService: RolPerfilService,
		private supabaseService: SupabaseService,
		private spinner: SpinnerService,
		private toast: NgToastService,
		private notificacionesService: NotificacionesService
	) {}

	async ngOnInit() {
		try {
			this.spinner.show();
			this.pedidos = await this.pedidoService.obtenerPedidosPorEstados(
				[EEstadoPedido.Confirmado, EEstadoPedido.EnPreparacion],
				EFiltroPedidos.Ambos
			);

			this.supabaseService.subscribeToChanges(async (change: any) => {
				this.pedidos = await this.pedidoService.obtenerPedidosPorEstados(
					[EEstadoPedido.Confirmado, EEstadoPedido.EnPreparacion],
					EFiltroPedidos.Ambos
				);
			}, TABLA_PEDIDOS);
			this.supabaseService.subscribeToChanges(async (change: any) => {
				this.pedidos = await this.pedidoService.obtenerPedidosPorEstados(
					[EEstadoPedido.Confirmado, EEstadoPedido.EnPreparacion],
					EFiltroPedidos.Ambos
				);
			}, TABLA_COMANDAS);

			this.perfilEmpleado = await this.rolPerfilService.obtenerPerfilEmpleadoLogueado();
		} catch (error: any) {
			this.toast.danger(`Error al obtener pedidos del empleado: ${error.message}`);
		} finally {
			this.spinner.hide();
		}
	}
	comandaEsDeEmpleado(comanda: Comanda) {
		if (this.perfilEmpleado == EPerfilEmpleado.Bartender) return comanda.sectorPreparacion == ESectorPreparacion.Barra;
		else return comanda.sectorPreparacion == ESectorPreparacion.Cocina;
	}
	async marcarPreparada(comanda: Comanda, pedidoDeComanda: Pedido) {
		comanda.estado = EEstadoComanda.ParaRetirar;
		await this.cambiarEstadoComanda(comanda, EEstadoComanda.ParaRetirar);
		this.pedidos = await this.pedidoService.obtenerPedidosPorEstados(
			[EEstadoPedido.Confirmado, EEstadoPedido.EnPreparacion],
			EFiltroPedidos.Ambos
		);
		const todasParaRetirar = pedidoDeComanda.comandas
			.filter(c => c.id != comanda.id)
			.every(c => c.estado === EEstadoComanda.ParaRetirar);

		if (todasParaRetirar) {
			pedidoDeComanda.estado = EEstadoPedido.PendienteEntrega;
			await this.pedidoService.actualizarEstadoPedido(pedidoDeComanda.id!, EEstadoPedido.PendienteEntrega);

			// Verificar si es pedido delivery o local para enviar notificación al perfil correcto
			const esDelivery = !pedidoDeComanda.reserva || !pedidoDeComanda.reservaId;

			if (esDelivery) {
				// Pedido delivery - notificar a delivery
				const noti = this.notificacionesService.construirNotificacion(
					'Hay un nuevo pedido delivery para entregar',
					'Un pedido está listo para ser entregado'
				);
				await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Delivery);
			} else {
				// Pedido local - notificar a mozo
				const tituloNotificacion = 'Hay un nuevo pedido para entregar';
				const cuerpoNotificacion =
					pedidoDeComanda.reserva != undefined && pedidoDeComanda.reserva.mesa != undefined
						? `Mesa de pedido: ${pedidoDeComanda.reserva.mesa.numeroMesa}`
						: '';
				const noti = this.notificacionesService.construirNotificacion(tituloNotificacion, cuerpoNotificacion);
				await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Mozo);
			}
		}
	}

	async marcarEnPreparacion(comanda: Comanda) {
		this.spinner.show();
		comanda.estado = EEstadoComanda.EnPreparacion;
		await this.cambiarEstadoComanda(comanda, EEstadoComanda.EnPreparacion);
	}
	async reobtenerPedidos() {
		this.pedidos = await this.pedidoService.obtenerPedidosPorEstados(
			[EEstadoPedido.Confirmado, EEstadoPedido.EnPreparacion],
			EFiltroPedidos.Ambos
		);
	}

	async cambiarEstadoComanda(comanda: Comanda, estado: EEstadoComanda) {
		try {
			await this.pedidoService.actualizarEstadoComanda(comanda, estado);
			await this.reobtenerPedidos();
		} catch (error) {
		} finally {
			this.spinner.hide();
		}
	}
}
