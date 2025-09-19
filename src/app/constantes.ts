export const TABLA_MESAS = "mesas";
export const TABLA_USUARIOS = "usuarios";
export const TABLA_EMPLEADOS = "empleados";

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
