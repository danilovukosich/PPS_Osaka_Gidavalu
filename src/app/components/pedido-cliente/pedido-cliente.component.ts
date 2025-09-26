import { IonContent } from '@ionic/angular/standalone';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-pedido-cliente',
  templateUrl: './pedido-cliente.component.html',
  styleUrls: ['./pedido-cliente.component.scss'],
  standalone:true,
    imports: [IonContent]
})
export class PedidoClienteComponent  implements OnInit {

    reservaId!:any;

    constructor(private route: ActivatedRoute) { }

    ngOnInit() 
    {
        this.route.paramMap.subscribe(params => {
            this.reservaId = params.get('reservaId');
            console.log("ID Reserva:", this.reservaId);
        });
    }

}
