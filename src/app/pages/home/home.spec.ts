import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ArtistaService } from '../../services/artista';
import { EventoService } from '../../services/evento';
import { Home } from './home';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;
  let artistaService: jasmine.SpyObj<ArtistaService>;
  let eventoService: jasmine.SpyObj<EventoService>;

  beforeEach(async () => {
    artistaService = jasmine.createSpyObj<ArtistaService>('ArtistaService', ['getArtistas']);
    artistaService.getArtistas.and.returnValue(of([{
      id: 'artist-1',
      user_id: 'user-1',
      stage_name: 'Artista de teste',
      bio: '',
      photo: '',
      city: 'Belo Horizonte',
      state: 'MG',
      genres: ['MPB'],
      spotify: '',
      instagram: '',
      likes: 0
    }]));
    eventoService = jasmine.createSpyObj<EventoService>('EventoService', ['getEventos']);
    eventoService.getEventos.and.returnValue(of([{
      id: 'event-1',
      owner_id: 'artist-1',
      artist_ids: ['artist-1'],
      name: 'Evento de teste',
      description: '',
      cover: '',
      genres: ['MPB'],
      city: 'Belo Horizonte',
      state: 'MG',
      date: '2027-01-15',
      time: '19:00',
      venue: 'Espaço de teste',
      address: '',
      price: 0,
      ticket_link: ''
    }]));

    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        { provide: ArtistaService, useValue: artistaService },
        { provide: EventoService, useValue: eventoService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links each home card to the displayed artist and event', () => {
    const artistLink = fixture.nativeElement.querySelector('.artist-mini-card') as HTMLAnchorElement;
    const eventLink = fixture.nativeElement.querySelector('.role-link') as HTMLAnchorElement;

    expect(artistLink.getAttribute('href')).toBe('/artistas/artist-1');
    expect(eventLink.getAttribute('href')).toBe('/eventos/event-1');
  });
});
