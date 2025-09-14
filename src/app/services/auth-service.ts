import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase-service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private supabaseService: SupabaseService) {}

  //   async login(
  //     email: string,
  //     password: string
  //   ): Promise<{ data: any; error: any }> {
  //     return await this.supabaseService.login(email, password);
  //   }

  async register(formData: any) {
    return await this.supabaseService.registrarse(
      formData.email,
      formData.password,
      'usuario'
    );
  }

  async cerrarSesion() {
    await this.supabaseService.logout();
  }
}
