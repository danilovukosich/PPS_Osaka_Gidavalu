import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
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
    IonIcon
  ],
})
export class MesasComponent implements OnInit {
  @ViewChild(IonModal) modal!: IonModal;

  mesaform: FormGroup;

  constructor(private fb: FormBuilder, private toast:NgToastService) 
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
}
