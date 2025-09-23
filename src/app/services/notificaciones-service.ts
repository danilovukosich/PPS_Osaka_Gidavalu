import { Injectable, OnInit } from '@angular/core';
import { ERolUsuario } from '../enums/ERolUsuario';
import { SupabaseService } from './supabase-service';
import { UserResponse } from '@supabase/supabase-js';
import {
  QUERY_TODO,
  QUERY_USUARIO_DISPOSITIVO,
  TABLA_USUARIO_DISPOSITIVO,
} from '../constantes';
import {
  UsuarioDispositivo,
  UsuarioDispositivoRolPerfil,
} from '../models/usuario-dispositivo';
import { EPerfilEmpleado } from '../enums/EPerfilEmpleado';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import OneSignal from 'onesignal-cordova-plugin';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class NotificacionesService implements OnInit {
  constructor(private supabaseService: SupabaseService) {}

  ngOnInit(): void {}

  init() {
    const isPushNotificationsAvailable =
      Capacitor.isPluginAvailable('PushNotifications');

    if (isPushNotificationsAvailable) {
      PushNotifications.requestPermissions().then((result) => {
        if (result.receive) {
          OneSignal.initialize(environment.oneSignalId);

          OneSignal.Notifications.addEventListener('click', (e) => {
            console.log(e);
          });
        }
      });
    }
  }

  async enviarNotificacionParaRoles(
    titulo: string,
    cuerpo: string,
    roles: ERolUsuario[]
  ) {
    let tokens = await this.obtenerTokensPorRoles(roles);
    await this.enviarNotificacionesADestinatarios(
      tokens.map((t) => t.pushToken),
      titulo,
      cuerpo
    );
  }

  async enviarNotificacionParaRol(
    titulo: string,
    cuerpo: string,
    roles: ERolUsuario
  ) {
    await this.enviarNotificacionParaRoles(titulo, cuerpo, [roles]);
  }

  async enviarNotificacionesADestinatarios(
    expoPushTokens: string[],
    titulo: string,
    cuerpo: string
  ) {
    for (let token of expoPushTokens) {
      const message = {
        to: token,
        sound: 'default',
        title: titulo,
        body: cuerpo,
      };
      await this.sendPushNotification(message);
    }
  }

  async sendPushNotification(message: any) {
    return CapacitorHttp.post({
      url: 'https://onesignal.com/api/v1/notifications',
      params: {},
      data: {},
    });
  }

  async obtenerTokensPorRoles(roles: ERolUsuario[]) {
    const usuariosDispositivos =
      await this.supabaseService.obtenerColeccion<UsuarioDispositivoRolPerfil>(
        QUERY_USUARIO_DISPOSITIVO,
        TABLA_USUARIO_DISPOSITIVO
      );

    return usuariosDispositivos.filter((u) => roles.includes(u.rol));
  }

  async obtenerTokensPorPerfiles(perfiles: EPerfilEmpleado[]) {
    const usuariosDispositivos =
      await this.supabaseService.obtenerColeccion<UsuarioDispositivoRolPerfil>(
        QUERY_USUARIO_DISPOSITIVO,
        TABLA_USUARIO_DISPOSITIVO
      );

    return usuariosDispositivos.filter(
      (u) => u.perfil != undefined && perfiles.includes(u.perfil)
    );
  }
}
