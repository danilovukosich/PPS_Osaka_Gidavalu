import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'io.ionic.starter',
	appName: 'osaka',
	webDir: 'www',
	plugins: {
		StatusBar: {
			overlaysWebView: false, // 👈 evita que el contenido se meta debajo de la barra
			style: 'LIGHT', // texto oscuro (ideal si el fondo es claro)
			backgroundColor: '#E56E0C', // fondo blanco para la barra
		},
		Keyboard: {
			resize: 'none', // 👈 evita que el contenido se redimensione cuando aparece el teclado
			resizeOnFullScreen: false, // no redimensionar en pantalla completa
		},
		CapacitorHttp: {
			enabled: true,
		},
		PushNotifications: {
			presentationOptions: ['badge', 'sound', 'alert'],
		},
		Browser: {
			// Configuración para OAuth/Deep Links
			windowName: '_self',
		},
	},
	ios: {
		// ... additional configuration
		handleApplicationNotifications: false,
	},
};
export default config;
