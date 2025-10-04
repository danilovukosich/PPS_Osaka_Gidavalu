import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import {
	IonContent,
	IonFab,
	IonFabButton,
	IonModal,
	IonCard,
	IonCardHeader,
	IonCardTitle,
	IonCardContent,
	IonGrid,
	IonRow,
	IonCol,
	IonSegment,
	IonSegmentButton,
	IonLabel,
	IonInput,
	IonItem,
	IonHeader,
	IonToolbar,
	IonButtons,
	IonButton,
	IonTitle,
	IonAvatar,
	IonList,
	IonSelect,
	IonSelectOption,
	IonTextarea,
} from '@ionic/angular/standalone';
import { NgToastComponent, NgToastService } from 'ng-angular-popup';
import { ETipoProducto } from 'src/app/enums/ETipoProducto';
import { Producto } from 'src/app/models/Producto';
import { ProductosService } from 'src/app/services/productos-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { CommonModule } from '@angular/common';
import { PhotoService } from 'src/app/services/photo-service';
import { IonicSlides } from '@ionic/angular';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';
import { RolPerfilService } from 'src/app/services/rol-perfil-service';
import { chevronForward, chevronBack } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { SpinnerComponent } from '../spinner/spinner.component';

interface Categoria {
	id: string;
	label: string;
	productos: Producto[];
}

@Component({
	selector: 'app-productos',
	templateUrl: './productos.component.html',
	styleUrls: ['./productos.component.scss'],
	imports: [
		IonLabel,
		IonSegmentButton,
		IonSegment,
		IonCol,
		IonRow,
		IonGrid,
		IonCardContent,
		IonCardTitle,
		IonCardHeader,
		IonCard,
		IonFabButton,
		IonFab,
		IonContent,
		IonModal,
		ReactiveFormsModule,
		FormsModule,
		CommonModule,
		IonInput,
		IonItem,
		IonHeader,
		IonToolbar,
		IonButtons,
		IonButton,
		IonTitle,
		IonTextarea,
		IonSelect,
		IonSelectOption,
		SpinnerComponent,
	],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ProductosComponent implements OnInit {
	protected imagenesPreview: string[] = [];
	protected productos: Producto[] = [];
	@ViewChild(IonModal) modal!: IonModal;
	productoForm: FormGroup;
	protected imagePreviewUrl: string | null = null;
	ETipoProducto = ETipoProducto;
	EPerfilEmpleado = EPerfilEmpleado;
	swiperModules = [IonicSlides];
	perfilEmpleado: EPerfilEmpleado | undefined;

	// Variable para controlar qué segmento está activo
	protected segmentoActivo: string = 'comidas';

	protected categorias: Categoria[] = [
		{ id: 'comidas', label: 'Comidas', productos: [] },
		{ id: 'bebidas', label: 'Bebidas', productos: [] },
		{ id: 'postres', label: 'Postres', productos: [] },
	];
	constructor(
		private fb: FormBuilder,
		private toast: NgToastService,
		private spinner: SpinnerService,
		private productosService: ProductosService,
		private photo: PhotoService,
		private rolPerfilService: RolPerfilService
	) {
		this.productoForm = this.fb.group({
			nombre: ['', Validators.required],
			descripcion: ['', Validators.required],
			precio: [null, [Validators.required, Validators.min(0)]],
			tiempoElaboracion: [null, [Validators.required, Validators.min(1)]],
			imagenes: this.fb.array([
				this.fb.control(null, Validators.required),
				this.fb.control(null, Validators.required),
				this.fb.control(null, Validators.required),
			]),
			tipoProducto: [0, Validators.required],
		});
		addIcons({ chevronForward, chevronBack });
	}

	async ngOnInit() {
		try {
			this.spinner.show();
			this.productos = await this.productosService.obtenerTodosProductos();

			this.perfilEmpleado = await this.rolPerfilService.obtenerPerfilEmpleadoLogueado();
			this.categorias = [
				{ id: 'comidas', label: 'Comidas', productos: this.comidas },
				{ id: 'bebidas', label: 'Bebidas', productos: this.bebidas },
				{ id: 'postres', label: 'Postres', productos: this.postres },
			];
			const tipoProductoControl = this.productoForm.get('tipoProducto');

			if (this.perfilEmpleado === EPerfilEmpleado.Bartender) {
				tipoProductoControl?.setValue(ETipoProducto.Bebida);

				tipoProductoControl?.clearValidators();
				tipoProductoControl?.updateValueAndValidity();
			} else {
				tipoProductoControl?.setValidators([Validators.required]);
				tipoProductoControl?.updateValueAndValidity();
			}
		} catch (err: any) {
			this.toast.danger('No se pudieron obtener los productos: ' + err.message);
			console.log(err);
		} finally {
			this.spinner.hide();
		}
	}

	get comidas() {
		return this.productos.filter(p => p.tipoProducto === ETipoProducto.Plato);
	}

	get bebidas() {
		return this.productos.filter(p => p.tipoProducto === ETipoProducto.Bebida);
	}

	get postres() {
		return this.productos.filter(p => p.tipoProducto === ETipoProducto.Postre);
	}

	// Método para manejar el cambio de segmento
	onSegmentChange(event: any) {
		this.segmentoActivo = event.detail.value;
	}

	// Método para obtener productos de la categoría activa
	get productosActivos() {
		switch (this.segmentoActivo) {
			case 'comidas':
				return this.comidas;
			case 'bebidas':
				return this.bebidas;
			case 'postres':
				return this.postres;
			default:
				return [];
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
			nombre: '',
			descripcion: '',
			precio: '',
			tiempoElaboracion: '',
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
		if (this.productoForm.invalid) {
			console.log(this.productoForm.value);
			this.productoForm.markAllAsTouched();
			this.toast.danger('Por favor, revisá todos los campos');
			try {
				await Haptics.impact({ style: ImpactStyle.Medium });
			} catch (hapticError) {
				console.log('Vibration not available:', hapticError);
			}
			return;
		}
		try {
			this.spinner.show();
			const { nombre, descripcion, precio, tiempoElaboracion, tipoProducto } = this.productoForm.value;

			let producto: Producto = await this.mapProductoFromDatos(nombre, descripcion, precio, tiempoElaboracion, tipoProducto);

			producto = await this.productosService.crearProducto(producto, this.imagenes);
			this.productos.unshift(producto);
			this.toast.success('Producto creado!');
			this.resetForm();
			this.modal.dismiss(null, 'success');
		} catch (err: any) {
			this.toast.danger(err.message);
			console.log(err);
		} finally {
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
			tipoProducto: form.get('tipoProducto')!.value,
		};
	}

	async mapProductoFromDatos(nombre: any, descripcion: any, precio: any, tiempoElaboracion: any, tipoProducto: any): Promise<Producto> {
		let perfilEmpleado = await this.rolPerfilService.obtenerPerfilEmpleadoLogueado();
		return {
			nombre: nombre,
			descripcion: descripcion,
			precio: precio,
			tiempoElaboracion: tiempoElaboracion,
			id: undefined,
			created_at: undefined,
			imagenes: [],
			tipoProducto: perfilEmpleado == EPerfilEmpleado.Bartender ? ETipoProducto.Bebida : tipoProducto,
		};
	}

	async takePicture(index: number) {
		try {
			const image = await this.photo.takeOrUploadPhoto();

			if (!image) return;
			this.imagenes.at(index).setValue(image);
			this.imagenesPreview[index] = image.webPath!;
		} catch (err: any) {
			this.toast.danger(err);
		}
	}

	nextImage(producto: any) {
		producto.currentIndex = (producto.currentIndex + 1) % producto.imagenes.length;
	}

	prevImage(producto: any) {
		producto.currentIndex = (producto.currentIndex - 1 + producto.imagenes.length) % producto.imagenes.length;
	}
}
