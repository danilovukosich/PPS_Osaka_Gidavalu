import { Injectable } from '@angular/core';
import { ERolUsuario } from '../enums/ERolUsuario';
import { SupabaseService } from './supabase-service';
import { CLAVE_ID, QUERY_TODO, TABLA_EMPLEADOS } from '../constantes';
import { Empleado } from '../models/empleado';

@Injectable({
  providedIn: 'root',
})
export class RolPerfilService {
    
  constructor(private supabaseService: SupabaseService) {}
  parseRolUsuario(rol: string | number): ERolUsuario | undefined {
    const num = typeof rol === 'string' ? Number(rol) : rol;
    return Object.values(ERolUsuario)
      .filter((v) => typeof v === 'number')
      .includes(num)
      ? (num as ERolUsuario)
      : undefined;
  }

  async obtenerRolUsuarioLogueado() {
    let usuario = await this.supabaseService.obtenerUsuarioLogueado();
    return this.parseRolUsuario(
      usuario.data.user!.user_metadata['displayName']
    );
  }
  async obtenerPerfilEmpleadoLogueado() {
      let usuario = await this.supabaseService.obtenerUsuarioLogueado();
      return await this.obtenerPerfilEmpleado(usuario.data.user?.id!);
  }

    async obtenerPerfilEmpleado(empleadoId: string) {
        let empleado =
            await this.supabaseService.obtenerColeccionPorClave<Empleado>(
                CLAVE_ID,
                empleadoId,
                QUERY_TODO,
                TABLA_EMPLEADOS
            );
        if (empleado.length > 0) {
            let objEmpleado = empleado[0] as Empleado;
            return objEmpleado.perfilEmpleado;
        } else return undefined;
    }

    esCliente(userRol: any) 
    {
        return userRol == ERolUsuario.ClienteAnonimo || userRol == ERolUsuario.ClienteRegistrado;
    }
}
