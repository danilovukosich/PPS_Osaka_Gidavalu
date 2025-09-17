import { ERolUsuario } from "../enums/ERolUsuario";
import { EPerfilEmpleado } from "../enums/EPerfilEmpleado";

export interface EmpleadoCompleto {
	id: number;
	apellidos: string;
	nombres: string;
	rol: ERolUsuario;
	foto: string;
	perfilEmpleado: EPerfilEmpleado;
	numeroDocumento: string;
	email: string;
	cuil: string;
}
