import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Artista } from '../../../models/artista.model';
import { Usuario } from '../../../models/usuario.model';
import { ArtistaService } from '../../../services/artista';
import { UsuarioService } from '../../../services/usuario.service';
import { ArtistaDetalhe } from './artista-detalhe';

describe('ArtistaDetalhe', () => {
  let component: ArtistaDetalhe;
  let fixture: ComponentFixture<ArtistaDetalhe>;
  let artistaService: jasmine.SpyObj<ArtistaService>;
  let usuarioService: jasmine.SpyObj<UsuarioService>;

  const artista: Artista = {
    id: 'artist-1',
    user_id: 'user-1',
    stage_name: 'Artista de teste',
    bio: '',
    photo: '',
    city: '',
    state: '',
    genres: [],
    spotify: '',
    instagram: '',
    likes: 0
  };
  const usuario: Usuario = {
    id: 'user-2',
    username: 'ouvinte',
    name: 'Ouvinte',
    email: 'ouvinte@example.com',
    password: 'senha',
    city: '',
    state: '',
    fav_genres: [],
    artists_liked: []
  };

  beforeEach(async () => {
    sessionStorage.removeItem('usuarioLogado');
    artistaService = jasmine.createSpyObj<ArtistaService>('ArtistaService', [
      'getArtistaById',
      'alterarArtista'
    ]);
    artistaService.getArtistaById.and.returnValue(of(artista));
    artistaService.alterarArtista.and.returnValue(of({ ...artista, likes: 1 }));
    usuarioService = jasmine.createSpyObj<UsuarioService>('UsuarioService', [
      'getUsuarioById',
      'alterarUsuario'
    ]);
    usuarioService.getUsuarioById.and.returnValue(of(usuario));
    usuarioService.alterarUsuario.and.returnValue(of({
      ...usuario,
      artists_liked: [String(artista.id)]
    }));

    await TestBed.configureTestingModule({
      imports: [ArtistaDetalhe],
      providers: [
        provideRouter([]),
        { provide: ArtistaService, useValue: artistaService },
        { provide: UsuarioService, useValue: usuarioService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: { get: () => artista.id }
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ArtistaDetalhe);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => sessionStorage.removeItem('usuarioLogado'));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('identifies the logged-in owner using the artist user_id', () => {
    sessionStorage.setItem('usuarioLogado', JSON.stringify({ id: artista.user_id }));
    fixture.destroy();
    fixture = TestBed.createComponent(ArtistaDetalhe);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.ehDonoDoPerfil).toBeTrue();
  });

  it('shows the like action to a visitor who does not own the artist profile', () => {
    expect(component.ehDonoDoPerfil).toBeFalse();
  });

  it('persists a like and updates the displayed count', () => {
    sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
    component.curtir();

    expect(usuarioService.alterarUsuario).toHaveBeenCalledWith({
      ...usuario,
      artists_liked: [String(artista.id)]
    });
    expect(artistaService.alterarArtista).toHaveBeenCalledWith({
      ...artista,
      likes: 1
    });
    expect(component.artista?.likes).toBe(1);
    expect(component.jaCurtiu).toBeTrue();
  });
});
