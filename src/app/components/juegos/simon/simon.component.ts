import { Reserva } from 'src/app/models/reserva';
import { AuthService } from 'src/app/services/auth-service';
import { IonContent, IonButton, IonHeader, IonToolbar, IonButtons, IonTitle } from '@ionic/angular/standalone';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReservaService } from 'src/app/services/reserva-service';
import { Pedido } from 'src/app/models/pedido';
import { PedidosService } from 'src/app/services/pedidos-service';

@Component({
  selector: 'app-simon',
  templateUrl: './simon.component.html',
  styleUrls: ['./simon.component.scss'],
  standalone:true,
  imports:[IonContent, CommonModule, IonButton, IonHeader,IonToolbar,IonButtons]
})
export class SimonComponent  implements OnInit {


    secuencia: string[] = [];
    usersecuencia: string[] = [];
    botones = ['verde', 'rojo', 'amarillo', 'azul'];
    index = 0;
    flagJugando = false;
    velocidad = 600; // velocidad inicial (700ms entre botones)
    win!: boolean;
    puntos!: number;


    userId!:any;
    reserva!:Reserva | null;
    pedido!: Pedido | undefined;


    @ViewChild('botonVerde') botonVerde!: ElementRef;
    @ViewChild('botonRojo') botonRojo!: ElementRef;
    @ViewChild('botonAmarillo') botonAmarillo!: ElementRef;
    @ViewChild('botonAzul') botonAzul!: ElementRef;

  constructor(private router:Router, 
                private authService:AuthService, 
                private reservaService:ReservaService,
                private pedidoService:PedidosService) {
      this.win = false;
      this.puntos = 0;
   }

    async ngOnInit() 
    {
    
        await this.authService
            .getUsuarioActual()
            .then(({ data: { user } }) => {
                if (user) {
                    this.userId = user.id;
                    console.log("SIMON USER ID",this.userId);
                }
            })
            .catch(error => console.error(error));

        this.reserva =await this.reservaService.obtenerUltimaReservaPorUsuario(this.userId);
        this.pedido = await this.pedidoService.obtenerPedidoDeMesa(this.reserva?.mesaId);

        console.log(this.pedido);
        
      
    }


    async startGame() {
        this.pedido = await this.pedidoService.obtenerPedidoDeMesa(this.reserva?.mesaId);
        console.log(this.pedido);
        
        this.secuencia = [];
        this.usersecuencia = [];
        this.index = 0;
        this.flagJugando = true;
        this.velocidad = 600; // reiniciar la velocidad en cada nuevo juego
        this.puntos = 0;
        this.nextRound();
    }

    async nextRound() {
        const randomButton = this.botones[Math.floor(Math.random() * 4)];
        this.secuencia.push(randomButton);

        if (this.flagJugando == true) {
            if (this.secuencia.length < 2)// ronda 1
            {
                setTimeout(() => {//tiempo para que no se pise el color al pasar de ronda 
                    this.showsecuencia();
                }, 500);
            }
            if (this.secuencia.length >= 2 && this.secuencia.length <= 4) //rondas 2 a 4
            {
                this.velocidad = 500;// Mas Rapido
                this.puntos = 25;

                setTimeout(() => {
                    this.showsecuencia();
                }, 500);

            }
            else if (this.secuencia.length > 4 && this.secuencia.length <= 7) //rondas 5 a 7
            {
                this.velocidad = 300; // Mas Rapido
                this.puntos = 50;
                setTimeout(() => {
                    this.showsecuencia();
                }, 500);
            }
            else if (this.secuencia.length > 7 && this.secuencia.length <= 10)// rondas 8 a 10 
            {
                this.velocidad = 250;// Ultimas 2 rondas el nivel mas rapido
                this.puntos = 75;
                setTimeout(() => {
                    this.showsecuencia();
                }, 500);
            }
            else if (this.secuencia.length > 10)// A las 10 rondas se GANA
            {
                //Setear descuento si es null el campo descuento en pedido
                if(this.pedido?.descuento==null)
                {
                    //GANA DESCUENTO
                    await this.pedidoService.asignarDescuentoPedido(this.pedido?.id, 20);
                }


                this.flagJugando = false;
                this.win = true;
                this.puntos = 100;

                const audio = new Audio('../../../../assets/sounds/simon/win.mp3');//gana
                audio.volume = 0.2;// sonido de victoria a la mitad para que no sea tan fuerte
                audio.play();
                this.GameOver();
            }

        }



    }

    showsecuencia() {
        let delay = 0;

        this.secuencia.forEach((color) => {
            setTimeout(() => {
                this.activateButton(color);
            }, delay);

            delay += this.velocidad;
        });
    }

    activateButton(color: string) {
        let buttonElement: ElementRef | undefined;
        let originalColor: string;
        let highlightColor!: string;
        let sonido!: string;

        switch (color) {
            case 'verde':
                buttonElement = this.botonVerde;
                originalColor = 'green';
                highlightColor = 'rgb(4, 206, 4)';
                sonido = '../../../../assets/sounds/simon/green.mp3';
                break;
            case 'rojo':
                buttonElement = this.botonRojo;
                originalColor = 'rgb(177, 2, 2)';
                highlightColor = 'red';
                sonido = '../../../../assets/sounds/simon/red.mp3';
                break;
            case 'amarillo':
                buttonElement = this.botonAmarillo;
                originalColor = 'rgb(182, 182, 4)';
                highlightColor = 'yellow';
                sonido = '../../../../assets/sounds/simon/yellow.mp3';
                break;
            case 'azul':
                buttonElement = this.botonAzul;
                originalColor = 'rgb(4, 126, 156)';
                highlightColor = 'rgb(0, 201, 252)';
                sonido = '../../../../assets/sounds/simon/blue.mp3';
                break;
        }

        const audio = new Audio(sonido);
        audio.volume = 0.5;
        audio.play();

        if (buttonElement) {
            buttonElement.nativeElement.style.backgroundColor = highlightColor;

            setTimeout(() => {
                buttonElement!.nativeElement.style.backgroundColor = originalColor;
            }, 180);//200 para que no se pisen los colores con el cambio de velocidad tiene q ser menor a la velocidad maxima de 300ms
        }
    }

    async onClick(color: string) {
        if (!this.flagJugando) return;

        this.activateButton(color);
        this.usersecuencia.push(color);

        if (this.usersecuencia[this.index] === this.secuencia[this.index]) {
            this.index++;

            if (this.index === this.secuencia.length) {
                this.usersecuencia = [];
                this.index = 0;
                setTimeout(() => this.nextRound(), 1000);
            }
        }
        else {


            //Setear a 0 si es null el campo descuento en pedido
            if (this.pedido?.descuento == null) {
                //GANA DESCUENTO
                await this.pedidoService.asignarDescuentoPedido(this.pedido?.id, 0);
            }

            this.GameOver();
            this.flagJugando = false;
            const audio = new Audio('../../../../assets/sounds/simon/lose.mp3');//pierde
            audio.play();


        }
    }


    GameOver() {
        // if (this.VerifyCurrentUser()) {
        //     this.stats.GuardarEstadisticas("simon", this.puntos);
        // }
    }

    volverAlSelector(): void {
        this.router.navigate(['/home/selector']);
    }


    // VerifyCurrentUser() {
    //     if (this.authService.GetUser() != null) {
    //         return true;
    //     }
    //     else {
    //         return false;
    //     }

    // }

}
