import { NotificacionesService } from './../../../services/notificaciones-service';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
	IonContent,
	IonHeader,
	IonTitle,
	IonToolbar,
	IonButton,
	IonTabButton,
	IonTabBar,
	IonBadge,
	IonButtons,
	IonSpinner,
} from '@ionic/angular/standalone';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from 'src/app/services/auth-service';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { RolPerfilService } from 'src/app/services/rol-perfil-service';
import { NgToastService } from 'ng-angular-popup';

@Component({
	selector: 'app-home',
	templateUrl: './home.page.html',
	styleUrls: ['./home.page.scss'],
	standalone: true,
	imports: [
		IonButtons,
		IonTabBar,
		IonTabButton,
		IonButton,
		IonContent,
		IonHeader,
		IonTitle,
		IonToolbar,
		IonSpinner,
		CommonModule,
		FormsModule,
		RouterOutlet,
		IonBadge,
		RouterLink,
	],
})
export class HomePage implements OnInit {
	userEmail: string | null = null;
	ERolUsuario = ERolUsuario;
	EPerfilEmpleado = EPerfilEmpleado;

	// Variables para controlar el estado de carga de los botones
	isLoadingTabBar = true;
	rolUsuario: ERolUsuario | undefined = undefined;
	perfilUsuario: number | undefined = undefined;

	constructor(
		private router: Router,
		private auth: AuthService,
		private notificacionesService: NotificacionesService,
		private rolPerfilService: RolPerfilService,
		private toast: NgToastService
	) {}

	async ngOnInit() {
		const userData = localStorage.getItem('user');
		if (userData) {
			const user = JSON.parse(userData);
			this.userEmail = user.email ?? 'Usuario';
		}

		// Precargar datos de rol y perfil para mejorar rendimiento de las directivas
		try {
			this.isLoadingTabBar = true;
			const datos = await this.rolPerfilService.precargarDatosUsuario();
			this.rolUsuario = datos.rol;
			this.perfilUsuario = datos.perfil;

			// Pequeño delay para asegurar que las directivas se evalúen
			setTimeout(() => {
				this.isLoadingTabBar = false;
			}, 100);
		} catch (error) {
			console.warn('Error al precargar datos de usuario:', error);
			this.isLoadingTabBar = false;
		}

		await this.notificacionesService.registrarNotificacionesTags();
	}

	logout() {
		localStorage.removeItem('user');
		this.auth.cerrarSesion();
		const audio = new Audio('../../../assets/sounds/outro.mp3');
		audio.volume = 0.1;
		audio.play();
		this.router.navigate(['/landing'], { replaceUrl: true });
	}

	async navegarAPedidos() {
		try {
			const perfil = await this.rolPerfilService.obtenerPerfilEmpleadoLogueado();
			let ruta = '';

			if (perfil == undefined) {
				this.toast.danger('No tienes el perfil para acceder a los pedidos.');
				return;
			}

			if (perfil == EPerfilEmpleado.Mozo) {
				ruta = 'pedidos-mozo';
			} else if (perfil == EPerfilEmpleado.Cocinero || perfil == EPerfilEmpleado.Bartender) {
				ruta = 'pedidos-empleados';
			}

			if (ruta) {
				this.router.navigate([`/home/${ruta}`]);
			}
		} catch (error) {
			console.error('Error al navegar a pedidos:', error);
			this.toast.danger('Error al verificar permisos.');
		}
	}

	async navegarAPedidosDelivery() {
		this.router.navigate([`/home/pedidos-delivery`]);
	}

	// Métodos auxiliares para verificar roles y perfiles de manera sincrónica
	tieneRol(roles: ERolUsuario[]): boolean {
		return this.rolUsuario !== undefined && roles.includes(this.rolUsuario);
	}

	tienePerfil(perfiles: EPerfilEmpleado[]): boolean {
		return this.perfilUsuario !== undefined && perfiles.includes(this.perfilUsuario);
	}
}
