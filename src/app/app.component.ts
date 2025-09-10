import { Component } from '@angular/core';
import { NgToastComponent } from 'ng-angular-popup';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, NgToastComponent],
})
export class AppComponent {
  constructor() {}
}
