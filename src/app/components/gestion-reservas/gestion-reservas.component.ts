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
import { TABLA_RESERVAS } from 'src/app/constantes';
import { Reserva } from 'src/app/models/reserva';
import { EstadoReservaPipe } from 'src/app/pipes/estado-reserva-pipe';
import { HorarioReservaPipe } from 'src/app/pipes/horario-reserva-pipe';
import { ReservaService } from 'src/app/services/reserva-service';
import { SupabaseService } from 'src/app/services/supabase-service';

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
    @ViewChild(IonModal) modalAsignacion!: IonModal;
    reservaSeleccionada: any = null;
    modalAbierto = false;

    constructor(
        private supabaseService: SupabaseService,
        private reservaService: ReservaService
    ) { }

    async ngOnInit() {
        this.reservas = await this.reservaService.traerReservasPendientes();
        console.log(this.reservas);
    }


    async asignarMesaAReserva() { }

    cancel() {

        this.modalAsignacion.dismiss(null, 'cancel');
    }

    abrirModal(reserva: any) {
        this.reservaSeleccionada = reserva;
        this.modalAbierto = true;
    }

    cerrarModal() {
        this.modalAbierto = false;
        this.reservaSeleccionada = null;
    }
}
