import { Pipe, PipeTransform } from '@angular/core';
import { format, toZonedTime } from 'date-fns-tz';


@Pipe({
  name: 'horarioReserva'
})
export class HorarioReservaPipe implements PipeTransform {

    transform(value: string | Date): string {
        if (!value) return '';

        const utcDate = new Date(value);
        const timeZone = 'America/Argentina/Buenos_Aires';

        // Convertir a hora Argentina
        const zonedDate = toZonedTime(utcDate, timeZone);

        // Formatear solo hora:minuto (ejemplo: 14:35)
        return format(zonedDate, 'HH:mm', { timeZone });
    }

}
