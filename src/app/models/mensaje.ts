import { ERolUsuario } from '../enums/ERolUsuario';

export interface Mensaje {
	id?: string;
	usuarioId?: string;
	reservaId?: string;
	mensaje: string;
	created_at?: any;
	rol?: ERolUsuario;
}
