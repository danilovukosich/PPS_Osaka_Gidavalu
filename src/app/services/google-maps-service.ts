import { Injectable } from '@angular/core';
import { PlaceResponse } from '../shared/PlaceResponse';
import { HttpClient } from '@angular/common/http';
import { MapDirectionsService } from '@angular/google-maps';
import { firstValueFrom, map } from 'rxjs';
import { add } from 'date-fns';

@Injectable({
	providedIn: 'root',
})
export class GoogleMapsService {
	private mapsGeocodingApiURL = '';
	private geocoder = new google.maps.Geocoder();
	constructor(private directionsService: MapDirectionsService) {}

	async placeByLatLng(latLng: google.maps.LatLng): Promise<PlaceResponse> {
		const response = await this.geocoder.geocode({
			location: latLng,
		});
		return {
			address: response.results[0].formatted_address,
			location: latLng,
			name: response.results[0].place_id,
		};
	}

	async placeByAddress(address: string): Promise<PlaceResponse> {
		const response = await this.geocoder.geocode({
			address: address,
		});
		return {
			address: address,
			location: response.results[0].geometry.location,
			name: response.results[0].place_id,
		};
	}

	obtenerRuta(origen: PlaceResponse | undefined, _destino: PlaceResponse) {
		const request: google.maps.DirectionsRequest = {
			origin: origen?.location!,
			destination: _destino.location!,
			travelMode: google.maps.TravelMode.DRIVING,
		};

		const result = this.directionsService.route(request).pipe(map(res => res.result));
		return result;
	}
}
