import { Injectable } from '@angular/core';
import emailjs, { EmailJSResponseStatus } from '@emailjs/browser';
import { EMAIL_CONFIG, EMAIL_TEMPLATES, EMAIL_DESTINATARIOS } from '../config/email.config';

export interface EmailTemplate {
	to_email: string;
	from_name: string;
	subject: string;
	message: string;
	[key: string]: any; // Para permitir campos adicionales
}

@Injectable({
	providedIn: 'root',
})
export class EmailService {
	private readonly PUBLIC_KEY = EMAIL_CONFIG.publicKey;
	private readonly SERVICE_ID = EMAIL_CONFIG.serviceId;
	private readonly TEMPLATE_ID = EMAIL_CONFIG.defaultTemplateId;
	private isInitialized = false;

	constructor() {
		this.initEmailJS();
	}

	/**
	 * Inicializa EmailJS con la public key
	 */
	private initEmailJS(): void {
		if (!this.isInitialized) {
			emailjs.init({
				publicKey: this.PUBLIC_KEY,
			});
			this.isInitialized = true;
			console.log('EmailJS inicializado correctamente');
		}
	}

	/**
	 * Envía un email usando EmailJS
	 * @param templateParams - Parámetros del template
	 * @param templateId - ID del template (opcional, usa el por defecto si no se especifica)
	 * @returns Promise con la respuesta de EmailJS
	 */
	async sendEmail(templateParams: EmailTemplate, templateId: string = this.TEMPLATE_ID): Promise<EmailJSResponseStatus> {
		try {
			this.initEmailJS(); // Asegurar que esté inicializado

			const response = await emailjs.send(this.SERVICE_ID, templateId, templateParams);

			console.log('Email enviado exitosamente:', response);
			return response;
		} catch (error) {
			console.error('Error enviando email:', error);
			throw error;
		}
	}

	/**
	 * Envía email de registro de cliente anónimo
	 * @param nombreCliente - Nombre del cliente que se registró
	 * @param emailDestino - Email donde enviar la notificación (opcional)
	 */
	async enviarEmailRegistroAnonimo(
		nombreCliente: string,
		emailDestino: string = EMAIL_DESTINATARIOS.ADMIN
	): Promise<EmailJSResponseStatus> {
		const templateParams: EmailTemplate = {
			to_email: emailDestino,
			from_name: 'Sistema Osaka',
			subject: 'Nuevo Cliente Anónimo Registrado',
			message: `Se ha registrado un nuevo cliente anónimo: ${nombreCliente}`,
			cliente_nombre: nombreCliente,
			fecha_registro: new Date().toLocaleDateString('es-ES'),
			hora_registro: new Date().toLocaleTimeString('es-ES'),
		};

		return this.sendEmail(templateParams, EMAIL_TEMPLATES.REGISTRO_ANONIMO);
	}

	/**
	 * Envía email de bienvenida al cliente
	 * @param nombreCliente - Nombre del cliente
	 * @param emailCliente - Email del cliente
	 */
	async enviarEmailBienvenida(nombreCliente: string, emailCliente: string): Promise<EmailJSResponseStatus> {
		const templateParams: EmailTemplate = {
			to_email: emailCliente,
			from_name: 'Restaurante Osaka',
			subject: 'Bienvenido a Osaka',
			message: `¡Hola ${nombreCliente}! Bienvenido a nuestro restaurante. Esperamos que disfrutes de nuestra experiencia culinaria.`,
		};

		return this.sendEmail(templateParams);
	}

	/**
	 * Envía email de notificación de reserva
	 * @param nombreCliente - Nombre del cliente
	 * @param emailCliente - Email del cliente
	 * @param fechaReserva - Fecha de la reserva
	 * @param horaReserva - Hora de la reserva
	 * @param numeroPersonas - Número de personas
	 */
	async enviarEmailReserva(
		nombreCliente: string,
		emailCliente: string,
		fechaReserva: string,
		horaReserva: string,
		numeroPersonas: number
	): Promise<EmailJSResponseStatus> {
		const templateParams: EmailTemplate = {
			to_email: emailCliente,
			from_name: 'Restaurante Osaka',
			subject: 'Confirmación de Reserva - Osaka',
			message: `Hola ${nombreCliente}, tu reserva ha sido confirmada para el ${fechaReserva} a las ${horaReserva} para ${numeroPersonas} persona(s). ¡Te esperamos!`,
			cliente_nombre: nombreCliente,
			fecha_reserva: fechaReserva,
			hora_reserva: horaReserva,
			numero_personas: numeroPersonas.toString(),
			fecha_confirmacion: new Date().toLocaleDateString('es-ES'),
		};

		return this.sendEmail(templateParams, EMAIL_TEMPLATES.RESERVA);
	}

	/**
	 * Envía email de notificación de pedido
	 * @param nombreCliente - Nombre del cliente
	 * @param numeroPedido - Número del pedido
	 * @param totalPedido - Total del pedido
	 * @param emailCliente - Email del cliente (opcional)
	 */
	async enviarEmailPedido(
		nombreCliente: string,
		numeroPedido: string,
		totalPedido: number,
		emailCliente?: string
	): Promise<EmailJSResponseStatus> {
		const emailDestino = emailCliente || EMAIL_DESTINATARIOS.PEDIDOS;

		const templateParams: EmailTemplate = {
			to_email: emailDestino,
			from_name: 'Sistema Osaka',
			subject: emailCliente ? 'Confirmación de Pedido' : 'Nuevo Pedido Recibido',
			message: `${emailCliente ? 'Hola' : 'Nuevo pedido de'} ${nombreCliente}, ${
				emailCliente ? 'tu pedido' : 'pedido'
			} #${numeroPedido} ${emailCliente ? 'ha sido confirmado' : 'recibido'} por un total de $${totalPedido}.`,
			cliente_nombre: nombreCliente,
			numero_pedido: numeroPedido,
			total_pedido: totalPedido.toString(),
			fecha_pedido: new Date().toLocaleDateString('es-ES'),
			hora_pedido: new Date().toLocaleTimeString('es-ES'),
		};

		return this.sendEmail(templateParams, EMAIL_TEMPLATES.PEDIDO);
	}

	/**
	 * Envía email personalizado con parámetros específicos
	 * @param to - Email destinatario
	 * @param subject - Asunto del email
	 * @param message - Mensaje del email
	 * @param fromName - Nombre del remitente (opcional)
	 * @param additionalParams - Parámetros adicionales (opcional)
	 */
	async enviarEmailPersonalizado(
		to: string,
		subject: string,
		message: string,
		fromName: string = 'Sistema Osaka',
		additionalParams: { [key: string]: any } = {}
	): Promise<EmailJSResponseStatus> {
		const templateParams: EmailTemplate = {
			to_email: to,
			from_name: fromName,
			subject: subject,
			message: message,
			...additionalParams,
		};

		return this.sendEmail(templateParams);
	}

	/**
	 * Verifica si EmailJS está correctamente inicializado
	 */
	isEmailJSReady(): boolean {
		return this.isInitialized;
	}
}
