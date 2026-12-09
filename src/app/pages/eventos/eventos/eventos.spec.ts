import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { EventoService } from '../../../services/evento';
import { Eventos } from './eventos';

describe('Eventos', () => {
  let component: Eventos;
  let fixture: ComponentFixture<Eventos>;
  let eventoService: jasmine.SpyObj<EventoService>;

  beforeEach(async () => {
    eventoService = jasmine.createSpyObj<EventoService>('EventoService', ['getEventos']);
    eventoService.getEventos.and.returnValue(of([{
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
    }]));

    await TestBed.configureTestingModule({
      imports: [Eventos],
      providers: [
        provideRouter([]),
        { provide: EventoService, useValue: eventoService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Eventos);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links each event card to the displayed event', () => {
    const eventCard = fixture.nativeElement.querySelector('.event-card') as HTMLAnchorElement;

    expect(eventCard.getAttribute('href')).toBe('/eventos/event-1');
    expect(eventCard.textContent).toContain('Evento selecionado');
  });
});
