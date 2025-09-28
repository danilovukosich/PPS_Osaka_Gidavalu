# EmailService - Documentación

## Descripción

El `EmailService` es un servicio centralizado que maneja todo el sistema de envío de emails usando EmailJS en la aplicación Osaka.

## Configuración

### 1. Instalación

```bash
npm install --save @emailjs/browser
```

### 2. Configuración EmailJS Dashboard

-   Public Key: `vYSf-OPlBgjLGET2o`
-   Service ID: `service_lb67kea`
-   Template ID: `template_h6uquck`

### 3. Configuración en el proyecto

La configuración se encuentra en `src/app/config/email.config.ts`

## Uso del Servicio

### Inyección del servicio

```typescript
import { EmailService } from 'src/app/services/email-service';

constructor(private emailService: EmailService) {}
```

### Métodos disponibles

#### 1. Registro de Cliente Anónimo

```typescript
async registrarClienteAnonimo(nombre: string) {
  try {
    await this.emailService.enviarEmailRegistroAnonimo(nombre);
    console.log('Email de registro enviado');
  } catch (error) {
    console.error('Error enviando email:', error);
  }
}
```

#### 2. Email de Bienvenida

```typescript
async enviarBienvenida(nombre: string, email: string) {
  try {
    await this.emailService.enviarEmailBienvenida(nombre, email);
    console.log('Email de bienvenida enviado');
  } catch (error) {
    console.error('Error:', error);
  }
}
```

#### 3. Confirmación de Reserva

```typescript
async confirmarReserva(nombre: string, email: string, fecha: string, hora: string, personas: number) {
  try {
    await this.emailService.enviarEmailReserva(nombre, email, fecha, hora, personas);
    console.log('Confirmación de reserva enviada');
  } catch (error) {
    console.error('Error:', error);
  }
}
```

#### 4. Notificación de Pedido

```typescript
async notificarPedido(nombre: string, numeroPedido: string, total: number, email?: string) {
  try {
    await this.emailService.enviarEmailPedido(nombre, numeroPedido, total, email);
    console.log('Notificación de pedido enviada');
  } catch (error) {
    console.error('Error:', error);
  }
}
```

#### 5. Email Personalizado

```typescript
async enviarEmailCustom() {
  try {
    await this.emailService.enviarEmailPersonalizado(
      'destinatario@email.com',
      'Asunto del email',
      'Contenido del mensaje',
      'Nombre del remitente',
      { campo_extra: 'valor_extra' }
    );
    console.log('Email personalizado enviado');
  } catch (error) {
    console.error('Error:', error);
  }
}
```

### Verificar estado del servicio

```typescript
checkEmailService() {
  if (this.emailService.isEmailJSReady()) {
    console.log('EmailJS está listo');
  } else {
    console.log('EmailJS no está inicializado');
  }
}
```

## Templates EmailJS

### Parámetros disponibles en los templates:

#### Template de Registro Anónimo:

-   `{{to_email}}` - Email destinatario
-   `{{from_name}}` - Nombre del remitente
-   `{{subject}}` - Asunto
-   `{{message}}` - Mensaje principal
-   `{{cliente_nombre}}` - Nombre del cliente
-   `{{fecha_registro}}` - Fecha de registro
-   `{{hora_registro}}` - Hora de registro

#### Template de Reserva:

-   `{{cliente_nombre}}` - Nombre del cliente
-   `{{fecha_reserva}}` - Fecha de la reserva
-   `{{hora_reserva}}` - Hora de la reserva
-   `{{numero_personas}}` - Número de personas
-   `{{fecha_confirmacion}}` - Fecha de confirmación

#### Template de Pedido:

-   `{{cliente_nombre}}` - Nombre del cliente
-   `{{numero_pedido}}` - Número del pedido
-   `{{total_pedido}}` - Total del pedido
-   `{{fecha_pedido}}` - Fecha del pedido
-   `{{hora_pedido}}` - Hora del pedido

## Configuración de Templates en EmailJS Dashboard

1. Ve a https://dashboard.emailjs.com/admin
2. Selecciona tu servicio
3. Ve a "Email Templates"
4. Crea o edita templates usando los parámetros mencionados arriba

### Ejemplo de template HTML:

```html
<h2>Nuevo Cliente Registrado</h2>
<p>Hola,</p>
<p>Se ha registrado un nuevo cliente anónimo:</p>
<ul>
	<li><strong>Nombre:</strong> {{cliente_nombre}}</li>
	<li><strong>Fecha:</strong> {{fecha_registro}}</li>
	<li><strong>Hora:</strong> {{hora_registro}}</li>
</ul>
<p>Saludos,<br />Sistema Osaka</p>
```

## Manejo de Errores

Todos los métodos del servicio manejan errores de forma asíncrona. Se recomienda:

1. Usar try/catch al llamar los métodos
2. No interrumpir el flujo principal si falla el envío de email
3. Logging de errores para debugging
4. Mostrar mensajes apropiados al usuario

## Ejemplo de implementación completa:

```typescript
// En un componente
async procesarRegistro() {
  try {
    // Lógica principal del registro
    const usuario = await this.registrarUsuario(datos);

    // Email (no crítico, no interrumpe el flujo)
    try {
      await this.emailService.enviarEmailRegistroAnonimo(usuario.nombre);
    } catch (emailError) {
      console.error('Error enviando email:', emailError);
      // Continuar con el flujo normal
    }

    this.mostrarMensajeExito();
    this.navegarASiguientePantalla();

  } catch (error) {
    this.mostrarError(error);
  }
}
```
