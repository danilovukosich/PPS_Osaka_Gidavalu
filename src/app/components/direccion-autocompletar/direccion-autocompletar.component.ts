import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, input, NgZone, OnInit, Output, ViewChild, AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonInput } from '@ionic/angular/standalone';
import { PlaceResponse } from 'src/app/shared/PlaceResponse';

@Component({
	selector: 'app-direccion-autocompletar',
	templateUrl: './direccion-autocompletar.component.html',
	styleUrls: ['./direccion-autocompletar.component.scss'],
	imports: [IonInput, CommonModule, FormsModule],
})
export class DireccionAutocompletarComponent implements AfterViewInit {
	@Input() placeholder = 'Ingresá tu dirección';
	@ViewChild('cajaBusqueda') cajaBusqueda!: IonInput;

	@Output() enCambioLugar = new EventEmitter<PlaceResponse>();
	autocomplete: google.maps.places.Autocomplete | undefined;

	private _ubicacion?: PlaceResponse;

	@Input()
	set ubicacion(value: PlaceResponse | undefined) {
		this._ubicacion = value;
		if (value && this.cajaBusqueda) {
			this.cajaBusqueda.value = value.address ?? '';
		}
	}

	get ubicacion() {
		return this._ubicacion;
	}

	ubicacionTexto = '';
	constructor(private ngZone: NgZone) {}

	async ngAfterViewInit() {
		const inputElement = await this.cajaBusqueda.getInputElement();
		this.autocomplete = new google.maps.places.Autocomplete(inputElement);

		this.autocomplete.addListener('place_changed', () => {
			const place = this.autocomplete?.getPlace();
			const result: PlaceResponse = {
				location: place?.geometry?.location,
				address: this.cajaBusqueda.value as string,
				name: place?.name,
			};
			this.ubicacion = result;
			this.ngZone.run(() => {
				this.enCambioLugar.emit(result);
			});
		});
	}
}
