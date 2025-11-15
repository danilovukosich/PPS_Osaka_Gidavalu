import { Component, OnInit, ViewChild } from '@angular/core';
import { EEstadoSolicitudReserva } from 'src/app/enums/EEstadoSolicitudReserva';
import { SolicitudReserva } from 'src/app/models/solicitud-reserva';
import { AuthService } from 'src/app/services/auth-service';
import { SolicitudReservaService } from 'src/app/services/solicitud-reserva-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import {
	IonContent,
	IonList,
	IonItem,
	IonAvatar,
	IonLabel,
	IonButton,
	IonModal,
	IonFabButton,
	IonCardContent,
	IonCard,
	IonButtons,
	IonSelect,
	IonSelectOption,
	IonToolbar,
	IonHeader,
	IonTitle,
} from '@ionic/angular/standalone';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TABLA_SOLICITUD_RESERVAS } from 'src/app/constantes';
import { SupabaseService } from 'src/app/services/supabase-service';
import { Mesa } from 'src/app/models/mesa';
import { MesaService } from 'src/app/services/mesa-service';
import { NgToastComponent, NgToastService } from 'ng-angular-popup';
import { EmailService } from 'src/app/services/email-service';
import { SpinnerComponent } from '../spinner/spinner.component';
import { timeout } from 'rxjs';

@Component({
	selector: 'app-gestion-solicitudes-reservas',
	templateUrl: './gestion-solicitudes-reservas.component.html',
	styleUrls: ['./gestion-solicitudes-reservas.component.scss'],
	imports: [
		IonButtons,
		IonCard,
		IonCardContent,
		IonButton,
		IonList,
		IonItem,
		IonAvatar,
		DatePipe,
		CommonModule,
		ReactiveFormsModule,
		IonContent,
		IonLabel,
		IonSelect,
		IonSelectOption,
		IonButton,
		IonButtons,
		IonToolbar,
		IonHeader,
		IonModal,
		IonTitle,
		SpinnerComponent,
		NgToastComponent,
	],
})
export class GestionSolicitudesReservasComponent implements OnInit {
	solicitudesReservas!: SolicitudReserva[];
	EEstadoSolicitudReserva = EEstadoSolicitudReserva;
	reservaForm!: FormGroup;
	@ViewChild(IonModal) modalAsignacionReserva!: IonModal;
	modalAsignacionAbierto = false;

	rechazoForm!: FormGroup;
	@ViewChild(IonModal) modalRechazo!: IonModal;
	modalRechazoAbierto = false;

	constructor(
		private solicitudReservaService: SolicitudReservaService,
		private supabaseService: SupabaseService,
		private form: FormBuilder,
		private spinnerService: SpinnerService,
		private mesaService: MesaService,
		private toast: NgToastService,
		private emailService: EmailService
	) {}

	async ngOnInit() {
		try {
			this.spinnerService.show();

			this.solicitudesReservas = await this.solicitudReservaService.obtenerSolicitudesReservasPorEstado(
				EEstadoSolicitudReserva.Pendiente
			);
			this.supabaseService.subscribeToChanges((change: any) => {
				this.solicitudReservaService.obtenerSolicitudesReservasPorEstado(EEstadoSolicitudReserva.Pendiente).then(res => {
					this.solicitudesReservas = res;
					console.log(res);
				});
			}, TABLA_SOLICITUD_RESERVAS);

			this.reservaForm = this.form.group({
				mesaId: [null, Validators.required],
			});

			this.rechazoForm = this.form.group({
				excusita: ['', Validators.required],
			});

			console.log('solicitudes reservas:', this.solicitudesReservas);
		} catch (error) {
			console.log('ERROR:', error);
		} finally {
			this.spinnerService.hide();
		}
	}

	async rechazarReserva(solicitudReserva: SolicitudReserva, excusita: string) {
		this.reservaSeleccionada = solicitudReserva;
		this.solicitudReservaService.modificarSolicitudReserva(solicitudReserva.id ?? '', { estado: EEstadoSolicitudReserva.Rechazada });

		this.toast.success('¡Reserva rechazada!');
		try {
			await this.emailService.enviarEmailPersonalizado(
				'Osaka Restaurant',
				[this.reservaSeleccionada?.cliente?.email ?? ''],
				'¡Tu reserva fue rechazada!',
				'Te pedimos disculpas desde Osaka Restaurant.',
				`Estimado ${this.reservaSeleccionada?.usuario?.nombres + ' ' + this.reservaSeleccionada?.usuario?.apellidos}`,
				`Lamentamos informate que tu solicitud fue rechazada por el siguiente motivo: ${excusita}`
			);
			console.log('Email de notificación enviado correctamente');
		} catch (emailError) {
			console.error('Error enviando email de notificación:', emailError);
		}
	}

	reservaSeleccionada!: SolicitudReserva | undefined;
	mesasDisponibles!: Mesa[];

	async abrirModalAsignacionMesaReserva(solicitudReserva: SolicitudReserva) {
		try {
			this.spinnerService.show();

			this.reservaSeleccionada = solicitudReserva;
			this.mesasDisponibles = await this.mesaService.obtenerTodasLasMesas();
			console.log('Mesas disponibles:', this.mesasDisponibles, this.reservaSeleccionada);
			this.modalAsignacionAbierto = true;
		} catch (err: any) {
			this.toast.danger('No se pudieron obtener las mesas disponibles: ' + err.message);
			console.log(err);
		} finally {
			this.spinnerService.hide();
		}
	}

	async abrirModalRechazoReserva(solicitudReserva: SolicitudReserva) {
		try {
			this.spinnerService.show();

			this.reservaSeleccionada = solicitudReserva;
			console.log(this.reservaSeleccionada);

			this.modalRechazoAbierto = true;
		} catch (err: any) {
			this.toast.danger('No se pudieron obtener las mesas disponibles: ' + err.message);
			console.log(err);
		} finally {
			this.spinnerService.hide();
		}
	}

	async rechazarSolicitudReserva() {
		const excusita = this.rechazoForm.get('excusita')?.value;

		console.log(excusita, this.rechazoForm.value, this.rechazoForm.valid);

		if (this.rechazoForm.valid) {
			try {
				await this.rechazarReserva(this.reservaSeleccionada!, excusita);
			} catch (error) {
				console.error('Error enviando email de notificación:', error);
				this.toast.danger('Error al rechazar!');
			} finally {
				this.cerrarModalRechazoReserva();
				this.spinnerService.hide();
				this.modalRechazo.dismiss(null, 'cancel');
			}
		}
	}

	async aprobarSolicitudReserva() {
		const mesaId = this.reservaForm.get('mesaId')?.value;

		if (this.reservaForm.valid) {
			if (!this.reservaSeleccionada) {
				this.toast.warning('No seleccionó una reserva!');
				return;
			}

			const existeConflicto = await this.supabaseService.existeSolicitudReservaActivaMesa(
				mesaId,
				this.reservaSeleccionada?.fechaHora
			);
			if (existeConflicto) {
				this.toast.warning('Ya existe una reserva activa para esa mesa en ese rango horario!');
				return;
			}

			try {
				this.spinnerService.show();

				await this.solicitudReservaService.modificarSolicitudReserva(this.reservaSeleccionada?.id ?? '', {
					estado: EEstadoSolicitudReserva.Aceptada,
					mesaId: mesaId,
				});

				await this.emailService.enviarEmailPersonalizado(
					'Osaka Restaurant',
					[this.reservaSeleccionada?.cliente?.email ?? ''],
					'¡Su reserva ha sido aprobada, lo esperamos!',
					'Gracias por reservar tu mesa en Osaka Restaurant.',
					`Estimado ${this.reservaSeleccionada?.usuario?.nombres + ' ' + this.reservaSeleccionada?.usuario?.apellidos}`,
					`Tu solicitud de reserva ha sido aprobada. El dia de la fecha podes entrar y al sentarte escaneea el QR de la mesa para poder realizar tu pedido.`
				);
				console.log('Email de notificación enviado correctamente');

				this.toast.success('Mesa asignada!');
			} catch (emailError) {
				console.error('Error enviando email de notificación:', emailError);
			} finally {
				this.cerrarModalAsignacionMesaReserva();
				this.spinnerService.hide();
				this.modalAsignacionReserva.dismiss(null, 'cancel');
			}
		}
	}

	cerrarModalAsignacionMesaReserva() {
		this.reservaForm.reset();

		this.modalAsignacionReserva.dismiss(null, 'cancel');
		this.modalAsignacionAbierto = false;
		this.reservaSeleccionada = undefined;
	}

	cerrarModalRechazoReserva() {
		this.rechazoForm.reset();

		this.modalRechazo.dismiss(null, 'cancel');
		this.modalRechazoAbierto = false;
		this.reservaSeleccionada = undefined;
	}
}
