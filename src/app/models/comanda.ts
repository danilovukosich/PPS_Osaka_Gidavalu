import { EEstadoComanda } from '../enums/EEstadoComanda';
import { ESectorPreparacion } from '../enums/ESectorPreparacion';
import { ComandaProducto } from './comanda-producto';

export interface Comanda {
	id?: string;
	pedidoId?: string;
	sectorPreparacion: ESectorPreparacion;
	productos: ComandaProducto[];
	estado: EEstadoComanda;
}
