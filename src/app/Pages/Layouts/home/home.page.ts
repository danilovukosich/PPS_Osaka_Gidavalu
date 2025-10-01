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
} from '@ionic/angular/standalone';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from 'src/app/services/auth-service';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { MostrarSiEsPerfil } from 'src/app/directives/mostrar-si-es-perfil';
import { MostrarSiEsRol } from 'src/app/directives/mostrar-si-es-rol';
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
		CommonModule,
		FormsModule,
		RouterOutlet,
		IonBadge,
		RouterLink,
		MostrarSiEsPerfil,
		MostrarSiEsRol,
	],
})
export class HomePage implements OnInit {
	userEmail: string | null = null;
	ERolUsuario = ERolUsuario;
	EPerfilEmpleado = EPerfilEmpleado;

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
		const perfil = await this.rolPerfilService.obtenerPerfilEmpleadoLogueado();
		let ruta = '';
		if (perfil == undefined) this.toast.danger('No tienes el perfil para acceder a los pedidos.');
		else if (perfil == EPerfilEmpleado.Mozo) ruta = 'pedidos-mozo';
		else if (perfil == EPerfilEmpleado.Cocinero || perfil == EPerfilEmpleado.Bartender) ruta = 'pedidos-empleados';

		this.router.navigate([`/home/${ruta}`]);
	}
}
