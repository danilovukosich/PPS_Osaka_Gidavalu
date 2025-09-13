import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonHeader, IonInput, IonItem, IonContent, IonToolbar, IonTitle, IonTextarea, IonLabel, IonButton, IonButtons, IonCard } from "@ionic/angular/standalone";

@Component({
  selector: 'app-alta-producto',
  templateUrl: './alta-producto.page.html',
  styleUrls: ['./alta-producto.page.scss'],
  imports: [IonInput, IonItem, IonContent, IonHeader, IonToolbar, IonTitle, IonTextarea, IonLabel, ReactiveFormsModule, IonButton, CommonModule, IonCard]
})
export class AltaProductoPage {

  productoForm: FormGroup;
  imagenesPreview: string[] = [];

  constructor(private fb: FormBuilder, private router: Router) {
    this.productoForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      precio: [null, [Validators.required, Validators.min(0)]],
      tiempoElaboracion: [null, [Validators.required, Validators.min(1)]],
      imagenes: [null]
    });
  }

  onFileChange(event: any) {
    const files = event.target.files;
    this.imagenesPreview = [];
    if (files && files.length > 0) {
      for (let file of files) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.imagenesPreview.push(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    }
  }

  guardarProducto() {
    if (this.productoForm.valid) {
      console.log('Datos del producto:', this.productoForm.value);
      // lógica para enviar al backend
    }
  }

  goToHome() {
    this.router.navigate(['/home']);
  }
}
