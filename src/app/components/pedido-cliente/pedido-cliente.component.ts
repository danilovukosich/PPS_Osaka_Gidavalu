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
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, AfterViewInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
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
import { register } from 'swiper/element/bundle';
register();
import { Motion } from '@capacitor/motion';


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


    @ViewChild('swiperProductos', { static: false }) swiperProductos!: ElementRef;

    private lastShakeTime = 0;
    private motionListener: any;

    private baselineY: number | null = null;
    private lastTiltTime = 0;
    private tiltDelay = 800; // ms de espera entre movimientos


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
		
		this.pedidoExistente = await this.pedidosService.obtenerPedidoRechazadoPorMesaId(this.mesaId);

		this.completarCantidadesSiCorresponde();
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

				const reserva = await this.reservaService.obtenerReservaPorMesaId(this.mesaId);

				const pedido: Pedido = {
					comandas: Object.values(comandasMap),
					monto: this.importeTotal,
					tiempoElaboracion: this.tiempoTotal,
					reserva: reserva,
					reservaId: reserva.id,
					estado: EEstadoPedido.Pendiente,
				};

				const pedidoId = await this.pedidosService.crearPedido(pedido);

				this.toast.success('¡Pedido creado con éxito!');
				const titulo = 'Pedido pendiente';
				const contenido = `El pedido de la mesa ${reserva.mesa.numeroMesa} está pendiente de revisión`;
				const noti = this.notificacionesService.construirNotificacion(titulo, contenido);
				await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Mozo);
				this.router.navigate([`/home/mesa-cliente/${this.mesaId}`]);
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


    async ngAfterViewInit() {
        // Pide permiso en iOS (Android no lo necesita)
        const deviceMotionEvent = DeviceMotionEvent as any;
        if (deviceMotionEvent?.requestPermission) {
            const permission = await deviceMotionEvent.requestPermission();
            if (permission !== 'granted') return;
        }

        // Suscribirse al sensor de movimiento
        this.motionListener = await Motion.addListener('accel', (event: any) => this.detectarMovimiento(event));

    }

    ultimaAccion = 0;
    zonaMuerta = 20; // inclinaciones leves no hacen nada (grados aproximados)
    zonaMuertaX = 10;
    delayEntreAcciones = 700; // milisegundos
    umbralAgitacion = 18; // detección de agitación fuerte

    detectarMovimiento(event: any) 
    
    {
        const { x, y, z } = event.accelerationIncludingGravity;
        if (x === null || y === null || z === null) return;
        const tiltEnter = 3.5;
        const accX = event.accelerationIncludingGravity?.x || 0;
        const accY = event.accelerationIncludingGravity?.y || 0;
        const accZ = event.accelerationIncludingGravity?.z || 0;

        const ahora = Date.now();
        if (ahora - this.ultimaAccion < this.delayEntreAcciones) return;

        // Calcular inclinación aproximada respecto al eje Y (adelante/atrás)
        let anguloX = (Math.atan2(accX, accZ) * 180) / Math.PI;
        let anguloY = (Math.atan2(accY, accZ) * 180) / Math.PI;
        anguloY = -anguloY;


        if (x > tiltEnter) 
        {
            this.anteriorFoto();
            this.lastTiltTime = ahora;
        } 
        else if (x < -tiltEnter) 
        {
            this.siguienteFoto();
            this.lastTiltTime = ahora;
        }

        // 🔹 Zona muerta para evitar que se active por pequeñas inclinaciones
        if (Math.abs(anguloY) < this.zonaMuerta) return;

        // 🔹 Movimiento hacia adelante → siguiente producto
        if (anguloY > 12) {
            this.siguienteProducto();
            this.ultimaAccion = ahora;
        }

        // 🔹 Movimiento hacia atrás → producto anterior
        if (anguloY < -40) {
            this.anteriorProducto();
            this.ultimaAccion = ahora;
        }

        // 🔹 Detectar agitación fuerte (para volver al inicio)
        const fuerzaTotal = Math.sqrt(accX * accX + accY * accY + accZ * accZ);
        if (fuerzaTotal > this.umbralAgitacion) {
            this.volverAlPrimero();
            this.ultimaAccion = ahora;
        }

    }


    // siguienteFoto() {
    //     const innerSwiper = document.querySelector('swiper-container:not(.swiper-vertical)') as any;
    //     innerSwiper?.swiper?.slideNext();
    // }

    // anteriorFoto() {
    //     const innerSwiper = document.querySelector('swiper-container:not(.swiper-vertical)') as any;
    //     innerSwiper?.swiper?.slidePrev();
    // }

    siguienteFoto() {
        const verticalSwiper = this.swiperProductos?.nativeElement?.swiper;
        if (!verticalSwiper) return;

        const indiceActual = verticalSwiper.activeIndex;
        const swipersHorizontales = document.querySelectorAll('swiper-container:not(.swiper-vertical)');
        const swiperHorizontalActual = swipersHorizontales[indiceActual] as any;

        swiperHorizontalActual?.swiper?.slideNext();
    }

    anteriorFoto() {
        const verticalSwiper = this.swiperProductos?.nativeElement?.swiper;
        if (!verticalSwiper) return;

        const indiceActual = verticalSwiper.activeIndex;
        const swipersHorizontales = document.querySelectorAll('swiper-container:not(.swiper-vertical)');
        const swiperHorizontalActual = swipersHorizontales[indiceActual] as any;

        swiperHorizontalActual?.swiper?.slidePrev();
    }

    siguienteProducto() {
        this.swiperProductos?.nativeElement?.swiper?.slideNext();
    }

    anteriorProducto() {
        this.swiperProductos?.nativeElement?.swiper?.slidePrev();
    }

    volverAlPrimero() {
        this.swiperProductos?.nativeElement?.swiper?.slideTo(0);
    }

    ngOnDestroy() {
        if (this.motionListener) Motion.removeAllListeners();
    }

}
