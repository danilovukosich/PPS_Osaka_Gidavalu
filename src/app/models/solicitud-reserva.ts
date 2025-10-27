import { Mesa } from "./mesa";

export interface SolicitudReserva {
    id?: string;
    clienteId: string;
    mesaId: string | null;
    estado: number | null;
    fecha:Date;
    mesa?: Mesa;
}
