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
			// La URL será algo como: osaka://home/welcome#access_token=xxx&refresh_token=yyy
			const url = event.url;
			const params: Record<string, string> = {};

			// Parsear los parámetros del hash (después del #)
			const hashIndex = url.indexOf('#');
			if (hashIndex !== -1) {
				const hashPart = url.substring(hashIndex + 1);

				hashPart.split('&').forEach(param => {
					const [key, value] = param.split('=');
					if (key && value) {
						params[key] = decodeURIComponent(value);
					}
				});
			}

			const accessToken = params['access_token'] || '';
			const refreshToken = params['refresh_token'] || '';

			// Si hay access token, configurar la sesión
			if (accessToken && refreshToken) {
				this.supabaseService
					.setSession(accessToken, refreshToken)
					.then(() => {
						console.log('✅ Session set successfully');
						// Navegar a la página de bienvenida
						this.router.navigateByUrl('/home/welcome', { replaceUrl: true });
					})
					.catch(error => {
						console.error('❌ Error setting session:', error);
						// Navegar de todas formas
						this.router.navigateByUrl('/home/welcome', { replaceUrl: true });
					});
			} else {
				// Si no hay tokens, extraer la ruta del deep link
				console.log('ℹ️ No tokens found, extracting route from URL');
				const urlObj = new URL(url.replace('osaka://', 'http://placeholder/'));
				const slug = urlObj.pathname || '/home/welcome';
				console.log('🚀 Navigating to:', slug);
				this.router.navigateByUrl(slug, { replaceUrl: true });
			}
		});
	}
}
