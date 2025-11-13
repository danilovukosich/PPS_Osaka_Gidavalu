import { EPerfilEmpleado } from './../../enums/EPerfilEmpleado';
import { IonButtons, IonTitle, IonCard, IonCardHeader, IonCardContent } from '@ionic/angular/standalone';
import { IonModal, IonHeader, IonToolbar } from '@ionic/angular/standalone';
import { EEstadoReserva } from './../../enums/EEstadoReserva';
import { IonContent, IonButton, IonFab } from '@ionic/angular/standalone';
import { Component, OnInit, ViewChild } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { MesaService } from 'src/app/services/mesa-service';
import { CLAVE_ID, SELECT_MESA, TABLA_MENSAJES, TABLA_MESAS, TABLA_PEDIDOS } from 'src/app/constantes';
import { ReservaService } from 'src/app/services/reserva-service';
import { Mensaje } from 'src/app/models/mensaje';
import { SpinnerService } from 'src/app/services/spinner-service';
import { ChatService } from 'src/app/services/chat-service';
import { AuthService } from 'src/app/services/auth-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { NgToastComponent, NgToastService } from 'ng-angular-popup';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Reserva } from 'src/app/models/reserva';
import { HorarioReservaPipe } from 'src/app/pipes/horario-reserva-pipe';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { Notificacion } from 'src/app/models/notificacion';
import { EEstadoPedido } from 'src/app/enums/EEstadoPedido';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { Pedido } from 'src/app/models/pedido';
import { PedidosService } from 'src/app/services/pedidos-service';
import { RolPerfilService } from 'src/app/services/rol-perfil-service';
import { QrService } from 'src/app/services/qr-service';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { EmailService } from 'src/app/services/email-service';

@Component({
	selector: 'app-mesa-cliente',
	templateUrl: './mesa-cliente.component.html',
	styleUrls: ['./mesa-cliente.component.scss'],
	standalone: true,
	imports: [
		IonCardContent,
		IonCardHeader,
		IonCard,
		IonFab,
		IonButton,
		IonContent,
		NgToastComponent,
		CommonModule,
		FormsModule,
		IonModal,
		IonHeader,
		IonToolbar,
		IonButtons,
		IonTitle,
		HorarioReservaPipe,
	],
})
export class MesaClienteComponent implements OnInit, ViewWillEnter {
	mesaId!: any;
	mesa!: any;
	pedidoCliente: Pedido | undefined;
	EEstadoPedido = EEstadoPedido;
	ERolUsuario = ERolUsuario;
	rolUsuario: ERolUsuario | null | undefined = null;

	EEstadoReserva = EEstadoReserva;
	EPerfilEmpleado = EPerfilEmpleado;
	reserva!: Reserva;

	//Chat
	@ViewChild(IonModal) modalChat!: IonModal;
	modalChatAbierto = false;

	mensajes: Mensaje[] = [];
	mensaje!: string;
	userId!: string;
    userEmail!:string;

	constructor(
		private route: ActivatedRoute,
		private mesaService: MesaService,
		private reservaService: ReservaService,
		private spinnerService: SpinnerService,
		private chatService: ChatService,
		private authService: AuthService,
		private toast: NgToastService,
		private supabaseService: SupabaseService,
		private notificacionesService: NotificacionesService,
		private pedidoService: PedidosService,
		private router: Router,
		private rolPerfilService: RolPerfilService,
		private qrService: QrService,
        private emailService: EmailService
	) {
		this.route.paramMap.subscribe(params => {
			this.mesaId = params.get('mesaId');
			console.log('ID Mesa:', this.mesaId);
		});
	}

	async ngOnInit() {
		this.mesa = await this.mesaService.obtenerMesa(CLAVE_ID, this.mesaId, SELECT_MESA, TABLA_MESAS);
		await this.cargarPedidoCliente();
		this.reserva = await this.reservaService.obtenerReservaPorMesaId(this.mesaId);

		// Obtener rol del usuario
		this.rolUsuario = await this.rolPerfilService.obtenerRolUsuarioLogueado();

		await this.authService
			.getUsuarioActual()
			.then(({ data: { user } }) => {
				if (user) {
					this.userId = user.id;
					this.userRol = user.user_metadata['displayName'];
                    this.userEmail = user.email ?? 'nomail@yopmail.com';
					console.log(this.userId, user.email);
				}
			})
			.catch(error => console.error(error));

		this.supabaseService.subscribeToChanges(async change => {
			this.pedidoCliente = await this.pedidoService.obtenerPedidoDeMesa(this.mesaId);
			this.verificarPedidoFinalizado();
		}, TABLA_PEDIDOS);
	}
	verificarPedidoFinalizado() {
		if (this.pedidoCliente == undefined || this.pedidoCliente.estado == EEstadoPedido.Finalizado)
			this.router.navigate(['/home/welcome']);
	}

	async cargarPedidoCliente() {
		this.pedidoCliente = await this.pedidoService.obtenerPedidoDeMesa(this.mesaId);
	}

	async ionViewWillEnter() {
		// Recargar el pedido cada vez que el usuario entra a esta vista
		// Esto asegura que los datos estén actualizados después de agregar propina
		await this.cargarPedidoCliente();
	}

	esClienteRegistrado(): boolean {
		return this.rolUsuario === ERolUsuario.ClienteRegistrado;
	}

	hacerModificarPedido() {
		this.router.navigate([`/home/pedido-cliente/${this.mesaId}`]);
	}

	puedeCrearModificarPedido() {
		return this.pedidoCliente == undefined;
	}

	pedidoExiste() {
		return this.pedidoCliente != undefined;
	}

	async onPagarPedido(pedido: Pedido) {
		try {
			this.spinnerService.show();
			pedido.estado == EEstadoPedido.PagoPendienteAprobacion;
			this.pedidoCliente!.estado = EEstadoPedido.PagoPendienteAprobacion;
			await this.pedidoService.actualizarEstadoPedido(pedido.id!, EEstadoPedido.PagoPendienteAprobacion);

			const user = await this.authService.obtenerUsuarioPorId(this.pedidoCliente!.reserva.clienteId);
			const titulo = `El cliente ${user?.nombres} efectuó el pago`;
			const contenido = `Está pendiente de tu aprobación`;
			const noti = this.notificacionesService.construirNotificacion(titulo, contenido);
			await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Mozo);
		} catch (error) {
		} finally {
			this.spinnerService.hide();
		}
	}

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

	reservaActiva: any = false;
	userRol: any;

	async onAgregarPropina(pedido: Pedido) {
		const rawValue = await this.qrService.scanQrRawValue();
		if (rawValue == null) {
			return;
		}
		const qrData = JSON.parse(rawValue);

		try {
			if (qrData.type == 'qr-propinas') {
				this.router.navigate([`/home/propinas/${pedido.id}`], {
					queryParams: { mesaId: this.mesaId },
				});
			} else {
				this.toast.info('Este QR no es valido');
			}
		} catch (err: any) {
			this.toast.danger(`Error ${err.message}! Valor del QR: ', ${qrData ?? 'nada'}`);
		}
	}

	async onPedirCuenta(pedido: Pedido) {
		try {
			this.spinnerService.show();
			pedido.estado == EEstadoPedido.CuentaSolicitada;
			this.pedidoCliente!.estado = EEstadoPedido.PagoPendienteAprobacion;
			await this.pedidoService.actualizarEstadoPedido(pedido.id!, EEstadoPedido.CuentaSolicitada);
			const user = await this.authService.obtenerUsuarioPorId(this.pedidoCliente!.reserva.clienteId);
			const titulo = `El cliente ${user?.nombres} pidió la cuenta`;
			const contenido = `Se encuentra en la mesa ${this.pedidoCliente?.reserva.mesa?.numeroMesa}`;
			const noti = this.notificacionesService.construirNotificacion(titulo, contenido);
			await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Mozo);
		} catch (error) {
		} finally {
			this.spinnerService.hide();
		}
	}
	async onModificarPedido(pedido: Pedido) {
		this.hacerModificarPedido();
	}

	//-----------------  CHAT  ----------------- //
	async abrirModalChat() {
		try {
			this.spinnerService.show();

			if (this.reserva.id) {
				this.mensajes = await this.chatService.traerMensajes(this.reserva!.id!);
				this.supabaseService.subscribeToChanges((change: any) => {
					this.chatService.traerMensajes(this.reserva!.id!).then(res => {
						this.mensajes = res;
						console.log(res);
					});
				}, TABLA_MENSAJES);
			}

			// this.mesasDisponibles = await this.mesaService.obtenerMesasDisponibles();
			// console.log("Mesas disponibles:", this.mesasDisponibles);
			this.modalChatAbierto = true;
		} catch (err: any) {
			this.toast.danger('No se pudieron obtener los mensajes: ' + err.message);
			console.log(err);
		} finally {
			this.spinnerService.hide();
		}
	}

	async enviarMensaje() {
		console.log('mesaje', this.mensaje ?? 'nada');

		try {
			if (this.mensaje != '' && this.mensaje != ' ' && this.mensaje !== '' && this.mensaje != null && this.mensaje != undefined) {
				const mensaje: Mensaje = {
					mensaje: this.mensaje,
					usuarioId: this.userId,
					reservaId: this.reserva.id,
					rol: ERolUsuario.ClienteRegistrado,
				};
				console.log('mensaje construido', mensaje);

				await this.chatService.mandarMensaje(mensaje);

				const noti: Notificacion = {
					titulo: `Consulta mesa nro. ${this.mesa.numeroMesa}`,
					contenido: this.mensaje,
				};
				await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Mozo);

				this.mensaje = '';
			} else {
				this.toast.warning('Escriba algo antes de enviar un mensaje');
				console.log('mesaje vacio');
			}
		} catch (error) {
			console.log(error);
		}
	}

	async cerrarModalChat() {
		this.modalChat.dismiss(null, 'cancel');
		this.modalChatAbierto = false;
	}

	jugarPorDescuentos() {
		this.router.navigate(['home/selector']);
	}

	verEncuestas() {
		this.router.navigate(['home/resultado-encuestas']);
	}

	irAEncuestas() {
		this.router.navigate(['home/form-encuestas']);
	}

	obtenerMontoFinal() {
		const montoConDescuento = this.pedidoCliente!.monto - this.pedidoCliente!.monto * ((this.pedidoCliente!.descuento ?? 0) / 100);
		const montoPropina = montoConDescuento * ((this.pedidoCliente!.propina ?? 0) / 100);
		return montoConDescuento + montoPropina;
	}
	puedeJugar() {
		const estados = [EEstadoPedido.Confirmado, EEstadoPedido.EnPreparacion, EEstadoPedido.PendienteEntrega, EEstadoPedido.Entregado];
		console.log(estados.includes(this.pedidoCliente!.estado));
		return estados.includes(this.pedidoCliente!.estado);
	}

    // enviarMailPdfTEST(pedido:Pedido)
    // {
    //     this.toast.success('hola pdf');
    //     console.log(this.pedidoCliente);

    //     this.emailService.enviarEmailPersonalizadoConPdf(
    //         this.pedidoCliente!, 
    //         'Osaka',
    //         ['vukosichdanilo@gmail.com'],
    //         '!Llego la factura de tu pedido!',
    //         'Te mandamos tu factura desde Osaka Restaurant.',
    //         `Estimado cliente`,
    //         `Tu factura esta adjunta dentro de este correo para que puedas acceder a esta y corroborar su contenido.`
    //     );
        
    // }
}
