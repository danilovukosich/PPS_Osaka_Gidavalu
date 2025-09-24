import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase-service';
import { TABLA_EMPLEADOS } from '../constantes';
import { TABLA_USUARIOS } from '../constantes';
import { SELECT_EMPLEADO_COMPLETO } from '../constantes';
import { EmpleadoCompleto } from '../models/empleado-completo';
import { Empleado } from '../models/empleado';
import { Usuario } from '../models/usuario';
import { ERolUsuario } from '../enums/ERolUsuario';

@Injectable({
  providedIn: 'root',
})
export class EmpleadoService {
  constructor(private supabaseService: SupabaseService) {}

  async obtenerTodosLosEmpleados(): Promise<EmpleadoCompleto[]> {
    const data = await this.supabaseService.obtenerConFiltro(
      TABLA_USUARIOS,
      SELECT_EMPLEADO_COMPLETO,
      'rol',
      ERolUsuario.Empleado
    );

    return data?.map((u) => this.mapToEmpleadoCompleto(u)) ?? [];
  }

  // toma por parametro un objeto empleado completo lo descompone en empleado y usuario
  // y los inserta en sus respectivas tablas
  async altaEmpleado(empleadoCompleto: EmpleadoCompleto, password: string) {
    let userId: string | null = null;

    try {
      // Registrar en Auth
      const registro = await this.supabaseService.registrarse(
        empleadoCompleto.email,
        password,
        ERolUsuario.Empleado
      );

      if (!registro?.data?.user?.id) {
        throw new Error('Error al registrar usuario en Auth');
      }
      userId = registro.data.user.id;

      // Insertar en Usuarios
      const usuario: Usuario = {
        id: userId,
        apellidos: empleadoCompleto.apellidos,
        nombres: empleadoCompleto.nombres,
        rol: empleadoCompleto.rol,
        foto: empleadoCompleto.foto,
      };

      const usuarioResult = await this.supabaseService.insertar(
        usuario,
        TABLA_USUARIOS
      );

      if (!usuarioResult || usuarioResult.error || !usuarioResult.id) {
        throw new Error('Error al insertar usuario en tabla Usuarios');
      }

      // Insertar en Empleados
      const empleado: Empleado = {
        id: userId,
        perfilEmpleado: empleadoCompleto.perfilEmpleado,
        numeroDocumento: empleadoCompleto.numeroDocumento,
        email: empleadoCompleto.email,
        cuil: empleadoCompleto.cuil,
      };

      const empleadoResult = await this.supabaseService.insertar(
        empleado,
        TABLA_EMPLEADOS
      );

      if (!empleadoResult || empleadoResult.error || !empleadoResult.id) {
        throw new Error('Error al insertar empleado en tabla Empleados');
      }

      return {
        usuario: usuarioResult.data ?? usuario,
        empleado: empleadoResult.data ?? empleado,
      };
    } catch (err: any) {
      if (userId) {
        try {
          await this.supabaseService.eliminarPorId(TABLA_EMPLEADOS, userId);
        } catch {}
        try {
          await this.supabaseService.eliminarPorId(TABLA_USUARIOS, userId);
        } catch {}
        try {
          await this.supabaseService.eliminarUsuarioAuth(userId);
        } catch {}
      }

      throw new Error(`Alta empleado fallida: ${err.message}`);
    }
  }

  private mapToEmpleadoCompleto(u: any): EmpleadoCompleto {
    return {
      id: u.id,
      apellidos: u.apellidos,
      nombres: u.nombres,
      rol: u.rol,
      foto: u.foto,
      perfilEmpleado: u.empleados?.perfilEmpleado,
      numeroDocumento: u.empleados?.numeroDocumento,
      email: u.empleados?.email,
      cuil: u.empleados?.cuil,
    };
  }
}
