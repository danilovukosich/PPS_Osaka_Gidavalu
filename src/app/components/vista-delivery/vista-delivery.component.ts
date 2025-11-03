import { Component, OnInit } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton } from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
import { PedidosService } from 'src/app/services/pedidos-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { TABLA_PEDIDOS } from 'src/app/constantes';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { Pedido } from 'src/app/models/pedido';

@Component({
	selector: 'app-vista-delivery',
	templateUrl: './vista-delivery.component.html',
	styleUrls: ['./vista-delivery.component.scss'],
	imports: [IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton],
})
export class VistaDeliveryComponent implements OnInit, ViewWillEnter {
	pedidosPendientes: Pedido[] = [];
	pedidoAsignado: Pedido | null = null;
	EEstadoPedido = EEstadoPedido;

	constructor(
		private pedidoService: PedidosService,
		private spinner: SpinnerService,
		private toast: NgToastService,
		private supabaseService: SupabaseService
	) {}

	async ngOnInit() {
		await this.cargarPedidos();
		this.supabaseService.subscribeToChanges(async () => {
			await this.cargarPedidos();
		}, TABLA_PEDIDOS);
	}

	async ionViewWillEnter() {
		await this.cargarPedidos();
	}

	async cargarPedidos() {
		this.spinner.show();
		try {
			// Simulación: acá podés filtrar por deliveryId si tu backend lo maneja
			// this.pedidoAsignado = await this.pedidoService.obtenerPedidoAsignadoActual();
			if (!this.pedidoAsignado) {
				this.pedidosPendientes = await this.pedidoService.obtenerPedidosPorEstados([EEstadoPedido.PendienteEntrega]);
			}
		} catch (err) {
			console.error(err);
		} finally {
			this.spinner.hide();
		}
	}

	async aceptarPedido(pedido: Pedido) {
		try {
			this.spinner.show();
			// Acá podrías setear el repartidor o cambiar el estado a "En camino"
			// await this.pedidoService.asignarPedidoADelivery(pedido.id!);
			this.toast.success('Pedido asignado correctamente');
			this.pedidoAsignado = pedido;
			this.pedidosPendientes = [];
		} catch (err: any) {
			this.toast.danger('Error al aceptar pedido');
		} finally {
			this.spinner.hide();
		}
	}

	async marcarComoEntregado() {
		if (!this.pedidoAsignado) return;
		try {
			this.spinner.show();
			await this.pedidoService.actualizarEstadoPedido(this.pedidoAsignado.id!, EEstadoPedido.Entregado);
			this.toast.success('Pedido marcado como entregado');
			this.pedidoAsignado = null;
			await this.cargarPedidos();
		} catch (err) {
			this.toast.danger('Error al marcar como entregado');
		} finally {
			this.spinner.hide();
		}
	}
}
