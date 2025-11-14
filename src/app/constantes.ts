import { query } from '@angular/animations';

export const TABLA_MESAS = 'mesas';
export const TABLA_RESERVAS = 'reservas';
export const TABLA_USUARIOS = 'usuarios';
export const TABLA_EMPLEADOS = 'empleados';
export const TABLA_PRODUCTOS = 'productos';
export const TABLA_IMAGENES_PRODUCTOS = 'imagenesProductos';
export const TABLA_CLIENTES = 'clientes';
export const TABLA_USUARIO_DISPOSITIVO = 'usuariosDispositivos';
export const TABLA_PEDIDOS = 'pedidos';
export const TABLA_PEDIDOS_DELIVERY = 'pedidoDelivery';
export const TABLA_COMANDAS = 'comandas';
export const TABLA_COMANDA_PRODUCTO = 'comandaProducto';
export const TABLA_MENSAJES = 'mensajes';
export const TABLA_MENSAJES_DELIVERY = 'mensajesDelivery';
export const TABLA_ENCUESTAS = 'encuestas';
export const TABLA_SOLICITUD_RESERVAS = 'solicitucesReservas';

export const CLAVE_CREATED_AT = 'created_at';
export const CLAVE_ID = 'id';
export const OBJECT_ORDEN = { ascending: false };
export const TAG_ROL = 'rolUsuario';
export const TAG_PERFIL = 'perfilUsuario';
export const TAG_ID = 'idUsuario';

export const QUERY_TODO = '*';
export const SELECT_EMPLEADO_COMPLETO = `
  id,
  apellidos,
  nombres,
  rol,
  foto,
  empleados:empleados (
    perfilEmpleado,
    numeroDocumento,
    email,
    cuil
  )
`;

export const QUERY_PRODUCTOS = `
    id,
    created_at,
    nombre,
    descripcion,
    precio,
    tiempoElaboracion,
    tipoProducto,
    imagenes:imagenesProductos (
      id,
      productoId,
      urlImagen
    )
  `;

export const QUERY_PEDIDOS = `
  id,
  tiempoElaboracion,
  monto,
  estado,
  descuento,
  created_at,
  propina,
  reserva:reservaId (
    id,
    clienteId,
    estado,
    mesa:mesaId (
      id,
      numeroMesa,
      cantidadComensales,
      tipoMesa
    )
  ),
  comandas:comandas (
    id,
    sectorPreparacion,
    estado,
    productos:comandaProducto (
      id,
      cantidad,
      producto:productoId (
        id,
        nombre,
        descripcion,
        precio,
        tiempoElaboracion,
        tipoProducto,
        imagenes:imagenesProductos (
          id,
          urlImagen
        )
      )
    )
  )
`;

export const QUERY_PEDIDOS_CON_DELIVERY = `
  id,
  tiempoElaboracion,
  monto,
  estado,
  descuento,
  created_at,
  propina,
  reserva:reservaId (
    id,
    clienteId,
    estado,
    mesa:mesaId (
      id,
      numeroMesa,
      cantidadComensales,
      tipoMesa
    )
  ),
  pedidoDelivery!id (
    id,
    clienteId,
    direccionEntrega,
    repartidorId
  ),
  comandas:comandas (
    id,
    sectorPreparacion,
    estado,
    productos:comandaProducto (
      id,
      cantidad,
      producto:productoId (
        id,
        nombre,
        descripcion,
        precio,
        tiempoElaboracion,
        tipoProducto,
        imagenes:imagenesProductos (
          id,
          urlImagen
        )
      )
    )
  )
`;
export const QUERY_PEDIDO_DELIVERY_COMPLETO = `
  id,
  created_at,
  direccionEntrega,
  cliente:clienteId (
    id,
    email,
    numeroDocumento,
    usuario:usuarios (
      nombres,
      apellidos,
      foto
    )
  ),
  pedido:id (
    id,
  tiempoElaboracion,
  monto,
  estado,
  descuento,
  created_at,
  propina,
  reserva:reservaId (
    id,
    clienteId,
    estado,
    mesa:mesaId (
      id,
      numeroMesa,
      cantidadComensales,
      tipoMesa
    )
  ),
  comandas:comandas (
    id,
    sectorPreparacion,
    estado,
    productos:comandaProducto (
      id,
      cantidad,
      producto:productoId (
        id,
        nombre,
        descripcion,
        precio,
        tiempoElaboracion,
        tipoProducto,
        imagenes:imagenesProductos (
          id,
          urlImagen
        )
      )
    )
  )
  )
`;

export const QUERY_PEDIDO_DELIVERY_LISTA = `
  id,
  direccionEntrega,
  clienteId,
  repartidorId,
  clientes:clienteId (
    id,
    usuarios!clientes_id_fkey (
      id,
      nombres,
      apellidos,
      foto
    )
  )
`;

export const QUERY_PEDIDOS_2 = `
  id,
  tiempoElaboracion,
  monto,
  estado,
  descuento,
  created_at,
  propina,
  reserva:reservaId (
    id,
    clienteId,
    estado,
    mesa:mesaId (
      id,
      numeroMesa,
      cantidadComensales,
      tipoMesa
    )
  ),
  comandas:comandas (
    id,
    sectorPreparacion,
	estado,
    productos:comandaProducto (
      id,
      cantidad,
      producto:productoId (
        id,
        nombre,
        descripcion,
        precio,
        tiempoElaboracion,
        tipoProducto,
        imagenes:imagenesProductos (
          id,
          urlImagen
        )
      )
    )
  )
`;

export const QUERY_RESERVA = `
id,
    clienteId,
    estado,
    mesa:mesaId (
      id,
      numeroMesa,
      cantidadComensales,
      tipoMesa
    )`;

export const SELECT_CLIENTE_COMPLETO = `
  id,
  apellidos,
  nombres,
  rol,
  foto,
  clientes:clientes (
    email,
    numeroDocumento,
    estadoAprobacion
  )
`;

export const SELECT_MESA = `
  *,
  reservas (
    *
  )
`;

// Query para mensajes de delivery con información del usuario
export const QUERY_MENSAJES_DELIVERY = `
  id,
  pedidoDeliveryId,
  usuarioId,
  mensaje,
  rol,
  created_at
`;

// Query para mensajes de delivery con datos del usuario que envió
export const QUERY_MENSAJES_DELIVERY_CON_USUARIO = `
  id,
  pedidoDeliveryId,
  usuarioId,
  mensaje,
  rol,
  created_at,
  usuario:usuarios (
    id,
    nombres,
    apellidos,
    foto
  )
`;

export const QUERY_SOLICITUDES_RESERVAS = `
    *,
    mesa:mesaId (
      id,
      numeroMesa,
      cantidadComensales,
      tipoMesa,
      foto
    ),
    cliente:clienteId(*),
    usuario:usuarioId(*)`;
