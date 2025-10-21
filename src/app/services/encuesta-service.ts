import { Injectable } from '@angular/core';
import { Encuesta } from '../models/encuesta';
import { SupabaseService } from './supabase-service';
import { TABLA_ENCUESTAS } from '../constantes';

@Injectable({
	providedIn: 'root',
})
export class EncuestaService {
	constructor(private supabaseService: SupabaseService) {}

	/**
	 * Crear una nueva encuesta
	 * @param encuesta - Datos de la encuesta (sin id, ya que es auto-generado)
	 * @returns Promise con la encuesta creada
	 */
	async crearEncuesta(encuesta: Omit<Encuesta, 'id' | 'created_at'>): Promise<Encuesta> {
		try {
			const nuevaEncuesta = {
				usuarioId: encuesta.usuarioId,
				puntaje: encuesta.puntaje,
				comentario: encuesta.comentario,
				reservaId: encuesta.reservaId,
                calificacionMozo: encuesta.calificacionMozo,
                recomendaria: encuesta.recomendaria
			};

			const data = await this.supabaseService.insertar(nuevaEncuesta, TABLA_ENCUESTAS);

			if (!data) {
				throw new Error('Error al crear la encuesta');
			}

			return data as Encuesta;
		} catch (error) {
			console.error('Error en crearEncuesta:', error);
			throw error;
		}
	}

	/**
	 * Obtener todas las encuestas
	 * @returns Promise con array de todas las encuestas
	 */
	async obtenerTodasLasEncuestas(): Promise<Encuesta[]> {
		try {
			const data = await this.supabaseService.obtenerTodosConOrden(
				TABLA_ENCUESTAS,
				'*',
				'created_at',
				false // orden descendente (más recientes primero)
			);
			return data as Encuesta[];
		} catch (error) {
			console.error('Error en obtenerTodasLasEncuestas:', error);
			throw error;
		}
	}

	/**
	 * Obtener todas las encuestas de un usuario específico
	 * @param usuarioId - ID del usuario
	 * @returns Promise con array de encuestas del usuario
	 */
	async obtenerEncuestasPorUsuario(usuarioId: string): Promise<Encuesta[]> {
		try {
			const data = await this.supabaseService.obtenerConFiltro(TABLA_ENCUESTAS, '*', 'usuarioId', usuarioId);

			// Ordenar manualmente por created_at de forma descendente si es necesario
			return (data as Encuesta[]).sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
		} catch (error) {
			console.error('Error en obtenerEncuestasPorUsuario:', error);
			throw error;
		}
	}

	/**
	 * Obtener una encuesta específica por su ID
	 * @param id - ID de la encuesta
	 * @returns Promise con la encuesta encontrada o null si no existe
	 */
	async obtenerEncuestaPorId(id: string): Promise<Encuesta | null> {
		try {
			const data = await this.supabaseService.obtenerPorId(
				TABLA_ENCUESTAS,
				'*',
				parseInt(id) // Convertir a número ya que el ID es bigint en la BD
			);
			return data ? (data as Encuesta) : null;
		} catch (error) {
			console.error('Error en obtenerEncuestaPorId:', error);
			throw error;
		}
	}

	/**
	 * Verifica si ya existe una encuesta para una reserva específica
	 * @param reservaId - ID de la reserva
	 * @returns Promise con boolean - true si existe, false si no existe
	 */
	async existeEncuestaPorReserva(reservaId: string): Promise<boolean> {
		try {
			const data = await this.supabaseService.obtenerConFiltro(TABLA_ENCUESTAS, '*', 'reservaId', reservaId);

			return data && data.length > 0;
		} catch (error) {
			console.error('Error verificando existencia de encuesta por reserva:', error);
			throw error;
		}
	}
}
