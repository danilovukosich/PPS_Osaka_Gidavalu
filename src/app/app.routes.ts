import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'landing',
    loadComponent: () => import('./Pages/Layouts/guest/guest.page').then( m => m.GuestPage)
  },
  {
    path: 'login',
    loadComponent: () => import('./Pages/Auth/login/login.page').then( m => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () => import('./Pages/Auth/register/register.page').then( m => m.RegisterPage)
  },
  {
    path: 'home',
    loadComponent: () => import('./Pages/Layouts/home/home.page').then( m => m.HomePage)
  },
  {
    path: '',
    redirectTo: 'landing',
    pathMatch: 'full',
  },
];
