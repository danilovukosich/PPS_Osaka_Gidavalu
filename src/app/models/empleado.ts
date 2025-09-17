import { EPerfilEmpleado } from "../enums/EPerfilEmpleado";

export interface Empleado {
	id: number;
	perfilEmpleado: EPerfilEmpleado;
	numeroDocumento: string;
	email: string;
	cuil: string;
}
