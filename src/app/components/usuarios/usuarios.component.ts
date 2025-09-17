import { ERolUsuario } from "src/app/enums/ERolUsuario";
import { EPerfilEmpleado } from "src/app/enums/EPerfilEmpleado";
import { EmpleadoCompleto } from "./../../Models/empleado-completo";
import { Usuario } from "./../../Models/usuario";
import { Empleado } from "./../../Models/empleado";
import { CommonModule } from "@angular/common";
import { Component, OnInit, ViewChild } from "@angular/core";
import {
	FormBuilder,
	FormGroup,
	FormsModule,
	ReactiveFormsModule,
	Validators,
} from "@angular/forms";
import {
	Camera,
	CameraResultType,
	CameraSource,
	Photo,
} from "@capacitor/camera";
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
	IonCardContent,
	IonToggle,
} from "@ionic/angular/standalone";
import { NgToastComponent, NgToastService } from "ng-angular-popup";
import { TABLA_EMPLEADOS } from "src/app/constantes";
import { TABLA_USUARIOS } from "src/app/constantes";
import { PhotoService } from "src/app/services/photo-service";
import { SpinnerService } from "src/app/services/spinner-service";
import { SupabaseService } from "src/app/services/supabase-service";
import { SpinnerComponent } from "../spinner/spinner.component";
import { EmpleadoService } from "src/app/services/empleado-service";

@Component({
	selector: "app-usuarios",
	templateUrl: "./usuarios.component.html",
	styleUrls: ["./usuarios.component.scss"],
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
		SpinnerComponent,
	],
})
export class UsuariosComponent implements OnInit {
	@ViewChild(IonModal) modal!: IonModal;

	empleadoForm: FormGroup;
	empleados: any[] = [];

	// protected imageSelected?: Photo;
	// protected imagePreviewUrl: string | null = null;

	EPerfilEmpleado = EPerfilEmpleado;

	constructor(
		private fb: FormBuilder,
		private toast: NgToastService,
		private photo: PhotoService,
		private supabaseService: SupabaseService,
		private photoService: PhotoService,
		private spinner: SpinnerService,
		private empleadoService: EmpleadoService
	) {
		this.empleadoForm = this.fb.group({
			apellidos: ["", [Validators.required]],
			nombres: ["", Validators.required],
			perfilEmpleado: ["", Validators.required],
			numeroDocumento: ["", Validators.required],
			email: ["", [Validators.required, Validators.email]],
			cuil: ["", Validators.required],
			// foto: ["", Validators.required],
		});
	}

	async ngOnInit() {
		this.empleados = await this.empleadoService.obtenerTodosLosEmpleados();
		console.log(this.empleados);
	}

	cancel() {
		this.resetForm();
		this.modal.dismiss(null, "cancel");
	}

	async altaEmpleado() {
		this.empleadoForm.markAllAsTouched();

		if (this.empleadoForm.invalid) {
			console.log("FORM INVALIDO", this.empleadoForm.value);
			return;
		}

		console.log("FORM VALIDO", this.empleadoForm.value);

		try {
			this.spinner.show();

			const {
				apellidos,
				nombres,
				perfilEmpleado,
				numeroDocumento,
				email,
				cuil,
			} = this.empleadoForm.value;
			// const date = new Date();

			// const fotoFile = await this.photoService.photoToFile(
			// 	this.imageSelected!,
			// 	`empleado_${apellidos}_${date.getTime()}`
			// );
			// const foto =
			// 	await this.supabaseService.guardarImagenSinIdentificador(
			// 		fotoFile
			// 	);

			const empleado: EmpleadoCompleto = {
				id: "",
				apellidos: apellidos,
				nombres: nombres,
				rol: ERolUsuario.Empleado,
				// foto: foto,
				perfilEmpleado: perfilEmpleado,
				numeroDocumento: numeroDocumento,
				email: email,
				cuil: cuil,
			};

			const data = await this.empleadoService.altaEmpleado(empleado);

			this.toast.success("Mesa creada!");

			this.cancel();
		} catch (error) {
			this.toast.danger("Error al crear!");
			console.log("ERROR AL CREAR", error);
		} finally {
			this.spinner.hide();
		}
	}

	resetForm() {
		this.empleadoForm.patchValue({
			apellidos: "",
			nombres: "",
			perfilEmpleado: "",
			numeroDocumento: "",
			email: "",
			cuil: "",
			// foto: "",
		});

		this.empleadoForm.markAsPristine();
		this.empleadoForm.markAsUntouched();
	}

	// protected async takePicture(): Promise<void> {
	// 	const image = await this.photo.takePhoto();

	// 	if (image.webPath) {
	// 		this.imagePreviewUrl = image.webPath;
	// 		this.empleadoForm.get("foto")?.setValue(image.webPath);
	// 		this.imageSelected = image;
	// 	}
	// }
}
