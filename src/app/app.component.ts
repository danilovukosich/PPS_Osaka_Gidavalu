import { Component } from '@angular/core';
import { NgToastComponent } from 'ng-angular-popup';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SpinnerComponent } from './components/spinner/spinner.component';
import { register } from 'swiper/element/bundle';

register();
@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, NgToastComponent, SpinnerComponent],
})
export class AppComponent {
  constructor() {
    this.configureStatusBar();
  }

  async configureStatusBar() {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: '#E56E0C' });
    await StatusBar.setStyle({ style: Style.Light });
  }
}
