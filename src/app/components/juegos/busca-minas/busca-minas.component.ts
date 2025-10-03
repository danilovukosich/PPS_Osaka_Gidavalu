import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { signal } from '@angular/core';
import { IonContent, IonButton, IonHeader, IonToolbar, IonButtons } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth-service';
import { ReservaService } from 'src/app/services/reserva-service';
import { PedidosService } from 'src/app/services/pedidos-service';
import { Reserva } from 'src/app/models/reserva';
import { Pedido } from 'src/app/models/pedido';

interface Celda {
	mina: boolean;
	valor: number;
	revelada: boolean;
	marcada: boolean;
}

@Component({
	selector: 'app-busca-minas',
	templateUrl: './busca-minas.component.html',
	styleUrls: ['./busca-minas.component.scss'],
	standalone: true,
	imports: [CommonModule, IonContent, IonButton, IonHeader, IonToolbar, IonButtons],
})
export class BuscaMinasComponent implements OnDestroy {
	filas = 9;
	columnas = 9;
	totalMinas = 10;

	tablero = signal<Celda[][]>([]);
	tiempo = signal(0);
	minasRestantes = signal(this.totalMinas);
	juegoTerminado = signal(false);
	mensajeFinal = signal<string | null>(null);
	modoBandera = signal(false); // Nueva propiedad para el modo bandera

	private temporizadorId: ReturnType<typeof setInterval> | null = null;
	private audios: Record<string, HTMLAudioElement> = {};

    userId!:any;
    reserva!:Reserva | null;
    pedido!: Pedido | undefined;

	constructor(private router: Router,
                private authService:AuthService, 
                private reservaService:ReservaService,
                private pedidoService:PedidosService
    ) {
		this.preloadAudios();
		this.iniciarJuego();
	}

    async ngOnInit() {

        await this.authService
            .getUsuarioActual()
            .then(({ data: { user } }) => {
                if (user) {
                    this.userId = user.id;
                    console.log("BUSCAMINAS ID", this.userId);
                }
            })
            .catch(error => console.error(error));

        this.reserva = await this.reservaService.obtenerUltimaReservaPorUsuario(this.userId);
        this.pedido = await this.pedidoService.obtenerPedidoDeMesa(this.reserva?.mesaId);

        console.log(this.pedido);
    }

	ngOnDestroy(): void {
		if (this.temporizadorId) clearInterval(this.temporizadorId);
	}

	preloadAudios() {
		const sonidos = ['click-busca-minas', 'bandera-busca-minas', 'boom-busca-minas', 'win'];
		sonidos.forEach(nombre => {
			try {
				const audio = new Audio(`assets/sounds/${nombre}.mp3`);
				audio.preload = 'auto';
				audio.volume = 0.5;

				// Manejar eventos de carga
				audio.addEventListener('loadeddata', () => {
					console.log(`Audio "${nombre}" cargado correctamente`);
				});

				audio.addEventListener('error', e => {
					console.error(`Error cargando audio "${nombre}":`, e);
				});

				audio.load();
				this.audios[nombre] = audio;
			} catch (error) {
				console.error(`Error inicializando audio "${nombre}":`, error);
			}
		});
	}

	reproducirSonido(nombre: string): void {
		const audio = this.audios[nombre];
		if (audio) {
			try {
				// Detener el audio si ya se está reproduciendo
				audio.pause();
				audio.currentTime = 0;
				audio.volume = 0.5;

				// Intentar reproducir con manejo de errores mejorado
				const playPromise = audio.play();
				if (playPromise !== undefined) {
					playPromise.catch(err => {
						console.warn(`No se pudo reproducir sonido "${nombre}":`, err.message);
						// Intentar reproducir de nuevo después de un breve delay
						setTimeout(() => {
							audio.play().catch(e => console.error('Error sonido (segundo intento):', e));
						}, 100);
					});
				}
			} catch (error) {
				console.error(`Error al manejar audio "${nombre}":`, error);
			}
		} else {
			console.warn(`Audio "${nombre}" no encontrado`);
		}
	}

	iniciarJuego(): void {
		this.juegoTerminado.set(false);
		this.mensajeFinal.set(null);
		this.tiempo.set(0);

		if (this.temporizadorId) clearInterval(this.temporizadorId);
		this.temporizadorId = setInterval(() => this.tiempo.update(t => t + 1), 1000);

		const tablero: Celda[][] = Array.from({ length: this.filas }, () =>
			Array.from({ length: this.columnas }, () => ({
				mina: false,
				valor: 0,
				revelada: false,
				marcada: false,
			}))
		);

		let minasColocadas = 0;
		while (minasColocadas < this.totalMinas) {
			const i = Math.floor(Math.random() * this.filas);
			const j = Math.floor(Math.random() * this.columnas);
			if (!tablero[i][j].mina) {
				tablero[i][j].mina = true;
				minasColocadas++;
			}
		}

		for (let i = 0; i < this.filas; i++) {
			for (let j = 0; j < this.columnas; j++) {
				if (!tablero[i][j].mina) {
					tablero[i][j].valor = this.contarMinasAdyacentes(tablero, i, j);
				}
			}
		}

		this.tablero.set(tablero);
		this.minasRestantes.set(this.totalMinas);
	}

	contarMinasAdyacentes(tablero: Celda[][], x: number, y: number): number {
		let count = 0;
		for (const dx of [-1, 0, 1]) {
			for (const dy of [-1, 0, 1]) {
				if (dx === 0 && dy === 0) continue;
				const nx = x + dx;
				const ny = y + dy;
				if (this.estaEnRango(nx, ny) && tablero[nx][ny].mina) count++;
			}
		}
		return count;
	}

	estaEnRango(x: number, y: number): boolean {
		return x >= 0 && x < this.filas && y >= 0 && y < this.columnas;
	}

	manejarClickCelda(i: number, j: number): void {
		if (this.modoBandera()) {
			this.alternarBandera(i, j);
		} else {
			this.descubrir(i, j);
		}
	}

	alternarModoBandera(): void {
		this.modoBandera.update(modo => !modo);
	}

	volverAlSelector(): void {
		this.router.navigate(['/home/selector']);
	}

	descubrir(i: number, j: number): void {
		if (this.juegoTerminado()) return;

		const tablero = this.tablero();
		const celda = tablero[i][j];
		if (celda.revelada || celda.marcada) return;

		celda.revelada = true;

		if (celda.mina) {
			this.finalizarJuego(false);
		} else {
			this.reproducirSonido('click-busca-minas');
			if (celda.valor === 0) this.descubrirVecinos(tablero, i, j);
			this.verificarVictoria();
		}

		this.tablero.set([...tablero]);
	}

	descubrirVecinos(tablero: Celda[][], x: number, y: number): void {
		for (const dx of [-1, 0, 1]) {
			for (const dy of [-1, 0, 1]) {
				const nx = x + dx;
				const ny = y + dy;
				if (this.estaEnRango(nx, ny)) {
					const vecino = tablero[nx][ny];
					if (!vecino.revelada && !vecino.mina && !vecino.marcada) {
						vecino.revelada = true;
						if (vecino.valor === 0) this.descubrirVecinos(tablero, nx, ny);
					}
				}
			}
		}
	}

	alternarBandera(i: number, j: number): void {
		if (this.juegoTerminado()) return;

		const tablero = this.tablero();
		const celda = tablero[i][j];
		if (celda.revelada) return;

		celda.marcada = !celda.marcada;
		this.reproducirSonido('bandera-busca-minas');
		this.minasRestantes.update(prev => prev + (celda.marcada ? -1 : 1));
		this.tablero.set([...tablero]);
	}

	manejarTecla(event: KeyboardEvent, i: number, j: number): void {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			this.descubrir(i, j);
		} else if (event.key.toLowerCase() === 'f') {
			event.preventDefault();
			this.alternarBandera(i, j);
		}
	}

	verificarVictoria(): void {
		const tablero = this.tablero();
		for (const fila of tablero) {
			for (const celda of fila) {
				if (!celda.mina && !celda.revelada) return;
			}
		}
		this.finalizarJuego(true);
	}

	async finalizarJuego(ganaste: boolean) {
		if (this.temporizadorId) clearInterval(this.temporizadorId);
		this.juegoTerminado.set(true);

		if (ganaste) {
            if (this.pedido?.descuento == null) {
                //GANA DESCUENTO
                await this.pedidoService.asignarDescuentoPedido(this.pedido?.id, 10);
                this.pedido = await this.pedidoService.obtenerPedidoDeMesa(this.reserva?.mesaId);
            }
			this.reproducirSonido('win');
			this.mensajeFinal.set('🎉 ¡Ganaste! Todos los campos seguros fueron revelados.');

			const tiempoFinal = this.tiempo();
		} else {
            if (this.pedido?.descuento == null) {
                //PERDE DESCUENTO
                await this.pedidoService.asignarDescuentoPedido(this.pedido?.id, 0);
                this.pedido = await this.pedidoService.obtenerPedidoDeMesa(this.reserva?.mesaId);
            }
			this.reproducirSonido('boom-busca-minas');
			this.mensajeFinal.set('💥 ¡Perdiste! Pisaste una mina.');
		}
	}
}
