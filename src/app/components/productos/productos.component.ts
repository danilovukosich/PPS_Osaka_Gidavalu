import { Component, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonContent, IonFab, IonFabList, IonFabButton, IonIcon, IonInput, IonItem, IonModal, IonHeader, IonToolbar, IonButtons, IonButton, IonTitle, IonAvatar, IonLabel, IonList, IonNote, IonCard, IonCardHeader, IonSelect, IonSelectOption, IonCardTitle, IonCardContent, IonGrid, IonRow, IonCol, IonTextarea } from "@ionic/angular/standalone";
import { NgToastComponent, NgToastService } from 'ng-angular-popup';
import { ETipoProducto } from 'src/app/enums/ETipoProducto';
import { Producto } from 'src/app/models/Producto';
import { ProductosService } from 'src/app/services/productos-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SpinnerComponent } from '../spinner/spinner.component';
import { CommonModule } from '@angular/common';
import { PhotoService } from 'src/app/services/photo-service';

@Component({
  selector: 'app-productos',
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.scss'],
  imports: [IonTextarea, IonCol, IonRow, IonGrid, IonCardContent, IonCardTitle, IonCardHeader, IonCard, IonTitle, IonButton, IonButtons, IonToolbar, IonHeader, IonItem, IonInput, IonFabButton, IonFab, IonContent, IonModal, IonLabel, IonSelectOption, ReactiveFormsModule, SpinnerComponent, NgToastComponent, CommonModule]
})
export class ProductosComponent  implements OnInit {

  protected imagenesPreview: string[] = [];
  protected productos: Producto[] = [];
  @ViewChild(IonModal) modal!: IonModal;
  productoForm: FormGroup;
  protected imagePreviewUrl: string | null = null;
  ETipoProducto = ETipoProducto;

  constructor(private fb: FormBuilder, private toast: NgToastService, private spinner: SpinnerService, private productosService: ProductosService, private photo: PhotoService) {
    this.productoForm = this.fb.group({
			nombre: ["", Validators.required],
			descripcion: ["", Validators.required],
			precio: [null, [Validators.required, Validators.min(0)]],
			tiempoElaboracion: [null, [Validators.required, Validators.min(1)]],
		  imagenes: this.fb.array([
        this.fb.control(null, Validators.required),
        this.fb.control(null, Validators.required),
        this.fb.control(null, Validators.required)
      ]),
      tipoProducto: [0, Validators.required],
		});
  }

  async ngOnInit() {
    try {
      this.spinner.show();
      this.productos = await this.productosService.obtenerTodosProductos();
    }
    catch (err: any) {
      this.toast.danger("No se pudieron obtener los productos: " + err.message);
      console.log(err);
    }
    finally {
      this.spinner.hide();
    }
  }

  cancel() {
    this.resetForm();
    this.modal.dismiss(null, 'cancel');
  }

  get imagenes(): FormArray {
    return this.productoForm.get('imagenes') as FormArray;
  }
  
  resetForm() {
    this.productoForm.patchValue({
      nombre: "",
      descripcion: "",
      precio: "",
      tiempoElaboracion: "",
    });
    this.limpiarImagenes();

    this.productoForm.markAsPristine();
    this.productoForm.markAsUntouched();
  }

  limpiarImagenes() {
    let i = 0;
    while (i < this.imagenes.length) {
      this.imagenes.at(i).setValue(null);
      i++;
    }
    this.imagenesPreview = [];
  }

  async guardarProducto() {
    if (this.productoForm.invalid){
      
      console.log(this.productoForm.value);
      this.productoForm.markAllAsTouched();
      this.toast.danger("Por favor, revisá todos los campos");
      return;
    }
    try {
      this.spinner.show();
      const {nombre, descripcion, precio ,tiempoElaboracion, tipoProducto} = this.productoForm.value;
      console.log(this.productoForm.value);
      
      let producto: Producto = this.mapProductoFromDatos(nombre, descripcion, precio ,tiempoElaboracion, tipoProducto);
      producto = await this.productosService.crearProducto(producto, this.imagenes);
      this.productos.unshift(producto);
      this.toast.success("Producto creado!");
      this.modal.dismiss(null, 'success');
    }
    catch (err: any)
    {
      this.toast.danger(err.message);
      console.log(err);
    }
    finally {
      this.spinner.hide();
    }
  }

  mapProductoFromForm(form: any): Producto {
    return {
        nombre: form.get('nombre')!.value,
        descripcion: form.get('descripcion')!.value,
        precio: form.get('precio')!.value,
        tiempoElaboracion: form.get('tiempoElaboracion')!.value,
        id: undefined,
        created_at: undefined,
        imagenes: [],
        tipoProducto: form.get('tipoProducto')!.value
      };
    }

  mapProductoFromDatos(nombre: any,descripcion: any,precio: any,tiempoElaboracion: any, tipoProducto: any): Producto {
    return {
        nombre: nombre,
        descripcion: descripcion,
        precio: precio,
        tiempoElaboracion: tiempoElaboracion,
        id: undefined,
        created_at: undefined,
        imagenes: [],
        tipoProducto: tipoProducto
      };
    }

  async takePicture() {
    const image = await this.photo.takePhoto();

    if (!image) return;

    
    const emptyIndex = this.imagenes.controls.findIndex(ctrl => !ctrl.value);

    if (emptyIndex !== -1) {
      
      this.imagenes.at(emptyIndex).setValue(image);
      this.imagenesPreview[emptyIndex] = image.webPath!;
    } else {
      // Ya hay 3 imágenes asignadas
      // TODO: manejar el caso cuando ya hay 3 imágenes cargadas
      // Ejemplo: this.toast.danger("Máximo 3 imágenes por producto");
    }
  }
}

