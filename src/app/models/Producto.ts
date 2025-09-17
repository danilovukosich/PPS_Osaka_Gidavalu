import { ETipoProducto } from "../enums/ETipoProducto";
import { ImagenProducto } from "./ImagenProducto";

export interface Producto {
    id: string | undefined;
    created_at: Date | undefined;
    nombre: string;
    descripcion: string;
    precio: number;
    tiempoElaboracion: number;
    tipoProducto: ETipoProducto;
    imagenes: ImagenProducto[];    
}