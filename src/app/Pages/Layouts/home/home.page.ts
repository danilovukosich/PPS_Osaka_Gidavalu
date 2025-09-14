import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonTabButton,
  IonTabBar,
  IonBadge,
  IonButtons,
} from '@ionic/angular/standalone';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from 'src/app/services/auth-service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonButtons,
    IonTabBar,
    IonTabButton,
    IonButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    RouterOutlet,
    IonBadge,
    RouterLink,
  ],
})
export class HomePage implements OnInit {
  userEmail: string | null = null;

  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit() {
    const userData = localStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      this.userEmail = user.email ?? 'Usuario';
    }
  }

  logout() {
    localStorage.removeItem('user');
    this.auth.cerrarSesion();
    this.router.navigateByUrl('/landing');
  }

  altaProductos() {
    this.router.navigateByUrl('/home/alta-producto');
  }
}
