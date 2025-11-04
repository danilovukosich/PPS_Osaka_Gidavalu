import { Empleado } from './empleado';
import { Pedido } from './pedido';

export interface PedidoDelivery {
	id?: string;
	direccionEntrega?: string;
	repartidorId?: string;
	clienteId?: string;
	pedido?: Pedido;
	cliente?: any; // Información del cliente
}
