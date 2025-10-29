import { EEstadoSolicitudReserva } from './../../enums/EEstadoSolicitudReserva';
import { Mesa } from './../../models/mesa';
import { IonContent, IonButton, IonButtons, IonFab, IonSelect, IonList, IonSelectOption, IonFabButton, IonItem, IonInput, IonLabel, IonCard, IonCardContent, IonModal, IonHeader, IonToolbar, IonTitle, IonDatetime, IonAvatar } from '@ionic/angular/standalone';
import { Component, OnInit, ViewChild } from '@angular/core';
import { NgToastComponent } from 'ng-angular-popup';
import { SpinnerComponent } from '../spinner/spinner.component';
import { MesaService } from 'src/app/services/mesa-service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SolicitudReserva } from 'src/app/models/solicitud-reserva';
import { SolicitudReservaService } from 'src/app/services/solicitud-reserva-service';
import { AuthService } from 'src/app/services/auth-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { DatePipe } from '@angular/common';

@Component({
	selector: 'app-solicitud-reservas',
	templateUrl: './solicitud-reservas.component.html',
	styleUrls: ['./solicitud-reservas.component.scss'],
	imports: [IonAvatar, IonContent, 
        IonButton, 
        IonFab,
        IonItem,
        IonLabel,
        ReactiveFormsModule,
        RouterLink,
        IonList,
        DatePipe
    ],
})
export class SolicitudReservasComponent implements OnInit {

    
    solicitudesReservas!:SolicitudReserva[];
    userId!:string;
    public EEstadoSolicitudReserva=EEstadoSolicitudReserva;

    constructor(
                private solicitudReservaService:SolicitudReservaService,
                private authService: AuthService,
                private spinner: SpinnerService,
    ) {}

	async ngOnInit() {

        try {
            this.spinner.show();
            await this.authService
                .getUsuarioActual()
                .then(({ data: { user } }) => {
                    if (user) {
                        this.userId = user.id;
                    }
                })
                .catch(error => console.error(error));
            console.log('ID del usuario:', this.userId);
        } catch (error) {
            console.log(error);
        } finally {
            this.spinner.hide();
        }
        
        this.solicitudesReservas = await this.solicitudReservaService.obtenerSolicitudesReservasCliente(this.userId);
    
        console.log('solicitudes reservas:', this.solicitudesReservas);
       
    }


}
