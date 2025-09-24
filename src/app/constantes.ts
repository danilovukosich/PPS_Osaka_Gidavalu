export const TABLA_MESAS = 'mesas';
export const TABLA_RESERVAS = 'reservas';
export const TABLA_USUARIOS = 'usuarios';
export const TABLA_EMPLEADOS = 'empleados';
export const TABLA_PRODUCTOS = 'productos';
export const TABLA_IMAGENES_PRODUCTOS = 'imagenesProductos';
export const TABLA_CLIENTES = 'clientes';
export const TABLA_USUARIO_DISPOSITIVO = 'usuariosDispositivos';

export const CLAVE_CREATED_AT = 'created_at';
export const CLAVE_ID = 'id';
export const OBJECT_ORDEN = { ascending: false };
export const TAG_ROL = 'rolUsario';
export const TAG_PERFIL = 'perfilUsario';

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

export const QUERY_USUARIO_DISPOSITIVO = `
    id,
    created_at,
    usuarioId,
    pushToken,
    usuario:usuarios (
      id,
      nombre,
      email,
      rol,
      empleados (
        perfil
      )
    )
  `;
