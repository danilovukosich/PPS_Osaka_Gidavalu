import { ERolUsuario } from "../enums/ERolUsuario";

export interface Usuario {
	id: string;
	apellidos: string;
	nombres: string;
	rol: ERolUsuario;
	// foto: string;
}
