import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Barcode, BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { AlertController } from '@ionic/angular';
import { NgToastService } from 'ng-angular-popup';

@Injectable({
  providedIn: 'root',
})
export class QrService {
  constructor(
    private router: Router,
    private alertController: AlertController,
    private toast:NgToastService
  ) {}

  // async escanearQrUrl() {
  //     const perm = await BarcodeScanner.requestPermissions();
  //     if (perm.camera !== 'granted') {
  //         console.log('Permiso de cámara denegado');
  //         return;
  //     }

  //     // Inicia escaneo en vivo
  //     await BarcodeScanner.scan();

  //     // Escuchar evento correcto: "barcodesScanned"
  //     const listener = await BarcodeScanner.addListener('barcodesScanned', result => {
  //         if (result.barcodes.length > 0) {
  //             const qrValue = result.barcodes[0].rawValue;
  //             console.log('QR leído:', qrValue);

  //             // Navegar a la ruta
  //             this.router.navigate([`/${qrValue}`]);

  //             // Cerrar escaneo y limpiar listener
  //             BarcodeScanner.stopScan();
  //             listener.remove();
  //         }
  //     });
  // }

  async scanRedirectUrl(): Promise<void> {
    const data = await this.scanQrRawValue();
    if (data==null)
    {
        return;
    }
    this.router.navigate([`/home/${data}`]);
  }

    async scanRedirectUrlWithParams(param:any): Promise<void> {
        const data = await this.scanQrRawValue();
        if (data == null) {
            return;
        }
        this.router.navigate([`/home/${data}/${param}`]);
    }



  async scanQrRawValue() {
    const granted = await this.requestPermissions();
    if (!granted) 
    {
        this.presentAlert();
        return null;
    }
        
    try {
        const isAvailable = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();
        if (!isAvailable.available) 
        {
            await BarcodeScanner.installGoogleBarcodeScannerModule();
        }
        const { barcodes } = await BarcodeScanner.scan();
        const rawValue = barcodes[0].rawValue;

        return rawValue;
    } 
    catch (error:any) {
        console.log(error);
        return null;
    }
    finally{
        BarcodeScanner.stopScan();
    }
  }

  async requestPermissions(): Promise<boolean> {
    const { camera } = await BarcodeScanner.requestPermissions();
    return camera === 'granted' || camera === 'limited';
  }

  async presentAlert(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Permiso denegado',
      message: 'Por favor activa los permisos de la camara para usar el escaner de codigos qr.',
      buttons: ['OK'],
    });
    await alert.present();
  }


}
