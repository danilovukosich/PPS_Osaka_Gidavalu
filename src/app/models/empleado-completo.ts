import { ERolUsuario } from "../enums/ERolUsuario";
import { EPerfilEmpleado } from "../enums/EPerfilEmpleado";

export interface EmpleadoCompleto {
	id: string;
	apellidos: string;
	nombres: string;
	rol: ERolUsuario;
	// foto: string;
	perfilEmpleado: EPerfilEmpleado;
	numeroDocumento: string;
	email: string;
	cuil: string;
}
