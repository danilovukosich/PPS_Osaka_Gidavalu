import { Injectable } from "@angular/core";
import { SupabaseService } from "./supabase-service";
import { TABLA_USUARIOS } from "../constantes";

@Injectable({
	providedIn: "root",
})
export class UsuarioService {
	constructor(private supabaseService: SupabaseService) {}

	async obtenerTodosLosUsuarios() {
		return await this.supabaseService.obtenerTodosConOrden(
			TABLA_USUARIOS,
			"*",
			"created_at",
			{ ascending: true }
		);
	}
}
