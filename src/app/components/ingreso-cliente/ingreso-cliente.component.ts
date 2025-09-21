import { Component, OnInit } from '@angular/core';
import { IonContent, IonButton } from "@ionic/angular/standalone";
import { NgToastService } from 'ng-angular-popup';
import { AuthService } from 'src/app/services/auth-service';
import { ReservaService } from 'src/app/services/reserva-service';

@Component({
    selector: 'app-ingreso-cliente',
    templateUrl: './ingreso-cliente.component.html',
    styleUrls: ['./ingreso-cliente.component.scss'],
    standalone: true,
    imports: [IonButton, IonContent]
})
export class IngresoClienteComponent implements OnInit {

    constructor(private reservaService: ReservaService, private authService:AuthService, private toast: NgToastService) { }

    idClienteActual:any;
    ngOnInit() 
    {
        this.authService.getUsuarioActual()
            .then(({ data: { user } }) => {
                if (user) {
                    console.log('Usuario ID:', user.id);
                    this.idClienteActual=user.id;
                }
            })
            .catch(error => console.error(error));
        
    }


    async solicitarMesa()
    {
        try 
        {
            const mesaSolicitada=await this.reservaService.realizarReserva(this.idClienteActual);
            if (mesaSolicitada ==false)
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

}
