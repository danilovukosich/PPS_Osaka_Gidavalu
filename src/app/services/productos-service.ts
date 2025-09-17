import { Injectable } from '@angular/core';
import { FormArray } from '@angular/forms';
import { Producto } from '../models/Producto';
import { SupabaseService } from './supabase-service';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {

  constructor(private supabaseService: SupabaseService) {}


  async crearProducto(producto: Producto, imagenes: FormArray<any>): Promise<Producto> {
    for(let i = 0; i < imagenes.length; i++) {
      this.getUrlPublica(await this.supabaseService.guardarImagen(paciente.dni, archivos[0]))
    }
    return await 

  }

}
