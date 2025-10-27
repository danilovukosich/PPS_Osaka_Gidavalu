import { Mesa } from './../../models/mesa';
import { IonContent, IonButton, IonButtons, IonFab, IonSelect, IonSelectOption, IonFabButton, IonItem, IonInput, IonLabel, IonCard, IonCardContent, IonModal, IonHeader, IonToolbar, IonTitle, IonDatetime } from '@ionic/angular/standalone';
import { Component, OnInit, ViewChild } from '@angular/core';
import { NgToastComponent } from 'ng-angular-popup';
import { SpinnerComponent } from '../spinner/spinner.component';
import { MesaService } from 'src/app/services/mesa-service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
	selector: 'app-solicitud-reservas',
	templateUrl: './solicitud-reservas.component.html',
	styleUrls: ['./solicitud-reservas.component.scss'],
	imports: [IonDatetime, IonContent, 
        IonButton, 
        IonFab, 
        IonModal, 
        IonHeader, 
        IonCard, 
        IonCardContent, 
        NgToastComponent, 
        SpinnerComponent,
        IonToolbar,
        IonButtons,
        IonTitle,
        IonItem,
        IonLabel,
        IonSelect,
        IonSelectOption,
        ReactiveFormsModule,
        RouterLink
    ],
})
export class SolicitudReservasComponent implements OnInit {

    @ViewChild(IonModal) modalReserva!: IonModal;
    reservaForm!: FormGroup;
    minDate = new Date().toISOString();
    cargando = false;

    mesas = [
        { id: 1, numero: 1 },
        { id: 2, numero: 2 },
        { id: 3, numero: 3 },
    ];

    constructor(private mesasService: MesaService, private form: FormBuilder, ) {}

	ngOnInit() {
        this.reservaForm = this.form.group({
            mesaId: [null, Validators.required],
            fechaHorario: [null, Validators.required],
        });
        console.log(this.mesas[0]);
        
    }


    cancel() {
        // this.resetForm();
        // this.imageSelected = undefined;
        // this.imagePreviewUrl = null;
        this.modalReserva.dismiss(null, "cancel");
    }


    async solicitarReserva() {}
}
