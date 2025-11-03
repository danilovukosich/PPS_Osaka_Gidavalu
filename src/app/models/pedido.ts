import { EEstadoPedido } from '../enums/EEstadoPedido';
import { Comanda } from './comanda';
import { Reserva } from './reserva';

export interface Pedido {
	id?: string;
	comandas: Comanda[];
	reservaId?: string;
	reserva: Reserva;
	tiempoElaboracion: number;
	monto: number;
	estado: EEstadoPedido;
	created_at?: Date;
	descuento?: number;
	propina?: number;
	direccionEntrega?: string;
}
