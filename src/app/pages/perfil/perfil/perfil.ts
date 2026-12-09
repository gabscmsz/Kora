import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Usuario } from '../../../models/usuario.model';
import { UsuarioService } from '../../../services/usuario.service';
import { ArtistaService } from '../../../services/artista';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';
import { Artista } from '../../../models/artista.model';
import { Evento } from '../../../models/evento.model';
import { EventoService } from '../../../services/evento';
import { EventCard, EventoCardItem, EventoComId, criarEventoCardItem } from '../../../components/event-card/event-card';
import { UserAvatar } from '../../../components/user-avatar/user-avatar';

@Component({
  standalone: true,
  imports: [RouterLink, Header, Sidebar, EventCard, UserAvatar],
  selector: 'app-perfil',
  styleUrl: './perfil.css',
  templateUrl: './perfil.html',
})
export class Perfil implements OnInit {
  private usuarioService = inject(UsuarioService);
  private artistaService = inject(ArtistaService);
  private eventoService = inject(EventoService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  usuario?: Usuario;
  artistaId?: string | number;
  artistaName?: string;
  artistaFoto?: string;
  artistaGenres?: string[];
  liked_artists: Artista[] = []
  saved_events: EventoCardItem[] = [];
  mensagem = '';
  nav_liked = true;
  private artistasDisponiveis: Artista[] = [];
  private eventosDisponiveis: Evento[] = [];
  private eventosSalvosIds: string[] = [];

  ngOnInit(): void {
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');

    if (!usuarioSalvo) {
      this.router.navigate(['/login']);
      return;
    }

    const usuarioLogado: Usuario = JSON.parse(usuarioSalvo);
    if (!usuarioLogado.id) {
      this.mensagem = 'Nao foi possivel identificar o usuario desta sessao.';
      return;
    }

    this.usuarioService.getUsuarioById(usuarioLogado.id).subscribe({
      next: usuario => {
        this.usuario = usuario;
        this.eventosSalvosIds = (usuario.events_saved ?? []).map(String);

        this.artistaService.getArtistas().subscribe({
          next: artistas => {
            this.artistasDisponiveis = artistas;
            this.liked_artists = artistas.filter(
              (artista: Artista) => (usuario.artists_liked ?? []).includes(String(artista.id))
            );
            this.atualizarEventosSalvos();

            this.cdr.detectChanges();

            const artistaEncontrado = artistas.find(
              artista => String(artista.user_id) === String(usuario.id)
            );

            this.artistaId = artistaEncontrado?.id;
            this.artistaName = artistaEncontrado?.stage_name;
            this.artistaFoto = artistaEncontrado?.photo;
            this.artistaGenres = artistaEncontrado?.genres ?? [];

            this.cdr.detectChanges();
          },
          error: () => {
            this.mensagem = 'Nao foi possivel carregar o perfil de artista.';
            this.cdr.detectChanges();
          }
        });

        this.eventoService.getEventos().subscribe({
          next: eventos => {
            this.eventosDisponiveis = eventos;
            this.atualizarEventosSalvos();
            this.cdr.detectChanges();
          },
          error: () => {
            this.mensagem = 'Nao foi possivel carregar os eventos salvos.';
            this.cdr.detectChanges();
          }
        });
      },
      error: () => {
        this.mensagem = 'Nao foi possivel carregar os dados do perfil.';
        this.cdr.detectChanges();
      }
    });
  }

  sair(): void {
    sessionStorage.removeItem('usuarioLogado');
    this.router.navigate(['/login']);
  }

  private atualizarEventosSalvos(): void {
    this.saved_events = this.eventosDisponiveis
      .filter((evento): evento is EventoComId =>
        evento.id != null && this.eventosSalvosIds.includes(String(evento.id))
      )
      .map(evento => criarEventoCardItem(evento, this.artistasDisponiveis));
  }

  exibirCurtidas(): void {
    this.nav_liked = true;
  }
  exibirEventos(): void {
    this.nav_liked = false;
  }
}
