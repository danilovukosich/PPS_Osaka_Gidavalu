export interface FormatoEmail {
	from_name: string;
	to_email?: string;
	cc_email?: string; // Opcional para copia
	bcc_email?: string; // Opcional para copia oculta
	subject: string;
	titulo: string;
	mensaje1: string;
	mensaje2: string;
	[key: string]: unknown; // Permite propiedades adicionales para EmailJS
}
