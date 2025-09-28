import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Photo } from '@capacitor/camera';
import {
	IonContent,
	IonItem,
	IonHeader,
	IonTitle,
	IonToolbar,
	IonLabel,
	IonInput,
	IonButton,
	IonCard,
	IonCardHeader,
	IonFabButton,
} from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { AuthService } from 'src/app/services/auth-service';
import { ClientesService } from 'src/app/services/clientes-service';
import { PhotoService } from 'src/app/services/photo-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { EmailService } from 'src/app/services/email-service';

@Component({
	selector: 'app-cliente-anonimo',
	templateUrl: './cliente-anonimo.page.html',
	styleUrls: ['./cliente-anonimo.page.scss'],
	standalone: true,
	imports: [
		IonFabButton,
		IonCardHeader,
		IonCard,
		IonContent,
		IonItem,
		IonLabel,
		IonInput,
		IonButton,
		ReactiveFormsModule,
		FormsModule,
		CommonModule,
	],
})
export class ClienteAnonimoPage {
	registerForm: FormGroup;
	selectedImageName: string | null = null;
	protected imageSelected?: Photo;
	protected imagePreviewUrl: string | null = null;

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private toast: NgToastService,
		private clientesService: ClientesService,
		private spinner: SpinnerService,
		private photo: PhotoService,
		private emailService: EmailService
	) {
		this.registerForm = this.fb.group({
			nombres: ['', Validators.required],
			foto: [null, Validators.required],
		});
	}

	protected async takePicture(): Promise<void> {
		const image = await this.photo.takePhoto();

		if (image.webPath) {
			this.imagePreviewUrl = image.webPath;
			this.registerForm.get('foto')?.setValue(image.webPath);
			this.imageSelected = image;
		}
	}

	async register() {
		if (this.registerForm.invalid) {
			this.toast.warning('Completa todos los campos correctamente');
			return;
		}
		try {
			this.spinner.show();
			if (this.registerForm.valid) {
				const formData = this.registerForm.value;
				const data = await this.clientesService.crearClienteAnonimo(formData.nombres, this.imageSelected!);

				// Enviar email de notificación de registro
				try {
					await this.emailService.enviarEmailRegistroAnonimo(formData.nombres);
					console.log('Email de notificación enviado correctamente');
				} catch (emailError) {
					console.error('Error enviando email de notificación:', emailError);
					// No interrumpimos el flujo si falla el email
				}

				this.toast.success('Usuario registrado!');
				localStorage.setItem('user', JSON.stringify(data));
				this.resetImagePreview();
				this.registerForm.reset();
				this.router.navigate(['/home']);
			}
		} catch (err: any) {
			this.toast.danger('Se produjo un error en el registro: ' + err.message);
		} finally {
			this.spinner.hide();
		}
	}

	resetForm() {
		this.registerForm.patchValue({
			name: '',
			age: '',
			email: '',
			password: '',
		});
	}

	goToLanding() {
		this.resetForm();
		this.router.navigateByUrl('/landing');
	}

	private resetImagePreview() {
		this.imagePreviewUrl = null;
		this.imageSelected = undefined;
	}

	// Métodos de ejemplo para demostrar el uso del EmailService
	async enviarEmailPrueba() {
		try {
			await this.emailService.enviarEmailPersonalizado(
				'test@example.com',
				'Email de Prueba',
				'Este es un email de prueba desde la aplicación Osaka'
			);
			this.toast.success('Email de prueba enviado');
		} catch (error) {
			this.toast.danger('Error enviando email de prueba');
			console.error('Error:', error);
		}
	}

	async verificarEstadoEmailJS() {
		if (this.emailService.isEmailJSReady()) {
			this.toast.success('EmailJS está listo para usar');
		} else {
			this.toast.warning('EmailJS no está inicializado');
		}
	}
}
