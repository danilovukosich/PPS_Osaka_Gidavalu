import { EEstadoReserva } from './../enums/EEstadoReserva';
import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase-service';
import { Reserva } from '../models/reserva';
import { TABLA_RESERVAS } from '../constantes';

@Injectable({
  providedIn: 'root',
})
export class ReservaService {

    EEstadoReserva=EEstadoReserva;

    constructor (private supabaseService:SupabaseService){}

    async realizarReserva(clienteId: string) 
    {
        try {
            const existe = await this.supabaseService.existeReservaEstados("clienteId",clienteId, [1,2]);
            if (existe) 
            {
                console.log("Existe: ",existe);
                
                return false;
            }

            const reserva: Reserva = {
                clienteId: clienteId,
                mesaId: null,
                estado: 1
            }
            
            const data = await this.supabaseService.insertar(reserva, TABLA_RESERVAS);
            console.log("DATA",data);
            
            return data;

        } catch (error) {
            return error;
        }


    }

    async modificarReserva(reservaId: string, campos:any) 
    { 
        await this.supabaseService.actualizarPorId(TABLA_RESERVAS, reservaId, campos);
    }

    async traerReservasEstado(estado:number) {
        return await this.supabaseService.obtenerConFiltro(
            TABLA_RESERVAS, 
            "*, usuarios:clienteId ( nombres, apellidos ), mesas(*)",
            'estado', 
            estado);
    }

    async obtenerReservaPorMesaId(mesaId: string) {
        let reserva = await this.supabaseService.existeReservaEstadosPorMesaId(mesaId, [EEstadoReserva.Activa]);
        if (reserva && reserva.length >= 1) return reserva[0];
    }


  
}
