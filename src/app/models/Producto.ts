import { ETipoProducto } from "../enums/ETipoProducto";

export interface Producto {
    id: string | undefined;
    created_at: Date | undefined;
    nombre: string;
    descripcion: string;
    precio: number;
    tiempoElaboracion: number;
    tipoProducto: ETipoProducto;
    imagenes: string[];    
}