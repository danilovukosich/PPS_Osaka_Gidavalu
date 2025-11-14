import { SupabaseService } from 'src/app/services/supabase-service';
import { PedidoDelivery } from './../models/pedido-delivery';
import { Injectable } from '@angular/core';
import { QrService } from './qr-service';
import { TABLA_PEDIDOS } from '../constantes';
import { NgToastService } from 'ng-angular-popup';

@Injectable({
	providedIn: 'root',
})
export class PropinaService {
	constructor(private qrService: QrService, private supabaseService: SupabaseService, private toast: NgToastService) {}

	async asignarPropinaQr(pedidoDeliveryId: string) {
		let rawValue = await this.qrService.scanQrRawValue();
		if (rawValue == null) {
			return false;
		}
		rawValue = rawValue
			.replace(/\u00A0/g, ' ') // NBSP
			.replace(/\uFEFF/g, '') // BOM
			.trim();

		const qrData = JSON.parse(rawValue);

		if (qrData.type == 'qr-propina') {
			try {
				this.toast.info(qrData.data);
				await this.supabaseService.actualizarPorId(TABLA_PEDIDOS, pedidoDeliveryId, { propina: qrData.data });
				return true;
			} catch (error) {
				return false;
			}
		}

		return false;
	}
}
