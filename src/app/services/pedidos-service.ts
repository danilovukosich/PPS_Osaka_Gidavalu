import { Injectable } from '@angular/core';
import { Pedido } from '../models/pedido';
import { SupabaseService } from './supabase-service';
import { EEstadoPedido } from '../enums/EEstadoPedido';
import { QUERY_PEDIDOS, TABLA_COMANDA_PRODUCTO, TABLA_COMANDAS, TABLA_PEDIDOS } from '../constantes';
import { EEstadoComanda } from '../enums/EEstadoComanda';

@Injectable({
	providedIn: 'root',
})
export class PedidosService {
	constructor(private supabaseService: SupabaseService) {}

	async crearPedido(pedido: Pedido) {
		const pedidoBd = await this.supabaseService.insertar(
			{
				estado: EEstadoPedido.Pendiente,
				monto: pedido.monto,
				tiempoElaboracion: pedido.tiempoElaboracion,
				reservaId: pedido.reservaId,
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
				comandaId: comandasBd[i].id,
			}))
		);

		await this.supabaseService.insertarMultiples(comandaProductos, TABLA_COMANDA_PRODUCTO);
		return pedidoBd.id;
	}

	async obtenerPedidosPorEstados(estados: EEstadoPedido[]): Promise<Pedido[]> {
		return await this.supabaseService.obtenerColeccionContains<Pedido>(QUERY_PEDIDOS, TABLA_PEDIDOS, 'estado', estados);
	}

	async actualizarEstadoPedido(id: string, estado: EEstadoPedido) {
		return await this.supabaseService.actualizarPorId(TABLA_PEDIDOS, id!, { estado: estado });
	}
}
