export interface Cliente {
	id: string;
	numeroDocumento: string;
	estadoAprobacion: number | undefined;
	email: string;
	created_at: Date | undefined;
}
