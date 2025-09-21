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

        try {

            const existe = await this.supabaseService.existeReservaActiva(clienteId);
            if (existe) {
                return false;
            }

            const reserva: Reserva = {
                clienteId: clienteId,
                mesaId: null,
                estado: 1
            }
            
            const data = await this.supabaseService.insertar(reserva, TABLA_RESERVAS);
            return data;

        } catch (error) {
            return error;
        }


    }

    async modificarReserva(reservaId: string, campos:any) 
    {
        try {
            
            const data = await this.supabaseService.actualizarPorId(TABLA_RESERVAS, reservaId, campos);
            
        } catch (error) {
            throw error;
        }
    }

    
  
}
