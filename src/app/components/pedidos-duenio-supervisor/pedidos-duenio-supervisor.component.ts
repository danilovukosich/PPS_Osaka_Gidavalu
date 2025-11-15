import { Component, OnInit } from '@angular/core';
import { NgToastService } from 'ng-angular-popup';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { ESectorPreparacion } from 'src/app/enums/ESectorPreparacion';
import { PedidoDeliveryCompleto } from 'src/app/models/pedido-delivery-completo';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { PedidosService } from 'src/app/services/pedidos-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';

import {
	IonContent,
	IonCard,
	IonCardHeader,
	IonCardTitle,
	IonCardContent,
	IonButton,
	IonCardSubtitle,
	IonAvatar,
	IonBadge,
	IonIcon,
} from '@ionic/angular/standalone';
import { Notificacion } from 'src/app/models/notificacion';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { TABLA_PEDIDOS_DELIVERY } from 'src/app/constantes';
import { EmailService } from 'src/app/services/email-service';

@Component({
	selector: 'app-pedidos-duenio-supervisor',
	templateUrl: './pedidos-duenio-supervisor.component.html',
	styleUrls: ['./pedidos-duenio-supervisor.component.scss'],

	imports: [IonIcon, IonBadge, IonAvatar, IonButton, IonContent, IonCard, IonCardHeader, IonCardContent],
})
export class PedidosDuenioSupervisorComponent implements OnInit {
	pedidos: PedidoDeliveryCompleto[] = [];
	EEstadoPedido = EEstadoPedido;
	ESectorPreparacion = ESectorPreparacion;
	constructor(
		private pedidoService: PedidosService,
		private spinner: SpinnerService,
		private toast: NgToastService,
		private notificacionesService: NotificacionesService,
		private supabaseService: SupabaseService,
		private emailService: EmailService
	) {}

	async ngOnInit() {
		await this.cargarPedidosPendientes();
	}

	async cargarPedidosPendientes() {
		try {
			this.spinner.show();

			this.pedidos = await this.supabaseService.obtenerPedidosDeliveryCompletosPorEstados([
				EEstadoPedido.Pendiente,
				EEstadoPedido.PagoPendienteAprobacion,
			]);
			this.supabaseService.subscribeToChanges(async (e: any) => {
				this.pedidos = await this.supabaseService.obtenerPedidosDeliveryCompletosPorEstados([
					EEstadoPedido.Pendiente,
					EEstadoPedido.PagoPendienteAprobacion,
				]);
			}, TABLA_PEDIDOS_DELIVERY);
		} catch (error: any) {
			this.toast.danger(`Error al cargar pedidos: ${error.message}`);
		} finally {
			this.spinner.hide();
		}
	}

	async aprobarPedido(pedido: PedidoDeliveryCompleto) {
		try {
			this.spinner.show();
			await this.modificarEstadoPedido(pedido, EEstadoPedido.Confirmado);

			this.toast.success('Pedido aprobado correctamente!');
			this.pedidos = this.pedidos.filter(p => p.id !== pedido.id);

			// Enviar notificaciones sin bloquear (en segundo plano)
			this.enviarNotificacionesSiCorresponden(pedido).catch(error => {
				console.warn('Error al enviar notificaciones:', error);
			});
		} catch (error: any) {
			this.toast.danger(`Error al actualizar pedido: ${error.message}`);
		} finally {
			this.spinner.hide();
		}
	}
	async rechazarPedido(pedido: PedidoDeliveryCompleto) {
		try {
			this.spinner.show();
			await this.modificarEstadoPedido(pedido, EEstadoPedido.Rechazado);

			this.toast.success('Pedido rechazado correctamente');
			this.pedidos = this.pedidos.filter(p => p.id !== pedido.id);

			// Enviar notificación sin bloquear (en segundo plano)
			const noti: Notificacion = {
				titulo: 'Pedido rechazado',
				contenido: 'Tu pedido fue rechazado, contacta al restaurante para más información',
			};
			this.notificacionesService.sendPushNotificationPorId(noti, pedido.clienteId!).catch(error => {
				console.warn('Error al enviar notificación:', error);
			});
		} catch (error: any) {
			this.toast.danger(`Error al actualizar pedido: ${error.message}`);
		} finally {
			this.spinner.hide();
		}
	}

	async modificarEstadoPedido(pedido: PedidoDeliveryCompleto, estado: EEstadoPedido) {
		try {
			this.spinner.show();
			await this.pedidoService.actualizarEstadoPedido(pedido.id!, estado);
		} catch (error) {
		} finally {
			this.spinner.hide();
		}
	}

	async enviarNotificacionesSiCorresponden(pedido: PedidoDeliveryCompleto) {
		try {
			await this.enviarNotificacionCliente(pedido);
			await this.enviarNotificacionCocinaSiCorresponde(pedido);
			await this.enviarNotificacionBarraSiCorresponde(pedido);
		} catch (error) {
			console.warn('Error al enviar algunas notificaciones:', error);
			// No lanzamos el error para que no afecte el flujo principal
		}
	}

	async enviarNotificacionCliente(pedido: PedidoDeliveryCompleto) {
		try {
			const noti: Notificacion = {
				titulo: 'Pedido aprobado',
				contenido: 'Tu pedido fue aprobado y está siendo preparado!',
			};
			await this.notificacionesService.sendPushNotificationPorId(noti, pedido.clienteId!);
		} catch (error) {
			console.warn('Error al enviar notificación al cliente:', error);
		}
	}

	async enviarNotificacionCocinaSiCorresponde(pedido: PedidoDeliveryCompleto) {
		if (this.pedidoTieneCocina(pedido)) {
			try {
				const noti: Notificacion = {
					contenido: 'Hay una nueva comanda para preparar',
					titulo: 'Nueva comanda',
				};
				await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Cocinero);
			} catch (error) {
				console.warn('Error al enviar notificación a cocina:', error);
			}
		}
	}
	async enviarNotificacionBarraSiCorresponde(pedido: PedidoDeliveryCompleto) {
		if (this.pedidoTieneBarra(pedido)) {
			try {
				const noti: Notificacion = {
					contenido: 'Hay una nueva comanda para preparar',
					titulo: 'Nueva comanda',
				};
				await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Bartender);
			} catch (error) {
				console.warn('Error al enviar notificación a barra:', error);
			}
		}
	}

	pedidoTieneCocina(pedido: PedidoDeliveryCompleto): boolean {
		return pedido.comandas.some(c => c.sectorPreparacion === ESectorPreparacion.Cocina);
	}

	pedidoTieneBarra(pedido: PedidoDeliveryCompleto): boolean {
		return pedido.comandas.some(c => c.sectorPreparacion === ESectorPreparacion.Barra);
	}

	formatearMonto(monto: number): string {
		return `$${monto.toFixed(2)}`;
	}

	formatearFecha(fecha: Date | undefined): string {
		if (!fecha) return '';
		const date = new Date(fecha);
		return date.toLocaleDateString('es-AR', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
		});
	}

	async confirmarPago(pedido: PedidoDeliveryCompleto) {
		await this.modificarEstadoPedido(pedido, EEstadoPedido.Finalizado);
		const titulo = `Pago de pedido delivery aprobado`;
		const contenido = `El pago del pedido ${pedido.id} fue aprobado`;
		const noti = this.notificacionesService.construirNotificacion(titulo, contenido);
		await this.notificacionesService.sendPushNotificationPorRoles(noti, [ERolUsuario.Duenio, ERolUsuario.Supervisor]);
		await this.emailService.enviarEmailDelivery(
			pedido,
			'Osaka',
			'!Llego la factura de tu pedido!',
			'Te mandamos tu factura desde Osaka Restaurant.',
			`Estimado cliente`,
			`Tu factura esta adjunta dentro de este correo para que puedas acceder a esta y corroborar su contenido.`
		);

		this.pedidos = this.pedidos.filter(p => p.id != pedido.id);
	}
}
