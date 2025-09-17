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

@Component({
  selector: 'app-productos',
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.scss'],
  imports: [IonTextarea, IonCol, IonRow, IonGrid, IonCardContent, IonCardTitle, IonCardHeader, IonCard, IonTitle, IonButton, IonButtons, IonToolbar, IonHeader, IonItem, IonInput, IonFabButton, IonFab, IonContent, IonModal, IonLabel, IonSelectOption, ReactiveFormsModule, SpinnerComponent, NgToastComponent, CommonModule]
})
export class ProductosComponent  implements OnInit {

  protected productos: Producto[] = [
  {
    id: '1',
    created_at: new Date(),
    nombre: 'Pizza Napolitana',
    descripcion: 'Pizza con salsa de tomate, mozzarella fresca y hojas de albahaca.',
    precio: 3500,
    tiempoElaboracion: 20,
    tipoProducto: ETipoProducto.Plato,
    imagenes: [
      'https://www.laespanolaaceites.com/wp-content/uploads/2019/06/pizza-con-chorizo-jamon-y-queso-1080x671.jpg',
      'https://www.laespanolaaceites.com/wp-content/uploads/2019/06/pizza-con-chorizo-jamon-y-queso-1080x671.jpg',
      'https://www.laespanolaaceites.com/wp-content/uploads/2019/06/pizza-con-chorizo-jamon-y-queso-1080x671.jpg'
    ]
  },
  {
    id: '2',
    created_at: new Date(),
    nombre: 'Hamburguesa Clásica',
    descripcion: 'Hamburguesa con carne 200g, cheddar, tomate y lechuga.',
    precio: 2800,
    tiempoElaboracion: 15,
    tipoProducto: ETipoProducto.Plato,
    imagenes: [
      'https://cdn.pixabay.com/photo/2024/03/01/11/08/ai-generated-8606255_1280.jpg',
      'https://cdn.pixabay.com/photo/2024/03/01/11/08/ai-generated-8606255_1280.jpg',
      'https://cdn.pixabay.com/photo/2024/03/01/11/08/ai-generated-8606255_1280.jpg'
    ]
  },
  {
    id: '4',
    created_at: new Date(),
    nombre: 'Sushi Variado',
    descripcion: 'Combinado de 12 piezas: nigiris, rolls y sashimi fresco.',
    precio: 5200,
    tiempoElaboracion: 25,
    tipoProducto: ETipoProducto.Plato,
    imagenes: [
      'https://tildaricelive.s3.eu-central-1.amazonaws.com/wp-content/uploads/sites/29/2023/05/09144414/Maki-roll-invertido-relleno-de-aguacate-langostino-en-tempura-y-pepino_K2F6221.jpg',
      'https://tildaricelive.s3.eu-central-1.amazonaws.com/wp-content/uploads/sites/29/2023/05/09144414/Maki-roll-invertido-relleno-de-aguacate-langostino-en-tempura-y-pepino_K2F6221.jpg',
      'https://tildaricelive.s3.eu-central-1.amazonaws.com/wp-content/uploads/sites/29/2023/05/09144414/Maki-roll-invertido-relleno-de-aguacate-langostino-en-tempura-y-pepino_K2F6221.jpg'
    ]
  }
];
  @ViewChild(IonModal) modal!: IonModal;
  productoForm: FormGroup;
  protected imagePreviewUrl: string | null = null;
  ETipoProducto = ETipoProducto;
  constructor(private fb: FormBuilder, private toast: NgToastService, private spinner: SpinnerService, private productosService: ProductosService) {
    this.productoForm = this.fb.group({
			nombre: ["", Validators.required],
			descripcion: [""],
			precio: [null, [Validators.required, Validators.min(0)]],
			tiempoElaboracion: [null, [Validators.required, Validators.min(1)]],
			// imagenes: this.fb.array([
      //   [null, Validators.required],
      //   [null, Validators.required],
      //   [null, Validators.required]
      // ]),
      tipoProducto: [0, Validators.required],
		});
  }

  ngOnInit() {}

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
      imagenes: null,
    });

    this.productoForm.markAsPristine();
    this.productoForm.markAsUntouched();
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
      producto = await this.productosService.crearProducto(producto, this.imagenes ?? []);
      this.productos.push(producto);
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
        descripcion: form.get('email')!.value,
        precio: form.get('password')!.value,
        tiempoElaboracion: form.get('password')!.value,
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

  takePicture() {
    throw new Error('Method not implemented.');
  }
}
