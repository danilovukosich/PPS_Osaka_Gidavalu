import { TABLA_MENSAJES } from '../constantes';
import { Mensaje } from '../models/mensaje';
import { SupabaseService } from './supabase-service';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ChatService {


    constructor(private supabaseService:SupabaseService){}


    async mandarMensaje(mesaje:Mensaje)
    {
        try {

            const data = await this.supabaseService.insertar(mesaje, TABLA_MENSAJES);
            console.log("DATA",data);

            return data;

        } catch (error) {
            return error;
        }
    }

    async traerMensajes(reservaId:string)
    {
        return await this.supabaseService.obtenerConFiltro(
            TABLA_MENSAJES, 
            "*",
            'reservaId', 
            reservaId);
            
    }
  
}
