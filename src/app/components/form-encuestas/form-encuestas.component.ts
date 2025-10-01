import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import {
	IonContent,
	IonCard,
	IonCardHeader,
	IonCardTitle,
	IonCardContent,
	IonItem,
	IonLabel,
	IonTextarea,
	IonButton,
	IonIcon,
	IonText,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { star, starOutline } from 'ionicons/icons';
import { NgToastService } from 'ng-angular-popup';
import { EncuestaService } from 'src/app/services/encuesta-service';
import { AuthService } from 'src/app/services/auth-service';
import { SpinnerService } from 'src/app/services/spinner-service';

@Component({
	selector: 'app-form-encuestas',
	templateUrl: './form-encuestas.component.html',
	styleUrls: ['./form-encuestas.component.scss'],
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		IonContent,
		IonCard,
		IonCardHeader,
		IonCardTitle,
		IonCardContent,
		IonLabel,
		IonTextarea,
		IonButton,
		IonIcon,
		IonText,
	],
})
export class FormEncuestasComponent implements OnInit {
	encuestaForm: FormGroup;
	puntaje: number = 0;
	estrellas: boolean[] = [false, false, false, false, false];

	constructor(
		private fb: FormBuilder,
		private encuestaService: EncuestaService,
		private authService: AuthService,
		private toast: NgToastService,
		private spinner: SpinnerService
	) {
		addIcons({ star, starOutline });

		this.encuestaForm = this.fb.group({
			comentario: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
		});
	}

	ngOnInit() {}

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
	 * Envía la encuesta
	 */
	async enviarEncuesta() {
		if (!this.esFormularioValido()) {
			this.toast.warning('Por favor selecciona una puntuación y completa el comentario');
			return;
		}

		try {
			this.spinner.show();

			// Obtener usuario actual
			const usuarioActual = await this.authService.getUsuarioActual();
			if (!usuarioActual?.data?.user?.id) {
				this.toast.danger('Error: No se pudo obtener el usuario actual');
				return;
			}

			// Crear la encuesta
			const nuevaEncuesta = {
				usuarioId: usuarioActual.data.user.id,
				puntaje: this.puntaje,
				comentario: this.encuestaForm.value.comentario.trim(),
			};

			await this.encuestaService.crearEncuesta(nuevaEncuesta);

			this.toast.success('¡Encuesta enviada exitosamente!');
			this.resetearFormulario();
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
}
