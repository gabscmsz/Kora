import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ArtistaService } from '../../../services/artista';
import { Artistas } from './artistas';

describe('Artistas', () => {
  let component: Artistas;
  let fixture: ComponentFixture<Artistas>;
  let artistaService: jasmine.SpyObj<ArtistaService>;

  beforeEach(async () => {
    artistaService = jasmine.createSpyObj<ArtistaService>('ArtistaService', ['getArtistas']);
    artistaService.getArtistas.and.returnValue(of([{
      id: 'artist-1',
      user_id: 'user-1',
      stage_name: 'Artista selecionado',
      bio: 'Bio do artista',
      photo: '',
      city: 'Belo Horizonte',
      state: 'MG',
      genres: ['MPB'],
      spotify: '',
      instagram: '',
      likes: 1
    }]));

    await TestBed.configureTestingModule({
      imports: [Artistas],
      providers: [
        provideRouter([]),
        { provide: ArtistaService, useValue: artistaService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Artistas);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links each artist card to the displayed artist', () => {
    const artistCard = fixture.nativeElement.querySelector('.artist-card') as HTMLAnchorElement;

    expect(artistCard.getAttribute('href')).toBe('/artistas/artist-1');
    expect(artistCard.textContent).toContain('Artista selecionado');
  });
});
