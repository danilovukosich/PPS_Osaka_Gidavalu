import { Injectable } from '@angular/core';
import { ERolUsuario } from '../enums/ERolUsuario';
import { SupabaseService } from './supabase-service';
import { CLAVE_ID, QUERY_TODO, TABLA_EMPLEADOS } from '../constantes';
import { Empleado } from '../models/empleado';

@Injectable({
	providedIn: 'root',
})
export class RolPerfilService {
	// Cache para evitar múltiples llamadas a la base de datos
	private cacheRolUsuario: ERolUsuario | undefined | null = null;
	private cachePerfilEmpleado: number | undefined | null = null;
	private cacheUsuarioId: string | null = null;
	private cacheTimestamp: number = 0;
	private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos en milisegundos

	constructor(private supabaseService: SupabaseService) {}

	// Métodos de gestión de caché
	private isCacheValid(): boolean {
		return this.cacheTimestamp > 0 && Date.now() - this.cacheTimestamp < this.CACHE_DURATION;
	}

	// Limpiar caché manualmente (útil en logout o cambio de usuario)
	public limpiarCache(): void {
		this.cacheRolUsuario = null;
		this.cachePerfilEmpleado = null;
		this.cacheUsuarioId = null;
		this.cacheTimestamp = 0;
	}

	// Verificar si el usuario actual es el mismo que el cacheado
	private async verificarUsuarioActual(): Promise<boolean> {
		if (!this.cacheUsuarioId) return false;

		const usuario = await this.supabaseService.obtenerUsuarioLogueado();
		return usuario.data.user?.id === this.cacheUsuarioId;
	}

	// Método para precargar tanto rol como perfil de una sola vez
	public async precargarDatosUsuario(): Promise<{ rol: ERolUsuario | undefined; perfil: number | undefined }> {
		// Si ya tenemos datos válidos en caché, los devolvemos
		if (this.isCacheValid() && this.cacheRolUsuario !== null && this.cachePerfilEmpleado !== null) {
			return {
				rol: this.cacheRolUsuario,
				perfil: this.cachePerfilEmpleado,
			};
		}

		// Obtener datos frescos una sola vez
		const usuario = await this.supabaseService.obtenerUsuarioLogueado();
		const userId = usuario.data.user?.id;

		if (userId) {
			this.cacheUsuarioId = userId;

			// Obtener rol y perfil en paralelo
			const [rol, perfil] = await Promise.all([
				Promise.resolve(this.parseRolUsuario(usuario.data.user!.user_metadata['displayName'])),
				this.obtenerPerfilEmpleado(userId),
			]);

			this.cacheRolUsuario = rol;
			this.cachePerfilEmpleado = perfil;
			this.cacheTimestamp = Date.now();

			return { rol, perfil };
		}

		return { rol: undefined, perfil: undefined };
	}

	// Verificar si la caché está inicializada
	public isCacheInicializada(): boolean {
		return this.cacheTimestamp > 0 && this.cacheUsuarioId !== null;
	}
	parseRolUsuario(rol: string | number): ERolUsuario | undefined {
		const num = typeof rol === 'string' ? Number(rol) : rol;
		return Object.values(ERolUsuario)
			.filter(v => typeof v === 'number')
			.includes(num)
			? (num as ERolUsuario)
			: undefined;
	}

	async obtenerRolUsuarioLogueado() {
		// Verificar si tenemos datos en caché válidos
		if (this.isCacheValid() && this.cacheRolUsuario !== null) {
			return this.cacheRolUsuario;
		}

		// Si no hay caché válido, obtener datos frescos
		let usuario = await this.supabaseService.obtenerUsuarioLogueado();
		const userId = usuario.data.user?.id;

		if (userId) {
			this.cacheUsuarioId = userId;
			this.cacheRolUsuario = this.parseRolUsuario(usuario.data.user!.user_metadata['displayName']);
			this.cacheTimestamp = Date.now();
			return this.cacheRolUsuario;
		}

		return undefined;
	}
	async obtenerPerfilEmpleadoLogueado() {
		// Verificar si tenemos datos en caché válidos
		if (this.isCacheValid() && this.cachePerfilEmpleado !== null) {
			return this.cachePerfilEmpleado;
		}

		// Si no hay caché válido, obtener datos frescos
		let usuario = await this.supabaseService.obtenerUsuarioLogueado();
		const userId = usuario.data.user?.id;

		if (userId) {
			this.cacheUsuarioId = userId;
			this.cachePerfilEmpleado = await this.obtenerPerfilEmpleado(userId);
			this.cacheTimestamp = Date.now();
			return this.cachePerfilEmpleado;
		}

		return undefined;
	}

	async obtenerPerfilEmpleado(empleadoId: string) {
		let empleado = await this.supabaseService.obtenerColeccionPorClave<Empleado>(CLAVE_ID, empleadoId, QUERY_TODO, TABLA_EMPLEADOS);
		if (empleado.length > 0) {
			let objEmpleado = empleado[0] as Empleado;
			return objEmpleado.perfilEmpleado;
		} else return undefined;
	}

	esCliente(userRol: any) {
		return userRol == ERolUsuario.ClienteAnonimo || userRol == ERolUsuario.ClienteRegistrado;
	}
}
