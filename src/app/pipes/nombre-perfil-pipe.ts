import { Pipe, PipeTransform } from '@angular/core';
import { EPerfilEmpleado } from '../enums/EPerfilEmpleado';

@Pipe({
  name: 'nombrePerfil',
})
export class NombrePerfilPipe implements PipeTransform {
  transform(value: EPerfilEmpleado): string {
    return EPerfilEmpleado[value];
  }
}
