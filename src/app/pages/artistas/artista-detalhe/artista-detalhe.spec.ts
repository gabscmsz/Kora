import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Artista } from '../../../models/artista.model';
import { Evento } from '../../../models/evento.model';
import { Usuario } from '../../../models/usuario.model';
import { ArtistaService } from '../../../services/artista';
import { EventoService } from '../../../services/evento';
import { UsuarioService } from '../../../services/usuario.service';
import { PublicacaoService } from '../../../services/publicacao';
import { Publicacao } from '../../../models/publicacao.model';
import { ArtistaDetalhe } from './artista-detalhe';

describe('ArtistaDetalhe', () => {
  let component: ArtistaDetalhe;
  let fixture: ComponentFixture<ArtistaDetalhe>;
  let artistaService: jasmine.SpyObj<ArtistaService>;
  let usuarioService: jasmine.SpyObj<UsuarioService>;
  let publicacaoService: jasmine.SpyObj<PublicacaoService>;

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
    artists_liked: [],
    events_saved: []
  };
  const criarEvento = (id: string, owner_id: string, artist_ids: string[]): Evento => ({
    id,
    owner_id,
    artist_ids,
    name: id,
    description: '',
    cover: '',
    genres: ['Rock'],
    city: 'Belo Horizonte',
    state: 'MG',
    date: '2027-01-01',
    time: '18:30',
    venue: 'Casa Cultural',
    address: '',
    price: 0,
    ticket_link: ''
  });
  const publicacao: Publicacao = {
    id: 'post-1',
    artist_id: 'artist-1',
    text: 'Publicação de teste',
    image: [],
    date: '2027-01-01',
    time: '18:30',
    likes: 0
  };

  beforeEach(async () => {
    sessionStorage.removeItem('usuarioLogado');
    artistaService = jasmine.createSpyObj<ArtistaService>('ArtistaService', [
      'getArtistaById',
      'getArtistas',
      'alterarArtista'
    ]);
    artistaService.getArtistaById.and.returnValue(of(artista));
    artistaService.getArtistas.and.returnValue(of([artista]));
    artistaService.alterarArtista.and.returnValue(of({ ...artista, likes: 1 }));
    const eventoService = jasmine.createSpyObj<EventoService>('EventoService', ['getEventos']);
    eventoService.getEventos.and.returnValue(of([
      criarEvento('created-by-artist', 'artist-1', []),
      criarEvento('artist-is-invited', 'user-2', ['artist-1']),
      criarEvento('unrelated', 'user-3', ['artist-2'])
    ]));
    usuarioService = jasmine.createSpyObj<UsuarioService>('UsuarioService', [
      'getUsuarioById',
      'alterarUsuario'
    ]);
    usuarioService.getUsuarioById.and.returnValue(of(usuario));
    usuarioService.alterarUsuario.and.returnValue(of({
      ...usuario,
      artists_liked: [String(artista.id)]
    }));
    publicacaoService = jasmine.createSpyObj<PublicacaoService>('PublicacaoService', [
      'getPublicacoes',
      'alterarPublicacao'
    ]);
    publicacaoService.getPublicacoes.and.returnValue(of([publicacao]));
    publicacaoService.alterarPublicacao.and.callFake(updated => of(updated));

    await TestBed.configureTestingModule({
      imports: [ArtistaDetalhe],
      providers: [
        provideRouter([]),
        { provide: ArtistaService, useValue: artistaService },
        { provide: EventoService, useValue: eventoService },
        { provide: UsuarioService, useValue: usuarioService },
        { provide: PublicacaoService, useValue: publicacaoService },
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

  it('shows events created by the artist and events where they are invited', () => {
    expect(component.eventosArtista.map(evento => evento.id)).toEqual([
      'created-by-artist',
      'artist-is-invited'
    ]);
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

  it('persists a post like for the logged-in user', () => {
    sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
    const post = component.artistaPosts[0];

    component.alternarCurtida(post);

    expect(publicacaoService.alterarPublicacao).toHaveBeenCalledWith({
      ...publicacao,
      liked_by: [String(usuario.id)],
      likes: 1
    });
    expect(component.usuarioCurtiu(post)).toBeTrue();
    expect(post.likes).toBe(1);
  });

  it('removes the logged-in user like when toggled again', () => {
    sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
    const post = component.artistaPosts[0];

    component.alternarCurtida(post);
    component.alternarCurtida(post);

    expect(post.liked_by).toEqual([]);
    expect(post.likes).toBe(0);
    expect(component.usuarioCurtiu(post)).toBeFalse();
  });
});
