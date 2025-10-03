import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonHeader, IonToolbar, IonButtons, IonButton } from "@ionic/angular/standalone";

@Component({
  selector: 'app-ahorcado',
  templateUrl: './ahorcado.component.html',
  styleUrls: ['./ahorcado.component.scss'],
  standalone:true,
  imports:[IonContent, CommonModule, IonHeader, IonToolbar, IonButtons, IonButton]
})
export class AhorcadoComponent  implements OnInit {

    vidas!: number;
    puntos!: number;

    gano!: boolean;
    perdio!: boolean;


    palabras: string[] = [
        'GATITO', 'CIELOSO', 'SOLANA', 'LLUVIA', 'CASTILLO', 'PALABRA', 'MURALLA', 'CIENCIA', 'TRENES',
        'ANILLOS', 'CUADERNO', 'PARAGUAS', 'PELIGRO', 'JARDINES', 'MELONERO', 'BOSQUES', 'RELOJES', 'ESPINAS',
        'COLORES', 'TIGRES', 'BOTELLA', 'PIZARRON', 'LAMPARAS', 'SOMBRA', 'TIJERAS', 'CUCHARAS', 'FRUTERO',
        'PARQUES', 'ESTRELLA', 'COMEDOR', 'FLORERO', 'VENTILAR', 'MUSEO', 'AVIONES', 'CEREZAS', 'LIBERAR', 'MOTIVOS',
        'MANTEROS', 'ANDENES', 'SALUDOS', 'CARRERA', 'NAVEGAR', 'PRENDAS', 'CAMINAR', 'BATALLA', 'MONTES', 'HORMIGA'
    ];

    palabraSeleccionada: string = '';
    palabraOculta: string[] = [];
    letrasSeleccionadas: string[] = [];


    constructor(private router:Router) {
        this.puntos = 0;
        this.vidas = 6;//seis vidas por cada parte del cuerpo (cabeza, torso, 2 brazos, 2 piernas)
        this.iniciarJuego();
    }

    ngOnInit(): void {
        
    }

    iniciarJuego() {
        // palabra aleatoria y oculta con guiones bajos
        this.palabraSeleccionada = this.palabras[Math.floor(Math.random() * this.palabras.length)];
        this.palabraOculta = Array(this.palabraSeleccionada.length).fill('_');
        this.letrasSeleccionadas = [];
        this.vidas = 6;
        console.log(this.palabraSeleccionada);//palabra seleccionada.

    }

    seleccionarLetra(letra: string) {

        if (this.letrasSeleccionadas.includes(letra)) return;

        this.letrasSeleccionadas.push(letra);

        if (this.palabraSeleccionada.includes(letra)) {

            for (let i = 0; i < this.palabraSeleccionada.length; i++) {
                if (this.palabraSeleccionada[i] === letra) {
                    this.palabraOculta[i] = letra;
                }
            }
            this.puntos += 5; // sma puntos si acierta
        } else {
            this.vidas--; // resta una vida si falla
        }

        // verifica si gano o perdio
        if (this.vidas === 0) {
            // alert('¡Has perdido! La palabra era: ' + this.palabraSeleccionada);
            this.GameOver();
            this.puntos = 0;
            this.perdio = true;
            setTimeout(() => {

                this.reiniciarJuego();
            }, 3000);
        }

        if (!this.palabraOculta.includes('_')) {
            // alert('¡Felicidades, has ganado!');
            this.gano = true;
            this.puntos += 25; // 25 puntos extra por ganar
            setTimeout(() => {
                this.reiniciarJuego();
            }, 3000);
        }
    }

    reiniciarJuego() {
        this.gano = false;
        this.perdio = false;

        this.iniciarJuego();
    }

    obtenerImagenAhorcado(): string {
        return `../../../../assets/images/juegos/ahorcado/ahorcado${7 - this.vidas}.png`;
    }


    GameOver() {
        // if (this.VerifyCurrentUser()) {
        //     this.stats.GuardarEstadisticas("ahorcado", this.puntos);
        // }
    }

    volverAlSelector(): void {
        this.router.navigate(['/home/selector']);
    }


    

}
