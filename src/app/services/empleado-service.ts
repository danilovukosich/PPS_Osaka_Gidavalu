import { Injectable } from "@angular/core";
import { SupabaseService } from "./supabase-service";
import { TABLA_EMPLEADOS } from "../constantes";
import { TABLA_USUARIOS } from "../constantes";
import { EmpleadoCompleto } from "../Models/empleado-completo";
import { Empleado } from "../Models/empleado";
import { Usuario } from "../Models/usuario";

@Injectable({
	providedIn: "root",
})
export class EmpleadoService {
	constructor(private supabaseService: SupabaseService) {}

	async obtenerTodosLosEmpleados() {
		return await this.supabaseService.obtenerTodosConOrden(
			TABLA_EMPLEADOS,
			"*",
			"created_at",
			{ ascending: true }
		);
	}

	async obtenerEmpleadoPorId(id: number) {
		return await this.supabaseService.obtenerPorId(
			TABLA_EMPLEADOS,
			"*",
			id
		);
	}

	// toma por parametro un objeto empleado completo lo descompone en empleado y usuario
	// y los inserta en sus respectivas tablas
	async altaEmpleado(empleadoCompleto: EmpleadoCompleto) {
		const registro = await this.supabaseService.registrarse(
			empleadoCompleto.email,
			"123456",
			"empleado"
		);
		if (
			!registro ||
			!registro.data ||
			!registro.data.user ||
			!registro.data.user.id
		) {
			throw new Error("Error al registrar usuario en Auth");
		}
		const userId = registro.data.user.id;

		const usuario: Usuario = {
			id: userId,
			apellidos: empleadoCompleto.apellidos,
			nombres: empleadoCompleto.nombres,
			rol: empleadoCompleto.rol,
			// foto: empleadoCompleto.foto,
		};

		const usuarioResult = await this.supabaseService.insertar(
			usuario,
			TABLA_USUARIOS
		);
		if (!usuarioResult || usuarioResult.error || !usuarioResult.id) {
			throw new Error("Error al insertar usuario");
		}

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
		if (!empleadoResult || empleadoResult.error) {
			// await this.supabaseService.eliminarPorId(
			// 	TABLA_USUARIOS,
			// 	usuarioResult.id
			// );
			throw new Error("Error al insertar empleado, usuario eliminado");
		}

		return { empleado: empleadoResult, usuario: usuarioResult };
	}
}
