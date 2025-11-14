import { Injectable } from '@angular/core';
import { Pedido } from '../models/pedido';
import { SupabaseService } from './supabase-service';
import { EEstadoPedido } from '../enums/EEstadoPedido';
import {
	QUERY_PEDIDOS,
	QUERY_PEDIDOS_2,
	QUERY_PEDIDOS_CON_DELIVERY,
	TABLA_COMANDA_PRODUCTO,
	TABLA_COMANDAS,
	TABLA_PEDIDOS,
	TABLA_PEDIDOS_DELIVERY,
} from '../constantes';
import { EEstadoComanda } from '../enums/EEstadoComanda';
import { Comanda } from '../models/comanda';
import { Notificacion } from '../models/notificacion';
import { EPerfilEmpleado } from '../enums/EPerfilEmpleado';
import { NotificacionesService } from './notificaciones-service';
import { PedidoDelivery } from '../models/pedido-delivery';
import { PedidoDeliveryCompleto } from '../models/pedido-delivery-completo';
import { EFiltroPedidos } from '../enums/EFiltroPedidos';

@Injectable({
	providedIn: 'root',
})
export class PedidosService {
	constructor(private supabaseService: SupabaseService, private notificacionesService: NotificacionesService) {}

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

		// Notificación se envía desde el componente para tener más contexto específico
		// const noti: Notificacion = {
		// 	titulo: `Nuevo pedido pendiente de aprobación`,
		// 	contenido: `Se creó un pedido para la mesa ${pedido.reserva.mesa!.numeroMesa}`,
		// };
		// this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Mozo);

		return pedidoBd.id;
	}

	async obtenerPedidosPorEstados(estados: EEstadoPedido[], filtro: EFiltroPedidos): Promise<Pedido[]> {
		let pedidos = await this.supabaseService.obtenerColeccionContains<Pedido>(QUERY_PEDIDOS, TABLA_PEDIDOS, 'estado', estados);
		if (filtro == EFiltroPedidos.Delivery) {
			pedidos = pedidos.filter(p => !p.reserva);
		} else if (filtro == EFiltroPedidos.Local) {
			pedidos = pedidos.filter(p => p.reserva);
		}

		return pedidos;
	}

	async actualizarEstadoPedido(id: string, estado: EEstadoPedido) {
		return await this.supabaseService.actualizarPorId(TABLA_PEDIDOS, id!, { estado: estado });
	}

	async obtenerPedidoDeMesa(mesaId: any): Promise<Pedido | undefined> {
		console.log(mesaId);

		// Primero obtenemos las reservas de esa mesa
		const reservas = await this.supabaseService.obtenerConFiltro('reservas', 'id', 'mesaId', mesaId);

		if (reservas.length === 0) {
			console.log('No hay reservas para esta mesa');
			return undefined;
		}

		const reservaIds = reservas.map(r => r.id);

		// Luego obtenemos los pedidos de esas reservas
		let pedidos = await this.supabaseService.obtenerColeccionContains<Pedido>(QUERY_PEDIDOS, TABLA_PEDIDOS, 'reservaId', reservaIds);
		console.log(pedidos);

		// Filtramos los pedidos que no estén finalizados
		pedidos = pedidos.filter(p => p.estado != EEstadoPedido.Finalizado);

		console.log(pedidos);

		const pedido = pedidos.length > 0 ? pedidos[0] : undefined;
		console.log(pedido);

		return pedido;
	}

	async obtenerPedidoRechazadoPorMesaId(mesaId: any): Promise<Pedido | undefined> {
		let pedidos = await this.supabaseService.obtenerConFiltros(TABLA_PEDIDOS, QUERY_PEDIDOS, {
			estado: EEstadoPedido.Rechazado,
			'reserva.mesaId': mesaId,
		});

		const pedido = pedidos.length > 0 ? pedidos[0] : undefined;
		return pedido;
	}

	async eliminarPedido(id: string | undefined) {
		await this.supabaseService.eliminarPorId(TABLA_PEDIDOS, id!);
	}

	async actualizarEstadoComanda(comanda: Comanda, estado: EEstadoComanda) {
		return await this.supabaseService.actualizarPorId(TABLA_COMANDAS, comanda.id!, { estado: estado });
	}

	async asignarDescuentoPedido(id: string | undefined, descuento: number) {
		return await this.supabaseService.actualizarPorId(TABLA_PEDIDOS, id!, { descuento: descuento });
	}

	async obtenerPedidoDeliveryActivoDeClienteLogueado(): Promise<PedidoDeliveryCompleto | undefined> {
		// debugger;
		const userId = (await this.supabaseService.obtenerUsuarioLogueado()).data.user?.id;
		return await this.supabaseService.obtenerPedidoDeliveryActivoDeCliente(userId!);
	}

	async crearPedidoDelivery(pedidoDelivery: PedidoDelivery) {
		await this.supabaseService.insertar(pedidoDelivery, TABLA_PEDIDOS_DELIVERY);
	}

	async obtenerPedidosDeliveryCompletosPendientes(): Promise<PedidoDeliveryCompleto[]> {
		return await this.supabaseService.obtenerPedidosDeliveryCompletosPorEstado(EEstadoPedido.PendienteEntrega);
	}

	async obtenerPedidoDeliveryEnCaminoDelEmpleadoLogueado(): Promise<PedidoDeliveryCompleto | null> {
		const userId = (await this.supabaseService.obtenerUsuarioLogueado()).data.user?.id;
		if (!userId) return null;
		return await this.supabaseService.obtenerPedidoDeliveryEnCaminoPorRepartidor(userId);
	}

	async iniciarEntregaPedido(pedidoId: string, repartidorId: string): Promise<void> {
		// Actualizar estado del pedido a EnCamino
		await this.actualizarEstadoPedido(pedidoId, EEstadoPedido.EnCamino);

		// Asignar repartidor al pedido delivery
		await this.supabaseService.actualizarPedidoDelivery(pedidoId, { repartidorId });
	}

	async completarEntregaPedido(pedidoId: string): Promise<void> {
		// Actualizar estado del pedido a Finalizado
		await this.actualizarEstadoPedido(pedidoId, EEstadoPedido.PendientePago);
	}

	async obtenerUltimoPedidoActivoDeCliente(usuarioId: string) {
		// return await this.supabaseService.obtener;
	}

	async obtenerUltimoPedidoPorUsuario(usuarioId: string): Promise<Pedido | null> {
		try {
			const data = await this.supabaseService.obtenerTodosConOrden(
				TABLA_PEDIDOS,
				QUERY_PEDIDOS_CON_DELIVERY,
				'created_at',
				{ ascending: false } // orden descendente (más recientes primero)
			);

			// Filtrar por usuario - puede venir del campo reserva.clienteId o pedidoDelivery.clienteId
			const pedidosUsuario = data.filter((pedido: any) => {
				const clienteIdReserva = pedido.reserva?.clienteId;
				const clienteIdDelivery = pedido.pedidoDelivery?.clienteId || null;
				return clienteIdReserva === usuarioId || clienteIdDelivery === usuarioId;
			});

			return pedidosUsuario.length > 0 ? (pedidosUsuario[0] as Pedido) : null;
		} catch (error) {
			console.error('Error obteniendo último pedido del usuario:', error);
			throw error;
		}
	}
}
