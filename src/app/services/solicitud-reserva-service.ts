import { EEstadoSolicitudReserva } from './../enums/EEstadoSolicitudReserva';
import { ERolUsuario } from './../enums/ERolUsuario';
import { Injectable } from '@angular/core';
import { SolicitudReserva } from '../models/solicitud-reserva';
import { Notificacion } from '../models/notificacion';
import { SupabaseService } from './supabase-service';
import { NotificacionesService } from './notificaciones-service';
import { QUERY_SOLICITUDES_RESERVAS, TABLA_SOLICITUD_RESERVAS } from '../constantes';

@Injectable({
  providedIn: 'root'
})
export class SolicitudReservaService {
  
    ERolUsuario=ERolUsuario;
    EEstadoSolicitudReserva=EEstadoSolicitudReserva;
    
    constructor(private supabaseService: SupabaseService, private notificacionesService: NotificacionesService) {}
    



    async realizarSolicitudReserva(clienteId: string, fecha:Date) 
    {
        try {

            const reserva: SolicitudReserva = {
                clienteId: clienteId,
                usuarioId:clienteId,
                estado: 0,
                fechaHora:fecha,
            };

            const data = await this.supabaseService.insertar(reserva, TABLA_SOLICITUD_RESERVAS);
            console.log('DATA', data);
            const noti: Notificacion = {
                titulo: 'Solicitud de reserva',
                contenido: '¡Tenes una nueva Reserva!',
            };

            await this.notificacionesService.sendPushNotificationPorRoles(noti, [ERolUsuario.Duenio, ERolUsuario.Supervisor]);

            return data;

        } catch (error) {
            return error;
        }
    }

    async modificarSolicitudReserva(reservaId: string, campos: any) {
        await this.supabaseService.actualizarPorId(TABLA_SOLICITUD_RESERVAS, reservaId, campos);
    }


    async obtenerSolicitudesReservasCliente(clienteId:string)
    {
        return await this.supabaseService.obtenerConFiltro(TABLA_SOLICITUD_RESERVAS, QUERY_SOLICITUDES_RESERVAS, 'clienteId', clienteId)
    }

    async obtenerSolicitudesReservasPorEstado(estado:EEstadoSolicitudReserva) {
        return await this.supabaseService.obtenerConFiltro(TABLA_SOLICITUD_RESERVAS, QUERY_SOLICITUDES_RESERVAS, 'estado', estado)
    }
}
