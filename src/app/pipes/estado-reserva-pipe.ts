import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'estadoReserva'
})
export class EstadoReservaPipe implements PipeTransform {

    transform(estadoReserva: number | null): string {
        switch (estadoReserva) {
            case 1: return 'Pendiente';
            case 2: return 'Activa';
            case 3: return 'Finalizada';
    
            default: return '---';
        }
    }

    
}
