import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Photo } from '@capacitor/camera';
import { IonContent, IonItem, IonLabel, IonInput, IonButton, IonCard, IonFabButton } from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
import { ClientesService } from 'src/app/services/clientes-service';
import { DatosDNI, DniService } from 'src/app/services/dni-service';
import { PhotoService } from 'src/app/services/photo-service';
import { QrService } from 'src/app/services/qr-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { Notificacion } from 'src/app/models/notificacion';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { EmailService } from 'src/app/services/email-service';

@Component({
	selector: 'app-register',
	templateUrl: './register.page.html',
	styleUrls: ['./register.page.scss'],
	imports: [IonFabButton, IonCard, IonContent, IonItem, IonLabel, IonInput, IonButton, ReactiveFormsModule, FormsModule, CommonModule],
})
export class RegisterPage {
	registerForm: FormGroup;
	selectedImageName: string | null = null;
	protected imageSelected?: Photo;
	protected imagePreviewUrl: string | null = null;

	notificacion: Notificacion = {
		titulo: 'Nuevo Usuario Registrado',
		contenido: 'Ingrese a la app para verificar el nuevo usuario.',
	};

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private toast: NgToastService,
		private clientesService: ClientesService,
		private spinner: SpinnerService,
		private photo: PhotoService,
		private qrService: QrService,
		private dniService: DniService,
		private notificacionesService: NotificacionesService,
		private emailService: EmailService
	) {
		this.registerForm = this.fb.group({
			nombres: ['', Validators.required],
			apellidos: ['', Validators.required],
			numeroDocumento: ['', Validators.required],
			email: ['', [Validators.required, Validators.email]],
			password: ['', Validators.required],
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
				const data = await this.clientesService.crearClienteRegistrado(formData, this.imageSelected!);
				this.toast.success('Usuario registrado!');

				// Enviar email de notificación de registro
				try {
					await this.emailService.enviarEmailPersonalizado(
						'Osaka Restaurant',
						[formData.email],
						'Registo exitoso, bienvenido a Osaka Restaurant',
						'Gracias por registrarte en Osaka Restaurant.',
						`Estimado ${formData.nombres}`,
						`Tu registro ha sido exitoso. tu cuenta esta pendiente de verificación por un administrador. Te notificaremos una vez que tu cuenta haya sido verificada.`
					);
					console.log('Email de notificación enviado correctamente');
				} catch (emailError) {
					console.error('Error enviando email de notificación:', emailError);
					// No interrumpimos el flujo si falla el email
				}

				localStorage.setItem('user', JSON.stringify(data));
				this.registerForm.reset();
				this.notificacionesService.sendPushNotificationPorRoles(this.notificacion, [ERolUsuario.Duenio, ERolUsuario.Supervisor]);
				this.router.navigate(['/confirmacion']);
			}
		} catch (err: any) {
			this.toast.danger('Se produjo un error en el registro: ' + err.message);
		} finally {
			this.spinner.hide();
		}
	}

	goToLogin() {
		this.router.navigate(['/login']);
	}

	resetForm() {
		this.registerForm.patchValue({
			nombres: '',
			apellidos: '',
			numeroDocumento: '',
			email: '',
			password: '',
		});
		this.imagePreviewUrl = null;
		this.imageSelected = undefined;
	}

	goToLanding() {
		this.resetForm();
		this.router.navigateByUrl('/landing');
	}

	async scanDniQr() {
		try {
			const dataDni = await this.qrService.scanQrRawValue();
			if (dataDni == null && dataDni == undefined) throw new Error('No se pudieron leer los datos del DNI. ');

			const datosDNI: DatosDNI = this.dniService.obtenerDatosDNI(dataDni);
			this.registerForm.patchValue({
				nombres: datosDNI.nombres,
				apellidos: datosDNI.apellidos,
				numeroDocumento: datosDNI.numeroDocumento,
			});
		} catch (err: any) {
			this.toast.danger(err.message);
		}
	}
}
