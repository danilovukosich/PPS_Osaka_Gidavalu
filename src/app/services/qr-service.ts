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

  isSupported = false;
  barcodes: Barcode[] = [];

  async scan(): Promise<void> {
    this.toast.success('entro a la funcio de escaneo');
    const granted = await this.requestPermissions();
    if (!granted) {
        this.toast.danger('entro al if');
      this.presentAlert();
      return;
    }
      this.toast.success('PAso el if');
    const { barcodes } = await BarcodeScanner.scan();
    const scannedQR = barcodes[0].rawValue;
    this.toast.success(scannedQR);

  }

  async requestPermissions(): Promise<boolean> {
    const { camera } = await BarcodeScanner.requestPermissions();
    return camera === 'granted' || camera === 'limited';
  }

  async presentAlert(): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Permission denied',
      message: 'Please grant camera permission to use the barcode scanner.',
      buttons: ['OK'],
    });
    await alert.present();
  }
}
