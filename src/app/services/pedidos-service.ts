import { Injectable } from '@angular/core';
import { Pedido } from '../models/pedido';
import { SupabaseService } from './supabase-service';
import { EEstadoPedido } from '../enums/EEstadoPedido';
import { TABLA_COMANDA_PRODUCTO, TABLA_COMANDAS, TABLA_PEDIDOS } from '../constantes';
import { EEstadoComanda } from '../enums/EEstadoComanda';

@Injectable({
	providedIn: 'root',
})
export class PedidosService {
	constructor(private supabaseService: SupabaseService) {}

	async crearPedido(pedido: Pedido) {
		const pedidoBd = await this.supabaseService.insertar(
			{
				clienteId: pedido.reserva.clienteId,
				estado: EEstadoPedido.Pendiente,
				monto: pedido.monto,
				tiempoElaboracion: pedido.tiempoElaboracion,
				mesaId: pedido.reserva.mesaId,
			},
			TABLA_PEDIDOS
		);

		const comandasBd = await this.supabaseService.insertarMultiples(
			pedido.comandas.map(c => ({
				estado: EEstadoComanda.Pendiente,
				pedidoId: pedidoBd.id,
				sectorPreparacion: c.sectorPreparacion,
			})),
			TABLA_COMANDAS
		);

		const comandaProductos = pedido.comandas.flatMap((c, i) =>
			c.productos.map(p => ({
				productoId: p.productoId,
				cantidad: p.cantidad,
				comandaId: comandasBd[i].id, // el id asignado en BD
			}))
		);

		await this.supabaseService.insertarMultiples(comandaProductos, TABLA_COMANDA_PRODUCTO);
	}
}
