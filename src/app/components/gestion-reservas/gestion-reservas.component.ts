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

    constructor(
        private supabaseService: SupabaseService,
        private reservaService: ReservaService,
        private spinnerService: SpinnerService,
        private toast:NgToastService,
        private mesaService:MesaService
    ) { }

    async ngOnInit() {

        try {
            this.spinnerService.show()
            this.reservas = await this.reservaService.traerReservasPendientes();
            this.supabaseService.subscribeToChanges((change: any) => {
                this.reservaService.traerReservasPendientes().then(res => {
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


    async asignarMesaAReserva(mesaId:string) 
    {
        try {
            await this.reservaService.modificarReserva(this.reservaSeleccionada.id, {estado:2, mesaId:mesaId});
            this.mesasDisponibles = await this.mesaService.obtenerMesasDisponibles();
            this.cerrarModal();
            this.toast.success("¡Mesa asignada exitosamente!");

        } catch (err:any) {
            
            this.toast.danger("No se pudieron obtener las mesas disponibles: " + err.message);
        }
       
    }


    async abrirModal(reserva: any) {
        try {
            this.spinnerService.show()
            this.reservaSeleccionada = reserva;
            this.mesasDisponibles = await this.mesaService.obtenerMesasDisponibles();
            console.log("Mesas disponibles:", this.mesasDisponibles);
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
