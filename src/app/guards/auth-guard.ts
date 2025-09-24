import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth-service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = async() => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const loggedIn = await authService.getEstadoSesionActiva();

    if (!loggedIn) {
        router.navigate(['/landing']); 
        return false;
    }
    return true;
};
