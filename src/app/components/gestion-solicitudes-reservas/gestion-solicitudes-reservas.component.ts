import { Component, OnInit, ViewChild } from '@angular/core';
import { EEstadoSolicitudReserva } from 'src/app/enums/EEstadoSolicitudReserva';
import { SolicitudReserva } from 'src/app/models/solicitud-reserva';
import { AuthService } from 'src/app/services/auth-service';
import { SolicitudReservaService } from 'src/app/services/solicitud-reserva-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { IonContent, 
    IonList, 
    IonItem, 
    IonAvatar, 
    IonLabel, 
    IonButton, 
    IonModal, 
    IonFabButton, 
    IonCardContent, 
    IonCard, 
    IonButtons,
    IonSelect,
    IonSelectOption,
    IonToolbar,
    IonHeader,
    IonTitle
 } from "@ionic/angular/standalone";
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TABLA_SOLICITUD_RESERVAS } from 'src/app/constantes';
import { SupabaseService } from 'src/app/services/supabase-service';
import { Mesa } from 'src/app/models/mesa';
import { MesaService } from 'src/app/services/mesa-service';
import { NgToastService } from 'ng-angular-popup';

@Component({
  selector: 'app-gestion-solicitudes-reservas',
  templateUrl: './gestion-solicitudes-reservas.component.html',
  styleUrls: ['./gestion-solicitudes-reservas.component.scss'],
  imports: [IonButtons, IonCard, IonCardContent, IonButton, IonList, 
    IonItem, 
    IonAvatar, 
    DatePipe, 
    CommonModule, 
    ReactiveFormsModule,
    IonContent,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonButtons,
    IonToolbar,
    IonHeader,
    IonModal,
    IonTitle]
})
export class GestionSolicitudesReservasComponent  implements OnInit {

    solicitudesReservas!:SolicitudReserva[];
    EEstadoSolicitudReserva=EEstadoSolicitudReserva;
    reservaForm!: FormGroup;
    @ViewChild(IonModal) modalAsignacionReserva!: IonModal;
    modalAsignacionAbierto = false;


    constructor(
                private solicitudReservaService:SolicitudReservaService,
                private supabaseService: SupabaseService,
                private form: FormBuilder,
                private spinnerService: SpinnerService,
                private mesaService:MesaService,
                 private toast:NgToastService,

    ) { }

    async ngOnInit() 
    {
        this.solicitudesReservas = await this.solicitudReservaService.obtenerSolicitudesReservasPorEstado(EEstadoSolicitudReserva.Pendiente);
        this.supabaseService.subscribeToChanges((change: any) => {
            this.solicitudReservaService.obtenerSolicitudesReservasPorEstado(EEstadoSolicitudReserva.Pendiente).then(res => {
                this.solicitudesReservas = res;
                console.log(res);
                
            });
        }, TABLA_SOLICITUD_RESERVAS);

        this.reservaForm = this.form.group({
            mesaId: [null, Validators.required],
        });

        console.log('solicitudes reservas:', this.solicitudesReservas);
    }


    //rechazar reserva y asignar reserva

    async rechazarReserva(solicitudReservaId:string)
    {
        this.solicitudReservaService.modificarSolicitudReserva(solicitudReservaId, {estado: EEstadoSolicitudReserva.Rechazada});
    }

    reservaSeleccionada!: SolicitudReserva | undefined;
    mesasDisponibles!:Mesa[];

    async abrirModalAsignacionMesaReserva(solicitudReservaId:SolicitudReserva)
    {
        //abrir modal y setear id de reserva
      
        try {
            this.spinnerService.show()

            this.reservaSeleccionada = solicitudReservaId;
            this.mesasDisponibles = await this.mesaService.obtenerTodasLasMesas();
            console.log("Mesas disponibles:", this.mesasDisponibles, this.reservaSeleccionada);
            this.modalAsignacionAbierto = true;
        } catch (err:any) {
            this.toast.danger("No se pudieron obtener las mesas disponibles: " + err.message);
            console.log(err);
        }
        finally {
            this.spinnerService.hide()
        }

    }

    async aprobarSolicitudReserva()
    {
        this.toast.success('Mesa asignada!')
        const mesaId = this.reservaForm.get('mesaId')?.value;

        if (this.reservaForm.valid) 
        {
            if(!this.reservaSeleccionada)
            {
                this.toast.warning('No seleccionó una reserva!');
                return;
            }
            
            const existeConflicto = await this.supabaseService.existeSolicitudReservaActiva(mesaId, this.reservaSeleccionada?.fechaHora);
            if (existeConflicto) {
                this.toast.warning('Ya existe una reserva activa para esa mesa en ese rango horario!');
                return;
            }

            /////////////////////Poner Spinener y Toast
            ////Envio de mails
            ////Escaneo de QR de mesa
            await this.solicitudReservaService.modificarSolicitudReserva(this.reservaSeleccionada?.id ?? '' , { estado: EEstadoSolicitudReserva.Aceptada, mesaId: mesaId })
            
            this.cerrarModalAsignacionMesaReserva()
        }
    }

    cerrarModalAsignacionMesaReserva() {
        this.reservaForm.reset();
       
        this.modalAsignacionReserva.dismiss(null, "cancel");
        this.modalAsignacionAbierto = false;
        this.reservaSeleccionada = undefined;
    }
}
