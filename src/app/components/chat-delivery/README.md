# 📱 Componente Chat Delivery

## 🎯 Descripción

Componente standalone de chat en tiempo real entre el cliente y el repartidor de delivery, utilizando Supabase Realtime.

## 📋 Características

-   ✅ Chat en tiempo real (Supabase Realtime)
-   ✅ Notificaciones push automáticas
-   ✅ Interfaz tipo WhatsApp
-   ✅ Distinción visual entre mensajes del cliente y delivery
-   ✅ Scroll automático a mensajes nuevos
-   ✅ Validación de mensajes vacíos

## 🔧 Uso del Componente

### 1️⃣ Importar en tu componente padre

```typescript
import { ChatDeliveryComponent } from 'src/app/components/chat-delivery/chat-delivery.component';

@Component({
  // ...
  imports: [
    // ... otros imports
    ChatDeliveryComponent
  ]
})
```

### 2️⃣ Usar en el template HTML

```html
<app-chat-delivery
	[pedidoDeliveryId]="pedido.id"
	[clienteId]="pedido.clienteId"
	[repartidorId]="pedido.repartidorId"
	[direccionEntrega]="pedido.direccionEntrega"
>
</app-chat-delivery>
```

### 3️⃣ Ejemplo completo en un componente de pedidos

```typescript
// pedidos-delivery.component.ts
import { Component } from '@angular/core';
import { ChatDeliveryComponent } from 'src/app/components/chat-delivery/chat-delivery.component';

@Component({
	selector: 'app-pedidos-delivery',
	standalone: true,
	imports: [ChatDeliveryComponent],
	template: `
		<ion-card *ngFor="let pedido of pedidosActivos">
			<ion-card-header>
				<ion-card-title>Pedido #{{ pedido.id }}</ion-card-title>
			</ion-card-header>

			<ion-card-content>
				<p>Cliente: {{ pedido.cliente?.nombres }}</p>
				<p>Dirección: {{ pedido.direccionEntrega }}</p>

				<!-- Componente de chat -->
				<app-chat-delivery
					[pedidoDeliveryId]="pedido.id"
					[clienteId]="pedido.clienteId"
					[repartidorId]="pedido.repartidorId"
					[direccionEntrega]="pedido.direccionEntrega"
				>
				</app-chat-delivery>
			</ion-card-content>
		</ion-card>
	`,
})
export class PedidosDeliveryComponent {
	pedidosActivos: any[] = [];
}
```

## 📊 Inputs del Componente

| Input              | Tipo     | Descripción               | Requerido |
| ------------------ | -------- | ------------------------- | --------- |
| `pedidoDeliveryId` | `string` | ID del pedido de delivery | ✅ Sí     |
| `clienteId`        | `string` | ID del cliente            | ✅ Sí     |
| `repartidorId`     | `string` | ID del repartidor         | ✅ Sí     |
| `direccionEntrega` | `string` | Dirección de entrega      | ❌ No     |

## 🎨 Personalización de Estilos

Los estilos utilizan variables CSS de Ionic, por lo que se adaptan automáticamente al tema:

-   `--ion-color-primary`: Color de los mensajes del usuario actual
-   `--ion-color-secondary`: Color de los mensajes del otro usuario
-   `--ion-color-medium`: Color de los textos secundarios

## 🔔 Notificaciones Push

El componente envía automáticamente notificaciones push cuando:

-   El cliente envía un mensaje → Notifica al delivery
-   El delivery envía un mensaje → Notifica al cliente

Las notificaciones se envían usando el servicio `NotificacionesService`.

## 🔄 Realtime

El componente se suscribe automáticamente a cambios en la tabla `mensajesDelivery` de Supabase cuando se abre el modal, garantizando que ambos usuarios vean los mensajes en tiempo real.

## 📝 Métodos Públicos

-   `abrirModalChat()`: Abre el modal del chat
-   `cerrarModalChat()`: Cierra el modal del chat
-   `enviarMensaje()`: Envía un mensaje (se puede llamar por Enter o click)

## 🎯 Ejemplo de Uso en Diferentes Escenarios

### Desde la vista del Cliente

```html
<!-- El cliente ve el botón para chatear con su delivery -->
<app-chat-delivery
	[pedidoDeliveryId]="miPedido.id"
	[clienteId]="miPedido.clienteId"
	[repartidorId]="miPedido.repartidorId"
	[direccionEntrega]="miPedido.direccionEntrega"
>
</app-chat-delivery>
```

### Desde la vista del Delivery

```html
<!-- El delivery ve el botón para chatear con el cliente -->
<app-chat-delivery
	[pedidoDeliveryId]="pedidoAsignado.id"
	[clienteId]="pedidoAsignado.clienteId"
	[repartidorId]="miUsuarioId"
	[direccionEntrega]="pedidoAsignado.direccionEntrega"
>
</app-chat-delivery>
```

## 🛡️ Seguridad

El componente valida automáticamente:

-   ✅ Solo el cliente o el delivery del pedido pueden enviar mensajes
-   ✅ El rol se determina automáticamente según el usuario autenticado
-   ✅ Los mensajes se asocian correctamente al pedido
-   ✅ Usa `ERolUsuario.ClienteRegistrado` (3) para clientes y `ERolUsuario.Empleado` (2) para deliveries

**Nota:** Los deliveries son empleados del sistema, por lo que se usa el rol `Empleado` existente en lugar de crear un rol específico de delivery. Esto mantiene la compatibilidad con el resto del sistema.

## 📱 UI/UX

-   Mensajes del usuario actual: **Azul** (derecha)
-   Mensajes del otro usuario: **Violeta** (izquierda)
-   Input con placeholder "Escriba aquí..."
-   Botón de enviar con icono
-   Soporte para Enter para enviar
-   Scroll automático a mensajes nuevos
