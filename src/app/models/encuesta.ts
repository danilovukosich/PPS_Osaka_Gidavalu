export interface Encuesta {
	id: string;
	created_at: string; // Timestamp de creación
	usuarioId: string;
	puntaje: number;
	comentario: string;
	reservaId: string;
    calificacionMozo:number,
    recomendaria:string
}
