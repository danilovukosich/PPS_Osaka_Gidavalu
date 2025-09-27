import { IonContent } from '@ionic/angular/standalone';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-detalle-mesa',
  templateUrl: './detalle-mesa.component.html',
  styleUrls: ['./detalle-mesa.component.scss'],
  standalone:true,
  imports:[IonContent]
})
export class DetalleMesaComponent  implements OnInit {

    mesaId!: any;

    constructor(private route: ActivatedRoute) { }

    ngOnInit() 
    {
        this.route.paramMap.subscribe(params => {
            this.mesaId = params.get('mesaId');
            console.log("ID Reserva:", this.mesaId);
        });
    }


}
