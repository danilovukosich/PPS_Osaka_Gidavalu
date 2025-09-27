import { Comanda } from './comanda';
import { Reserva } from './reserva';

export interface Pedido {
	id?: string;
	comandas: Comanda[];
	reservaId: string;
	reserva: Reserva;
	tiempoElaboracion: number;
	monto: number;
}
