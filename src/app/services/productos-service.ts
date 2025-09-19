import { Injectable } from '@angular/core';
import { FormArray } from '@angular/forms';
import { Producto } from '../models/Producto';
import { SupabaseService } from './supabase-service';
import { PhotoService } from './photo-service';
import { QUERY_PRODUCTOS, TABLA_IMAGENES_PRODUCTOS, TABLA_PRODUCTOS } from '../constantes';
import { ImagenProducto } from '../models/ImagenProducto';
import { Photo } from '@capacitor/camera';

@Injectable({
  providedIn: 'root'
})
export class ProductosService {


  constructor(private supabaseService: SupabaseService, private photoService: PhotoService) {}


  async crearProducto(producto: Producto, imagenes: FormArray<any>): Promise<Producto> {
    
    let productoBd = await this.supabaseService.obtenerPorClave("nombre", producto.nombre,  QUERY_PRODUCTOS, TABLA_PRODUCTOS);
    if (productoBd != null && productoBd != undefined)
      throw new Error(`El producto ${producto.nombre} ya existe en el menú. `);

    let productoInsert = this.convertirProductoParaInsert(producto);

    producto = await this.supabaseService.insertar(productoInsert, TABLA_PRODUCTOS);
    if (imagenes != null && imagenes.controls != null)
      {
        const archivos: Photo[] = imagenes.controls.map(control => control.value);
        let imagenesSubidas = [];
        producto.imagenes = [];
        for(let i = 0; i < imagenes.length; i++) {
          const photo = archivos[i];
          let date: Date = new Date();
          const file: File = await this.photoService.photoToFile(photo, `${producto.nombre}_${i}_${date.getTime()}`);
          let path = await this.supabaseService.guardarImagenSinIdentificador(file);
          let imagen = {
            productoId: producto.id!,
            urlImagen: path
          };
          imagenesSubidas.push(imagen);
    
          producto.imagenes.push({id: undefined, productoId: producto.id!, urlImagen: path, created_at: date});
        }
    
        await this.supabaseService.insertarMultiples(imagenesSubidas, TABLA_IMAGENES_PRODUCTOS);
    }

    return producto;
  }


  convertirProductoParaInsert(producto: Producto) {
    return {
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      tiempoElaboracion: producto.tiempoElaboracion,
      tipoProducto: producto.tipoProducto
    }
  }
  async obtenerTodosProductos(): Promise<Producto[]> {
    return await this.supabaseService.obtenerTodosConOrden(TABLA_PRODUCTOS, QUERY_PRODUCTOS);
  }

}
