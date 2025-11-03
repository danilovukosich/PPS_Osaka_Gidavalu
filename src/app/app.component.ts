import { Component, OnInit } from '@angular/core';
import { NgToastComponent, TOAST_POSITIONS } from 'ng-angular-popup';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SpinnerComponent } from './components/spinner/spinner.component';
import { register } from 'swiper/element/bundle';
import { NotificacionesService } from './services/notificaciones-service';
import { DeepLinkService } from './services/deep-link-service';

register();
@Component({
	selector: 'app-root',
	templateUrl: 'app.component.html',
	imports: [IonApp, IonRouterOutlet, NgToastComponent, SpinnerComponent],
})
export class AppComponent implements OnInit {
	toastPosition = TOAST_POSITIONS.TOP_CENTER;

	constructor(private notificacionesService: NotificacionesService, private deepLinkService: DeepLinkService) {
		this.configureStatusBar();
		this.notificacionesService.init();
	}

	ngOnInit() {
		this.deepLinkService.initialize();
	}

	async configureStatusBar() {
		await StatusBar.setOverlaysWebView({ overlay: false });
		await StatusBar.setBackgroundColor({ color: '#E56E0C' });
		await StatusBar.setStyle({ style: Style.Light });
	}
}
