import { SolicitudReserva } from './../models/solicitud-reserva';
import { MesasComponent } from './../components/mesas/mesas.component';
import { createClient, RealtimeChannel, UserResponse } from '@supabase/supabase-js';
import { NgToastService } from 'ng-angular-popup';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import {
	CLAVE_CREATED_AT,
	CLAVE_ID,
	OBJECT_ORDEN,
	QUERY_PEDIDO_DELIVERY_COMPLETO,
	QUERY_PEDIDO_DELIVERY_LISTA,
	QUERY_RESERVA,
	TABLA_PEDIDOS,
	TABLA_USUARIO_DISPOSITIVO,
	TABLA_SOLICITUD_RESERVAS,
} from '../constantes';
import { ERolUsuario } from '../enums/ERolUsuario';
import { Mesa } from '../models/mesa';
import { Reserva } from '../models/reserva';
import { UsuarioDispositivoRolPerfil } from '../models/usuario-dispositivo';
import { EPerfilEmpleado } from '../enums/EPerfilEmpleado';
import { Pedido } from '../models/pedido';
import { PedidoDelivery } from '../models/pedido-delivery';
import { EEstadoPedido } from '../enums/EEstadoPedido';
import { PedidoDeliveryCompleto } from '../models/pedido-delivery-completo';
import { EEstadoSolicitudReserva } from '../enums/EEstadoSolicitudReserva';

@Injectable({
	providedIn: 'root',
})
export class SupabaseService {
	// modificar las opciones de auth para que guarde o no la sesion en localstorage
	// ERROR Acquiring an exclusive Navigator LockManager lock

	private channel: RealtimeChannel | null = null;

	private supabase = createClient(environment.apiUrl, environment.publicAnonKey, {
		auth: {
			detectSessionInUrl: false,
			persistSession: true,
			autoRefreshToken: true,
		},
	});

	private supabaseAdmin = createClient(environment.apiUrl, environment.serviceRoleKey);

	constructor(private toast: NgToastService) {}

	async registrarse(email: any, password: any, rol: ERolUsuario) {
		return await this.supabase.auth.signUp({
			email: email,
			password: password,
			options: {
				data: {
					displayName: rol,
				},
			},
		});
	}

	async logout() {
		await this.supabase.auth.signOut();
	}

	async login(email: string, password: string) {
		return await this.supabase.auth.signInWithPassword({
			email: email,
			password: password,
		});
	}

	async guardarImagen(identificador: string, archivo: File): Promise<string> {
		let nombreImagen = `${identificador}_${archivo.name}`;
		const { data, error } = await this.supabase.storage.from('imagenes').upload(nombreImagen, archivo, {
			cacheControl: '3600',
			upsert: true,
		});
		if (error) throw new Error(`Error al cargar imagen: ${error.message}`);
		return data?.fullPath!;
	}

	async guardarImagenSinIdentificador(archivo: File): Promise<string> {
		let nombreImagen = `${archivo.name}`;
		const { data, error } = await this.supabase.storage.from('imagenes').upload(nombreImagen, archivo, {
			cacheControl: '3600',
			upsert: false,
		});
		if (error) throw new Error(`Error al cargar imagen: ${error.message}`);
		return `https://xtmhojeaavxqiggzpuvb.supabase.co/storage/v1/object/public/${data?.fullPath!}`;
	}

	async insertar(objeto: any, tabla: string) {
		let { data, error } = await this.supabase.from(tabla).insert(objeto).select();
		if (error) {
			console.log(error);
			throw new Error(error?.message);
		} else return data![0];
	}

	async insertarMultiples(objetos: any[], tabla: string) {
		const { data, error } = await this.supabase.from(tabla).insert(objetos).select();
		if (error) {
			console.error(error);
			throw new Error(error.message);
		}
		return data;
	}

	//EJEMPLO DE USO
	//await this.actualizarPorId("usuarios", 123, { nombre: "Juan", activo: true });
	async actualizarPorId(tabla: string, id: number | string, cambios: any) {
		return await this.actualizarPorClave(tabla, 'id', id, cambios);
	}

	async actualizarPorClave(tabla: string, clave: string, valor: number | string, cambios: any) {
		let { data, error } = await this.supabase.from(tabla).update(cambios).eq(clave, valor).select();

		if (error) {
			console.log(error);
			throw new Error(error?.message);
		} else {
			return data![0];
		}
	}

	async obtenerUsuarioLogueado() {
		return await this.supabase.auth.getUser();
	}

	async estadoSesionActiva() {
		const { data } = await this.supabase.auth.getUser();
		return !!data.user;
	}

	async obtenerTodos(tabla: string, query: string): Promise<any[]> {
		const { data, error } = await this.supabase.from(tabla).select(query);
		if (error) {
			console.log(error);
			throw new Error(`Se produjo un error al obtener todos los objetos: ${error.message}`);
		}
		return data;
	}

	async obtenerPorClave(clave: string, valor: string, query: string, tabla: string) {
		const { data, error } = await this.supabase.from(tabla).select(query).eq(clave, valor);

		if (error) {
			console.log(error);
			throw new Error(`Se produjo un error al obtener objeto por ${clave}: ${error.message}`);
		}
		return data;
	}

	async obtenerColeccionPorClave<T>(clave: string, valor: string, query: string, tabla: string) {
		return (await this.obtenerPorClave(clave, valor, query, tabla)) as T[];
	}

	async obtenerPorId(tabla: string, query: string, id: number): Promise<any> {
		return await this.obtenerPorClave(CLAVE_ID, id.toString(), query, tabla);
	}

	// Ejemplo de uso de order: .order('created_at', {ascending: false})
	// Ejemplo de llamada para traer info ordenada:
	// supabaseService.obtenerTodosConOrden('a', '*', 'created_at', {ascending: false}) (o {ascending: true} :D)

	async obtenerTodosConOrden(
		tabla: string,
		query: string,
		ordenKey: string = CLAVE_CREATED_AT,
		ordenObject: any = OBJECT_ORDEN
	): Promise<any[]> {
		const { data, error } = await this.supabase.from(tabla).select(query).order(ordenKey, ordenObject);
		if (error) {
			console.log(error);
			throw new Error(`Se produjo un error al obtener todos los objetos ordenados: ${error.message}`);
		}
		return data;
	}

	async obtenerConFiltro<T = any>(tabla: string, query: string, filtroKey: string, filtroValue: any): Promise<T[]> {
		const { data, error } = await this.supabase.from(tabla).select(query).eq(filtroKey, filtroValue);
		if (error) {
			console.log(error);
			throw new Error(`Se produjo un error al obtener objeto por filtro: ${error.message}`);
		}
		return data as T[];
	}

	async obtenerConFiltros<T = any>(tabla: string, query: string, filtros: { [key: string]: any }): Promise<T[]> {
		let consulta = this.supabase.from(tabla).select(query);

		for (const [key, value] of Object.entries(filtros)) {
			consulta = consulta.eq(key, value);
		}

		const { data, error } = await consulta;

		if (error) {
			console.error(error);
			throw new Error(`Se produjo un error al obtener objetos por filtros: ${error.message}`);
		}

		return data as T[];
	}

	async eliminarPorId(tabla: string, id: string) {
		const { error } = await this.supabase.from(tabla).delete().eq('id', id);

		if (error) {
			throw new Error(`Error al eliminar en tabla ${tabla}: ${error.message}`);
		}

		return true;
	}

	async eliminarUsuarioAuth(userId: string) {
		const { error } = await this.supabaseAdmin.auth.admin.deleteUser(userId);

		if (error) {
			throw new Error(`Error al eliminar usuario de Auth: ${error.message}`);
		}

		return true;
	}

	async registroAnonimoEnAuth() {
		return await this.supabase.auth.signInAnonymously({
			options: {
				data: {
					displayName: ERolUsuario.ClienteAnonimo,
				},
			},
		});
	}

	async existeReservaEstados(clave: string, valor: string, estados: any[]): Promise<any> {
		const { data, error } = await this.supabase.from('reservas').select('*').eq(clave, valor).in('estado', estados);

		if (error) throw error;

		// return data.length > 0;
		return data.length > 0 ? data : false;
	}

	async existeReservaEstadosPorMesaId(mesaId: string, estados: any[]): Promise<any> {
		const { data, error } = await this.supabase.from('reservas').select(QUERY_RESERVA).eq('mesaId', mesaId).in('estado', estados);

		if (error) throw error;

		// return data.length > 0;
		return data.length > 0 ? data : false;
	}

	subscribeToChanges(onNewChange: (objet: any) => void, table: string): RealtimeChannel {
		this.channel = this.supabase
			.channel(`${table}-channel`)
			.on(
				'postgres_changes',
				{
					event: '*',
					schema: 'public',
					table: table,
				},
				payload => {
					const newChange = payload.new as any;
					onNewChange(newChange);
				}
			)
			.subscribe(status => {
				console.log('Realtime subscription status:', status);
			});

		return this.channel!;
	}

	// async obtenerMesasDisponibles(): Promise<Mesa[]> {
	// 	const { data, error } = await this.supabase.from('mesas').select(`
	//         *,
	//         reservas(*)
	//         `);

	// 	if (error) {
	// 		console.error(error);
	// 		throw new Error(`Error al obtener mesas disponibles: ${error.message}`);
	// 	}

	// 	const mesas = data as Mesa[];

	// 	const disponibles = mesas.filter(mesa => !mesa.reservas?.some((r: Reserva) => r.estado === 2));

	// 	return disponibles;
	// }

	async obtenerMesasDisponibles(): Promise<Mesa[]> {
		const { data, error } = await this.supabase.from('mesas').select(`
            *,
            reservas(*)
            `);

		if (error) {
			console.error(error);
			throw new Error(`Error al obtener mesas disponibles: ${error.message}`);
		}

		const mesas = data as Mesa[];

		const mesasSinReservasOcupadas = mesas.filter(mesa => !mesa.reservas?.some((r: Reserva) => r.estado === 2));

		const disponibles: Mesa[] = [];
		const fechaActual = new Date();

		for (const mesa of mesasSinReservasOcupadas) {
			const solicitudActiva = await this.existeSolicitudReservaActivaMesa(mesa.id!, fechaActual);
			if (!solicitudActiva) {
				disponibles.push(mesa);
			}
		}

		return disponibles;
	}

	async obtenerColeccion<T>(query: string, tabla: string) {
		const { data, error } = await this.supabase.from(tabla).select(query);
		if (error) {
			console.log(error);
			throw new Error(`Se produjo un error al obtener objeto por filtro: ${error.message}`);
		}
		return data as T[];
	}

	async obtenerColeccionContains<T>(query: string, tabla: string, clave: string, valores: any[]) {
		const { data, error } = await this.supabase.from(tabla).select(query).in(clave, valores);
		if (error) {
			console.log(error);
			throw new Error(`Se produjo un error al obtener objeto por filtro: ${error.message}`);
		}
		return data as T[];
	}

	async obtenerPedidoDeliveryActivoDeCliente(userId: string): Promise<PedidoDeliveryCompleto | undefined> {
		const { data: deliveryData, error: errorDelivery } = await this.supabase
			.from('pedidoDelivery')
			.select(QUERY_PEDIDO_DELIVERY_LISTA) // misma query que usás en el otro método
			.eq('clienteId', userId)
			.not('direccionEntrega', 'is', null);

		if (errorDelivery) throw errorDelivery;
		if (!deliveryData) return undefined;

		// Luego obtenemos el pedido base (pedidos) con sus comandas
		const { data: pedidoData, error: errorPedido } = await this.supabase
			.from('pedidos')
			.select(
				`
			id,
			monto,
			estado,
			created_at,
			descuento,
			propina,
			tiempoElaboracion,
			comandas:comandas (
				id,
				sectorPreparacion,
				estado,
				productos:comandaProducto (
					id,
					cantidad,
					producto:productoId (
						id,
						nombre,
						descripcion,
						precio,
						tiempoElaboracion,
						tipoProducto
					)
				)
			)
			`
			)
			.in(
				'id',
				deliveryData.map(d => d.id)
			)
			.not('estado', 'in', `(${EEstadoPedido.Rechazado},${EEstadoPedido.Finalizado})`)
			.limit(1)
			.maybeSingle();

		if (errorPedido) throw errorPedido;
		if (!pedidoData) return undefined;

		// Normalizar comandas
		const comandas = pedidoData.comandas?.map((c: any) => ({
			...c,
			productos: c.productos?.map((p: any) => ({
				...p,
				producto: p.producto,
			})),
		}));

		const pedido = deliveryData.filter(p => p.id == pedidoData.id)[0];

		// Normalizar cliente y usuario
		const cliente = pedido.clientes[0] || pedido.clientes;
		const usuario = cliente?.usuarios?.[0] || cliente?.usuarios;
		// Combinar todo en un solo objeto
		return {
			id: pedidoData.id,
			comandas,
			monto: pedidoData.monto,
			estado: pedidoData.estado,
			created_at: pedidoData.created_at,
			descuento: pedidoData.descuento,
			propina: pedidoData.propina,
			direccionEntrega: pedido.direccionEntrega,
			repartidorId: pedido.repartidorId,
			clienteId: cliente.id,
			nombres: usuario?.nombres || '',
			apellidos: usuario?.apellidos || '',
			foto: usuario?.foto || '',
			tiempoElaboracion: pedidoData.tiempoElaboracion,
		} as PedidoDeliveryCompleto;
	}

	normalizarPedidoDelivery(data: any): PedidoDelivery {
		debugger;
		const pedido = data.pedido?.[0];
		if (pedido) {
			// Normalizar reserva
			pedido.reserva = pedido.reserva?.[0];

			// Normalizar comandas
			pedido.comandas = pedido.comandas?.map((c: any) => ({
				...c,
				productos: c.productos?.map((p: any) => ({
					...p,
					producto: p.producto?.[0],
				})),
			}));
		}

		return {
			...data,
			cliente: data.cliente?.[0],
			pedido,
		};
	}

	async obtenerPedidosDeliveryCompletosPorEstado(estado: number): Promise<PedidoDeliveryCompleto[]> {
		// Primero obtenemos los IDs de los pedidos con el estado deseado y sin reserva (delivery)
		const { data: pedidosData, error: errorPedidos } = await this.supabase
			.from('pedidos')
			.select(
				`
				id,
				monto,
				estado,
				created_at,
				descuento,
				propina,
				tiempoElaboracion,
				comandas:comandas (
					id,
					sectorPreparacion,
					estado,
					productos:comandaProducto (
					id,
					cantidad,
					producto:productoId (
						id,
						nombre,
						descripcion,
						precio,
						tiempoElaboracion,
						tipoProducto,
						imagenes:imagenesProductos (
						id,
						urlImagen
						)
					)
					)
				)
			`
			)
			.eq('estado', estado)
			.is('reservaId', null);

		if (errorPedidos) throw errorPedidos;
		if (!pedidosData || pedidosData.length === 0) return [];

		const pedidosIds = pedidosData.map(p => p.id);

		// Ahora obtenemos los datos de delivery con la información del cliente
		const { data: deliveryData, error: errorDelivery } = await this.supabase
			.from('pedidoDelivery')
			.select(QUERY_PEDIDO_DELIVERY_LISTA)
			.in('id', pedidosIds)
			.not('direccionEntrega', 'is', null);

		if (errorDelivery) throw errorDelivery;
		if (!deliveryData || deliveryData.length === 0) return [];

		// Combinar los datos
		return pedidosData
			.map((pedido: any) => {
				const delivery = deliveryData.find((d: any) => d.id === pedido.id);
				if (!delivery) return null;

				// Normalizar comandas
				const comandas = pedido.comandas?.map((c: any) => ({
					...c,
					productos: c.productos?.map((p: any) => ({
						...p,
						producto: p.producto,
					})),
				}));

				// Normalizar usuario - va por clientes → usuarios
				const cliente = delivery.clientes?.[0] || delivery.clientes;
				const usuario = cliente?.usuarios?.[0] || cliente?.usuarios;

				return {
					id: pedido.id,
					comandas,
					monto: pedido.monto,
					estado: pedido.estado,
					created_at: pedido.created_at,
					descuento: pedido.descuento,
					propina: pedido.propina,
					direccionEntrega: delivery.direccionEntrega,
					clienteId: delivery.clienteId,
					nombres: usuario?.nombres || '',
					apellidos: usuario?.apellidos || '',
					foto: usuario?.foto || '',
				};
			})
			.filter((item: any) => item !== null) as PedidoDeliveryCompleto[];
	}

	async obtenerPedidosDeliveryCompletosPorEstados(estados: number[]): Promise<PedidoDeliveryCompleto[]> {
		// Primero obtenemos los IDs de los pedidos con el estado deseado y sin reserva (delivery)
		const { data: pedidosData, error: errorPedidos } = await this.supabase
			.from('pedidos')
			.select(
				`
				id,
				monto,
				estado,
				created_at,
				descuento,
				propina,
				tiempoElaboracion,
				comandas:comandas (
					id,
					sectorPreparacion,
					estado,
					productos:comandaProducto (
					id,
					cantidad,
					producto:productoId (
						id,
						nombre,
						descripcion,
						precio,
						tiempoElaboracion,
						tipoProducto,
						imagenes:imagenesProductos (
						id,
						urlImagen
						)
					)
					)
				)
			`
			)
			.in('estado', estados)
			.is('reservaId', null);

		if (errorPedidos) throw errorPedidos;
		if (!pedidosData || pedidosData.length === 0) return [];

		const pedidosIds = pedidosData.map(p => p.id);

		// Ahora obtenemos los datos de delivery con la información del cliente
		const { data: deliveryData, error: errorDelivery } = await this.supabase
			.from('pedidoDelivery')
			.select(QUERY_PEDIDO_DELIVERY_LISTA)
			.in('id', pedidosIds)
			.not('direccionEntrega', 'is', null);

		if (errorDelivery) throw errorDelivery;
		if (!deliveryData || deliveryData.length === 0) return [];

		// Combinar los datos
		return pedidosData
			.map((pedido: any) => {
				const delivery = deliveryData.find((d: any) => d.id === pedido.id);
				if (!delivery) return null;

				// Normalizar comandas
				const comandas = pedido.comandas?.map((c: any) => ({
					...c,
					productos: c.productos?.map((p: any) => ({
						...p,
						producto: p.producto,
					})),
				}));

				// Normalizar usuario - va por clientes → usuarios
				const cliente = delivery.clientes?.[0] || delivery.clientes;
				const usuario = cliente?.usuarios?.[0] || cliente?.usuarios;

				return {
					id: pedido.id,
					comandas,
					monto: pedido.monto,
					estado: pedido.estado,
					created_at: pedido.created_at,
					descuento: pedido.descuento,
					propina: pedido.propina,
					direccionEntrega: delivery.direccionEntrega,
					clienteId: delivery.clienteId,
					nombres: usuario?.nombres || '',
					apellidos: usuario?.apellidos || '',
					foto: usuario?.foto || '',
				};
			})
			.filter((item: any) => item !== null) as PedidoDeliveryCompleto[];
	}

	async obtenerPedidoDeliveryEnCaminoPorRepartidor(repartidorId: string): Promise<PedidoDeliveryCompleto | null> {
		// Obtener pedidos en estado EnCamino del repartidor
		const { data: pedidosData, error: errorPedidos } = await this.supabase
			.from('pedidos')
			.select(
				`
				id,
				monto,
				estado,
				created_at,
				descuento,
				propina,
				tiempoElaboracion,
				comandas:comandas (
					id,
					sectorPreparacion,
					estado,
					productos:comandaProducto (
						id,
						cantidad,
						producto:productoId (
							id,
							nombre,
							descripcion,
							precio,
							imagenes:imagenesProductos(id, productoId, urlImagen)
						)
					)
				)
			`
			)
			.eq('estado', EEstadoPedido.EnCamino)
			.is('reservaId', null);

		if (errorPedidos) throw errorPedidos;
		if (!pedidosData || pedidosData.length === 0) return null;

		// Obtener datos de delivery con cliente
		const pedidosIds = pedidosData.map((p: any) => p.id);
		const { data: deliveryData, error: errorDelivery } = await this.supabase
			.from('pedidoDelivery')
			.select(QUERY_PEDIDO_DELIVERY_LISTA)
			.in('id', pedidosIds)
			.eq('repartidorId', repartidorId)
			.not('direccionEntrega', 'is', null);

		if (errorDelivery) throw errorDelivery;
		if (!deliveryData || deliveryData.length === 0) return null;

		// Tomar el primer pedido (debería haber solo uno)
		const pedido = pedidosData[0];
		const delivery = deliveryData[0];

		// Normalizar comandas
		const comandas = pedido.comandas?.map((c: any) => ({
			...c,
			productos: c.productos?.map((p: any) => ({
				...p,
				producto: p.producto?.[0],
			})),
		}));

		// Normalizar usuario
		const cliente = delivery.clientes?.[0] || delivery.clientes;
		const usuario = cliente?.usuarios?.[0] || cliente?.usuarios;

		return {
			id: pedido.id,
			comandas,
			monto: pedido.monto,
			estado: pedido.estado,
			created_at: pedido.created_at,
			descuento: pedido.descuento,
			propina: pedido.propina,
			direccionEntrega: delivery.direccionEntrega,
			clienteId: delivery.clienteId,
			nombres: usuario?.nombres || '',
			apellidos: usuario?.apellidos || '',
			foto: usuario?.foto || '',
		};
	}

	async actualizarPedidoDelivery(id: string, data: Partial<PedidoDelivery>) {
		const { error } = await this.supabase.from('pedidoDelivery').update(data).eq('id', id);

		if (error) {
			throw new Error(`Error al actualizar pedido delivery: ${error.message}`);
		}
	}
	async existeSolicitudReservaActivaMesa(mesaId: number | string, fechaSeleccionada: Date) {
		const inicio = new Date(fechaSeleccionada);
		inicio.setMinutes(inicio.getMinutes() - 45);

		const fin = new Date(fechaSeleccionada);
		fin.setMinutes(fin.getMinutes() + 45); //45 min para adelante y 45 min para atras

		const { data, error } = await this.supabase
			.from(TABLA_SOLICITUD_RESERVAS)
			.select('*')
			.eq('mesaId', mesaId)
			.eq('estado', EEstadoSolicitudReserva.Aceptada)
			.gte('fechaHora', inicio.toISOString())
			.lte('fechaHora', fin.toISOString());

		if (error) {
			console.error(error);
			throw new Error('Error al verificar reservas activas');
		}

		return data.length > 0 ? data[0] : false;
	}

	async existeSolicitudReservaActivaMesaCliente(mesaId: number, fechaSeleccionada: Date, clienteId: string) {
		const inicio = new Date(fechaSeleccionada);
		inicio.setMinutes(inicio.getMinutes() - 45);

		const fin = new Date(fechaSeleccionada);
		fin.setMinutes(fin.getMinutes() + 45); //45 min para adelante y 45 min para atras

		const { data, error } = await this.supabase
			.from(TABLA_SOLICITUD_RESERVAS)
			.select('*')
			.eq('mesaId', mesaId)
			.eq('estado', EEstadoSolicitudReserva.Aceptada)
			.eq('clienteId', clienteId)
			.gte('fechaHora', inicio.toISOString())
			.lte('fechaHora', fin.toISOString());

		if (error) {
			console.error(error);
			throw new Error('Error al verificar reservas activas');
		}

		return data.length > 0 ? data[0] : false;
	}

	async signInWithGoogle(redirectTo: string) {
		return this.supabase.auth.signInWithOAuth({
			provider: 'google',
			options: {
				redirectTo,
				skipBrowserRedirect: false, // Permite que Capacitor Browser maneje el redirect
				queryParams: {
					access_type: 'offline',
					prompt: 'consent',
				},
			},
		});
	}

	async setSession(accessToken: string, refreshToken: string) {
		return this.supabase.auth.setSession({
			access_token: accessToken,
			refresh_token: refreshToken,
		});
	}
}
