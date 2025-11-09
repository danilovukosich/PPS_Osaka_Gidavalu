import { ERolUsuario } from '../enums/ERolUsuario';

export interface MensajeDelivery {
	id?: string;
	usuarioId?: string;
	pedidoDeliveryId?: string;
	mensaje: string;
	created_at?: any;
	rol?: ERolUsuario;
}
