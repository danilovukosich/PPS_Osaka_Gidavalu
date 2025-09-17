import { ETipoMesa } from './../../enums/ETipoMesa';
import { Mesa } from './../../models/mesa';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import {
  IonContent,
  IonFab,
  IonFabList,
  IonFabButton,
  IonIcon,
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
  IonNote,
  IonCard,
  IonCardHeader,
  IonSelect,
  IonSelectOption,
  IonCardContent, IonToggle } from '@ionic/angular/standalone';
import { NgToastComponent, NgToastService } from 'ng-angular-popup';
import { TABLA_MESAS } from 'src/app/constantes';
import { PhotoService } from 'src/app/services/photo-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { SpinnerComponent } from '../spinner/spinner.component';
import { MesaService } from 'src/app/services/mesa-service';

@Component({
  selector: 'app-mesas',
  templateUrl: './mesas.component.html',
  styleUrls: ['./mesas.component.scss'],
  imports: [
    IonToggle,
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
    SpinnerComponent
  ],
})
export class MesasComponent implements OnInit {
  @ViewChild(IonModal) modal!: IonModal;

  mesaform: FormGroup;
  mesas:any[]= [];

  protected imageSelected?: Photo;
  protected imagePreviewUrl: string | null = null;

  ETipoMesa = ETipoMesa;

  constructor(
    private fb: FormBuilder,
    private toast: NgToastService,
    private photo: PhotoService,
    private supabaseService: SupabaseService,
    private photoService:PhotoService,
    private spinner:SpinnerService,
    private mesaService: MesaService
  ) {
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
        this.modal.dismiss(null, 'cancel');
    }

    async altaMesa() 
    {

        this.mesaform.markAllAsTouched();

        if (this.mesaform.invalid) 
        {
            console.log("FORM INVALIDO",this.mesaform.value);
            return;
        }
        
        console.log('FORM VALIDO', this.mesaform.value);

        try {

            this.spinner.show();


            const { nroMesa, cantComensales, tipoMesa } = this.mesaform.value;
            const date = new Date();
            
            const fotoFile = await this.photoService.photoToFile(this.imageSelected!, `mesa_${nroMesa}_${date.getTime()}` );
            const foto = await this.supabaseService.guardarImagenSinIdentificador(fotoFile);
            
            const mesa: Mesa = {
                numeroMesa: nroMesa,
                cantidadComensales: cantComensales,
                tipoMesa: tipoMesa,
                foto:foto
            };
            

            const data = await this.supabaseService.insertar(mesa, TABLA_MESAS);

            this.toast.success("Mesa creada!")

            this.cancel();

        
        } 
        catch (error : any) 
        {
            
            console.log("ERROR AL CREAR", error.message);

            if (error.message.includes('duplicate key value')) 
            {
                this.toast.danger("Ya existe una mesa con ese número!");
            }
            else
            {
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
}
