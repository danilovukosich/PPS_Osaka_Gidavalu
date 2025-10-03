import { Directive, Input, TemplateRef, ViewContainerRef, OnDestroy } from '@angular/core';
import { RolPerfilService } from '../services/rol-perfil-service';

@Directive({
	selector: '[appMostrarSiEsPerfil]',
})
export class MostrarSiEsPerfil implements OnDestroy {
	private perfilesPermitidos: number[] = [];
	private isViewCreated = false;

	constructor(
		private templateRef: TemplateRef<any>,
		private viewContainer: ViewContainerRef,
		private rolPerfilService: RolPerfilService
	) {}

	@Input()
	set appMostrarSiEsPerfil(perfiles: number[] | number) {
		this.viewContainer.clear();
		this.isViewCreated = false;
		this.perfilesPermitidos = Array.isArray(perfiles) ? perfiles : [perfiles];
		this.verificarRolAsync();
	}

	private async verificarRolAsync() {
		try {
			const perfilUsuario = await this.rolPerfilService.obtenerPerfilEmpleadoLogueado();

			if (perfilUsuario !== undefined && this.perfilesPermitidos.includes(perfilUsuario) && !this.isViewCreated) {
				this.viewContainer.createEmbeddedView(this.templateRef);
				this.isViewCreated = true;
			}
		} catch (error) {
			console.error('Error al verificar perfil:', error);
		}
	}

	ngOnDestroy() {
		this.viewContainer.clear();
	}
}
