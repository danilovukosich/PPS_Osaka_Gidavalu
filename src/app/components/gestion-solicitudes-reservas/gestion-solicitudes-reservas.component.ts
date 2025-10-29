import { Component, OnInit } from '@angular/core';
import { EEstadoSolicitudReserva } from 'src/app/enums/EEstadoSolicitudReserva';
import { SolicitudReserva } from 'src/app/models/solicitud-reserva';
import { AuthService } from 'src/app/services/auth-service';
import { SolicitudReservaService } from 'src/app/services/solicitud-reserva-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { IonContent, IonList, IonItem, IonAvatar, IonLabel, IonButton } from "@ionic/angular/standalone";
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-gestion-solicitudes-reservas',
  templateUrl: './gestion-solicitudes-reservas.component.html',
  styleUrls: ['./gestion-solicitudes-reservas.component.scss'],
  imports: [IonButton, IonList, 
    IonItem, 
    IonAvatar, 
    DatePipe, 
    CommonModule, 
    ReactiveFormsModule,
    IonContent,
    IonLabel]
})
export class GestionSolicitudesReservasComponent  implements OnInit {

    solicitudesReservas!:SolicitudReserva[];
    public EEstadoSolicitudReserva=EEstadoSolicitudReserva;
    constructor(
                private solicitudReservaService:SolicitudReservaService,
                private authService: AuthService,
                private spinner: SpinnerService,

    ) { }

    async ngOnInit() 
    {
        this.solicitudesReservas = await this.solicitudReservaService.obtenerSolicitudesReservasPorEstado(EEstadoSolicitudReserva.Pendiente);

        console.log('solicitudes reservas:', this.solicitudesReservas);
    }


    //rechazar reserva y asignar reserva
}
