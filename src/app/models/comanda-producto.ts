import { Comanda } from './comanda';
import { Producto } from './Producto';

export interface ComandaProducto {
	id?: string;
	productoId: string;
	producto?: Producto;
	comandaId: string;
	comanda?: Comanda;
	cantidad: number;
}
