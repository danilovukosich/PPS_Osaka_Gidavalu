import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton } from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
import { PedidosService } from 'src/app/services/pedidos-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { TABLA_PEDIDOS } from 'src/app/constantes';
import { Pedido } from 'src/app/models/pedido';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

interface OpcionPropina {
	calificacion: string;
	porcentaje: number;
	emoji: string;
	color: string;
}

@Component({
	selector: 'app-propinas',
	templateUrl: './propinas.component.html',
	styleUrls: ['./propinas.component.scss'],
	imports: [CommonModule, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton],
})
export class PropinasComponent implements OnInit {
	pedidoId: string = '';
	pedido: Pedido | null = null;
	seleccionando: boolean = false;

	opcionesPropina: OpcionPropina[] = [
		{ calificacion: 'Excelente', porcentaje: 20, emoji: '😍', color: 'success' },
		{ calificacion: 'Muy Bueno', porcentaje: 15, emoji: '😊', color: 'primary' },
		{ calificacion: 'Bueno', porcentaje: 10, emoji: '🙂', color: 'secondary' },
		{ calificacion: 'Regular', porcentaje: 5, emoji: '😐', color: 'warning' },
		{ calificacion: 'Malo', porcentaje: 0, emoji: '😞', color: 'danger' },
	];

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private pedidosService: PedidosService,
		private supabaseService: SupabaseService,
		private spinner: SpinnerService,
		private toast: NgToastService
	) {}

	async ngOnInit() {
		this.pedidoId = this.route.snapshot.paramMap.get('pedidoId') || '';

		if (this.pedidoId) {
			await this.cargarPedido();
		}
	}

	async cargarPedido() {
		try {
			this.spinner.show();
			// Usar el servicio de pedidos para obtener pedido por mesa
			const allPedidos = await this.supabaseService.obtenerConFiltro(TABLA_PEDIDOS, '*', 'id', this.pedidoId);

			if (allPedidos && allPedidos.length > 0) {
				this.pedido = allPedidos[0] as Pedido;
			} else {
				throw new Error('Pedido no encontrado');
			}
		} catch (error: any) {
			this.toast.danger(`Error al cargar el pedido: ${error.message}`);
			try {
				await Haptics.impact({ style: ImpactStyle.Medium });
			} catch (hapticError) {
				console.log('Vibration not available:', hapticError);
			}
			// Datos de ejemplo para desarrollo
			this.pedido = {
				id: this.pedidoId,
				monto: 1000,
				descuento: 10,
				propina: 0,
				comandas: [],
				reservaId: '',
				reserva: {} as any,
				tiempoElaboracion: 0,
				estado: 7,
			};
		} finally {
			this.spinner.hide();
		}
	}

	async seleccionarPropina(opcion: OpcionPropina) {
		if (this.seleccionando || !this.pedido) return;

		try {
			this.seleccionando = true;
			this.spinner.show();

			// Guardar el porcentaje de propina en lugar del monto
			await this.supabaseService.actualizarPorId(TABLA_PEDIDOS, this.pedidoId, { propina: opcion.porcentaje });

			this.toast.success(`¡Gracias! Has seleccionado ${opcion.calificacion} (${opcion.porcentaje}%)`);

			// Esperar 2 segundos antes de navegar de vuelta
			setTimeout(() => {
				this.volverAlOrigen();
			}, 2000);
		} catch (error: any) {
			this.toast.danger(`Error al guardar la propina: ${error.message}`);
			try {
				await Haptics.impact({ style: ImpactStyle.Heavy });
			} catch (hapticError) {
				console.log('Vibration not available:', hapticError);
			}
			this.seleccionando = false;
		} finally {
			this.spinner.hide();
		}
	}

	volverAlOrigen() {
		// Navegar de vuelta a mesa-cliente (asumiendo que viene de ahí)
		const mesaId = this.route.snapshot.queryParamMap.get('mesaId');
		if (mesaId) {
			this.router.navigate([`/home/mesa-cliente/${mesaId}`]);
		} else {
			this.router.navigate(['/home']);
		}
	}

	calcularMontoConDescuento(): number {
		if (!this.pedido) return 0;
		return this.pedido.monto - this.pedido.monto * ((this.pedido.descuento ?? 0) / 100);
	}

	calcularMontoPropina(porcentaje: number): number {
		return this.calcularMontoConDescuento() * (porcentaje / 100);
	}
}
