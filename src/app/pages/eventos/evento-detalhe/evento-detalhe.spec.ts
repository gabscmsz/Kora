import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { EventoService } from '../../../services/evento';
import { EventoDetalhe } from './evento-detalhe';

describe('EventoDetalhe', () => {
  let component: EventoDetalhe;
  let fixture: ComponentFixture<EventoDetalhe>;
  let eventoService: jasmine.SpyObj<EventoService>;

  beforeEach(async () => {
    eventoService = jasmine.createSpyObj<EventoService>('EventoService', ['getEventoById']);
    eventoService.getEventoById.and.returnValue(of({
      id: 'event-1',
      owner_id: 'artist-1',
      artist_ids: ['artist-1'],
      name: 'Evento selecionado',
      description: 'Descrição do evento',
      cover: '',
      genres: ['MPB'],
      city: 'Belo Horizonte',
      state: 'MG',
      date: '2027-01-15',
      time: '19:00',
      venue: 'Espaço de teste',
      address: 'Rua de teste',
      price: 0,
      ticket_link: ''
    }));

    await TestBed.configureTestingModule({
      imports: [EventoDetalhe],
      providers: [
        provideRouter([]),
        { provide: EventoService, useValue: eventoService },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'event-1' } } }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EventoDetalhe);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the event identified by the route and displays its details', () => {
    expect(eventoService.getEventoById).toHaveBeenCalledWith('event-1');
    expect(component.evento?.titulo).toBe('Evento selecionado');
    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Evento selecionado');
  });
});
