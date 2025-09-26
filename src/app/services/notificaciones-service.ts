import { Injectable, OnInit } from '@angular/core';
import { ERolUsuario } from '../enums/ERolUsuario';
import { SupabaseService } from './supabase-service';
import { TAG_ID, TAG_PERFIL, TAG_ROL } from '../constantes';
import { EPerfilEmpleado } from '../enums/EPerfilEmpleado';
import { Capacitor, CapacitorHttp, HttpResponse } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import OneSignal from 'onesignal-cordova-plugin';
import { environment } from 'src/environments/environment';
import { NgToastService } from 'ng-angular-popup';
import { Notificacion } from '../models/notificacion';
import { RolPerfilService } from './rol-perfil-service';

@Injectable({
  providedIn: 'root',
})
export class NotificacionesService implements OnInit {
  constructor(
    private supabaseService: SupabaseService,
    private toast: NgToastService,
    private rolPerfilService: RolPerfilService
  ) {}

  ngOnInit(): void {}

  async init() {
    const isPushNotificationsAvailable =
      Capacitor.isPluginAvailable('PushNotifications');

    if (isPushNotificationsAvailable) {
      PushNotifications.requestPermissions().then(async (result) => {
        if (result.receive) {
          OneSignal.initialize(environment.oneSignalId);
          OneSignal.Notifications.addEventListener('click', (e) => {
            console.log(e);
          });
        }
      });
    }
  }

  async registrarNotificacionesTags() {
    const user = await this.supabaseService.obtenerUsuarioLogueado();

    const rol = await this.rolPerfilService.parseRolUsuario(
      user.data.user!.user_metadata['displayName']
    );

    OneSignal.User.addTag(TAG_ID, user.data.user?.id?.toString()!);

    OneSignal.User.addTag(TAG_ROL, rol?.toString()!);
    if (rol == ERolUsuario.Empleado) {
      
      try {
        const perfil =
          await this.rolPerfilService.obtenerPerfilEmpleado(
            user.data.user?.id!
          );
        
        OneSignal.User.addTag(TAG_PERFIL, perfil?.toString()!);
      } catch (err: any) {
        this.toast.danger(
          `Error en obtencion y carga de perfil: ${err.message}`
        );
      }
    }
    else
    {
        OneSignal.User.removeTag(TAG_PERFIL);
    }
  }

  async sendPushNotification(notificacion: Notificacion) {
    return CapacitorHttp.post({
      url: 'https://onesignal.com/api/v1/notifications',
      params: {},
      data: {
        app_id: environment.oneSignalId,
        filters: [{ field: 'tag', relation: '=', key: TAG_ROL }],
      },
    });
  }

    async sendPushNotificationPorId(
        notificacion: Notificacion,
        id : string
    ) {
        const filtroId = [
            { field: 'tag', relation: '=', key: TAG_ID, value: id },
        ];
        return await this.sendPushNotificationPorFiltro(notificacion, filtroId);
    }

  async sendPushNotificationPorRoles(
    notificacion: Notificacion,
    roles: ERolUsuario[]
  ) {
    for (let rol of roles) {
      this.sendPushNotificationPorRol(notificacion, rol);
    }
  }

  async sendPushNotificationPorRol(
    notificacion: Notificacion,
    rol: ERolUsuario
  ) {
    const filtroRol = [
      { field: 'tag', relation: '=', key: TAG_ROL, value: rol },
    ];
    return await this.sendPushNotificationPorFiltro(notificacion, filtroRol);
  }

  async sendPushNotificationPorPerfilesEmpleados(
    notificacion: Notificacion,
    perfiles: EPerfilEmpleado[]
  ) {
    for (let perfil of perfiles) {
      this.sendPushNotificationPorPerfilEmpleado(notificacion, perfil);
    }
  }

  async sendPushNotificationPorPerfilEmpleado(
    notificacion: Notificacion,
    perfil: EPerfilEmpleado
  ) {
    const filtroRol = [
      {
        field: 'tag',
        relation: '=',
        key: TAG_ROL,
        value: ERolUsuario.Empleado,
      },
      { operator: 'AND' },
      { field: 'tag', relation: '=', key: TAG_PERFIL, value: perfil },
    ];
    return await this.sendPushNotificationPorFiltro(notificacion, filtroRol);
  }

  async sendPushNotificationPorFiltro(
    notificacion: Notificacion,
    filtro: any[]
  ) {
    return await CapacitorHttp.post({
      url: 'https://onesignal.com/api/v1/notifications',
      params: {},
      data: {
        app_id: environment.oneSignalId,
        filters: filtro,
        headings: { en: notificacion.titulo },
        contents: { en: notificacion.contenido },
      },
      headers: {
        'Content-type': 'application/json',
        Authorization: `Basic ${environment.oneSignalRestAPIKey}`,
      },
    }).then((response: HttpResponse) => {
      console.log(response);
      if (response.status == 200)
        this.toast.success('Notificacion enviada con éxito!');
      else this.toast.danger('No se pudo enviar la notificación.');
    });
  }
}
