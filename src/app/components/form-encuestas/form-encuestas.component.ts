import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
	IonContent,
	IonCard,
	IonCardHeader,
	IonCardContent,
	IonLabel,
	IonTextarea,
	IonButton,
	IonIcon,
    IonText, IonRange, IonRadioGroup,
    IonRadio, IonButtons, NavController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { star, starOutline, informationCircle, restaurant, heart } from 'ionicons/icons';
import { NgToastService } from 'ng-angular-popup';
import { EncuestaService } from 'src/app/services/encuesta-service';
import { AuthService } from 'src/app/services/auth-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SpinnerComponent } from '../spinner/spinner.component';
import { ReservaService } from 'src/app/services/reserva-service';

@Component({
	selector: 'app-form-encuestas',
	templateUrl: './form-encuestas.component.html',
	styleUrls: ['./form-encuestas.component.scss'],
	imports: [IonButtons,  
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		IonContent,
		IonCard,
		IonCardHeader,
		IonCardContent,
		IonLabel,
		IonTextarea,
		IonButton,
		IonIcon,
		IonText,
		SpinnerComponent,
        IonRange,
        IonRadioGroup,
        IonRadio,
	],
})
export class FormEncuestasComponent implements OnInit {
	encuestaForm: FormGroup;
	puntaje: number = 0;
	estrellas: boolean[] = [false, false, false, false, false];

	// Control de visibilidad del formulario
	mostrarFormulario: boolean = false;
	mensajeError: string = '';
	cargandoValidacion: boolean = true;
	reservaIdValida: string = '';
	usuarioActual: any = null; // Almacenar el usuario para reutilizar

	constructor(
		private fb: FormBuilder,
		private encuestaService: EncuestaService,
		private authService: AuthService,
		private toast: NgToastService,
		private spinner: SpinnerService,
		private reservaService: ReservaService,
        private navCtrl: NavController
	) {
		addIcons({ star, starOutline, informationCircle, restaurant, heart });

		this.encuestaForm = this.fb.group({
			comentario: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
            calificacionMozo: [5, [Validators.required]], // valor por defecto 5/10
            recomendaria: ['si', [Validators.required]],
		});
	}

	async ngOnInit() {
		await this.validarUsuarioAlInicio();
	}

	/**
	 * Valida al inicio si el usuario puede completar una encuesta
	 */
	async validarUsuarioAlInicio() {
		try {
			this.spinner.show();

			// Obtener usuario actual una sola vez
			this.usuarioActual = await this.authService.getUsuarioActual();
			if (!this.usuarioActual?.data?.user?.id) {
				this.mostrarFormulario = false;
				this.mensajeError = 'No se pudo obtener la información del usuario. Por favor, inicia sesión nuevamente.';
				return;
			}

			// Validar si puede enviar encuesta
			const validacion = await this.validarPrevioEnvioEncuesta(this.usuarioActual.data.user.id);

			if (validacion.puedeEnviar) {
				// Todo OK - mostrar formulario
				this.mostrarFormulario = true;
				this.reservaIdValida = validacion.reservaId!;
				this.mensajeError = '';
			} else {
				// No puede enviar - mostrar mensaje
				this.mostrarFormulario = false;
				this.mensajeError = validacion.mensaje;
			}
		} catch (error) {
			console.error('Error validando usuario al inicio:', error);
			this.mostrarFormulario = false;
			this.mensajeError = 'Ocurrió un error al validar tu información. Por favor, intenta nuevamente.';
		} finally {
			this.spinner.hide();
			this.cargandoValidacion = false;
		}
	}

	/**
	 * Selecciona la puntuación con estrellas
	 * @param puntuacion - Número de estrellas seleccionadas (1-5)
	 */
	seleccionarPuntaje(puntuacion: number) {
		this.puntaje = puntuacion;
		// Actualizar el estado de las estrellas
		for (let i = 0; i < this.estrellas.length; i++) {
			this.estrellas[i] = i < puntuacion;
		}
	}

	/**
	 * Obtiene el icono de estrella (llena o vacía)
	 * @param index - Índice de la estrella
	 * @returns Nombre del icono
	 */
	obtenerIconoEstrella(index: number): string {
		return this.estrellas[index] ? 'star' : 'star-outline';
	}

	/**
	 * Valida si el formulario puede ser enviado
	 * @returns true si es válido
	 */
	esFormularioValido(): boolean {
		return this.puntaje > 0 && this.encuestaForm.valid;
	}

	/**
	 * Valida si el usuario puede enviar una encuesta
	 * Verifica que tenga una reserva y que no haya enviado ya una encuesta para esa reserva
	 * @param usuarioId - ID del usuario
	 * @returns Promise con objeto que indica si puede enviar y el ID de la reserva
	 */
	async validarPrevioEnvioEncuesta(usuarioId: string): Promise<{ puedeEnviar: boolean; reservaId?: string; mensaje: string }> {
		try {
			// 1. Verificar que el usuario tenga al menos una reserva
			const ultimaReserva = await this.reservaService.obtenerUltimaReservaPorUsuario(usuarioId);

			if (!ultimaReserva) {
				return {
					puedeEnviar: false,
					mensaje:
						'¡Te damos la bienvenida a Osaka Restaurant! 🌸\n\nPara compartir tu experiencia con nosotros, primero necesitas haber disfrutado de una visita. Te invitamos a hacer tu primera reserva y descubrir todos los sabores únicos que tenemos preparados para ti.\n\n¡Esperamos verte pronto en nuestro restaurante!',
				};
			}

			// 2. Verificar que no haya enviado ya una encuesta para esta reserva
			const reservaId = ultimaReserva.id?.toString() || '';
			const yaExisteEncuesta = await this.encuestaService.existeEncuestaPorReserva(reservaId);

			if (yaExisteEncuesta) {
				return {
					puedeEnviar: false,
					mensaje:
						'¡Gracias por tu opinión! 🙏\n\nYa hemos recibido tu valiosa encuesta sobre tu última visita a Osaka Restaurant. Nos encanta saber que te tomas el tiempo para compartir tu experiencia con nosotros.\n\nTe esperamos nuevamente para que puedas disfrutar de nuevos platos y compartir una nueva experiencia. ¡Hasta la próxima visita!',
				};
			}

			// 3. Todo OK, puede enviar la encuesta
			return {
				puedeEnviar: true,
				reservaId: reservaId,
				mensaje: 'Validación exitosa',
			};
		} catch (error) {
			console.error('Error en validación previa:', error);
			return {
				puedeEnviar: false,
				mensaje:
					'Ups, algo no salió como esperábamos 😅\n\nEstamos teniendo un pequeño problema técnico al verificar tu información. Por favor, intenta nuevamente en unos momentos.\n\nSi el problema persiste, no dudes en contactarnos. ¡Estamos aquí para ayudarte!',
			};
		}
	}

	/**
	 * Envía la encuesta
	 */
	async enviarEncuesta() {
		if (!this.esFormularioValido()) {
			this.toast.warning('Por favor selecciona una puntuación y completa el comentario');
			return;
		}

		try {
			this.spinner.show();

			// Verificar que aún tenemos el usuario (por si acaso)
			if (!this.usuarioActual?.data?.user?.id) {
				this.toast.danger('Error: Sesión expirada. Por favor, recarga la página.');
				return;
			}

			// Crear la encuesta usando el usuario y reservaId ya validados
			const nuevaEncuesta = {
				usuarioId: this.usuarioActual.data.user.id,
				reservaId: this.reservaIdValida,
				puntaje: this.puntaje,
                calificacionMozo: this.encuestaForm.value.calificacionMozo,
                recomendaria: this.encuestaForm.value.recomendaria,
				comentario: this.encuestaForm.value.comentario.trim(),
			};

			await this.encuestaService.crearEncuesta(nuevaEncuesta);

			this.toast.success('¡Encuesta enviada exitosamente!');
			this.resetearFormulario();

			// Ocultar formulario después del envío exitoso
			this.mostrarFormulario = false;
			this.mensajeError = '¡Gracias por tu opinión! Tu encuesta ha sido enviada correctamente.';
		} catch (error: any) {
			console.error('Error al enviar encuesta:', error);
			this.toast.danger('Error al enviar la encuesta: ' + (error.message || 'Error desconocido'));
		} finally {
			this.spinner.hide();
		}
	}

	/**
	 * Resetea el formulario a su estado inicial
	 */
	resetearFormulario() {
		this.puntaje = 0;
		this.estrellas = [false, false, false, false, false];
		this.encuestaForm.reset();
	}

	/**
	 * Obtiene el texto descriptivo del puntaje
	 * @returns Descripción del puntaje
	 */
	obtenerDescripcionPuntaje(): string {
		switch (this.puntaje) {
			case 1:
				return 'Muy malo';
			case 2:
				return 'Malo';
			case 3:
				return 'Regular';
			case 4:
				return 'Bueno';
			case 5:
				return 'Excelente';
			default:
				return 'Selecciona una puntuación';
		}
	}


    onCambiarCalificacionMozo(event: any) {
        this.encuestaForm.patchValue({ calificacionMozo: event.detail.value });
    }

    onCambiarRecomendacion(event: any) {
        this.encuestaForm.patchValue({ recomendaria: event.detail.value });
    }


    volverAtras()
    {
        this.navCtrl.back();
    }
}
