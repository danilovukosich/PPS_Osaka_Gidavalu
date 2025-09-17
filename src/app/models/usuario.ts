import { ERolUsuario } from "../enums/ERolUsuario";

export interface Usuario {
	id: number;
	apellidos: string;
	nombres: string;
	rol: ERolUsuario;
	foto: string;
}
