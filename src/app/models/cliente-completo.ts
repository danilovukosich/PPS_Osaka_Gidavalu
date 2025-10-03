import { ERolUsuario } from "../enums/ERolUsuario";
import { EEstadoAprobacion } from "../enums/EEstadoAprobacion";

export interface ClienteCompleto {
	id: string;
	apellidos: string;
	nombres: string;
	rol: ERolUsuario;
	foto: string;
	email: string;
	numeroDocumento: string;
	estadoAprobacion: EEstadoAprobacion;
}
