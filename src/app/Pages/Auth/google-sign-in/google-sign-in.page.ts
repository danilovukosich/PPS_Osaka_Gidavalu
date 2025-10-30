import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonIcon, IonButton } from '@ionic/angular/standalone';
import { SupabaseService } from 'src/app/services/supabase-service';
import { AuthService } from 'src/app/services/auth-service';
import { RolPerfilService } from 'src/app/services/rol-perfil-service';
import { NgToastService } from 'ng-angular-popup';
import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { EEstadoAprobacion } from 'src/app/enums/EEstadoAprobacion';
import { SpinnerService } from 'src/app/services/spinner-service';

@Component({
	selector: 'app-google-sign-in',
	templateUrl: './google-sign-in.page.html',
	styleUrls: ['./google-sign-in.page.scss'],
	standalone: true,
	imports: [IonButton, IonIcon, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, RouterLink],
})
export class GoogleSignInPage implements OnInit {
	mostrarError = false;

	constructor(
		private supabaseService: SupabaseService,
		private auth: AuthService,
		private rolPerfilService: RolPerfilService,
		private router: Router,
		private toast: NgToastService,
		private spinner: SpinnerService
	) {}

	async ngOnInit() {
		// Mostrar spinner mientras se valida
		this.spinner.show();

		// Obtener el usuario autenticado
		try {
			const { data, error } = await this.supabaseService.obtenerUsuarioLogueado();

			if (error) {
				console.error('❌ Error al obtener usuario:', error);
				this.mostrarError = true;
				this.spinner.hide();
				return;
			}

			if (data && data.user) {
				console.log('✅ Usuario autenticado con email:', data.user.email);
				console.log('👤 Información completa del usuario:', data.user);

				// Validar si el usuario existe en la base de datos
				await this.validarYRedirigirUsuario(data);
			} else {
				console.log('⚠️ No hay usuario autenticado');
				this.mostrarError = true;
				this.spinner.hide();
			}
		} catch (error) {
			console.error('❌ Error en ngOnInit:', error);
			this.mostrarError = true;
			this.spinner.hide();
		}
	}

	async validarYRedirigirUsuario(data: any) {
		try {
			// Intentar obtener el usuario por su ID
			const usuario = await this.auth.obtenerUsuarioPorId(data.user.id);

			if (!usuario) {
				// El usuario no existe en la base de datos
				console.log('⚠️ Usuario no encontrado en la base de datos');
				console.log('🗑️ Eliminando usuario de Auth...');

				try {
					// Primero limpiar localStorage manualmente (antes de eliminar el usuario)
					localStorage.removeItem('user');
					localStorage.clear();
					console.log('🧹 localStorage limpiado');

					// Eliminar el usuario de Auth ya que no existe en la BD
					await this.supabaseService.eliminarUsuarioAuth(data.user.id);
					console.log('✅ Usuario eliminado de Auth exitosamente');
				} catch (deleteError) {
					console.error('❌ Error al eliminar usuario de Auth:', deleteError);
				}

				this.mostrarError = true;
				this.spinner.hide();
				return;
			}

			// El usuario existe, proceder con la validación similar al login
			const rolUsuario = this.rolPerfilService.parseRolUsuario(data.user?.user_metadata['displayName']);
			let validado = true;

			if (rolUsuario === ERolUsuario.ClienteRegistrado) {
				const usuarioCompleto = await this.auth.obtenerClienteCompletoPorId(data.user?.id!);
				if (
					usuarioCompleto?.estadoAprobacion === EEstadoAprobacion.Pendiente ||
					usuarioCompleto?.estadoAprobacion === EEstadoAprobacion.Rechazado
				) {
					validado = false;
					this.spinner.hide();
					this.router.navigateByUrl('confirmacion');
				}
			}

			if (validado) {
				this.toast.success('Bienvenido ' + data.user?.email);
				localStorage.setItem('user', JSON.stringify(data.user));

				const audio = new Audio('../../../assets/sounds/intro.mp3');
				audio.volume = 0.1;
				audio.play();
				this.spinner.hide();
				this.router.navigateByUrl('/home/welcome');
			}
		} catch (error) {
			console.error('❌ Error al validar usuario:', error);
			this.mostrarError = true;
			this.spinner.hide();
		}
	}
}
