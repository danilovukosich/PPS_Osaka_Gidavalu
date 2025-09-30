import { Component, OnInit, ViewChild } from '@angular/core';
import { IonContent, IonHeader, IonToolbar, IonButtons, IonButton, IonTitle, IonModal, IonInput, IonFabButton, IonLabel, IonCard, IonCardContent } from "@ionic/angular/standalone";
import { SpinnerService } from 'src/app/services/spinner-service';

@Component({
  selector: 'app-chat-mozo',
  templateUrl: './chat-mozo.component.html',
  styleUrls: ['./chat-mozo.component.scss'],
  standalone:true,
  imports : [
    IonContent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonButton,
    IonTitle,
    IonModal,
    
      

  ]
})
export class ChatMozoComponent  implements OnInit {

    @ViewChild(IonModal) modalChat!: IonModal;

    modalChatAbierto = false;

    constructor(private spinnerService:SpinnerService) { }

    ngOnInit() {}



    async abrirModalChat(idReserva: string) {
        try {
            this.spinnerService.show()
            // this.reservaSeleccionada = reserva;
            // this.mesasDisponibles = await this.mesaService.obtenerMesasDisponibles();
            // console.log("Mesas disponibles:", this.mesasDisponibles);
            this.modalChatAbierto = true;
        } catch (err: any) {
            //this.toast.danger("No se pudieron obtener las mesas disponibles: " + err.message);
            console.log(err);
        }
        finally {
            this.spinnerService.hide()
        }

    }

    async cerrarModalChat() {
        this.modalChat.dismiss(null, 'cancel');
        this.modalChatAbierto = false;
        //this.reservaSeleccionada = null;
    }

    
}
