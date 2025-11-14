import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ViewChild, ElementRef, inject } from '@angular/core';
import { Chart, registerables, ChartConfiguration } from 'chart.js';
import { EncuestaService } from 'src/app/services/encuesta-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { NotificacionesService } from 'src/app/services/notificaciones-service';
import {
	IonContent,
	IonCard,
	IonCardHeader,
	IonCardTitle,
	IonCardContent,
	IonText,
	IonIcon,
	IonBadge,
	IonHeader,
	IonToolbar,
	IonButtons,
	IonButton,
} from '@ionic/angular/standalone';
import { SpinnerComponent } from '../spinner/spinner.component';
import { Encuesta } from 'src/app/models/encuesta';
import { NavController } from '@ionic/angular';

interface DatosSemana {
	labels: string[];
	promedios: number[];
}

interface EstadisticasEncuestas {
	total: number;
	promedioGeneral: number;
	distribucionPorEstrellas: number[];
	fechaUltimaEncuesta?: string;
	fechaPrimeraEncuesta?: string;
}

@Component({
	selector: 'app-resultado-encuestas',
	templateUrl: './resultado-encuestas.component.html',
	styleUrls: ['./resultado-encuestas.component.scss'],
	standalone: true,
	imports: [
		CommonModule,
		IonContent,
		IonCard,
		IonCardHeader,
		IonCardTitle,
		IonCardContent,
		IonText,
		IonIcon,
		IonBadge,
		SpinnerComponent,
		IonHeader,
		IonToolbar,
		IonButtons,
		IonButton,
	],
})
export class ResultadoEncuestasComponent implements OnInit, OnDestroy {
	@ViewChild('distributionChart', { static: false }) distributionChart!: ElementRef;
	@ViewChild('timelineChart', { static: false }) timelineChart!: ElementRef;

	// Inyección de dependencias usando inject() (Angular 14+)
	private readonly encuestaService = inject(EncuestaService);
	private readonly spinnerService = inject(SpinnerService);
	private readonly notificacionesService = inject(NotificacionesService);

	// Hacer Math disponible en el template
	readonly Math = Math;

	// Instancias de los gráficos
	private chartDistribution: Chart | null = null;
	private chartTimeline: Chart | null = null;

	// Datos tipados
	encuestas: Encuesta[] = [];
	topComentarios: Encuesta[] = [];
	estadisticas: EstadisticasEncuestas = {
		total: 0,
		promedioGeneral: 0,
		distribucionPorEstrellas: [0, 0, 0, 0, 0], // índices 0-4 para 1-5 estrellas
	};

	// Estados de carga
	private readonly TIMEOUT_GRAFICOS = 150; // ms
	private readonly MAX_COMENTARIOS_TOP = 4;
	private readonly MOBILE_BREAKPOINT = 768; // px

	// Detección de móvil
	private get esMobile(): boolean {
		return window.innerWidth <= this.MOBILE_BREAKPOINT;
	}

	constructor(private navCtrl: NavController) {
		// Registrar todos los componentes de Chart.js
		Chart.register(...registerables);
	}

	async ngOnInit() {
		await this.cargarDatos();
		setTimeout(() => {
			this.crearGraficos();
		}, this.TIMEOUT_GRAFICOS);
	}

	ngOnDestroy() {
		this.destruirGraficos();
	}

	async cargarDatos() {
		try {
			this.spinnerService.show();

			// Obtener todas las encuestas ya ordenadas por fecha
			this.encuestas = await this.encuestaService.obtenerTodasLasEncuestas();

			if (this.encuestas.length === 0) {
				console.info('No hay encuestas disponibles para mostrar gráficos');
				return;
			}

			// Procesar datos para estadísticas y comentarios
			this.procesarEstadisticas();
			this.obtenerTopComentarios();

			console.info(`Cargadas ${this.encuestas.length} encuestas para análisis`);
		} catch (error) {
			console.error('Error cargando datos de encuestas:', error);
			// Podrías agregar manejo de errores con toast aquí si el servicio lo permite
		} finally {
			this.spinnerService.hide();
		}
	}

	private destruirGraficos(): void {
		if (this.chartDistribution) {
			this.chartDistribution.destroy();
			this.chartDistribution = null;
		}
		if (this.chartTimeline) {
			this.chartTimeline.destroy();
			this.chartTimeline = null;
		}
	}

	private procesarEstadisticas(): void {
		if (this.encuestas.length === 0) {
			this.resetearEstadisticas();
			return;
		}

		this.estadisticas.total = this.encuestas.length;

		// Reiniciar distribución
		this.estadisticas.distribucionPorEstrellas = [0, 0, 0, 0, 0];

		let sumaPuntajes = 0;

		// Procesar cada encuesta
		this.encuestas.forEach(encuesta => {
			const puntaje = encuesta.puntaje;

			// Validar que el puntaje esté en el rango esperado
			if (puntaje >= 1 && puntaje <= 5) {
				sumaPuntajes += puntaje;
				// Incrementar contador para la distribución (puntaje 1-5 -> índice 0-4)
				this.estadisticas.distribucionPorEstrellas[puntaje - 1]++;
			} else {
				console.warn(`Puntaje inválido encontrado: ${puntaje} en encuesta ${encuesta.id}`);
			}
		});

		// Calcular promedio
		this.estadisticas.promedioGeneral = this.estadisticas.total > 0 ? Number((sumaPuntajes / this.estadisticas.total).toFixed(2)) : 0;

		// Agregar información de fechas (ya vienen ordenadas por fecha)
		if (this.encuestas.length > 0) {
			this.estadisticas.fechaUltimaEncuesta = this.encuestas[0].created_at; // Primera = más reciente
			this.estadisticas.fechaPrimeraEncuesta = this.encuestas[this.encuestas.length - 1].created_at; // Última = más antigua
		}
	}

	private resetearEstadisticas(): void {
		this.estadisticas = {
			total: 0,
			promedioGeneral: 0,
			distribucionPorEstrellas: [0, 0, 0, 0, 0],
		};
	}

	private obtenerTopComentarios(): void {
		// Filtrar encuestas con 5 estrellas
		// Como ya vienen ordenadas por fecha desde el servicio, no necesitamos ordenar nuevamente
		const encuestasCincoEstrellas = this.encuestas.filter(encuesta => encuesta.puntaje === 5);

		// Tomar solo los primeros N comentarios (los más recientes)
		this.topComentarios = encuestasCincoEstrellas.slice(0, this.MAX_COMENTARIOS_TOP);

		console.info(
			`Encontrados ${encuestasCincoEstrellas.length} comentarios de 5 estrellas, mostrando top ${this.topComentarios.length}`
		);
	}

	private crearGraficos(): void {
		// Verificar que tengamos datos antes de crear gráficos
		if (this.estadisticas.total === 0) {
			console.info('No hay datos para mostrar en los gráficos');
			return;
		}

		this.crearGraficoDistribucion();
		this.crearGraficoTimeline();
	}

	private crearGraficoDistribucion(): void {
		if (!this.distributionChart?.nativeElement) {
			console.warn('Elemento canvas para gráfico de distribución no encontrado');
			return;
		}

		const ctx = this.distributionChart.nativeElement.getContext('2d');
		if (!ctx) {
			console.error('No se pudo obtener el contexto 2D del canvas de distribución');
			return;
		}

		// Destruir gráfico anterior si existe
		if (this.chartDistribution) {
			this.chartDistribution.destroy();
		}

		const config: ChartConfiguration = {
			type: 'bar',
			data: {
				labels: ['1⭐', '2⭐', '3⭐', '4⭐', '5⭐'],
				datasets: [
					{
						label: 'Cantidad de Encuestas',
						data: this.estadisticas.distribucionPorEstrellas,
						backgroundColor: [
							'#ff4757', // 1 estrella - rojo
							'#ff6b35', // 2 estrellas - naranja
							'#ffc048', // 3 estrellas - amarillo
							'#7bed9f', // 4 estrellas - verde claro
							'#2ed573', // 5 estrellas - verde
						],
						borderColor: ['#ff3742', '#ff5722', '#ffb02e', '#5cbf87', '#27ae60'],
						borderWidth: 2,
						borderRadius: 8,
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: {
					title: {
						display: false,
					},
					legend: {
						display: false,
					},
					tooltip: {
						callbacks: {
							label: context => {
								const valor = context.parsed.y;
								const total = this.estadisticas.total;
								const porcentaje = total > 0 ? ((valor / total) * 100).toFixed(1) : '0';
								return `${valor} encuestas (${porcentaje}%)`;
							},
						},
					},
				},
				scales: {
					y: {
						beginAtZero: true,
						ticks: {
							stepSize: 1,
						},
					},
				},
			},
		};

		this.chartDistribution = new Chart(ctx, config);
	}

	private crearGraficoTimeline(): void {
		if (!this.timelineChart?.nativeElement) {
			console.warn('Elemento canvas para gráfico timeline no encontrado');
			return;
		}

		const ctx = this.timelineChart.nativeElement.getContext('2d');
		if (!ctx) {
			console.error('No se pudo obtener el contexto 2D del canvas timeline');
			return;
		}

		// Destruir gráfico anterior si existe
		if (this.chartTimeline) {
			this.chartTimeline.destroy();
		}

		// Agrupar encuestas por semana y calcular promedio
		const datosPorSemana = this.agruparPorSemana();

		if (datosPorSemana.labels.length === 0) {
			console.info('No hay suficientes datos para mostrar evolución temporal');
			return;
		}

		// Generar colores dinámicos basados en el puntaje
		const colores = this.generarColoresPorPuntaje(datosPorSemana.promedios);

		const config: ChartConfiguration = {
			type: 'polarArea',
			data: {
				labels: datosPorSemana.labels,
				datasets: [
					{
						label: 'Puntaje Promedio por Semana',
						data: datosPorSemana.promedios,
						backgroundColor: colores.background,
						borderColor: colores.border,
						borderWidth: 2,
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: {
					title: {
						display: false,
					},
					tooltip: {
						callbacks: {
							label: context => {
								const valor = context.parsed.r;
								const fecha = context.label;
								const estrellas = '⭐'.repeat(Math.round(valor));
								return `${fecha}: ${valor} ${estrellas}`;
							},
						},
					},
					legend: {
						display: true,
						position: 'bottom',
						labels: {
							generateLabels: chart => {
								const data = chart.data;
								if (data.labels && data.datasets[0]) {
									return data.labels.map((label, i) => {
										const value = data.datasets[0].data[i] as number;
										const color = Array.isArray(data.datasets[0].backgroundColor)
											? data.datasets[0].backgroundColor[i]
											: data.datasets[0].backgroundColor;

										return {
											text: `${label}: ${value}⭐`,
											fillStyle: color,
											strokeStyle: color,
											lineWidth: 0,
											hidden: false,
											index: i,
										};
									});
								}
								return [];
							},
						},
					},
				},
				scales: {
					r: {
						beginAtZero: true,
						max: 5,
						ticks: {
							stepSize: 1,
							callback: function (value) {
								return value.toString();
							},
						},
						pointLabels: {
							font: {
								size: 11,
							},
						},
					},
				},
				elements: {
					arc: {
						borderWidth: 2,
					},
				},
			},
		};

		this.chartTimeline = new Chart(ctx, config);
	}

	// Nuevo método para generar colores basados en puntajes
	private generarColoresPorPuntaje(promedios: number[]): { background: string[]; border: string[] } {
		const background: string[] = [];
		const border: string[] = [];

		promedios.forEach(promedio => {
			let bgColor, borderColor;

			if (promedio >= 4.5) {
				// Excelente - Verde brillante
				bgColor = 'rgba(46, 213, 115, 0.7)';
				borderColor = 'rgba(46, 213, 115, 1)';
			} else if (promedio >= 4.0) {
				// Muy bueno - Verde
				bgColor = 'rgba(123, 237, 159, 0.7)';
				borderColor = 'rgba(123, 237, 159, 1)';
			} else if (promedio >= 3.5) {
				// Bueno - Amarillo verdoso
				bgColor = 'rgba(255, 192, 72, 0.7)';
				borderColor = 'rgba(255, 192, 72, 1)';
			} else if (promedio >= 3.0) {
				// Regular - Amarillo
				bgColor = 'rgba(255, 206, 84, 0.7)';
				borderColor = 'rgba(255, 206, 84, 1)';
			} else if (promedio >= 2.0) {
				// Malo - Naranja
				bgColor = 'rgba(255, 107, 53, 0.7)';
				borderColor = 'rgba(255, 107, 53, 1)';
			} else {
				// Muy malo - Rojo
				bgColor = 'rgba(255, 71, 87, 0.7)';
				borderColor = 'rgba(255, 71, 87, 1)';
			}

			background.push(bgColor);
			border.push(borderColor);
		});

		return { background, border };
	}

	private agruparPorSemana(): DatosSemana {
		if (this.encuestas.length === 0) {
			return { labels: [], promedios: [] };
		}

		const agrupadoPorSemana: { [key: string]: number[] } = {};

		// Procesar cada encuesta
		this.encuestas.forEach(encuesta => {
			try {
				const fecha = new Date(encuesta.created_at);

				// Validar que la fecha sea válida
				if (isNaN(fecha.getTime())) {
					console.warn(`Fecha inválida en encuesta ${encuesta.id}: ${encuesta.created_at}`);
					return;
				}

				const inicioSemana = this.obtenerInicioSemana(fecha);
				const claveSemana = inicioSemana.toISOString().split('T')[0];

				if (!agrupadoPorSemana[claveSemana]) {
					agrupadoPorSemana[claveSemana] = [];
				}

				agrupadoPorSemana[claveSemana].push(encuesta.puntaje);
			} catch (error) {
				console.error(`Error procesando fecha de encuesta ${encuesta.id}:`, error);
			}
		});

		// Procesar datos agrupados
		const labels: string[] = [];
		const promedios: number[] = [];

		Object.keys(agrupadoPorSemana)
			.sort() // Ordenar por fecha
			.forEach(claveSemana => {
				const puntajes = agrupadoPorSemana[claveSemana];
				if (puntajes.length > 0) {
					const promedio = puntajes.reduce((sum, p) => sum + p, 0) / puntajes.length;

					labels.push(this.formatearFechaSemana(claveSemana));
					promedios.push(Number(promedio.toFixed(1)));
				}
			});

		return { labels, promedios };
	}

	private obtenerInicioSemana(fecha: Date): Date {
		const d = new Date(fecha);
		const day = d.getDay();
		const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Ajustar para que lunes sea el primer día
		return new Date(d.setDate(diff));
	}

	private formatearFechaSemana(fechaISO: string): string {
		try {
			const fecha = new Date(fechaISO);
			return `${fecha.getDate().toString().padStart(2, '0')}/${(fecha.getMonth() + 1).toString().padStart(2, '0')}`;
		} catch (error) {
			console.error('Error formateando fecha:', error);
			return 'Fecha inválida';
		}
	}

	// Métodos públicos para el template
	obtenerEstrellas(puntaje: number): string {
		if (puntaje < 1 || puntaje > 5) {
			return '';
		}
		return '⭐'.repeat(Math.floor(puntaje));
	}

	formatearFecha(fecha: string): string {
		try {
			return new Date(fecha).toLocaleDateString('es-ES', {
				day: '2-digit',
				month: '2-digit',
				year: 'numeric',
				hour: '2-digit',
				minute: '2-digit',
			});
		} catch (error) {
			console.error('Error formateando fecha:', error);
			return 'Fecha inválida';
		}
	}

	truncarComentario(comentario: string, maxLength: number = 100): string {
		if (!comentario || typeof comentario !== 'string') {
			return '';
		}
		return comentario.length > maxLength ? comentario.substring(0, maxLength).trim() + '...' : comentario;
	}

	// Método para refrescar datos
	async refrescarDatos(): Promise<void> {
		await this.cargarDatos();
		setTimeout(() => {
			this.crearGraficos();
		}, this.TIMEOUT_GRAFICOS);
	}

	volverAtras() {
		this.navCtrl.back();
	}
}
