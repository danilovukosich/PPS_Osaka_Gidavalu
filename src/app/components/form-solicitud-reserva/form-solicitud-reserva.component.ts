import { SupabaseService } from 'src/app/services/supabase-service';
import { Mesa } from './../../models/mesa';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent, IonButton, IonButtons, IonFab, IonSelect, IonSelectOption, IonFabButton, IonItem, IonInput, IonLabel, IonCard, IonCardContent, IonModal, IonHeader, IonToolbar, IonTitle, IonDatetime } from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
import { AuthService } from 'src/app/services/auth-service';
import { MesaService } from 'src/app/services/mesa-service';
import { SolicitudReservaService } from 'src/app/services/solicitud-reserva-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-form-solicitud-reserva',
  templateUrl: './form-solicitud-reserva.component.html',
  styleUrls: ['./form-solicitud-reserva.component.scss'],
    imports: [IonDatetime, IonContent,
        IonButton,
        IonHeader,
        IonCardContent,
        IonToolbar,
        IonButtons,
        IonTitle,
        IonItem,
        IonLabel,
        IonSelect,
        IonSelectOption,
        ReactiveFormsModule,
        CommonModule]
})
export class FormSolicitudReservaComponent  implements OnInit {


    reservaForm!: FormGroup;
    minDate!:string;
    mesas!:Mesa[];

    fechaSeleccionada!: Date;
    fechaActual!: string;
    minHora!: string;
    userId!: string;

    constructor(private mesasService: MesaService, 
                private form: FormBuilder,
                private router:Router,
                private toast:NgToastService,
                private solicitudReservaService:SolicitudReservaService,
                private spinner: SpinnerService,
                private authService: AuthService,
                private supabaseService:SupabaseService
    ){
        const hoy = new Date();

        this.minDate = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 19); 
    }

    
    


    async ngOnInit() 
    {

        this.mesas=await this.mesasService.obtenerTodasLasMesas();
        const hoy = new Date();
        this.minDate = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 19); 

        this.reservaForm = this.form.group({
            fecha: [null, Validators.required],
            hora: [null, Validators.required],
            //mesaId: [null, Validators.required],
        });

        this.reservaForm.get('fecha')?.valueChanges.subscribe(fecha => {
            
            this.fechaActual = this.minDate = hoy.toISOString().slice(0, 10);
            console.log('FECHA selecs', this.fechaActual);

        });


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
    }

  


    volver() {
        this.reservaForm.reset();
        this.router.navigate([`/home/solicitud-reservas`]);
    }


    //validacion manual de fecha y hora
    async solicitarReserva() {

        console.log('FORM:',this.reservaForm.value);
        
        const fechaISO = this.reservaForm.get('fecha')?.value; // 2025-10-27T00:00:00.000Z
        const horaISO = this.reservaForm.get('hora')?.value;  // 2025-10-27T14:30:00.000Z
       
        //const mesaId = this.reservaForm.get('mesaId')?.value; 

        if (fechaISO && horaISO) {
            const fecha = new Date(fechaISO);
            const hora = new Date(horaISO);

            // Combinamos la fecha y la hora
            this.fechaSeleccionada = new Date(
                fecha.getFullYear(),
                fecha.getMonth(),
                fecha.getDate(),
                hora.getHours(),
                hora.getMinutes(),
                0
            );
            
        }

        if(this.reservaForm.valid)
        {
           
            // const existeConflicto = await this.supabaseService.existeSolicitudReservaActiva(mesaId, this.fechaSeleccionada);

            // if (existeConflicto) {
            //     this.toast.warning('Ya existe una reserva activa para esa mesa en ese rango horario!');
            //     return;
            // }

            await this.solicitudReservaService.realizarSolicitudReserva(this.userId, this.fechaSeleccionada)
            this.toast.success('¡Reserva realizada con éxito!')
            this.router.navigate([`/home/solicitud-reservas`]);
        } 
        else
        {
            this.toast.danger("¡Seleccione todos los campos!")
        }
    }

}
