import { Pipe, PipeTransform } from '@angular/core';
import { ERolUsuario } from '../enums/ERolUsuario';

@Pipe({
  name: 'nombreRol',
})
export class NombreRolPipe implements PipeTransform {
  transform(value: ERolUsuario): string {
    switch (value) {
      case ERolUsuario.Duenio:
        return 'Dueño';
      case ERolUsuario.ClienteRegistrado:
        return 'Cliente';
      default:
        return ERolUsuario[value];
    }
  }
}
