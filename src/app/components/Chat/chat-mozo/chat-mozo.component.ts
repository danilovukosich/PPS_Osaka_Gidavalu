import { RolPerfilService } from './../../../services/rol-perfil-service';
import { EEstadoReserva } from './../../../enums/EEstadoReserva';
import { Component, OnInit, ViewChild } from '@angular/core';
import { IonContent, IonHeader, IonToolbar, IonButtons, IonButton, IonTitle, IonModal, IonList, IonItem, IonLabel, IonAvatar, IonCardContent } from "@ionic/angular/standalone";
import { NgToastComponent, NgToastService } from 'ng-angular-popup';
import { TABLA_MENSAJES, TABLA_RESERVAS } from 'src/app/constantes';
import { Mensaje } from 'src/app/models/mensaje';
import { HorarioReservaPipe } from 'src/app/pipes/horario-reserva-pipe';
import { ChatService } from 'src/app/services/chat-service';
import { ReservaService } from 'src/app/services/reserva-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { AuthService } from 'src/app/services/auth-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Notificacion } from 'src/app/models/notificacion';
import { NotificacionesService } from 'src/app/services/notificaciones-service';

@Component({
	selector: 'app-chat-mozo',
	templateUrl: './chat-mozo.component.html',
	styleUrls: ['./chat-mozo.component.scss'],
	standalone: true,
    imports: [IonContent, IonHeader, IonToolbar, IonButtons, IonButton, IonTitle, IonModal, IonList, IonLabel,
        IonItem,
        IonAvatar,
     HorarioReservaPipe,CommonModule, FormsModule,NgToastComponent],
})
export class ChatMozoComponent implements OnInit {
	@ViewChild(IonModal) modalChat!: IonModal;

	EEstadoReserva = EEstadoReserva;
	modalChatAbierto = false;
	reservasActivas: any[] = [];

    mensajes: Mensaje[] = [];
    mensaje!:string;
    userId: any;
    reservaSeleccionada!:string;

    nroMesaChat!: number;
    nombreClienteChat!: string;
    clienteReservaSeleccionada!: string;

	constructor(
		private spinnerService: SpinnerService,
		private reservaService: ReservaService,
		private supabaseService: SupabaseService,
		private toast: NgToastService,
        private chatService:ChatService,
        private authService: AuthService,
        private notificacionesService:NotificacionesService,
        
	) {}

	async ngOnInit() {
		try {
			this.spinnerService.show();

            await this.authService
                .getUsuarioActual()
                .then(({ data: { user } }) => {
                    if (user) {
                        this.userId = user.id;
                    }
                })
                .catch(error => console.error(error));
            
            console.log('ID del usuario:', this.userId);


			this.reservasActivas = await this.reservaService.traerReservasEstado(EEstadoReserva.Activa);
			this.supabaseService.subscribeToChanges((change: any) => {
				this.reservaService.traerReservasEstado(EEstadoReserva.Activa).then(res => {
					this.reservasActivas = res;
					console.log(res);
				});
			}, TABLA_RESERVAS);

			console.log('Reservas activas:', this.reservasActivas);
		} catch (err: any) {
			this.toast.danger('No se pudieron obtener las reservas: ' + err.message);
			console.log(err);
		} finally {
			this.spinnerService.hide();
		}
	}


   
    

	async abrirModalChat(idReserva: string, nroMesa:number, nombreCliente:string, clienteId:string) {
		try {
			this.spinnerService.show();
            this.nroMesaChat = nroMesa;
            this.nombreClienteChat = nombreCliente;
            this.mensajes = await this.chatService.traerMensajes(idReserva);
            this.supabaseService.subscribeToChanges((change: any) => {
                this.chatService.traerMensajes(idReserva).then(res => {
                    this.mensajes = res;
                    console.log(res);
                });
            }, TABLA_MENSAJES);

            this.reservaSeleccionada = idReserva;
            this.clienteReservaSeleccionada = clienteId;
            
			// this.mesasDisponibles = await this.mesaService.obtenerMesasDisponibles();
			// console.log("Mesas disponibles:", this.mesasDisponibles);
			this.modalChatAbierto = true;
		} catch (err: any) {
            this.toast.danger("No se pudieron obtener los mensajes: " + err.message);
            console.log(err);
		} finally {
			this.spinnerService.hide();
		}
	}

    async enviarMensaje()
    {
        console.log('mesaje', this.mensaje ?? 'nada');
        
        try {

            if (this.mensaje != "" && this.mensaje != " " && this.mensaje !== "" && this.mensaje != null && this.mensaje != undefined) 
            {

                const mensaje:Mensaje={
                    mensaje: this.mensaje,
                    usuarioId:this.userId,
                    reservaId:this.reservaSeleccionada
                }
                console.log("mensaje construido",mensaje);

                const noti:Notificacion = {
                                titulo: `El mozo respondió tu consulta!`,
                                contenido: this.mensaje
                            }
                await this.notificacionesService.sendPushNotificationPorId(noti, this.clienteReservaSeleccionada);
                
    
                await this.chatService.mandarMensaje(mensaje);

                this.mensaje="";
            }
            else{
                this.toast.warning("Escriba algo antes de enviar un mensaje");
                console.log('mesaje vacio');
            }

        } catch (error) {
            console.log(error);
            
        }
        
    }

	async cerrarModalChat() {
		this.modalChat.dismiss(null, 'cancel');
		this.modalChatAbierto = false;
		
        this.nroMesaChat = 0;
        this.nombreClienteChat = '';

	}
}
