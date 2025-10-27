import { TestBed } from '@angular/core/testing';

import { SolicitudReservaService } from './solicitud-reserva-service';

describe('SolicitudReservaService', () => {
  let service: SolicitudReservaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SolicitudReservaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
