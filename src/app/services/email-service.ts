import { Injectable } from '@angular/core';
import emailjs, { EmailJSResponseStatus } from '@emailjs/browser';
import { environmentMail } from 'src/environments/environment';
import { FormatoEmail } from '../models/formato-email';

@Injectable({
	providedIn: 'root',
})
export class EmailService {
	private readonly PUBLIC_KEY = environmentMail.publicKey;
	private readonly SERVICE_ID = environmentMail.serviceId;
	private readonly TEMPLATE_ID = environmentMail.defaultTemplateId;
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
	async sendEmail(templateParams: FormatoEmail, templateId: string = this.TEMPLATE_ID): Promise<EmailJSResponseStatus> {
		try {
			this.initEmailJS(); // Asegurar que esté inicializado

			console.log('Enviando email con parámetros:', templateParams);

			const response = await emailjs.send(this.SERVICE_ID, templateId, templateParams);

			console.log('Email enviado exitosamente:', response);
			return response;
		} catch (error) {
			console.error('Error enviando email:', error);
			throw error;
		}
	}

	async enviarEmailPersonalizado(
		nombreSender: string,
		emailDestino: string[],
		subject: string,
		titulo: string,
		mensaje1: string,
		mensaje2: string,
		emailsCC?: string[],
		emailsBCC?: string[]
	): Promise<EmailJSResponseStatus> {
		const templateParams: FormatoEmail = {
			from_name: nombreSender,
			subject: subject,
			titulo: titulo,
			mensaje1: mensaje1,
			mensaje2: mensaje2,
		};

		if (emailDestino && emailDestino.length > 0) {
			templateParams.to_email = emailDestino.join(', ');
		}

		// Agregar CC si se proporciona
		if (emailsCC && emailsCC.length > 0) {
			templateParams.cc_email = emailsCC.join(', ');
		}

		// Agregar BCC si se proporciona
		if (emailsBCC && emailsBCC.length > 0) {
			templateParams.bcc_email = emailsBCC.join(', ');
		}

		return this.sendEmail(templateParams);
	}

	/**
	 * Envía emails individuales con un delay entre cada envío
	 * Cada destinatario recibe su propio email personalizado
	 * Útil para evitar límites de rate limiting
	 */
	async enviarEmailsIndividualesConDelay(
		nombreSender: string,
		emailsDestino: string[],
		subject: string,
		titulo: string,
		mensaje1: string,
		mensaje2: string,
		delayMs: number = 1000
	): Promise<EmailJSResponseStatus[]> {
		const resultados: EmailJSResponseStatus[] = [];

		for (const email of emailsDestino) {
			try {
				const resultado = await this.enviarEmailPersonalizado(nombreSender, [email], subject, titulo, mensaje1, mensaje2);
				resultados.push(resultado);
				console.log(`Email enviado exitosamente a: ${email}`);

				// Delay entre envíos si no es el último
				if (email !== emailsDestino[emailsDestino.length - 1]) {
					await new Promise(resolve => setTimeout(resolve, delayMs));
				}
			} catch (error) {
				console.error(`Error enviando email a ${email}:`, error);
				throw error;
			}
		}

		console.log(`Completados ${resultados.length} envíos de ${emailsDestino.length} emails`);
		return resultados;
	}

	isEmailJSReady(): boolean {
		return this.isInitialized;
	}
}
