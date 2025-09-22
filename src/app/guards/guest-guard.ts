import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth-service';
import { SupabaseService } from '../services/supabase-service';

export const guestGuard: CanActivateFn = async () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const loggedIn = await authService.getEstadoSesionActiva();

    if (loggedIn) {
        router.navigate(['/home/welcome']);
        return false;
    }
    return true;
};
