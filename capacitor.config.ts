import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'io.ionic.starter',
    appName: 'Osaka',
    webDir: 'www',
    plugins: {
        StatusBar: {
            overlaysWebView: false, // 👈 evita que el contenido se meta debajo de la barra
            style: 'LIGHT',          // texto oscuro (ideal si el fondo es claro)
            backgroundColor: '#E56E0C', // fondo blanco para la barra
            },
    },
};

export default config;
