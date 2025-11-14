import { Injectable } from '@angular/core';
import emailjs, { EmailJSResponseStatus } from '@emailjs/browser';
import { environmentMail } from 'src/environments/environment';
import { FormatoEmail } from '../models/formato-email';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { Pedido } from '../models/pedido';
import { AuthService } from './auth-service';
import { PedidoDeliveryCompleto } from '../models/pedido-delivery-completo';

(pdfMake as any).vfs = pdfFonts.pdfMake?.vfs || pdfFonts.vfs;

@Injectable({
	providedIn: 'root',
})
export class EmailService {
	private readonly PUBLIC_KEY = environmentMail.publicKey;
	private readonly SERVICE_ID = environmentMail.serviceId;
	private readonly TEMPLATE_ID = environmentMail.defaultTemplateId;
	private isInitialized = false;

	constructor(private authService:AuthService) {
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


    /**
     * Método principal para generar un PDF de Pedido y enviarlo.
     */
    async enviarEmailPersonalizadoConPdf(
        pedido: Pedido,
        nombreSender: string,
        emailDestino: string[],
        subject: string,
        titulo: string,
        mensaje1: string,
        mensaje2: string
    ): Promise<EmailJSResponseStatus> { 
        try {
            
            const cliente = await this.authService.obtenerClienteCompletoPorId(pedido.reserva.clienteId);

            const clienteFinal = cliente ?? {
                nombres: 'Cliente desconocido',
                apellidos: '',
                email: 'N/A',
                numeroDocumento: "12345678"
            };
            
            const logoBase64 = await this.loadImageAsBase64('../../assets/images/logo.png');
            
            const docDefinition = {
                content: [
                    {
                        image: logoBase64,
                        width: 120,     
                        alignment: 'start',
                        margin: [0, 0, 0, 10]
                    },
                    { text: 'Osaka', style: 'header' },
                    
                            
                    { text: '----------------------------------------------- FACTURA B -----------------------------------------------', alignment: 'center', width: 'auto', bold: true },
                            
                       
                  
                    { text: 'Dirección: Av. Siempre Viva 123', style: 'subheader' },
                    { text: `Fecha: ${new Date().toLocaleDateString()}`, style: 'small' },
                    { text: `Factura N°: ${pedido.id ?? '0001'}`, margin: [0, 10, 0, 10] },
                    { text: `Cliente: ${clienteFinal.nombres} ${clienteFinal.apellidos}` },
                    { text: `Nro. Documento: ${clienteFinal.numeroDocumento}` },
                    { text: `Email: ${clienteFinal.email}` },
                    { text: `Número de pedido: ${pedido.id}`, margin: [0, 10, 0, 10] },
                    { text: 'Detalle de productos:', style: 'subheader' },
                    {
                        table: {
                            widths: ['*', 'auto', 'auto'],
                            body: [
                                ['Producto', 'Cantidad', 'Precio'],
                                ...pedido.comandas.flatMap(c =>
                                    c.productos.map(p => [
                                        p.producto?.nombre ?? 'N/A',
                                        p.cantidad,
                                        `$${(Number(p.producto?.precio ?? 0) * p.cantidad).toFixed(2)}`
                                    ])
                                ),
                            ],
                        },
                    },
                    { text: `\nMonto total: $${pedido.monto.toFixed(2)}`, style: 'total' },
                ],
                styles: {
                    header: { fontSize: 20, bold: true, alignment: 'center', margin: [0, 0, 0, 10] },
                    subheader: { fontSize: 14, bold: true, margin: [0, 10, 0, 5] },
                    small: { fontSize: 10, alignment: 'right' },
                    total: { fontSize: 14, bold: true, alignment: 'right', margin: [0, 10, 0, 0] },
                },
            };

           
            const pdfBase64: string = await new Promise((resolve) => {
                const pdfDocGenerator = pdfMake.createPdf(docDefinition);
                pdfDocGenerator.getBase64((data: string) => resolve(data));
            });

            
            const templateParams = {
                from_name: nombreSender,
                to_email: emailDestino.join(', '),
                subject,
                titulo,
                mensaje1,
                mensaje2,
                content: `data:application/pdf;base64,${pdfBase64}`, 
                filename: `Factura-Pedido-${pedido.id}.pdf`, 
            };

            console.log('📧 Enviando email con PDF adjunto...');

            
            const response = await emailjs.send(
                this.SERVICE_ID,
                this.TEMPLATE_ID,
                templateParams
            );

            console.log('✅ Email enviado correctamente con PDF:', response);
            return response;
           

        } 
        catch (error) 
        {
            console.error('❌ Error al enviar email con PDF:', error);
            throw error;
        }
    }

    private async loadImageAsBase64(url: string): Promise<string> {
        const response = await fetch(url);
        const blob = await response.blob();

        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }


    /**
     * Método principal para generar un PDF de Pedido y enviarlo.
     */
    async enviarEmailDelivery(
        pedido: PedidoDeliveryCompleto,
        nombreSender: string,
        emailDestino: string[],
        subject: string,
        titulo: string,
        mensaje1: string,
        mensaje2: string
    ): Promise<EmailJSResponseStatus> {
        try {

            const cliente = await this.authService.obtenerClienteCompletoPorId(pedido.clienteId!);

            const clienteFinal = cliente ?? {
                nombres: 'Cliente desconocido',
                apellidos: '',
                email: 'N/A',
                numeroDocumento: "12345678"
            };

            const logoBase64 = await this.loadImageAsBase64('../../assets/images/logo.png');

            const docDefinition = {
                content: [
                    {
                        image: logoBase64,
                        width: 120,
                        alignment: 'start',
                        margin: [0, 0, 0, 10]
                    },
                    { text: 'Osaka', style: 'header' },


                    { text: '----------------------------------------------- FACTURA B -----------------------------------------------', alignment: 'center', width: 'auto', bold: true },



                    { text: 'Dirección: Av. Siempre Viva 123', style: 'subheader' },
                    { text: `Fecha: ${new Date().toLocaleDateString()}`, style: 'small' },
                    { text: `Factura N°: ${pedido.id ?? '0001'}`, margin: [0, 10, 0, 10] },
                    { text: `Cliente: ${clienteFinal.nombres} ${clienteFinal.apellidos}` },
                    { text: `Nro. Documento: ${clienteFinal.numeroDocumento}` },
                    { text: `Email: ${clienteFinal.email}` },
                    { text: `Número de pedido: ${pedido.id}`, margin: [0, 10, 0, 10] },
                    { text: 'Detalle de productos:', style: 'subheader' },
                    {
                        table: {
                            widths: ['*', 'auto', 'auto'],
                            body: [
                                ['Producto', 'Cantidad', 'Precio'],
                                ...pedido.comandas.flatMap(c =>
                                    c.productos.map(p => [
                                        p.producto?.nombre ?? 'N/A',
                                        p.cantidad,
                                        `$${(Number(p.producto?.precio ?? 0) * p.cantidad).toFixed(2)}`
                                    ])
                                ),
                            ],
                        },
                    },
                    { text: `\nMonto total: $${pedido.monto.toFixed(2)}`, style: 'total' },
                ],
                styles: {
                    header: { fontSize: 20, bold: true, alignment: 'center', margin: [0, 0, 0, 10] },
                    subheader: { fontSize: 14, bold: true, margin: [0, 10, 0, 5] },
                    small: { fontSize: 10, alignment: 'right' },
                    total: { fontSize: 14, bold: true, alignment: 'right', margin: [0, 10, 0, 0] },
                },
            };


            const pdfBase64: string = await new Promise((resolve) => {
                const pdfDocGenerator = pdfMake.createPdf(docDefinition);
                pdfDocGenerator.getBase64((data: string) => resolve(data));
            });


            const templateParams = {
                from_name: nombreSender,
                to_email: emailDestino.join(', '),
                subject,
                titulo,
                mensaje1,
                mensaje2,
                content: `data:application/pdf;base64,${pdfBase64}`,
                filename: `Factura-Pedido-${pedido.id}.pdf`,
            };

            console.log('📧 Enviando email con PDF adjunto...');


            const response = await emailjs.send(
                this.SERVICE_ID,
                this.TEMPLATE_ID,
                templateParams
            );

            console.log('✅ Email enviado correctamente con PDF:', response);
            return response;


        }
        catch (error) {
            console.error('❌ Error al enviar email con PDF:', error);
            throw error;
        }
    }

	isEmailJSReady(): boolean {
		return this.isInitialized;
	}
}
