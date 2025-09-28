import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { RolPerfilService } from '../services/rol-perfil-service';

@Directive({
  selector: '[appMostrarSiEsRol]'
})
export class MostrarSiEsRol {

    private rolesPermitidos: number[] = [];

    constructor(
        private templateRef: TemplateRef<any>,
        private viewContainer: ViewContainerRef,
        private rolPerfilService: RolPerfilService
    ) { }

    @Input()
    set appMostrarSiEsRol(roles: number[] | number) {
        this.viewContainer.clear();
        this.rolesPermitidos = Array.isArray(roles) ? roles : [roles];
        this.verificarRolAsync();
    }

    private async verificarRolAsync() {
        const rolUsuario = await this.rolPerfilService.obtenerRolUsuarioLogueado();
        //console.log("ROL USUARIO",rolUsuario);
        
        if (this.rolesPermitidos.includes(rolUsuario!)) {
            this.viewContainer.createEmbeddedView(this.templateRef);
        }
    }

}
