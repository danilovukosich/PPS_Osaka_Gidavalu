import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';

@Injectable({
  providedIn: 'root'
})
export class QrService {

    constructor(private router: Router) { }

    async escanearQrUrl() {
        
        const perm = await BarcodeScanner.requestPermissions();
        if (perm.camera !== 'granted') {
            console.log('Permiso de cámara denegado');
            return;
        }

        // Iniciar escaneo
        const result = await BarcodeScanner.scan(); // Devuelve { barcodes: [{ rawValue }] }

        if (result.barcodes.length > 0) 
        {
            const qrValue = result.barcodes[0].rawValue;
            console.log('QR leído:', qrValue);

            this.router.navigate([`${qrValue}`]);
           
        }
    }
  
}
