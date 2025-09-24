import { ETipoMesa } from "../enums/ETipoMesa";
import { Reserva } from "./reserva";

export interface Mesa {
	numeroMesa: number;
	cantidadComensales: number;
	tipoMesa: ETipoMesa;
	foto: string;
    reservas?: Reserva[];
}
