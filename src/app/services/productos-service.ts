import { Injectable } from '@angular/core';
import { FormArray } from '@angular/forms';
import { Producto } from '../models/Producto';
import { SupabaseService } from './supabase-service';
import { PhotoService } from './photo-service';
import { TABLA_IMAGENES_PRODUCTOS, TABLA_PRODUCTOS } from '../constantes';
import { ImagenProducto } from '../models/ImagenProducto';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {

  constructor(private supabaseService: SupabaseService, private photoService: PhotoService) {}


  async crearProducto(producto: Producto, imagenes: FormArray<any>): Promise<Producto> {
    producto = await this.supabaseService.insertar(producto, TABLA_PRODUCTOS);
    if (imagenes != null)
      {
        const archivos: File[] = imagenes.controls.map(control => control.value);
        let imagenesSubidas = [];
        producto.imagenes = [];
        for(let i = 0; i < imagenes.length; i++) {
          let path = await this.supabaseService.guardarImagen(producto.nombre, archivos[i]);
          let imagen: ImagenProducto = {
            created_at: undefined,
            id: "",
            productoId: producto.id!,
            urlImagen: path
          };
          imagenesSubidas.push(imagen);
    
          producto.imagenes.push(path);
        }
    
        await this.supabaseService.insertarMultiples(imagenesSubidas, TABLA_IMAGENES_PRODUCTOS);
    }

    return producto;
  }

}
