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
			console.log('🔗 Deep link received:', event.url);
			const url = event.url;
			const params: Record<string, string> = {};

			// Parsear los parámetros del hash (después del #)
			const hashIndex = url.indexOf('#');
			if (hashIndex !== -1) {
				const hashPart = url.substring(hashIndex + 1);
				console.log('📋 Hash part:', hashPart);

				hashPart.split('&').forEach(param => {
					const [key, value] = param.split('=');
					if (key && value) {
						params[key] = decodeURIComponent(value);
					}
				});
			}

			const accessToken = params['access_token'] || '';
			const refreshToken = params['refresh_token'] || '';
			console.log('🔑 Has tokens:', !!accessToken && !!refreshToken);

			// Si hay access token, configurar la sesión
			if (accessToken && refreshToken) {
				console.log('⏳ Setting session...');
				this.supabaseService
					.setSession(accessToken, refreshToken)
					.then(() => {
						console.log('✅ Session set successfully');
						console.log('🚀 Navigating to: /google-sign-in');
						// Navegar a la página de bienvenida
						this.router.navigateByUrl('/google-sign-in', { replaceUrl: true });
					})
					.catch(error => {
						console.error('❌ Error setting session:', error);
						console.log('🚀 Navigating to: /google-sign-in anyway');
						// Navegar de todas formas
						this.router.navigateByUrl('/google-sign-in', { replaceUrl: true });
					});
			} else {
				// Si no hay tokens, extraer la ruta del deep link
				console.log('ℹ️ No tokens found, extracting route from URL');
				const urlObj = new URL(url.replace('osaka://', 'http://placeholder/'));
				const slug = urlObj.pathname || '/google-sign-in';
				console.log('🚀 Navigating to:', slug);
				this.router.navigateByUrl(slug, { replaceUrl: true });
			}
		});
	}
}
