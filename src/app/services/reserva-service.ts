import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase-service';
import { Reserva } from '../models/reserva';
import { TABLA_RESERVAS } from '../constantes';

@Injectable({
  providedIn: 'root'
})
export class ReservaService {

    constructor (private supabaseService:SupabaseService){}

    async realizarReserva(clienteId: string) 
    {

        const reserva:Reserva = {
            clienteId:clienteId,
            mesaId:null,
            estado:1
        }

        const data = await this.supabaseService.insertar(reserva, TABLA_RESERVAS);

    }

    async modificarReserva(reservaId: string, campos:any) 
    {
        const data = await this.supabaseService.actualizarPorId(TABLA_RESERVAS, reservaId, campos);
    }

    
  
}
