import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase-service';
import { ERolUsuario } from '../enums/ERolUsuario';
import { RolPerfilService } from './rol-perfil-service';
import { ClienteCompleto } from '../models/cliente-completo';
import { TABLA_USUARIOS } from '../constantes';
import { SELECT_CLIENTE_COMPLETO } from '../constantes';
import { Usuario } from '../models/usuario';
import { environment } from 'src/environments/environment';

@Injectable({
	providedIn: 'root',
})
export class AuthService {
	constructor(private supabaseService: SupabaseService, private rolPerfilService: RolPerfilService) {}

	async login(email: string, password: string): Promise<{ data: any; error: any }> {
		return await this.supabaseService.login(email, password);
	}

	async register(formData: any, rol: ERolUsuario) {
		return await this.supabaseService.registrarse(formData.email, formData.password, rol);
	}

	async cerrarSesion() {
		await this.supabaseService.logout();
		// Limpiar caché de rol y perfil al cerrar sesión
		this.rolPerfilService.limpiarCache();
	}

	async getUsuarioActual() {
		return await this.supabaseService.obtenerUsuarioLogueado();
	}

	async getEstadoSesionActiva() {
		return await this.supabaseService.estadoSesionActiva();
	}

	async obtenerClienteCompletoPorId(id: string): Promise<ClienteCompleto | null> {
		try {
			const data = await this.supabaseService.obtenerPorClave('id', id, SELECT_CLIENTE_COMPLETO, TABLA_USUARIOS);

			if (data && data.length > 0) {
				return this.mapToClienteCompleto(data[0]);
			}

			return null;
		} catch (error) {
			console.error('Error al obtener cliente completo:', error);
			throw error;
		}
	}

	private mapToClienteCompleto(u: any): ClienteCompleto {
		return {
			id: u.id,
			apellidos: u.apellidos,
			nombres: u.nombres,
			rol: u.rol,
			foto: u.foto,
			email: u.clientes?.email,
			numeroDocumento: u.clientes?.numeroDocumento,
			estadoAprobacion: u.clientes?.estadoAprobacion,
		};
	}

	async obtenerUsuarioPorId(clienteId: any) {
		const data = await this.supabaseService.obtenerPorId(TABLA_USUARIOS, '*', clienteId);

		return data.length > 0 ? (data[0] as Usuario) : undefined;
	}

	async loginWithGoogle() {
		const redirectUrl = `${environment.baseUrl}google-sign-in`;
		const result = await this.supabaseService.signInWithGoogle(redirectUrl);
		return result;
	}
}
