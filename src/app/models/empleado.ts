import { EPerfilEmpleado } from "../enums/EPerfilEmpleado";

export interface Empleado {
	id: string;
	perfilEmpleado: EPerfilEmpleado;
	numeroDocumento: string;
	email: string;
	cuil: string;
}
