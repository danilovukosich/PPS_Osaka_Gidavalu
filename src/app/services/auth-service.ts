import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase-service';
import { ERolUsuario } from '../enums/ERolUsuario';
import { RolPerfilService } from './rol-perfil-service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(
    private supabaseService: SupabaseService,
    private rolPerfilService: RolPerfilService
  ) {}

  async login(
    email: string,
    password: string
  ): Promise<{ data: any; error: any }> {
    return await this.supabaseService.login(email, password);
  }

  async register(formData: any, rol: ERolUsuario) {
    return await this.supabaseService.registrarse(
      formData.email,
      formData.password,
      rol
    );
  }

  async cerrarSesion() {
    await this.supabaseService.logout();
  }

  async getUsuarioActual() {
    return await this.supabaseService.obtenerUsuarioLogueado();
  }


    async getEstadoSesionActiva() {
        return await this.supabaseService.estadoSesionActiva();
    }

	// async getRolUsuarioActual() {
	// 	return await this.supabaseService.obtenerRolUsuarioLogueado();
	// }


}
