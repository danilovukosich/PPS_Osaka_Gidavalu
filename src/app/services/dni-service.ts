import { Injectable } from '@angular/core';

export interface DatosDNI {
  nombres: string,
  apellidos: string,
  numeroDocumento: string,

}
@Injectable({
  providedIn: 'root'
})
export class DniService {
  
  obtenerDatosDNI(datosDni: string): DatosDNI {
    const datosSplit = datosDni.split('@');
    const dni = {
      apellidos: datosSplit[1],
      nombres: datosSplit[2],
      numeroDocumento: datosSplit[4]
    };

    return dni;
  }


}
