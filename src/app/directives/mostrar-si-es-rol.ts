import { Directive, Input, TemplateRef, ViewContainerRef, OnDestroy } from '@angular/core';
import { RolPerfilService } from '../services/rol-perfil-service';

@Directive({
	selector: '[appMostrarSiEsRol]',
})
export class MostrarSiEsRol implements OnDestroy {
	private rolesPermitidos: number[] = [];
	private isViewCreated = false;

	constructor(
		private templateRef: TemplateRef<any>,
		private viewContainer: ViewContainerRef,
		private rolPerfilService: RolPerfilService
	) {}

	@Input()
	set appMostrarSiEsRol(roles: number[] | number) {
		this.viewContainer.clear();
		this.isViewCreated = false;
		this.rolesPermitidos = Array.isArray(roles) ? roles : [roles];
		this.verificarRolAsync();
	}

	private async verificarRolAsync() {
		try {
			const rolUsuario = await this.rolPerfilService.obtenerRolUsuarioLogueado();

			if (rolUsuario !== undefined && this.rolesPermitidos.includes(rolUsuario) && !this.isViewCreated) {
				this.viewContainer.createEmbeddedView(this.templateRef);
				this.isViewCreated = true;
			}
		} catch (error) {
			console.error('Error al verificar rol:', error);
		}
	}

	ngOnDestroy() {
		this.viewContainer.clear();
	}
}
