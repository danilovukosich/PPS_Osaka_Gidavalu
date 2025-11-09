import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { VistaDeliveryClienteComponent } from './vista-delivery-cliente.component';

describe('VistaDeliveryClienteComponent', () => {
  let component: VistaDeliveryClienteComponent;
  let fixture: ComponentFixture<VistaDeliveryClienteComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ VistaDeliveryClienteComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(VistaDeliveryClienteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
