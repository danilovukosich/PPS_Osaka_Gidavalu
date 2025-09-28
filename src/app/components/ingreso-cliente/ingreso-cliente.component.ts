import { Reserva } from './../../models/reserva';
import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { Router } from '@angular/router';
import { IonButton, IonContent, IonFab  } from "@ionic/angular/standalone";
import { NgToastService } from "ng-angular-popup";
import { TABLA_RESERVAS } from "src/app/constantes";
import { AuthService } from "src/app/services/auth-service";
import { QrService } from "src/app/services/qr-service";
import { ReservaService } from "src/app/services/reserva-service";
import { SupabaseService } from "src/app/services/supabase-service";

@Component({
    selector: 'app-ingreso-cliente',
    templateUrl: './ingreso-cliente.component.html',
    styleUrls: ['./ingreso-cliente.component.scss'],
    standalone: true,
    imports: [IonContent, IonButton,
    IonFab, CommonModule]
})
export class IngresoClienteComponent implements OnInit {

    reservaActiva:any =false;
    idClienteActual: any;

	constructor(
		private reservaService: ReservaService,
		private authService: AuthService,
		private toast: NgToastService,
        private supabaseService:SupabaseService,
        private qrService:QrService,
        private router:Router
	) {}

	
	async ngOnInit() {
		await this.authService
			.getUsuarioActual()
			.then(({ data: { user } }) => {
				if (user) {
					console.log("Usuario ID:", user.id);
					this.idClienteActual = user.id;
				}
			})
			.catch((error) => console.error(error));

        // this.reservaActiva= await this.supabaseService.existeReservaEstados(this.idClienteActual, [2]);
        //     console.log("Tiene reserva activa: ",this.reservaActiva);
            
        // this.supabaseService.subscribeToChanges((change: any) => {
        //     this.supabaseService.existeReservaEstados(this.idClienteActual, [2]).then(res => {
        //         this.reservaActiva = res;
        //     });
        // }, TABLA_RESERVAS);

	}


    async solicitarMesa()
    {
        try 
        {
            const mesaSolicitada=await this.reservaService.realizarReserva(this.idClienteActual);
            if (mesaSolicitada == false)
            {
                this.toast.danger('¡Ya existe una solicitud a su nombre!')
            }
            else
            {
                this.toast.success('¡Mesa solicitada con exito!')
            }


        } catch (error) {
            throw error;
        }
    }


    async escanearQrMesa() 
    {
        if(this.reservaActiva)
        {
            const data = await this.qrService.scanQrRawValue();
            
            if(data==this.reservaActiva[0].mesaId)
            {
                this.router.navigate([`/home/pedido-cliente/${data}`]);
            }
            else
            {
                this.toast.danger("¡No tenes asignada esta mesa!");
            }
        }
        else
        {
            this.toast.danger("Debe solicitar una mesa para realizar el pedido!");
        }
    }

}
