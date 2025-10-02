import { EEstadoReserva } from './../../enums/EEstadoReserva';
import { Reserva } from './../../models/reserva';
import { MesaService } from 'src/app/services/mesa-service';
import { Component, OnInit, ViewChild } from '@angular/core';
import {
    IonButton,
    IonList,
    IonContent,
    IonItem,
    IonAvatar,
    IonLabel,
    IonHeader,
    IonModal,
    IonToolbar,
    IonButtons,
    IonTitle,
} from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
import { TABLA_RESERVAS } from 'src/app/constantes';
import { EstadoReservaPipe } from 'src/app/pipes/estado-reserva-pipe';
import { HorarioReservaPipe } from 'src/app/pipes/horario-reserva-pipe';
import { ReservaService } from 'src/app/services/reserva-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { ETipoMesa } from 'src/app/enums/ETipoMesa';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import { Notificacion } from 'src/app/models/notificacion';

@Component({
    selector: 'app-gestion-reservas',
    templateUrl: './gestion-reservas.component.html',
    styleUrls: ['./gestion-reservas.component.scss'],
    standalone: true,
    imports: [
        IonLabel,
        IonList,
        IonItem,
        IonAvatar,
        EstadoReservaPipe,
        HorarioReservaPipe,
        IonButton,
        IonModal,
        IonHeader,
        IonToolbar,
        IonButton,
        IonButtons,
        IonTitle,
        IonContent,
    ],
})
export class GestionReservasComponent implements OnInit {
    reservas: any[] = [];
    mesasDisponibles: any[] = [];
    @ViewChild(IonModal) modalAsignacion!: IonModal;
    reservaSeleccionada: any = null;
    modalAbierto = false;
    ETipoMesa = ETipoMesa;
    EEstadoReserva=EEstadoReserva;

    constructor(
        private supabaseService: SupabaseService,
        private reservaService: ReservaService,
        private spinnerService: SpinnerService,
        private toast:NgToastService,
        private mesaService:MesaService,
         private notificacionesService:NotificacionesService,
    ) { }

    async ngOnInit() {

        try {
            this.spinnerService.show()
            this.reservas = await this.reservaService.traerReservasEstado(1);
            this.supabaseService.subscribeToChanges((change: any) => {
                this.reservaService.traerReservasEstado(EEstadoReserva.Pendiente).then(res => {
                    this.reservas = res;
                    console.log(res);
                    
                });
            }, TABLA_RESERVAS);
           
            console.log("Reservas pendientes:", this.reservas);
           
        } catch (err:any) {
            this.toast.danger("No se pudieron obtener las reservas: " + err.message);
            console.log(err);
        }
        finally{
            this.spinnerService.hide()
        }
        
    }


    async asignarMesaAReserva(mesa:any) 
    {
        try {
            await this.reservaService.modificarReserva(this.reservaSeleccionada.id, {estado:EEstadoReserva.Activa, mesaId:mesa.id});
            const noti:Notificacion = {
                            titulo: `Mesa nro. ${mesa.numeroMesa} asignada!`,
                            contenido:'Ya podes escanear el qr de tu mesa para hacer tu pedido.'
                        }
            await this.notificacionesService.sendPushNotificationPorId(noti, this.reservaSeleccionada.clienteId);
            this.mesasDisponibles = await this.mesaService.obtenerMesasDisponibles();
            this.cerrarModal();
            this.toast.success("¡Mesa asignada exitosamente!");

        } catch (err:any) {
            
            this.toast.danger("No se pudieron obtener las mesas disponibles: " + err.message);
        }
       
    }

    async rechazarReserva(reserva:any) {
        try {
            await this.reservaService.modificarReserva(reserva.id, { estado: EEstadoReserva.Cancelada});

            const noti: Notificacion = {
                titulo: 'Solicitud de mesa rechazada',
                contenido: '¡Se rechazo tu solicitud de mesa!'
            }

            await this.notificacionesService.sendPushNotificationPorId(noti, reserva.clienteId);
            this.cerrarModal();
            this.toast.success("¡Mesa rechazada exitosamente!");

        } catch (err: any) {

            this.toast.danger("No se pudieron obtener las mesas disponibles: " + err.message);
        }

    }


    async abrirModal(reserva: any) {
        try {
            this.spinnerService.show()
            this.reservaSeleccionada = reserva;
            this.mesasDisponibles = await this.mesaService.obtenerMesasDisponibles();
            console.log("Mesas disponibles:", this.mesasDisponibles, this.reservaSeleccionada);
            this.modalAbierto = true;
        } catch (err:any) {
            this.toast.danger("No se pudieron obtener las mesas disponibles: " + err.message);
            console.log(err);
        }
        finally{
            this.spinnerService.hide()
        }
        
    }

    async cerrarModal() {
        this.modalAsignacion.dismiss(null, 'cancel');
        this.modalAbierto = false;
        this.reservaSeleccionada = null;
    }
}
