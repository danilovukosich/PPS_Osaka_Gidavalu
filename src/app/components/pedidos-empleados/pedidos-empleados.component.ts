import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';
import { Pedido } from 'src/app/models/pedido';
import { PedidosService } from 'src/app/services/pedidos-service';
import { RolPerfilService } from 'src/app/services/rol-perfil-service';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonCardSubtitle } from '@ionic/angular/standalone';
import { DatePipe, DecimalPipe } from '@angular/common';
import { EEstadoComanda } from 'src/app/enums/EEstadoComanda';
import { Comanda } from 'src/app/models/comanda';
import { ESectorPreparacion } from 'src/app/enums/ESectorPreparacion';
import { SupabaseService } from 'src/app/services/supabase-service';
import { TABLA_PEDIDOS } from 'src/app/constantes';

@Component({
	selector: 'app-pedidos-empleados',
	templateUrl: './pedidos-empleados.component.html',
	styleUrls: ['./pedidos-empleados.component.scss'],
	imports: [IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonCardSubtitle, DatePipe],
})
export class PedidosEmpleadosComponent implements OnInit {
	pedidos: Pedido[] = [];
	perfilEmpleado?: EPerfilEmpleado = undefined;
	EEstadoComanda = EEstadoComanda;

	constructor(
		private pedidoService: PedidosService,
		private rolPerfilService: RolPerfilService,
		private supabaseService: SupabaseService
	) {}

	async ngOnInit() {
		this.pedidos = await this.pedidoService.obtenerPedidosPorEstados([EEstadoPedido.Confirmado, EEstadoPedido.EnPreparacion]);
		this.supabaseService.subscribeToChanges(async (change: any) => {
			this.pedidos = await this.pedidoService.obtenerPedidosPorEstados([EEstadoPedido.Confirmado, EEstadoPedido.EnPreparacion]);
		}, TABLA_PEDIDOS);
		this.perfilEmpleado = await this.rolPerfilService.obtenerPerfilEmpleadoLogueado();
	}

	comandaEsDeEmpleado(comanda: Comanda) {
		if (this.perfilEmpleado == EPerfilEmpleado.Bartender) return comanda.sectorPreparacion == ESectorPreparacion.Barra;
		else return comanda.sectorPreparacion == ESectorPreparacion.Cocina;
	}
	async marcarPreparada(comanda: Comanda) {
		return await this.cambiarEstadoComanda(comanda, EEstadoComanda.ParaRetirar);
	}
	async marcarEnPreparacion(comanda: Comanda) {
		return await this.cambiarEstadoComanda(comanda, EEstadoComanda.EnPreparacion);
	}

	async cambiarEstadoComanda(comanda: Comanda, estado: EEstadoComanda) {}
}
