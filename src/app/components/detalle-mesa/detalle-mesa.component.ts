import { ETipoMesa } from './../../enums/ETipoMesa';
import { IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent } from '@ionic/angular/standalone';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MesaService } from 'src/app/services/mesa-service';
import { CLAVE_ID, SELECT_MESA, TABLA_MESAS } from 'src/app/constantes';
import { Mesa } from 'src/app/models/mesa';

@Component({
  selector: 'app-detalle-mesa',
  templateUrl: './detalle-mesa.component.html',
  styleUrls: ['./detalle-mesa.component.scss'],
  standalone:true,
    imports: [IonContent, IonCardHeader, IonCard, IonCardTitle, IonCardContent]
})
export class DetalleMesaComponent  implements OnInit {

    mesaId!: any;
    mesa!:any;

    ETipoMesa=ETipoMesa;

    constructor(private route: ActivatedRoute, private mesaService:MesaService) { }

    async ngOnInit() 
    {
        this.route.paramMap.subscribe(params => {
            this.mesaId = params.get('mesaId');
            console.log("ID Reserva:", this.mesaId);
        });

        this.mesa=await this.mesaService.obtenerMesa(CLAVE_ID,this.mesaId, SELECT_MESA, TABLA_MESAS);
        if (this.mesa[0]?.reservas?.length) {
            const tieneReservaActiva = this.mesa[0].reservas.some(
                (reserva: any) => reserva.estado === 2 
            );
            console.log("Reserva activa",tieneReservaActiva);
            

            this.mesa[0].estado = tieneReservaActiva ? 'Ocupada' : 'Libre';
        } else {
            this.mesa[0].estado = 'Libre';
        }
        console.log("mesa",this.mesa);
        
        
    }


}
