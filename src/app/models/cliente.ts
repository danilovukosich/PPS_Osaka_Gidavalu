import { EEstadoAprobacion } from "../enums/EEstadoAprobacion";

export interface Cliente {
	id: string;
	numeroDocumento: string;
	estadoAprobacion: EEstadoAprobacion;
	email: string;
	created_at: Date | undefined;
}
