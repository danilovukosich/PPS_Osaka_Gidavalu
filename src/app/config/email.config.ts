export interface EmailJSConfig {
	publicKey: string;
	serviceId: string;
	defaultTemplateId: string;
}

export const EMAIL_CONFIG: EmailJSConfig = {
	publicKey: 'vYSf-OPlBgjLGET2o',
	serviceId: 'service_lb67kea',
	defaultTemplateId: 'template_h6uquck',
};

export const EMAIL_TEMPLATES = {
	REGISTRO_ANONIMO: 'template_h6uquck',
	BIENVENIDA: 'template_h6uquck',
	RESERVA: 'template_h6uquck',
	PEDIDO: 'template_h6uquck',
	PERSONALIZADO: 'template_h6uquck',
} as const;

export const EMAIL_DESTINATARIOS = {
	ADMIN: 'admin@osaka.com',
	SOPORTE: 'soporte@osaka.com',
	RESERVAS: 'reservas@osaka.com',
	PEDIDOS: 'pedidos@osaka.com',
} as const;
