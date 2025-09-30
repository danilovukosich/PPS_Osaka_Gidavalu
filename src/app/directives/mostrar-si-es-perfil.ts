import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { RolPerfilService } from '../services/rol-perfil-service';

@Directive({
  selector: '[appMostrarSiEsPerfil]'
})
export class MostrarSiEsPerfil {

    private perfilesPermitidos: number[] = [];

    constructor(
        private templateRef: TemplateRef<any>,
        private viewContainer: ViewContainerRef,
        private rolPerfilService: RolPerfilService
    ) { }

    @Input()
    set appMostrarSiEsPerfil(perfiles: number[] | number) {
        this.viewContainer.clear();
        this.perfilesPermitidos = Array.isArray(perfiles) ? perfiles : [perfiles];
        this.verificarRolAsync();
    }

    private async verificarRolAsync() {
        const perfilUsuario = await this.rolPerfilService.obtenerPerfilEmpleadoLogueado();
        //console.log("perfil USUARIO", perfilUsuario);

        if (perfilUsuario!=undefined && this.perfilesPermitidos.includes(perfilUsuario)) {
            this.viewContainer.createEmbeddedView(this.templateRef);
        }
    }

}
