import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonItem, IonLabel, IonInput, IonButton, IonCardHeader, IonCard, IonCardTitle, IonCardSubtitle, IonCardContent } from '@ionic/angular/standalone';
import { NgToastService } from 'ng-angular-popup';
// import { SpinnerService } from 'src/app/services/spinner-service';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';
import { SpinnerService } from 'src/app/services/spinner-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [ IonCard, IonCardHeader, IonContent, IonItem, IonLabel, IonInput, IonButton, CommonModule, ReactiveFormsModule]
})
export class LoginPage implements OnInit {
  loginForm: FormGroup;

  public users = [
    {email: "jonsnow@yopmail.com", password: "123456", src: "assets/jonsnow.jpg", alt: "Jon Snow"},
    {email: "leomessi@yopmail.com", password: "123456", src: "assets/leomessi.jpg", alt: "Leo Messi"},
    {email: "katniss@yopmail.com", password: "123456", src: "assets/katniss.jpg", alt: "Katniss"},
  ]

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private toast: NgToastService,
    private router: Router,
    private spinner: SpinnerService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  ngOnInit() {}

  autocompletar() {
    this.loginForm.patchValue({
      email: 'usuario@yopmail.com',
      password: 'usuario'
    });
  }

  async login() {
    if (this.loginForm.invalid) {
      this.toast.warning('Completa todos los campos correctamente');
      return;
    }

    try {
      this.spinner.show();

      const { email, password } = this.loginForm.value;
      const { data, error } = await this.auth.login(email, password);

      if (error) {
        if (error.message?.toLowerCase().includes("invalid login credentials"))
        {
          console.log("Credenciales invalidas");
          this.toast.danger('Error: ' + "Credenciales invalidas");
        }
      } else {
        this.toast.success('Bienvenido ' + data.user?.email);
        localStorage.setItem('user', JSON.stringify(data.user));
        this.resetForm();
        this.router.navigateByUrl('/home/welcome');
      }
    } catch (ex: any) {
      debugger
      if (ex.message?.toString().toLowerCase().includes("invalid login credentials"))
      {
        console.log("Credenciales invalidas");
        this.toast.danger('Error: ' + "Credenciales invalidas");
      }
    } finally {
      this.spinner.hide();
    }
  }

  autocomplete(user: any) {
    if (user !== null)
    this.loginForm.patchValue({
      email: user.email,
      password: user.password
    });;
  }

  goToRegister() {
    this.resetForm();
    this.router.navigateByUrl('/register');
  }

  goToLanding() {
    this.resetForm();
    this.router.navigateByUrl('/landing');
  }

  resetForm() {
    this.loginForm.patchValue({
      email: '',
      password: ''
      });
  }
}
