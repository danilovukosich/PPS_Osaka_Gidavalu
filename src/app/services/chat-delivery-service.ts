import { Injectable } from '@angular/core';
import { TABLA_MENSAJES_DELIVERY } from '../constantes';
import { MensajeDelivery } from '../models/mensaje-delivery';
import { SupabaseService } from './supabase-service';

@Injectable({
	providedIn: 'root',
})
export class ChatDeliveryService {
	constructor(private supabaseService: SupabaseService) {}

	/**
	 * Envía un mensaje en el chat de delivery
	 * @param mensaje El mensaje a enviar
	 * @returns La respuesta de la inserción
	 */
	async mandarMensaje(mensaje: MensajeDelivery) {
		try {
			const data = await this.supabaseService.insertar(mensaje, TABLA_MENSAJES_DELIVERY);
			console.log('Mensaje delivery enviado:', data);
			return data;
		} catch (error) {
			console.error('Error al enviar mensaje delivery:', error);
			return error;
		}
	}

	/**
	 * Obtiene todos los mensajes de un pedido de delivery
	 * @param pedidoDeliveryId ID del pedido de delivery
	 * @returns Array de mensajes del pedido
	 */
	async traerMensajes(pedidoDeliveryId: string): Promise<MensajeDelivery[]> {
		try {
			const mensajes = await this.supabaseService.obtenerConFiltro(
				TABLA_MENSAJES_DELIVERY,
				'*',
				'pedidoDeliveryId',
				pedidoDeliveryId
			);
			return mensajes;
		} catch (error) {
			console.error('Error al obtener mensajes delivery:', error);
			return [];
		}
	}

	/**
	 * Obtiene los mensajes ordenados por fecha de creación
	 * @param pedidoDeliveryId ID del pedido de delivery
	 * @returns Array de mensajes ordenados
	 */
	async traerMensajesOrdenados(pedidoDeliveryId: string): Promise<MensajeDelivery[]> {
		try {
			const { data, error } = await this.supabaseService['supabase']
				.from(TABLA_MENSAJES_DELIVERY)
				.select('*')
				.eq('pedidoDeliveryId', pedidoDeliveryId)
				.order('created_at', { ascending: true });

			if (error) {
				console.error('Error al obtener mensajes ordenados:', error);
				return [];
			}

			return data || [];
		} catch (error) {
			console.error('Error al obtener mensajes ordenados:', error);
			return [];
		}
	}
}
