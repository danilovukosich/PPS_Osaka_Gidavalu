export interface Encuesta {
	id: string;
	created_at: string; // Timestamp de creación
	usuarioId: string;
	puntaje: number;
	comentario: string;
	pedidoId: string;
	calificacionMozo: number;
	recomendaria: string;
}
