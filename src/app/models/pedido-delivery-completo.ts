import { EEstadoPedido } from '../enums/EEstadoPedido';
import { Comanda } from './comanda';

export interface PedidoDeliveryCompleto {
	id?: string;
	comandas: Comanda[];
	monto: number;
	estado: EEstadoPedido;
	created_at?: Date;
	descuento?: number;
	propina?: number;
	direccionEntrega?: string;
	repartidorId?: string;
	clienteId?: string;
	apellidos: string;
	nombres: string;
	foto: string;
	tiempoElaboracion?: number;
}
