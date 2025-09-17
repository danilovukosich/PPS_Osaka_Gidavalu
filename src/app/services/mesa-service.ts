import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase-service';
import { TABLA_MESAS } from '../constantes';

@Injectable({
  providedIn: 'root'
})
export class MesaService {

    constructor (private supabaseService:SupabaseService){}


    async obtenerTodasLasMesas()
    {
        return await this.supabaseService.obtenerTodosConOrden(TABLA_MESAS, "*", 'created_at', { ascending: true });
    }

  
}
