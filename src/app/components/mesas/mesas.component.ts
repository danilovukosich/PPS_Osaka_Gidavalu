import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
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
import { PhotoService } from 'src/app/services/photo-service';

@Component({
  selector: 'app-mesas',
  templateUrl: './mesas.component.html',
  styleUrls: ['./mesas.component.scss'],
  imports: [IonToggle, 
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
    IonFabList,
    IonIcon,
    CommonModule
  ],
})
export class MesasComponent implements OnInit {
  @ViewChild(IonModal) modal!: IonModal;

  mesaform: FormGroup;
    protected imageSelected?: Blob;
    protected imagePreviewUrl: string | null = null;

  constructor(private fb: FormBuilder, private toast:NgToastService, private photo:PhotoService) 
  {
    this.mesaform = this.fb.group({
    nroMesa: ['', [Validators.required]],
    cantComensales: ['', Validators.required],
    tipoMesa: ['', Validators.required],
    fotoMesa: ['', Validators.required],
    });
  }

  ngOnInit() {}

  cancel() {
    this.resetForm();
    this.modal.dismiss(null, 'cancel');
  }

  altaMesa() 
  {
    this.mesaform.markAllAsTouched();
    if (this.mesaform.invalid) 
    {
      this.toast.warning('Completa todos los campos correctamente');
      return;
    }

  }

    resetForm() {

        this.mesaform.patchValue({
            nroMesa: "",
            cantComensales: "",
            tipoMesa: "",
            fotoMesa: "",
        });

        this.mesaform.markAsPristine();
        this.mesaform.markAsUntouched();
    }

    protected async takePicture(): Promise<void> {

        const image = await this.photo.takePhoto();

        if (image.webPath) 
        {
            this.imagePreviewUrl = image.webPath;
            const response = await fetch(image.webPath!);
            const blob = await response.blob();
            // IMAGE SELECTED ES LA IMAGEN QUE SUBO A FIRESTORE PERO LA GUARDO ACA PARA SUBIRLA SOLO CUANDO LE DE A SUBMIT.
            this.imageSelected = blob;
            // ACÁ LO PONGO PARA QUE NO DE ERROR QUE NO SUBIÓ FOTO
            this.mesaform.get('fotoMesa')?.setValue(image.webPath);
        }
    }
}
