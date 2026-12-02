import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Usuario } from '../../../models/usuario.model';
import { UsuarioService } from '../../../services/usuario.service';
import { ArtistaService } from '../../../services/artista';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';
import { Artistas } from '../../artistas/artistas/artistas';
import { Artista } from '../../../models/artista.model';

@Component({
  imports: [CommonModule, RouterLink, Header, Sidebar],
  selector: 'app-perfil',
  styleUrl: './perfil.css',
  templateUrl: './perfil.html',
})
export class Perfil implements OnInit {
  private usuarioService = inject(UsuarioService);
  private artistaService = inject(ArtistaService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  usuario?: Usuario;
  artistaId?: string | number;
  artistaName?: string;
  artistaFoto?: string;
  artistaGenres?: any[];
  liked_artists: Artista[] = []
  mensagem = '';
  nav_liked = true;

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


        this.artistaService.getArtistas().subscribe({
          next: artistas => {
            this.liked_artists = artistas.filter(
              (artista: Artista) => usuario.artists_liked.includes(String(artista.id))
            );

            this.cdr.detectChanges();

            const artistaEncontrado = artistas.find(
              artista => String(artista.user_id) === String(usuario.id)
            );

            this.artistaId = artistaEncontrado?.id;
            this.artistaName = artistaEncontrado?.stage_name;
            this.artistaFoto = this.formatarFotoArtista(artistaEncontrado?.photo);
            this.artistaGenres = artistaEncontrado?.genres ?? [];

            this.cdr.detectChanges();
          },
          error: () => {
            this.mensagem = 'Nao foi possivel carregar o perfil de artista.';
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

  private formatarFotoArtista(photo?: string): string | undefined {
    if (!photo) {
      return undefined;
    }

    return photo
      .replace(/\\/g, '/')
      .replace(/^\.\/+public\//, '/')
      .replace(/^public\//, '/');
  }

  exibirCurtidas(): void {
    this.nav_liked = true;
  }
  exibirEventos(): void {
    this.nav_liked = false;
  }
}
