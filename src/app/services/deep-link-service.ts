import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { App, URLOpenListenerEvent } from '@capacitor/app';
import { SupabaseService } from './supabase-service';

@Injectable({
	providedIn: 'root',
})
export class DeepLinkService {
	constructor(private router: Router, private supabaseService: SupabaseService) {}

	initialize() {
		App.addListener('appUrlOpen', (event: URLOpenListenerEvent) => {
			console.log('App opened with URL:', event.url);

			// La URL será algo como: myapp://logged#access_token=xxx&refresh_token=yyy
			const url = new URL(event.url);
			const params: Record<string, string> = {};

			// Parsear los parámetros del hash
			if (url.hash) {
				url.hash
					.substring(1) // Remover el #
					.split('&')
					.forEach(param => {
						const [key, value] = param.split('=');
						params[key] = decodeURIComponent(value);
					});
			}

			const accessToken = params['access_token'] || '';
			const refreshToken = params['refresh_token'] || '';

			console.log('Tokens received:', {
				hasAccessToken: !!accessToken,
				hasRefreshToken: !!refreshToken,
			});

			// Solo hacer sign in si tenemos un access token
			if (accessToken) {
				this.supabaseService
					.setSession(accessToken, refreshToken)
					.then(() => {
						console.log('Session set successfully');
						// Navegar a la página de logged in
						this.router.navigateByUrl('/home/welcome');
					})
					.catch(error => {
						console.error('Error setting session:', error);
					});
			} else {
				// Si no hay token, solo navegar a la ruta
				const slug = url.pathname || '/home/welcome';
				this.router.navigateByUrl(slug);
			}
		});
	}
}
