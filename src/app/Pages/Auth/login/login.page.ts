import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
	IonContent,
	IonHeader,
	IonTitle,
	IonToolbar,
	IonItem,
	IonLabel,
	IonInput,
	IonButton,
	IonCardHeader,
	IonCard,
	IonMenu,
	IonAvatar,
	IonMenuToggle,
	IonIcon,
} from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
// import { SpinnerService } from 'src/app/services/spinner-service';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { NombreRolPipe } from 'src/app/pipes/nombre-rol-pipe';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';
import { NombrePerfilPipe } from 'src/app/pipes/nombre-perfil-pipe';
import { EEstadoAprobacion } from 'src/app/enums/EEstadoAprobacion';
import { RolPerfilService } from 'src/app/services/rol-perfil-service';
import { ClienteCompleto } from 'src/app/models/cliente-completo';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { addIcons } from 'ionicons';
import { logoGoogle } from 'ionicons/icons';

@Component({
	selector: 'app-login',
	templateUrl: './login.page.html',
	styleUrls: ['./login.page.scss'],
	standalone: true,
	imports: [
		IonCard,
		IonCardHeader,
		IonContent,
		IonItem,
		IonInput,
		IonButton,
		CommonModule,
		ReactiveFormsModule,
		IonTitle,
		IonHeader,
		IonMenu,
		IonToolbar,
		IonButton,
		IonLabel,
		IonAvatar,
		IonMenuToggle,
		IonIcon,
		NombreRolPipe,
		NombrePerfilPipe,
	],
})
export class LoginPage {
	loginForm: FormGroup;
	ERolUsuario = ERolUsuario;
	rolUsuario: ERolUsuario = ERolUsuario.ClienteRegistrado;

	public users = [
		{
			email: 'mormont@yopmail.com',
			password: '123456',
			src: 'assets/mormont.jpg',
			nombre: 'Jeor Mormont',
			rol: ERolUsuario.Duenio,
			perfil: undefined,
		},
		{
			email: 'jonsnow@yopmail.com',
			password: '123456',
			src: 'assets/jonsnow.jpg',
			nombre: 'Jon Snow',
			rol: ERolUsuario.Supervisor,
			perfil: undefined,
		},
		{
			email: 'leomessi@yopmail.com',
			password: '123123',
			src: 'assets/leomessi.jpg',
			nombre: 'Leo Messi',
			rol: ERolUsuario.Empleado,
			perfil: EPerfilEmpleado.Bartender,
		},
		{
			email: 'chefsito@yopmail.com',
			password: '123456',
			src: 'assets/remy.jpg',
			nombre: 'Remy Ratatouille',
			rol: ERolUsuario.Empleado,
			perfil: EPerfilEmpleado.Cocinero,
		},
		{
			email: 'carlosmozo@yopmail.com',
			password: '123456',
			src: 'assets/monzon.jpg',
			nombre: 'Carlos Mozon',
			rol: ERolUsuario.Empleado,
			perfil: EPerfilEmpleado.Mozo,
		},
		{
			email: 'maitre@yopmail.com',
			password: '123456',
			src: 'https://xtmhojeaavxqiggzpuvb.supabase.co/storage/v1/object/public/imagenes/empleado_Maitre_1758924094984',
			nombre: 'Maitre Maitruli',
			rol: ERolUsuario.Empleado,
			perfil: EPerfilEmpleado.Maitre,
		},
		{
			email: 'mozo@yopmail.com',
			password: '123456',
			src: 'https://xtmhojeaavxqiggzpuvb.supabase.co/storage/v1/object/public/imagenes/empleado_Mozito_1759189901783',
			nombre: 'Mozo Mozito',
			rol: ERolUsuario.Empleado,
			perfil: EPerfilEmpleado.Mozo,
		},
		{
			email: 'katniss@yopmail.com',
			password: '123456',
			src: 'assets/katniss.jpg',
			nombre: 'Katniss',
			rol: ERolUsuario.ClienteRegistrado,
			perfil: undefined,
		},
		{
			email: 'cliente2@yopmail.com',
			password: '123456',
			src: 'assets/juancarlosmessi.jpg',
			nombre: 'Juan Carlos Messi',
			rol: ERolUsuario.ClienteRegistrado,
			perfil: undefined,
		},
		{
			email: 'delivery@gmail.com',
			password: '1234567',
			src: 'assets/perfil-delivery.png',
			nombre: 'Adel Rodriguez',
			rol: ERolUsuario.Empleado,
			perfil: EPerfilEmpleado.Delivery,
		},
	];

	constructor(
		private fb: FormBuilder,
		private auth: AuthService,
		private toast: NgToastService,
		private router: Router,
		private spinner: SpinnerService,
		private rolPerfilService: RolPerfilService
	) {
		this.loginForm = this.fb.group({
			email: ['', [Validators.required, Validators.email]],
			password: ['', Validators.required],
		});

		// Registrar el ícono de Google
		addIcons({ 'logo-google': logoGoogle });
	}

	// Método para vibración más fuerte e intensa
	private async vibracionFuerte() {
		try {
			// Opción 1: Notification error (más fuerte que impact)
			await Haptics.notification({ type: NotificationType.Error });

			// Opción 2: Doble vibración para mayor intensidad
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

	// Método para vibración media
	private async vibracionMedia() {
		try {
			await Haptics.notification({ type: NotificationType.Warning });
		} catch (hapticError) {
			console.log('Vibration not available:', hapticError);
		}
	}

	async login() {
		if (this.loginForm.invalid) {
			this.toast.warning('Completa todos los campos correctamente');
			await this.vibracionMedia();
			return;
		}

		try {
			this.spinner.show();

			const { email, password } = this.loginForm.value;
			const { data, error } = await this.auth.login(email, password);

			if (error) {
				if (error.message?.toLowerCase().includes('invalid login credentials')) {
					console.log('Credenciales invalidas');
					this.toast.danger('Error: ' + 'Credenciales invalidas');
					await this.vibracionFuerte();
				}
			} else {
				const rolUsuario = this.rolPerfilService.parseRolUsuario(data.user?.user_metadata['displayName']);
				let validado = true;

				if (rolUsuario === ERolUsuario.ClienteRegistrado) {
					const usuarioCompleto = await this.auth.obtenerClienteCompletoPorId(data.user?.id!);
					if (
						usuarioCompleto?.estadoAprobacion === EEstadoAprobacion.Pendiente ||
						usuarioCompleto?.estadoAprobacion === EEstadoAprobacion.Rechazado
					) {
						validado = false;
						this.router.navigateByUrl('confirmacion');
					}
				}

				if (validado) {
					this.toast.success('Bienvenido ' + data.user?.email);
					localStorage.setItem('user', JSON.stringify(data.user));
					this.resetForm();

					const audio = new Audio('../../../assets/sounds/intro.mp3');
					audio.volume = 0.1;
					audio.play();
					this.router.navigateByUrl('/home/welcome');
				}
			}
		} catch (ex: any) {
			debugger;
			if (ex.message?.toString().toLowerCase().includes('invalid login credentials')) {
				console.log('Credenciales invalidas');
				this.toast.danger('Error: ' + 'Credenciales invalidas');
				await this.vibracionFuerte();
			}
		} finally {
			this.spinner.hide();
		}
	}

	autocomplete(user: any) {
		if (user !== null)
			this.loginForm.patchValue({
				email: user.email,
				password: user.password,
			});
	}

	goToRegister() {
		this.resetForm();
		this.router.navigateByUrl('/register');
	}

	goToLanding() {
		this.resetForm();
		this.router.navigateByUrl('/landing');
	}

	resetForm() {
		this.loginForm.patchValue({
			email: '',
			password: '',
		});
	}

	usuariosPorRol(roles: ERolUsuario[]) {
		return this.users.filter(u => roles.includes(u.rol));
	}

	onAutocompletar(index: number, roles: ERolUsuario[]) {
		const user = this.usuariosPorRol(roles)[index];
		this.loginForm.patchValue({
			email: user.email,
			password: user.password,
		});
	}

	async loginWithGoogle() {
		await this.auth.loginWithGoogle();
	}
}
