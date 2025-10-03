import { Injectable } from '@angular/core';
import { AuthService } from './auth-service';
import { SupabaseService } from './supabase-service';
import { ERolUsuario } from '../enums/ERolUsuario';
import { Usuario } from '../models/usuario';
import { Photo } from '@capacitor/camera';
import { PhotoService } from './photo-service';
import { TABLA_CLIENTES, TABLA_USUARIOS } from '../constantes';
import { Cliente } from '../models/cliente';
import { ClienteCompleto } from '../models/cliente-completo';
import { SELECT_CLIENTE_COMPLETO } from '../constantes';
import { EEstadoAprobacion } from '../enums/EEstadoAprobacion';

@Injectable({
	providedIn: 'root',
})
export class ClientesService {
	constructor(private auth: AuthService, private supabaseService: SupabaseService, private photoService: PhotoService) {}

	async crearClienteRegistrado(formData: any, photo: Photo) {
		const { data, error } = await this.auth.register(formData, ERolUsuario.ClienteRegistrado);
		const userId = data.user?.id!;
		try {
			if (error) throw new Error(`Se produjo un error al registrar el usuario: ${error}`);

			const date = new Date();

			const fotoFile = await this.photoService.photoToFile(
				photo!,
				`clienteRegistrado_${formData.apellidos}_${formData.nombre}_${date.getTime()}`
			);

			const foto = await this.supabaseService.guardarImagenSinIdentificador(fotoFile);

			const usuario: Usuario = {
				id: userId,
				apellidos: formData.apellidos,
				nombres: formData.nombres,
				rol: ERolUsuario.ClienteRegistrado,
				foto: foto,
			};

			const usuarioResult = await this.supabaseService.insertar(usuario, TABLA_USUARIOS);

			if (!usuarioResult || usuarioResult.error || !usuarioResult.id) {
				throw new Error('Error al insertar usuario en tabla Usuarios');
			}

			const cliente: Cliente = {
				email: formData.email,
				estadoAprobacion: EEstadoAprobacion.Pendiente,
				id: userId,
				numeroDocumento: formData.numeroDocumento,
				created_at: undefined,
			};

			const clienteResult = await this.supabaseService.insertar(cliente, TABLA_CLIENTES);

			if (!clienteResult || clienteResult.error || !clienteResult.id) {
				throw new Error('Error al insertar empleado en tabla Clientes');
			}

			return data.user;
		} catch (err: any) {
			if (userId) {
				try {
					await this.supabaseService.eliminarPorId(TABLA_CLIENTES, userId);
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

	async crearClienteAnonimo(nombre: string, foto: Photo) {
		let userId: string | undefined;
		try {
			// Alta anónima en Auth
			const { data, error } = await this.supabaseService.registroAnonimoEnAuth();
			userId = data.user?.id;
			if (error || !userId) {
				throw new Error(`Error al crear usuario anónimo: ${error}`);
			}

			// Procesar foto
			const date = new Date();
			const fotoFile = await this.photoService.photoToFile(foto, `clienteAnonimo_${nombre}_${date.getTime()}`);
			const fotoUrl = await this.supabaseService.guardarImagenSinIdentificador(fotoFile);

			// Alta en TABLA_USUARIOS
			const usuario: Usuario = {
				id: userId,
				apellidos: '', // No hay apellidos para anónimo
				nombres: nombre,
				rol: ERolUsuario.ClienteAnonimo,
				foto: fotoUrl,
			};
			const usuarioResult = await this.supabaseService.insertar(usuario, TABLA_USUARIOS);
			if (!usuarioResult || usuarioResult.error || !usuarioResult.id) {
				throw new Error('Error al insertar usuario en tabla Usuarios');
			}

			return data.user;
		} catch (err: any) {
			// Rollback si falla algo
			if (userId) {
				try {
					await this.supabaseService.eliminarPorId(TABLA_USUARIOS, userId);
				} catch {}
				try {
					await this.supabaseService.eliminarUsuarioAuth(userId);
				} catch {}
			}
			throw new Error(`Alta cliente anónimo fallida: ${err.message}`);
		}
	}

	async obtenerTodosLosClientesRegistrados(): Promise<ClienteCompleto[]> {
		const data = await this.supabaseService.obtenerConFiltro(
			TABLA_USUARIOS,
			SELECT_CLIENTE_COMPLETO,
			'rol',
			ERolUsuario.ClienteRegistrado
		);

		return data?.map(u => this.mapToClienteCompleto(u)) ?? [];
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

	async cambiarEstadoCliente(id: number | string, estado: EEstadoAprobacion) {
		return await this.supabaseService.actualizarPorId(TABLA_CLIENTES, id, {
			estadoAprobacion: estado,
		});
	}

	async obtenerClientePorId(clienteId: any) {
		const data = await this.supabaseService.obtenerPorId(TABLA_CLIENTES, '*', clienteId);

		return data.length > 0 ? (data[0] as Cliente) : undefined;
	}
}
