import { Component, OnInit, ViewChild } from '@angular/core';
import { IonContent, IonFab, IonFabList, IonFabButton, IonIcon, IonInput, IonItem, IonModal, IonHeader, IonToolbar, IonButtons, IonButton, IonTitle, IonAvatar, IonLabel, IonList, IonNote, IonCard, IonCardHeader, IonSelect, IonSelectOption } from "@ionic/angular/standalone";

@Component({
  selector: 'app-mesas',
  templateUrl: './mesas.component.html',
  styleUrls: ['./mesas.component.scss'],
  imports: [IonCardHeader, IonCard, IonLabel, IonAvatar, IonTitle, IonButton, IonButtons, IonToolbar, IonHeader, IonItem, IonInput, IonFabButton, IonFab, IonContent, IonModal, IonList, IonSelect, IonSelectOption]
})
export class MesasComponent  implements OnInit {

    @ViewChild(IonModal) modal!: IonModal;
    constructor() { }

    ngOnInit() {}


    cancel() {
    this.modal.dismiss(null, 'cancel');
  }
}
