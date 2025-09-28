import {
	IonContent,
	IonRow,
	IonCard,
	IonCardHeader,
	IonCardTitle,
	IonGrid,
	IonCol,
	IonCardContent,
	IonButton,
} from '@ionic/angular/standalone';
import { IonicSlides } from '@ionic/angular';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { Producto } from 'src/app/models/Producto';
import { ProductosService } from 'src/app/services/productos-service';
import { ETipoProducto } from 'src/app/enums/ETipoProducto';
import { ESectorPreparacion } from 'src/app/enums/ESectorPreparacion';
import { Comanda } from 'src/app/models/comanda';
import { Pedido } from 'src/app/models/pedido';
import { ReservaService } from 'src/app/services/reserva-service';
import { PedidosService } from 'src/app/services/pedidos-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { NgToastService } from 'ng-angular-popup';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { Notificacion } from 'src/app/models/notificacion';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';

interface Categoria {
	id: string; // usado como id en template / value del segment-button
	label: string; // texto visible
	productos: Producto[];
}

@Component({
	selector: 'app-pedido-cliente',
	templateUrl: './pedido-cliente.component.html',
	styleUrls: ['./pedido-cliente.component.scss'],
	standalone: true,
	imports: [IonContent, IonRow, IonCard, IonCardHeader, IonCardTitle, IonGrid, IonCol, IonCardContent, IonButton, DecimalPipe],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PedidoClienteComponent implements OnInit {
	mesaId!: any;
	protected cantidades: {
		[productoId: string]: { producto: Producto; cantidad: number };
	} = {};

	categorias: Categoria[] = [
		{ id: 'comidas', label: 'Comidas', productos: [] },
		{ id: 'bebidas', label: 'Bebidas', productos: [] },
		{ id: 'postres', label: 'Postres', productos: [] },
	];
	swiperModules = [IonicSlides];
	productos: Producto[] = [];
	constructor(
		private route: ActivatedRoute,
		private productosService: ProductosService,
		private reservaService: ReservaService,
		private pedidosService: PedidosService,
		private spinner: SpinnerService,
		private toast: NgToastService,
		private router: Router,
		private notificacionesService: NotificacionesService
	) {}
	async ngOnInit() {
		this.route.paramMap.subscribe(params => {
			this.mesaId = params.get('mesaId');
		});

		this.productos = await this.productosService.obtenerTodosProductos();
		this.categorias = [
			{ id: 'comidas', label: 'Comidas', productos: this.comidas },
			{ id: 'bebidas', label: 'Bebidas', productos: this.bebidas },
			{ id: 'postres', label: 'Postres', productos: this.postres },
		];
	}

	agregar(item: Producto) {
		if (this.cantidades[item.id!]) {
			this.cantidades[item.id!].cantidad++;
		} else {
			this.cantidades[item.id!] = { producto: item, cantidad: 1 };
		}
	}

	quitar(item: Producto) {
		if (this.cantidades[item.id!]) {
			this.cantidades[item.id!].cantidad--;
			if (this.cantidades[item.id!].cantidad <= 0) {
				delete this.cantidades[item.id!];
			}
		}
	}

	get importeTotal() {
		return Object.values(this.cantidades).reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0);
	}

	get cantidadTotal() {
		return Object.values(this.cantidades).reduce((acc, item) => acc + item.cantidad, 0);
	}

	get tiempoTotal() {
		return Object.values(this.cantidades).reduce((max, item) => Math.max(max, item.producto.tiempoElaboracion), 0);
	}
	get comidas() {
		return this.productos.filter(p => p.tipoProducto === ETipoProducto.Plato);
	}

	get bebidas() {
		return this.productos.filter(p => p.tipoProducto === ETipoProducto.Bebida);
	}

	get postres() {
		return this.productos.filter(p => p.tipoProducto === ETipoProducto.Postre);
	}

	async confirmarPedido() {
		try {
			this.spinner.show();
			const comandasMap: { [sector: number]: Comanda } = {};

			Object.values(this.cantidades).forEach(item => {
				const sector = this.determinarSector(item.producto);

				if (!comandasMap[sector]) {
					comandasMap[sector] = {
						id: '',
						sectorPreparacion: sector,
						productos: [],
						pedidoId: '',
					};
				}

				comandasMap[sector].productos.push({
					comandaId: '',
					productoId: item.producto.id!,
					cantidad: item.cantidad,
				});
			});
			const reserva = await this.reservaService.obtenerReservaPorMesaId(this.mesaId);

			const pedido: Pedido = {
				comandas: Object.values(comandasMap),
				monto: this.importeTotal,
				tiempoElaboracion: this.tiempoTotal,
				reserva,
				reservaId: reserva.id,
				estado: EEstadoPedido.Pendiente,
			};

			const pedidoId = await this.pedidosService.crearPedido(pedido);
			const noti: Notificacion = {
				titulo: `Nuevo pedido pendiente de aprobación`,
				contenido: `Se creó un pedido para la mesa ${reserva.mesa.numeroMesa}`,
			};
			this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Mozo);
			this.toast.success('¡Pedido creado con éxito!');
			this.router.navigate(['/home/ingreso-cliente']);
		} catch (err: any) {
			this.toast.danger(`Error al crear pedido: ${err.message}`);
		} finally {
			this.spinner.hide();
		}
	}

	determinarSector(producto: Producto): ESectorPreparacion {
		return producto.tipoProducto === ETipoProducto.Bebida ? ESectorPreparacion.Barra : ESectorPreparacion.Cocina;
	}
}
