import { ETipoMesa } from './../../enums/ETipoMesa';
import { Mesa } from './../../models/mesa';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import {
  IonContent,
  IonFab,
  IonFabButton,
  IonInput,
  IonItem,
  IonModal,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonButton,
  IonTitle,
  IonAvatar,
  IonLabel,
  IonList,
  IonCard,
  IonSelect,
  IonSelectOption,
  IonCardContent, } from '@ionic/angular/standalone';
import { NgToastComponent, NgToastService } from 'ng-angular-popup';
import { PhotoService } from 'src/app/services/photo-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { SpinnerComponent } from '../spinner/spinner.component';
import { MesaService } from 'src/app/services/mesa-service';
import { QRCodeComponent } from 'angularx-qrcode';

@Component({
  selector: 'app-mesas',
  templateUrl: './mesas.component.html',
  styleUrls: ['./mesas.component.scss'],
  imports: [
    IonCard,
    IonLabel,
    IonAvatar,
    IonTitle,
    IonButton,
    IonButtons,
    IonToolbar,
    IonHeader,
    IonItem,
    IonInput,
    IonFabButton,
    IonFab,
    IonContent,
    IonModal,
    IonList,
    IonSelect,
    IonSelectOption,
    IonCardContent,
    FormsModule,
    ReactiveFormsModule,
    NgToastComponent,
    CommonModule,
    SpinnerComponent,
    QRCodeComponent
  ],
})
export class MesasComponent implements OnInit {
  @ViewChild(IonModal) modal!: IonModal;

    mesaform: FormGroup;
    mesas:any[]= [];
    qrAbierto: string | null = null;
    mostrarQR: boolean = false;

    protected imageSelected?: Photo;
    protected imagePreviewUrl: string | null = null;

    ETipoMesa = ETipoMesa;

    constructor(
        private fb: FormBuilder,
        private toast: NgToastService,
        private photo: PhotoService,
        private spinner:SpinnerService,
        private mesaService: MesaService,
    ) 
    {
        this.mesaform = this.fb.group({
        nroMesa: ['', [Validators.required]],
        cantComensales: ['', Validators.required],
        tipoMesa: ['', Validators.required],
        fotoMesa: ['', Validators.required],
        });
    }

    async ngOnInit() 
    {
        this.mesas= await this.mesaService.obtenerTodasLasMesas();
        console.log(this.mesas);
    }

    cancel() {
        this.resetForm();
        this.imageSelected=undefined;
        this.imagePreviewUrl=null;
        this.modal.dismiss(null, 'cancel');
    }

    async altaMesa() 
    {
        this.mesaform.markAllAsTouched();

        if (this.mesaform.invalid) {
            console.log("FORM INVALIDO", this.mesaform.value);
            return;
        }

        console.log('FORM VALIDO', this.mesaform.value);

        try {

            this.spinner.show();

            await this.mesaService.crearMesa(this.mesaform.value, this.imageSelected);
            
            this.toast.success("Mesa creada!")
            this.mesas = await this.mesaService.obtenerTodasLasMesas();
            this.cancel();
            
        } catch (error: any) {

            console.log("ERROR AL CREAR", error.message);

            if (error.message.includes('duplicate key value')) {
                this.toast.danger("Ya existe una mesa con ese número!");
            }
            else {
                this.toast.danger("Error al crear la mesa!");
            }
        }
        finally
        {
            this.spinner.hide();
        }
        
        
    }

    resetForm() 
    {
        this.mesaform.patchValue({
        nroMesa: '',
        cantComensales: '',
        tipoMesa: '',
        fotoMesa: '',
        });

        this.mesaform.markAsPristine();
        this.mesaform.markAsUntouched();
    }

    protected async takePicture(): Promise<void> 
    {
        const image = await this.photo.takePhoto();

        if (image.webPath) 
        {
            this.imagePreviewUrl = image.webPath;
            this.mesaform.get('fotoMesa')?.setValue(image.webPath);
            this.imageSelected = image;
        }
    }

    // Abrir QR modal
    abrirQR(mesaId: string) {
        this.qrAbierto = `/detalle-mesa/${mesaId}`;
        setTimeout(() => {
            this.mostrarQR = true; // activa la clase .show
        }, 10); // pequeño delay para que la transición funcione
    }

    // Cerrar QR modal
    cerrarQR() {
        this.mostrarQR = false;
        setTimeout(() => {
            this.qrAbierto = null;
        }, 300); // coincide con la duración de la transición
    }
}
