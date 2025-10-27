import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent, IonButton, IonButtons, IonFab, IonSelect, IonSelectOption, IonFabButton, IonItem, IonInput, IonLabel, IonCard, IonCardContent, IonModal, IonHeader, IonToolbar, IonTitle, IonDatetime } from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
import { MesaService } from 'src/app/services/mesa-service';


@Component({
  selector: 'app-form-solicitud-reserva',
  templateUrl: './form-solicitud-reserva.component.html',
  styleUrls: ['./form-solicitud-reserva.component.scss'],
    imports: [IonDatetime, IonContent,
        IonButton,
        IonFab,
        IonModal,
        IonHeader,
        IonCard,
        IonCardContent,
       
        IonToolbar,
        IonButtons,
        IonTitle,
        IonItem,
        IonLabel,
        IonSelect,
        IonSelectOption,
        ReactiveFormsModule]
})
export class FormSolicitudReservaComponent  implements OnInit {


    reservaForm!: FormGroup;
    minDate!:string;
    minTime!:string;
    cargando = false;

    mesas = [
        { id: 1, numero: 1 },
        { id: 2, numero: 2 },
        { id: 3, numero: 3 },
    ];

    constructor(private mesasService: MesaService, 
                private form: FormBuilder,
                private router:Router,
                private toast:NgToastService
    ){
        const hoy = new Date();

        this.minDate = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 19); 
    }

    
    fechaSeleccionada!:string;
    fechaActual!:string;

    minHora!: string;
    ngOnInit() {
        const hoy = new Date();
        
        this.minDate = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 19); 

        console.log(this.minDate);
        

        this.reservaForm = this.form.group({
            mesaId: [null, Validators.required],
            fecha: [null, Validators.required],
            hora: [null, Validators.required],
        });

        this.reservaForm.get('fecha')?.valueChanges.subscribe(fecha => {
            this.fechaSeleccionada = fecha.slice(0, 10);
            this.fechaActual = this.minDate = hoy.toISOString().slice(0, 10);
            console.log('FECHA selecs', this.fechaSeleccionada, this.fechaActual);

        });
    }

  


    volver() {
        this.reservaForm.reset();
        this.router.navigate([`/home/solicitud-reservas`]);
    }


    //validacion manual de fecha y hora
    async solicitarReserva() {

        const fechaISO = this.reservaForm.get('fecha')?.value; // 2025-10-27T00:00:00.000Z
        const horaISO = this.reservaForm.get('hora')?.value;  // 2025-10-27T14:30:00.000Z
        console.log('🗓️ Fecha :', fechaISO);
        console.log('🕓 Hora :', horaISO);
        if (fechaISO && horaISO) {
            const fecha = new Date(fechaISO);
            const hora = new Date(horaISO);

            // Combinamos la fecha y la hora
            const fechaCompleta = new Date(
                fecha.getFullYear(),
                fecha.getMonth(),
                fecha.getDate(),
                hora.getHours(),
                hora.getMinutes(),
                0
            );

            console.log('🕓 Fecha unificada:', fechaCompleta.toISOString());
            // Ejemplo → "2025-10-27T14:30:00.000Z"
            
            
        }

        if(this.reservaForm.valid)
        {

        } 
        else
        {
            this.toast.danger("Datos invalidos")
        }
    }

}
