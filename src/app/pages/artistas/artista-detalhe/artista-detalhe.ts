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
import { Footer } from '../../../components/footer/footer';

@Component({
  imports: [RouterLink, Header, Sidebar, Footer],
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
  private cdr = inject(ChangeDetectorRef);

  artista?: Artista;
  artistaPosts: Publicacao[] = [];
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
        this.cdr.detectChanges();
        this.carregarPosts();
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