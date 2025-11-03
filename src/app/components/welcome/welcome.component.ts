import { SupabaseService } from './../../services/supabase-service';
import { EPerfilEmpleado } from './../../enums/EPerfilEmpleado';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton, IonInput } from '@ionic/angular/standalone';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { QrService } from 'src/app/services/qr-service';
import { NgToastService } from 'ng-angular-popup';
import { AuthService } from 'src/app/services/auth-service';
import { RolPerfilService } from 'src/app/services/rol-perfil-service';
import { ReservaService } from 'src/app/services/reserva-service';
import { TABLA_RESERVAS } from 'src/app/constantes';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { ClientesService } from 'src/app/services/clientes-service';
import { MostrarSiEsRol } from 'src/app/directives/mostrar-si-es-rol';
import { MostrarSiEsPerfil } from 'src/app/directives/mostrar-si-es-perfil';
import { SpinnerService } from 'src/app/services/spinner-service';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

@Component({
	selector: 'app-welcome',
	templateUrl: './welcome.component.html',
	styleUrls: ['./welcome.component.scss'],
	standalone: true,
	imports: [IonButton, MostrarSiEsRol, MostrarSiEsPerfil],
})
export class WelcomeComponent implements OnInit {
	ERolUsuario = ERolUsuario;
	EPerfilEmpleado = EPerfilEmpleado;

	userRol: any;
	userId: any;
	reservaActiva: any = false;

	constructor(
		private router: Router,
		private qrService: QrService,
		private toast: NgToastService,
		private rolPerfilService: RolPerfilService,
		private authService: AuthService,
		private reservaService: ReservaService,
		private supabaseService: SupabaseService,
		private notificacionesService: NotificacionesService,
		private spinner: SpinnerService
	) {}

	async ngOnInit() {
		try {
			this.spinner.show();
			await this.authService
				.getUsuarioActual()
				.then(({ data: { user } }) => {
					if (user) {
						this.userId = user.id;
						this.userRol = user.user_metadata['displayName'];
					}
				})
				.catch(error => console.error(error));
			console.log('ROL del usuario:', this.userRol);
			console.log('ID del usuario:', this.userId);
		} catch (error) {
			console.log(error);
		} finally {
			this.spinner.hide();
		}

		this.reservaActiva = await this.supabaseService.existeReservaEstados('clienteId', this.userId, [2]);
		console.log('Tiene reserva activa: ', this.reservaActiva);

		this.supabaseService.subscribeToChanges((change: any) => {
			this.supabaseService.existeReservaEstados('clienteId', this.userId, [2]).then(res => {
				this.reservaActiva = res;
			});
		}, TABLA_RESERVAS);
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

	async escanearQr() {
		const rawValue = await this.qrService.scanQrRawValue();
		if (rawValue == null) {
			return;
		}
		const qrData = JSON.parse(rawValue);

		switch (qrData.type) {
			case 'qr-entrada':
				if (this.rolPerfilService.esCliente(this.userRol)) {
					this.solicitarMesa();
				} else {
					this.toast.info('Este QR no es valido');
				}
				break;

			case 'qr-mesa':
				if (this.rolPerfilService.esCliente(this.userRol)) {
					if (this.reservaActiva) {
						if (qrData.data == this.reservaActiva[0].mesaId) {
							this.router.navigate([`/home/mesa-cliente/${qrData.data}`]);
						} else {
							this.toast.danger('¡No tenes asignada esta mesa!');
							await this.vibracionFuerte();
						}
					} else {
						this.toast.danger('Debe solicitar una mesa primero!');
						await this.vibracionFuerte();
					}
				} else {
					this.router.navigate([`/home/detalle-mesa/${qrData.data}`]);
				}

				break;

			default:
				this.toast.info('Este QR no es valido');
				break;
		}
	}

	async solicitarMesa() {
		try {
			this.spinner.show();

			const mesaSolicitada = await this.reservaService.realizarReserva(this.userId);
			if (mesaSolicitada == false) {
				this.toast.danger('¡Ya existe una solicitud a su nombre!');
				await this.vibracionFuerte();
			} else {
				this.toast.success('¡Mesa solicitada con exito!');

				const cliente = await this.authService.obtenerUsuarioPorId(this.reservaActiva.clienteId);

				const titulo = `${cliente?.nombres} solicitó una mesa`;
				const contenido = 'Ingresá a la lista de espera para asignarle una';
				const noti = this.notificacionesService.construirNotificacion(titulo, contenido);
				await this.notificacionesService.sendPushNotificationPorPerfilEmpleado(noti, EPerfilEmpleado.Maitre);
			}
		} catch (error) {
			throw error;
		} finally {
			this.spinner.hide();
		}
	}

	async irDelivery() {
		if ((await this.rolPerfilService.obtenerRolUsuarioLogueado()) == ERolUsuario.ClienteRegistrado)
			this.router.navigate([`/home/delivery-cliente`]);
		else this.toast.danger('No podes navegar a la pestaña de delivery.');
	}
}
