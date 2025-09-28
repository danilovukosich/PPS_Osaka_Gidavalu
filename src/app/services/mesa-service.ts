import { Injectable } from "@angular/core";
import { SupabaseService } from "./supabase-service";
import { TABLA_MESAS } from "../constantes";
import { NgToastService } from "ng-angular-popup";
import { PhotoService } from "./photo-service";
import { Mesa } from "../models/mesa";

@Injectable({
	providedIn: "root",
})
export class MesaService {
	constructor(
		private supabaseService: SupabaseService,
		private toast: NgToastService,
		private photoService: PhotoService
	) {}

	async crearMesa(mesaValue: any, imageSelected: any) {
		const { nroMesa, cantComensales, tipoMesa } = mesaValue;

		const date = new Date();

		const fotoFile = await this.photoService.photoToFile(
			imageSelected!,
			`mesa_${nroMesa}_${date.getTime()}`
		);
		const foto = await this.supabaseService.guardarImagenSinIdentificador(
			fotoFile
		);

		const mesa: Mesa = {
			numeroMesa: nroMesa,
			cantidadComensales: cantComensales,
			tipoMesa: tipoMesa,
			foto: foto,
		};

		const data = await this.supabaseService.insertar(mesa, TABLA_MESAS);
	}
    
	async obtenerTodasLasMesas() {
		return await this.supabaseService.obtenerTodosConOrden(
			TABLA_MESAS,
			"*",
			"created_at",
			{ ascending: true }
		);
	}

    async obtenerMesasDisponibles() {
        return await this.supabaseService.obtenerMesasDisponibles()
    }

    async obtenerMesa(clave: string, valor: string, query:string, tabla:string) {
        return await this.supabaseService.obtenerPorClave(clave, valor, query,tabla);
    }
}
