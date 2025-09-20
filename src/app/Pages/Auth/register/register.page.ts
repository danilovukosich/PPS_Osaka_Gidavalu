import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import {
	FormBuilder,
	FormGroup,
	FormsModule,
	ReactiveFormsModule,
	Validators,
} from "@angular/forms";
import { Router } from "@angular/router";
import { Photo } from "@capacitor/camera";
import {
	IonContent,
	IonItem,
	IonHeader,
	IonTitle,
	IonToolbar,
	IonLabel,
	IonInput,
	IonButton,
	IonCard,
	IonCardHeader, IonFabButton, IonIcon } from "@ionic/angular/standalone";
import { NgToastService } from "ng-angular-popup";
import { ERolUsuario } from "src/app/enums/ERolUsuario";
import { AuthService } from "src/app/services/auth-service";
import { ClientesService } from "src/app/services/clientes-service";
import { DatosDNI, DniService } from "src/app/services/dni-service";
import { PhotoService } from "src/app/services/photo-service";
import { QrService } from "src/app/services/qr-service";
import { SpinnerService } from "src/app/services/spinner-service";
import { SupabaseService } from "src/app/services/supabase-service";

@Component({
	selector: "app-register",
	templateUrl: "./register.page.html",
	styleUrls: ["./register.page.scss"],
	imports: [IonIcon, IonFabButton, 
		IonCardHeader,
		IonCard,
		IonContent,
		IonItem,
		IonLabel,
		IonInput,
		IonButton,
		ReactiveFormsModule,
		FormsModule,
		CommonModule
	],
})
export class RegisterPage {

	registerForm: FormGroup;
	selectedImageName: string | null = null;
	protected imageSelected?: Photo;
	protected imagePreviewUrl: string | null = null;

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private toast: NgToastService,
		private clientesService: ClientesService,
		private spinner: SpinnerService,
		private photo: PhotoService,
		private qrService: QrService,
		private dniService: DniService
	) {
		this.registerForm = this.fb.group({
		nombres: ["", Validators.required],
		apellidos: ["", Validators.required],
		numeroDocumento: ["", Validators.required],
		email: ["", [Validators.required, Validators.email]],
		password: ["", Validators.required],
		foto: [null, Validators.required]
		});
	}

	protected async takePicture(): Promise<void> {
		const image = await this.photo.takePhoto();

		if (image.webPath) {
			this.imagePreviewUrl = image.webPath;
			this.registerForm.get("foto")?.setValue(image.webPath);
			this.imageSelected = image;
		}
	}

	async register() {
		if (this.registerForm.invalid) {
			this.toast.warning("Completa todos los campos correctamente");
			return;
		}
		try {
			this.spinner.show();
			if (this.registerForm.valid) {
				const formData = this.registerForm.value;
				const data = await this.clientesService.crearClienteRegistrado(formData, this.imageSelected!);
				this.toast.success("Usuario registrado!");

				localStorage.setItem("user", JSON.stringify(data));
				this.registerForm.reset();
				this.router.navigate(["/home"]);
			}
		} catch (err: any) {
			this.toast.danger(
				"Se produjo un error en el registro: " + err.message
			);
		} finally {
			this.spinner.hide();
		}
	}

	goToLogin() {
		this.router.navigate(["/login"]);
	}

	resetForm() {
		this.registerForm.patchValue({
			nombres: "",
			apellidos: "",
			numeroDocumento: "",
			email: "",
			password: ""
		});
		this.imagePreviewUrl = null;
		this.imageSelected = undefined;
	}

	goToLanding() {
		this.resetForm();
		this.router.navigateByUrl("/landing");
	}

	async scanDniQr() {
		try {
			const dataDni = await this.qrService.scanQrRawValue();
			if (dataDni == null && dataDni == undefined)
				throw new Error("No se pudieron leer los datos del DNI. ");
			
			const datosDNI: DatosDNI = this.dniService.obtenerDatosDNI(dataDni);
			this.registerForm.patchValue({
				nombres: datosDNI.nombres,
				apellidos: datosDNI.apellidos,
				numeroDocumento: datosDNI.numeroDocumento
			});
		}
		catch(err: any) {
			this.toast.danger(err.message);
		}
	}
}
