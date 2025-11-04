import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
	IonContent,
	IonItem,
	IonAvatar,
	IonLabel,
	IonList,
	IonIcon,
	IonItemOption,
	IonItemOptions,
	IonItemSliding,
	IonBadge,
} from '@ionic/angular/standalone';
import { PedidosService } from 'src/app/services/pedidos-service';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { addIcons } from 'ionicons';
import { checkmarkCircle, chevronForward } from 'ionicons/icons';
import { PedidoDeliveryCompleto } from 'src/app/models/pedido-delivery-completo';

@Component({
	selector: 'app-pedidos-delivery',
	templateUrl: './pedidos-delivery.component.html',
	styleUrls: ['./pedidos-delivery.component.scss'],
	standalone: true,
	imports: [
		IonBadge,
		IonLabel,
		IonAvatar,
		IonItem,
		IonContent,
		IonList,
		CommonModule,
		IonIcon,
		IonItemOption,
		IonItemOptions,
		IonItemSliding,
	],
})
export class PedidosDeliveryComponent implements OnInit {
	pedidosDelivery: PedidoDeliveryCompleto[] = [];
	EEstadoPedido = EEstadoPedido;

	constructor(private pedidosService: PedidosService) {
		addIcons({ checkmarkCircle, chevronForward });
	}

	async ngOnInit() {
		await this.cargarPedidosDelivery();
	}

	async cargarPedidosDelivery() {
		try {
			// Obtener todos los pedidos delivery con estado PendienteEntrega usando el modelo completo
			this.pedidosDelivery = await this.pedidosService.obtenerPedidosDeliveryCompletosPendientes();

			console.log('Pedidos delivery cargados:', this.pedidosDelivery);
		} catch (error) {
			console.error('Error al cargar pedidos delivery:', error);
		}
	}

	async confirmarEntrega(pedidoDelivery: PedidoDeliveryCompleto, slidingItem: any) {
		console.log('Iniciando entrega del pedido:', pedidoDelivery);
		// TODO: Implementar lógica de confirmación
		slidingItem.close();
	}

	formatearFecha(fecha: Date | undefined): string {
		if (!fecha) return '--/-- --:--';

		const date = new Date(fecha);
		const mes = String(date.getMonth() + 1).padStart(2, '0');
		const dia = String(date.getDate()).padStart(2, '0');
		const hora = String(date.getHours()).padStart(2, '0');
		const minutos = String(date.getMinutes()).padStart(2, '0');

		return `${mes}/${dia} ${hora}:${minutos}`;
	}

	formatearMonto(monto: number | undefined): string {
		if (!monto) return '$0.00';
		return `$${monto.toFixed(2)}`;
	}
}
