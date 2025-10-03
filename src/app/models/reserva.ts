import { Mesa } from './mesa';

export interface Reserva {
	id?: string;
	clienteId: string;
	mesaId: string | null;
	estado: number | null;
	mesa?: Mesa;
}
