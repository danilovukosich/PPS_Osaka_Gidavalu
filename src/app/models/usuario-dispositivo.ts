import { EPerfilEmpleado } from '../enums/EPerfilEmpleado';
import { ERolUsuario } from '../enums/ERolUsuario';
import { Usuario } from './usuario';

export interface UsuarioDispositivo {
  usuario: Usuario;
  usuarioId: string;
  pushToken: string;
  id: string | undefined;
}

export interface UsuarioDispositivoRolPerfil {
  usuario: Usuario;
  usuarioId: string;
  pushToken: string;
  id: string | undefined;
  rol: ERolUsuario;
  perfil: EPerfilEmpleado | undefined;
}
