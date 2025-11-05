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
	IonSegment,
	IonSegmentButton,
	IonLabel,
} from '@ionic/angular/standalone';
import { IonicSlides } from '@ionic/angular';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
import { EEstadoComanda } from 'src/app/enums/EEstadoComanda';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { AuthService } from 'src/app/services/auth-service';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { PedidoDelivery } from 'src/app/models/pedido-delivery';
import { PedidoDeliveryCompleto } from 'src/app/models/pedido-delivery-completo';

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
	imports: [
		IonLabel,
		IonSegmentButton,
		IonSegment,
		IonContent,
		IonRow,
		IonCard,
		IonCardHeader,
		IonCardTitle,
		IonGrid,
		IonCol,
		IonCardContent,
		IonButton,
		DecimalPipe,
		FormsModule,
	],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PedidoClienteComponent implements OnInit, ViewWillEnter {
	mesaId!: any;
	protected cantidades: {
		[productoId: string]: { producto: Producto; cantidad: number };
	} = {};

	protected cantidadesOriginales: {
		[productoId: string]: { producto: Producto; cantidad: number };
	} = {};

	// Variable para controlar qué segmento está activo
	protected segmentoActivo: string = 'comidas';

	categorias: Categoria[] = [
		{ id: 'comidas', label: 'Comidas', productos: [] },
		{ id: 'bebidas', label: 'Bebidas', productos: [] },
		{ id: 'postres', label: 'Postres', productos: [] },
	];
	swiperModules = [IonicSlides];
	productos: Producto[] = [];
	pedidoExistente: Pedido | undefined;
	direccion: string = '';
	constructor(
		private route: ActivatedRoute,
		private productosService: ProductosService,
		private reservaService: ReservaService,
		private pedidosService: PedidosService,
		private spinner: SpinnerService,
		private toast: NgToastService,
		private router: Router,
		private notificacionesService: NotificacionesService,
		private authService: AuthService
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
		if (this.mesaId != '-') {
			this.pedidoExistente = await this.pedidosService.obtenerPedidoRechazadoPorMesaId(this.mesaId);
		} else {
			this.mesaId = undefined;
			const navigation = this.router.currentNavigation();
			this.direccion = navigation?.extras?.state?.['direccionSeleccionada'] ?? history.state['direccionSeleccionada'];
			let pedidoDelivery = await this.pedidosService.obtenerPedidoDeliveryActivoDeClienteLogueado();
			if (pedidoDelivery) this.pedidoExistente = this.mapPedidoDeliveryCompletoToPedido(pedidoDelivery);
		}

		this.completarCantidadesSiCorresponde();
	}

	private mapPedidoDeliveryCompletoToPedido(p: PedidoDeliveryCompleto): Pedido {
		return {
			id: p.id,
			comandas: p.comandas,
			tiempoElaboracion: 0, // no existe en el tipo delivery, lo inicializamos en 0
			monto: p.monto,
			estado: p.estado,
			created_at: p.created_at,
			descuento: p.descuento,
			propina: p.propina,
			reservaId: undefined,
			reserva: undefined as any, // si tu tipo no acepta null, lo dejamos como any
		};
	}

	async cargarPedidoExistente() {
		this.pedidoExistente = await this.pedidosService.obtenerPedidoRechazadoPorMesaId(this.mesaId);
		this.completarCantidadesSiCorresponde();
	}

	async ionViewWillEnter() {
		// Recargar pedido existente por si cambió (ej: se agregó propina)
		await this.cargarPedidoExistente();
	}

	// Métodos helper para vibración más fuerte
	private async vibracionFuerte() {
		try {
			await Haptics.notification({ type: NotificationType.Error });
			setTimeout(async () => {
				try {
					await Haptics.impact({ style: ImpactStyle.Heavy });
				} catch (error) {
					console.log('Second vibration failed:', error);
				}
			}, 200);
		} catch (hapticError) {
			console.log('Vibration not available:', hapticError);
		}
	}

	completarCantidadesSiCorresponde() {
		if (!this.pedidoExistente) return;

		this.pedidoExistente.comandas.forEach(comanda => {
			comanda.productos.forEach(p => {
				const producto = this.productos.find(prod => prod.id === p.producto!.id);
				if (producto) {
					this.cantidades[producto.id!] = {
						producto,
						cantidad: p.cantidad,
					};
				}
			});
		});
		this.cantidadesOriginales = JSON.parse(JSON.stringify(this.cantidades));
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

	get importeTotalConPropina() {
		const importeBase = this.importeTotal;

		// Si hay un pedido existente con propina, calcular el total incluyendo propina
		if (this.pedidoExistente && this.pedidoExistente.propina) {
			const montoConDescuento = importeBase - importeBase * ((this.pedidoExistente.descuento ?? 0) / 100);
			const montoPropina = montoConDescuento * (this.pedidoExistente.propina / 100);
			return montoConDescuento + montoPropina;
		}

		// Si no hay pedido existente o no tiene propina, devolver solo el importe base
		return importeBase;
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

	// Método para manejar el cambio de segmento
	onSegmentChange(event: any) {
		this.segmentoActivo = event.detail.value;
	}

	// Método para obtener productos de la categoría activa
	get productosActivos() {
		switch (this.segmentoActivo) {
			case 'comidas':
				return this.comidas;
			case 'bebidas':
				return this.bebidas;
			case 'postres':
				return this.postres;
			default:
				return [];
		}
	}

	async confirmarPedido() {
		try {
			if (Object.keys(this.cantidades).length == 0) {
				this.toast.danger('Debes seleccionar por lo menos un producto!');
				await this.vibracionFuerte();
			} else if (this.pedidoExistente && this.sonIgualesCantidades(this.cantidades, this.cantidadesOriginales)) {
				this.toast.danger('Tu pedido estaba rechazado, debes modificar algo. ');
				await this.vibracionFuerte();
			} else {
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
							estado: EEstadoComanda.Pendiente,
						};
					}

					comandasMap[sector].productos.push({
						comandaId: '',
						productoId: item.producto.id!,
						cantidad: item.cantidad,
					});
				});

				if (this.pedidoExistente) await this.pedidosService.eliminarPedido(this.pedidoExistente.id);

				const reserva = this.mesaId ? await this.reservaService.obtenerReservaPorMesaId(this.mesaId) : null;

				const pedido: Pedido = {
					comandas: Object.values(comandasMap),
					monto: this.importeTotal,
					tiempoElaboracion: this.tiempoTotal,
					reserva: reserva,
					reservaId: reserva?.id,
					estado: EEstadoPedido.Pendiente,
				};
				const pedidoId = await this.pedidosService.crearPedido(pedido);
				this.toast.success('¡Pedido creado con éxito!');
				const titulo = 'Pedido pendiente';
				const contenido = this.mesaId
					? `El pedido de la mesa ${reserva.mesa.numeroMesa} está pendiente de revisión`
					: 'Hay un nuevo pedido de delivery pendiente de revisión';
				const noti = this.notificacionesService.construirNotificacion(titulo, contenido);
				if (this.mesaId) {
					await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Mozo);
					this.router.navigate([`/home/mesa-cliente/${this.mesaId}`]);
				} else {
					const user = await this.authService.getUsuarioActual();
					const pedidoDelivery: PedidoDelivery = {
						id: pedidoId,
						clienteId: user.data.user?.id!,
						direccionEntrega: this.direccion,
					};

					await this.pedidosService.crearPedidoDelivery(pedidoDelivery);
					await this.notificacionesService.sendPushNotificationPorRoles(noti, [ERolUsuario.Duenio, ERolUsuario.Supervisor]);
					this.router.navigate([`/home/delivery-cliente`]);
				}
			}
		} catch (err: any) {
			this.toast.danger(`Error al crear pedido: ${err.message}`);
			await this.vibracionFuerte();
		} finally {
			this.spinner.hide();
		}
	}

	sonIgualesCantidades(a: typeof this.cantidades, b: typeof this.cantidades): boolean {
		const aKeys = Object.keys(a);
		const bKeys = Object.keys(b);
		if (aKeys.length !== bKeys.length) return false;
		return aKeys.every(key => a[key].cantidad === b[key]?.cantidad);
	}

	determinarSector(producto: Producto): ESectorPreparacion {
		return producto.tipoProducto === ETipoProducto.Bebida ? ESectorPreparacion.Barra : ESectorPreparacion.Cocina;
	}
}
