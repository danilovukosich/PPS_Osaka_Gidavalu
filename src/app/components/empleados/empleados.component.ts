import { ERolUsuario } from 'src/app/enums/ERolUsuario';
import { EPerfilEmpleado } from 'src/app/enums/EPerfilEmpleado';
import { EmpleadoCompleto } from '../../models/empleado-completo';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Photo } from '@capacitor/camera';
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
  IonCardContent,
  IonToggle,
} from '@ionic/angular/standalone';
import { NgToastComponent, NgToastService } from 'ng-angular-popup';
import { PhotoService } from 'src/app/services/photo-service';
import { SpinnerService } from 'src/app/services/spinner-service';
import { SupabaseService } from 'src/app/services/supabase-service';
import { SpinnerComponent } from '../spinner/spinner.component';
import { EmpleadoService } from 'src/app/services/empleado-service';
import { DniService, DatosDNI } from "../../services/dni-service";
import { QrService } from "../../services/qr-service";

@Component({
  selector: 'app-empleados',
  templateUrl: './empleados.component.html',
  styleUrls: ['./empleados.component.scss'],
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
export class EmpleadosComponent implements OnInit {
  @ViewChild(IonModal) modal!: IonModal;

  empleadoForm: FormGroup;
  empleados: any[] = [];

  protected imageSelected?: Photo;
  protected imagePreviewUrl: string | null = null;

  EPerfilEmpleado = EPerfilEmpleado;
  perfiles = Object.keys(EPerfilEmpleado)
    .filter((key) => isNaN(Number(key))) // nos quedamos con los nombres
    .map((key) => ({
      label: key,
      value: EPerfilEmpleado[key as keyof typeof EPerfilEmpleado],
    }));

	constructor(
		private fb: FormBuilder,
		private toast: NgToastService,
		private photo: PhotoService,
		private supabaseService: SupabaseService,
		private photoService: PhotoService,
		private spinner: SpinnerService,
		private empleadoService: EmpleadoService,
		private qrService: QrService,
		private dniService: DniService
	) {
		this.empleadoForm = this.fb.group({
			apellidos: ["", [Validators.required]],
			nombres: ["", Validators.required],
			perfilEmpleado: ["", Validators.required],
			numeroDocumento: ["", Validators.required],
			email: ["", [Validators.required, Validators.email]],
			password: ["", Validators.required],
			cuil: ["", Validators.required],
			foto: ["", Validators.required],
		});
	}

  async ngOnInit() {
    this.empleados = await this.empleadoService.obtenerTodosLosEmpleados();
    console.log(this.empleados);
  }

  cancel() {
    this.resetForm();
    this.modal.dismiss(null, 'cancel');
  }

  async altaEmpleado() {
    this.empleadoForm.markAllAsTouched();

    if (this.empleadoForm.invalid) {
      console.log('FORM INVALIDO', this.empleadoForm.value);
      return;
    }

    console.log('FORM VALIDO', this.empleadoForm.value);

    try {
      this.spinner.show();

      const {
        apellidos,
        nombres,
        perfilEmpleado,
        numeroDocumento,
        email,
        password,
        cuil,
      } = this.empleadoForm.value;
      const date = new Date();

      const fotoFile = await this.photoService.photoToFile(
        this.imageSelected!,
        `empleado_${apellidos}_${date.getTime()}`
      );
      const foto = await this.supabaseService.guardarImagenSinIdentificador(
        fotoFile
      );

      const empleado: EmpleadoCompleto = {
        id: '',
        apellidos: apellidos,
        nombres: nombres,
        rol: ERolUsuario.Empleado,
        foto: foto,
        perfilEmpleado: perfilEmpleado,
        numeroDocumento: numeroDocumento,
        email: email,
        cuil: cuil,
      };

      const data = await this.empleadoService.altaEmpleado(empleado, password);

      this.toast.success('Empleado creado!');
      this.empleados = await this.empleadoService.obtenerTodosLosEmpleados();

      this.cancel();
    } catch (error) {
      this.toast.danger('Error al crear!');
      console.log('ERROR AL CREAR', error);
    } finally {
      this.spinner.hide();
    }
  }

  resetForm() {
    this.empleadoForm.patchValue({
      apellidos: '',
      nombres: '',
      perfilEmpleado: '',
      numeroDocumento: '',
      email: '',
      password: '',
      cuil: '',
      foto: '',
    });

    this.empleadoForm.markAsPristine();
    this.empleadoForm.markAsUntouched();
  }

  protected async takePicture(): Promise<void> {
    const image = await this.photo.takePhoto();

    if (image.webPath) {
      this.imagePreviewUrl = image.webPath;
      this.empleadoForm.get('foto')?.setValue(image.webPath);
      this.imageSelected = image;
    }
  }

	async scanDniQr() {
		try {
			const dataDni = await this.qrService.scanQrRawValue();
			if (dataDni == null && dataDni == undefined)
				throw new Error("No se pudieron leer los datos del DNI. ");

			const datosDNI: DatosDNI = this.dniService.obtenerDatosDNI(dataDni);
			this.empleadoForm.patchValue({
				nombres: datosDNI.nombres,
				apellidos: datosDNI.apellidos,
				numeroDocumento: datosDNI.numeroDocumento,
			});
		} catch (err: any) {
			this.toast.danger(err.message);
		}
	}
}
