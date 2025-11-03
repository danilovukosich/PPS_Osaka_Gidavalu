import { EPerfilEmpleado } from './../enums/EPerfilEmpleado';
import { NotificacionesService } from './notificaciones-service';
import { EEstadoReserva } from './../enums/EEstadoReserva';
import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase-service';
import { Reserva } from '../models/reserva';
import { TABLA_RESERVAS } from '../constantes';
import { Notificacion } from '../models/notificacion';

@Injectable({
	providedIn: 'root',
})
export class ReservaService {
	EEstadoReserva = EEstadoReserva;
	EPerfilEmpleado = EPerfilEmpleado;

	constructor(private supabaseService: SupabaseService, private notificacionesService: NotificacionesService) {}

	async realizarReserva(clienteId: string) {
		try {
			const existe = await this.supabaseService.existeReservaEstados('clienteId', clienteId, [1, 2]);
			if (existe) {
				console.log('Existe: ', existe);

				return false;
			}

			const reserva: Reserva = {
				clienteId: clienteId,
				mesaId: null,
				estado: 1,
			};

			const data = await this.supabaseService.insertar(reserva, TABLA_RESERVAS);
			console.log('DATA', data);
			const noti: Notificacion = {
				titulo: 'Solicitud de mesa',
				contenido: '¡Tenes un nuevo cliente en la lista de espera!',
			};

			await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Maitre);

			return data;
		} catch (error) {
			return error;
		}
	}

    async crearReservaConMesa(clienteId: string, mesaId:string) {
        try {
            const existe = await this.supabaseService.existeReservaEstados('clienteId', clienteId, [1, 2]);
            if (existe) {
                console.log('Existe: ', existe);
                return false;
            }

            const reserva: Reserva = {
                clienteId: clienteId,
                mesaId: mesaId,
                estado: 2,
            };

            const data = await this.supabaseService.insertar(reserva, TABLA_RESERVAS);
            console.log('DATA', data);
            const noti: Notificacion = {
                titulo: 'Solicitud de mesa',
                contenido: '¡Tenes un nuevo cliente en la lista de espera!',
            };

            await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Maitre);

            return data;
        } catch (error) {
            return error;
        }
    }

	async modificarReserva(reservaId: string, campos: any) {
		await this.supabaseService.actualizarPorId(TABLA_RESERVAS, reservaId, campos);
	}

	async traerReservasEstado(estado: number) {
		return await this.supabaseService.obtenerConFiltro(
			TABLA_RESERVAS,
			'*, usuarios:clienteId ( nombres, apellidos ), mesas(*)',
			'estado',
			estado
		);
	}

	async obtenerReservaPorMesaId(mesaId: string) {
		let reserva = await this.supabaseService.existeReservaEstadosPorMesaId(mesaId, [EEstadoReserva.Activa]);
		if (reserva && reserva.length >= 1) return reserva[0];
	}

	async traerReservasPendientes() {
		return await this.supabaseService.obtenerConFiltro(TABLA_RESERVAS, '*, usuarios:clienteId ( nombres, apellidos )', 'estado', 1);

		/**
		 * Obtiene la última reserva realizada por un usuario específico
		 * @param usuarioId - ID del usuario
		 * @returns Promise con la última reserva del usuario o null si no tiene reservas
		 */
	}
	async obtenerUltimaReservaPorUsuario(usuarioId: string): Promise<Reserva | null > {
		try {
			const data = await this.supabaseService.obtenerTodosConOrden(
				TABLA_RESERVAS,
				'*, usuarios:clienteId ( nombres, apellidos ), mesas(*)',
				'created_at',
                {ascending: false} // orden descendente (más recientes primero)
			);

			// Filtrar por usuario y retornar la primera (más reciente)
			const reservasUsuario = data.filter((reserva: any) => reserva.clienteId === usuarioId);

			return reservasUsuario.length > 0 ? (reservasUsuario[0] as Reserva) : null;
		} catch (error) {
			console.error('Error obteniendo última reserva del usuario:', error);
			throw error;
		}
	}
}
