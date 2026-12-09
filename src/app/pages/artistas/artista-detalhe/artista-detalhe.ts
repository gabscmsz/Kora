import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Artista } from '../../../models/artista.model';
import { Usuario } from '../../../models/usuario.model';
import { ArtistaService } from '../../../services/artista';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';
import { UsuarioService } from '../../../services/usuario.service';
import { PublicacaoService } from '../../../services/publicacao';
import { Publicacao } from '../../../models/publicacao.model';
import { Evento } from '../../../models/evento.model';
import { EventoService } from '../../../services/evento';
import { EventCard, EventoCardItem, EventoComId, criarEventoCardItem } from '../../../components/event-card/event-card';
import { UserAvatar } from '../../../components/user-avatar/user-avatar';
import { PostCard } from '../../../components/post-card/post-card';

@Component({
  standalone: true,
  imports: [RouterLink, Header, Sidebar, EventCard, UserAvatar, PostCard],
  selector: 'app-artista-detalhe',
  styleUrl: './artista-detalhe.css',
  templateUrl: './artista-detalhe.html',
})
export class ArtistaDetalhe implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private artistaService = inject(ArtistaService);
  private usuarioService = inject(UsuarioService);
  private postService = inject(PublicacaoService);
  private eventoService = inject(EventoService);
  private cdr = inject(ChangeDetectorRef);

  artista?: Artista;
  artistaPosts: Publicacao[] = [];
  eventosArtista: EventoCardItem[] = [];
  private curtidasEmAndamento = new Set<string>();
  artistaHandle = '';
  ehDonoDoPerfil: boolean = false;
  jaCurtiu: boolean = false;
  mensagem: string = '';
  nav_posts = true;

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
    const usuarioLogado: Usuario | null = usuarioSalvo ? JSON.parse(usuarioSalvo) : null;

    this.artistaService.getArtistaById(id).subscribe({
      next: (dado) => {
        this.artista = dado;
        this.ehDonoDoPerfil = String(usuarioLogado?.id) === String(dado.user_id);
        this.jaCurtiu = !!usuarioLogado?.artists_liked?.includes(String(dado.id));
        this.usuarioService.getUsuarioById(dado.user_id).subscribe({
          next: (usuario) => {
            const username = usuario.username.trim();
            this.artistaHandle = username
              ? username.startsWith('@') ? username : `@${username}`
              : '';
            this.cdr.detectChanges();
          },
          error: () => {
            this.mensagem = 'Não foi possível carregar o usuário do artista.';
            this.cdr.detectChanges();
          }
        });
        this.cdr.detectChanges();
        this.carregarPosts();
        this.carregarEventos();
      },
      error: () => {
        this.mensagem = 'Não foi possível carregar o perfil do artista.';
        this.cdr.detectChanges();
      }
    });
  }

  carregarPosts(): void {
    this.postService.getPublicacoes().subscribe({
      next: (posts) => {
        this.artistaPosts = posts.filter(p => String(p.artist_id) == String(this.artista?.id));
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensagem = 'Não foi possível carregar as publicações.';
        this.cdr.detectChanges();
      }
    });
  }

  usuarioCurtiu(post: Publicacao): boolean {
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
    if (!usuarioSalvo) {
      return false;
    }

    const usuario: Usuario = JSON.parse(usuarioSalvo);
    return usuario.id != null && (post.liked_by ?? []).some(id => String(id) === String(usuario.id));
  }

  curtidaBloqueada(post: Publicacao): boolean {
    return post.id == null || this.curtidasEmAndamento.has(String(post.id));
  }

  alternarCurtida(post: Publicacao): void {
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
    if (!usuarioSalvo) {
      this.router.navigate(['/login']);
      return;
    }

    const usuario: Usuario = JSON.parse(usuarioSalvo);
    if (usuario.id == null || post.id == null) {
      this.mensagem = 'Não foi possível identificar a publicação ou o usuário.';
      return;
    }

    const postId = String(post.id);
    if (this.curtidasEmAndamento.has(postId)) {
      return;
    }

    const curtidas = [...(post.liked_by ?? [])];
    const indiceCurtida = curtidas.findIndex(id => String(id) === String(usuario.id));
    if (indiceCurtida >= 0) {
      curtidas.splice(indiceCurtida, 1);
    } else {
      curtidas.push(String(usuario.id));
    }

    const publicacaoAtualizada: Publicacao = {
      ...post,
      liked_by: curtidas,
      likes: Math.max(0, (post.likes ?? 0) + (indiceCurtida >= 0 ? -1 : 1)),
    };

    this.curtidasEmAndamento.add(postId);
    this.mensagem = '';
    this.postService.alterarPublicacao(publicacaoAtualizada).subscribe({
      next: (publicacaoSalva) => {
        Object.assign(post, publicacaoSalva);
        this.curtidasEmAndamento.delete(postId);
        this.cdr.detectChanges();
      },
      error: () => {
        this.curtidasEmAndamento.delete(postId);
        this.mensagem = 'Não foi possível registrar a curtida.';
        this.cdr.detectChanges();
      }
    });
  }

  carregarEventos(): void {
    this.eventoService.getEventos().subscribe({
      next: eventos => {
        this.artistaService.getArtistas().subscribe({
          next: artistas => {
            const idsArtista = new Set(
              [this.artista?.id, this.artista?.user_id]
                .filter((id): id is string | number => id != null)
                .map(String)
            );
            const idArtista = String(this.artista?.id);

            this.eventosArtista = eventos
              .filter((evento): evento is EventoComId =>
                evento.id != null && (
                  idsArtista.has(String(evento.owner_id)) ||
                  (evento.artist_ids ?? []).some(id => String(id) === idArtista)
                )
              )
              .map(evento => criarEventoCardItem(evento, artistas));
            this.cdr.detectChanges();
          },
          error: () => {
            this.mensagem = 'Não foi possível carregar os artistas.';
            this.cdr.detectChanges();
          }
        });
      },
      error: () => {
        this.mensagem = 'Não foi possível carregar os eventos do artista.';
        this.cdr.detectChanges();
      }
    });
  }

  curtir(): void {
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
    if (!usuarioSalvo) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.jaCurtiu) {
      return;
    }

    const usuario: Usuario = JSON.parse(usuarioSalvo);
    usuario.artists_liked.push(String(this.artista!.id));
    this.artista!.likes += 1;

    this.usuarioService.alterarUsuario(usuario).subscribe({
      next: () => {
        sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
        this.artistaService.alterarArtista(this.artista!).subscribe({
          next: () => {
            this.jaCurtiu = true;
            this.cdr.detectChanges();
          },
          error: () => {
            this.mensagem = 'Não foi possível atualizar as curtidas do artista.';
            this.cdr.detectChanges();
          }
        });
      },
      error: () => {
        this.mensagem = 'Não foi possível registrar a curtida.';
        this.cdr.detectChanges();
      }
    });
  }

  exibirEventos(): void {
    this.nav_posts = false
  }
  exibirPosts(): void {
    this.nav_posts = true
  }
}