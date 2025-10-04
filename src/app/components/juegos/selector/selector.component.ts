import { Component, OnInit } from '@angular/core';
import { IonContent, IonButton, IonHeader, IonToolbar, IonButtons } from '@ionic/angular/standalone';
import { Router, RouterLink } from '@angular/router';
import { NavController } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth-service';
import { ReservaService } from 'src/app/services/reserva-service';
import { PedidosService } from 'src/app/services/pedidos-service';
import { Reserva } from 'src/app/models/reserva';
import { Pedido } from 'src/app/models/pedido';

@Component({
	selector: 'app-selector',
	templateUrl: './selector.component.html',
	styleUrls: ['./selector.component.scss'],
	standalone: true,
	imports: [IonContent, IonButton, RouterLink, IonHeader, IonToolbar, IonButtons],
})
export class SelectorComponent implements OnInit {
	userId!: any;
	reserva!: Reserva | null;
	pedido!: Pedido | undefined;
	constructor(
		private router: Router,
		private navCtrl: NavController,
		private authService: AuthService,
		private reservaService: ReservaService,
		private pedidoService: PedidosService
	) {}

	async ngOnInit() {
		await this.authService
			.getUsuarioActual()
			.then(({ data: { user } }) => {
				if (user) {
					this.userId = user.id;
					console.log('BUSCAMINAS ID', this.userId);
				}
			})
			.catch(error => console.error(error));

		this.reserva = await this.reservaService.obtenerUltimaReservaPorUsuario(this.userId);
		this.pedido = await this.pedidoService.obtenerPedidoDeMesa(this.reserva?.mesaId);

		console.log(this.pedido);
	}

	volverAtras() {
		this.router.navigate([`/home/mesa-cliente/${this.reserva?.mesaId}`]);
	}
}
