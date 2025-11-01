import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, EventEmitter, Input, NgZone, OnInit, Output, ViewChild } from '@angular/core';
import { GoogleMap, GoogleMapsModule } from '@angular/google-maps';
import { NgToastService } from 'ng-angular-popup';
import { GoogleMapsService } from 'src/app/services/google-maps-service';
import { PlaceResponse } from 'src/app/shared/PlaceResponse';

@Component({
	selector: 'app-mapa-display',
	templateUrl: './mapa-display.component.html',
	styleUrls: ['./mapa-display.component.scss'],
	imports: [CommonModule, GoogleMapsModule],
})
export class MapaDisplayComponent implements OnInit, AfterViewInit {
	@ViewChild('mapa') mapa!: GoogleMap;
	@Output() onMapClick = new EventEmitter<PlaceResponse>();
	@Input() mostrarRuta: boolean = false;

	private _origen?: PlaceResponse = {
		address: 'Avenida Mitre 750, Avellaneda, Provincia de Buenos Aires, Argentina',
		location: new google.maps.LatLng({ lat: -34.662392, lng: -58.364837 }),
		name: 'UTN - Facultad Regional Avellaneda, Sede Graciela Pane',
	};
	private _destino?: PlaceResponse;
	activeMarker: google.maps.marker.AdvancedMarkerElement | undefined;
	zoom = 16;
	center = { lat: -34.662392, lng: -58.364837 };
	ruta: google.maps.DirectionsResult | undefined;

	constructor(private toast: NgToastService, private mapsService: GoogleMapsService, private ngZone: NgZone) {}

	ngOnInit() {}

	ngAfterViewInit(): void {
		this.mapa.googleMap?.addListener('click', async (event: google.maps.MapMouseEvent) => {
			if (!event.latLng) return;
			await this.placeMarkerAndPanTo(event.latLng, this.mapa.googleMap!, true);
		});

		this.mostrarUbicacionesIniciales();
	}

	@Input()
	set origen(value: PlaceResponse | undefined) {
		this._origen = value;
		if (value?.location && this.mapa?.googleMap) {
			this.placeMarkerAndPanTo(value.location, this.mapa.googleMap, false);
		}
	}

	get origen(): PlaceResponse | undefined {
		return this._origen;
	}

	@Input()
	set destino(value: PlaceResponse | undefined) {
		this._destino = value;
		if (value?.location && this.mapa?.googleMap) {
			if (this.destino && this.mostrarRuta) {
				this.mapsService.obtenerRuta(this.origen, this._destino!).subscribe(ruta => (this.ruta = ruta));
			} else {
				this.placeMarkerAndPanTo(value.location, this.mapa.googleMap, false);
			}
		}
	}

	get destino(): PlaceResponse | undefined {
		return this._destino;
	}

	private async mostrarUbicacionesIniciales() {
		if (this._origen?.location && this._destino?.location) {
			this.mapsService.obtenerRuta(this.origen, this._destino).subscribe(ruta => (this.ruta = ruta));
		} else if (this._origen?.location) {
			await this.placeMarkerAndPanTo(this._origen.location, this.mapa.googleMap!, false);
		} else if (this._destino?.location) {
			await this.placeMarkerAndPanTo(this._destino.location, this.mapa.googleMap!, false);
		}
	}

	async placeMarkerAndPanTo(latLng: google.maps.LatLng, map: google.maps.Map, esClick: boolean) {
		try {
			const [{ Map }, { AdvancedMarkerElement }] = await Promise.all([
				google.maps.importLibrary('maps') as Promise<google.maps.MapsLibrary>,
				google.maps.importLibrary('marker') as Promise<google.maps.MarkerLibrary>,
			]);

			if (!this.activeMarker) {
				this.activeMarker = new AdvancedMarkerElement();
			}
			this.activeMarker.position = latLng;
			this.activeMarker.map = map;

			map.panTo(latLng);

			const place = await this.mapsService.placeByLatLng(latLng);
			if (esClick) {
				this.ngZone.run(() => {
					this.onMapClick.emit(place);
				});
			}
		} catch (ex: any) {
			this.toast.danger(`Error al crear marcador: ${ex.message}`);
		}
	}
}
