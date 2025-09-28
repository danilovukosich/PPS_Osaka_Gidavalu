import { IonContent, IonButton, IonFab } from '@ionic/angular/standalone';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MesaService } from 'src/app/services/mesa-service';
import { CLAVE_ID, SELECT_MESA, TABLA_MESAS } from 'src/app/constantes';

@Component({
  selector: 'app-mesa-cliente',
  templateUrl: './mesa-cliente.component.html',
  styleUrls: ['./mesa-cliente.component.scss'],
  standalone:true,
    imports: [IonFab, IonButton, IonContent]
})
export class MesaClienteComponent  implements OnInit {

    mesaId!: any;
    mesa!:any;
    
    constructor(private route: ActivatedRoute, private mesaService:MesaService) 
    {
        this.route.paramMap.subscribe(params => {
            this.mesaId = params.get('mesaId');
            console.log("ID Mesa:", this.mesaId);
        });

    }

    async ngOnInit()
    {
        
        this.mesa = await this.mesaService.obtenerMesa(CLAVE_ID, this.mesaId, SELECT_MESA, TABLA_MESAS);
        console.log("Mesa", this.mesa);
    }

}
