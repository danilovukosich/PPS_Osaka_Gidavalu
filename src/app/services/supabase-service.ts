import { createClient } from '@supabase/supabase-js'
import { NgToastService } from 'ng-angular-popup';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {

// modificar las opciones de auth para que guarde o no la sesion en localstorage
// ERROR Acquiring an exclusive Navigator LockManager lock
  private supabase = createClient(environment.apiUrl, environment.publicAnonKey,
    {
    auth: {
      detectSessionInUrl: false,
      persistSession: false,
      autoRefreshToken: false,
    },
  },);
  constructor(private toast: NgToastService) { }

  async registrarse(email: any, password: any,rol: string) {
    return await this.supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          displayName: rol,
        }
      }
    })
  }

  async logout() {
    await this.supabase.auth.signOut();
  }

  async login(email: string, password: string) {
    return await this.supabase.auth.signInWithPassword({email: email, password: password});
  }

  async guardarImagen(identificador: string, archivo: File): Promise<string> {
    let nombreImagen = `${identificador}_${archivo.name}`;
    const { data, error } = await this.supabase.storage.from('imagenes')
    .upload(nombreImagen, archivo, {
      cacheControl: '3600',
      upsert: true
    });
    if (error)
      throw new Error(`Error al cargar imagen: ${error.message}`);
    return data?.fullPath!;
  }

  async insertar(objeto: any, tabla: string) {
    let {data, error} = await this.supabase.from(tabla).insert(objeto).select()
    if (error) {
      console.log(error);
      throw new Error(error?.message);
    }
    else
    return data![0];
  }

  async insertarMultiples(objetos: any[], tabla: string) {
    const { error } = await this.supabase.from(tabla).insert(objetos);
    if (error) {
      console.error(error);
      throw new Error(error.message);
    }
  }

  obtenerUsuarioLogueado() {
    return this.supabase.auth.getUser();
  }



}
