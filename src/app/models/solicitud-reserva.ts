import { Cliente } from './cliente';
import { Mesa } from "./mesa";
import { Usuario } from './usuario';

export interface SolicitudReserva {
    id?: string;
    clienteId: string;
    usuarioId:string;
    mesaId?: string | null;
    estado: number | null;
    fechaHora:Date;
    mesa?: Mesa;
    cliente?:Cliente;
    usuario?:Usuario;
}
