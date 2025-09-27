export const TABLA_MESAS = 'mesas';
export const TABLA_RESERVAS = 'reservas';
export const TABLA_USUARIOS = 'usuarios';
export const TABLA_EMPLEADOS = 'empleados';
export const TABLA_PRODUCTOS = 'productos';
export const TABLA_IMAGENES_PRODUCTOS = 'imagenesProductos';
export const TABLA_CLIENTES = 'clientes';
export const TABLA_USUARIO_DISPOSITIVO = 'usuariosDispositivos';
export const TABLA_PEDIDOS = 'pedidos';
export const TABLA_COMANDAS = 'comandas';
export const TABLA_COMANDA_PRODUCTO = 'comandaProducto';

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
