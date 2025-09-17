export const TABLA_MESAS = "mesas";
export const TABLA_PRODUCTOS = "productos";
export const TABLA_IMAGENES_PRODUCTOS = "imagenesProductos";


export const CLAVE_CREATED_AT = 'created_at';
export const OBJECT_ORDEN = {ascending: false};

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

