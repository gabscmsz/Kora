import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Publicacao } from '../../../models/publicacao.model';
import { Usuario } from '../../../models/usuario.model';
import { ArtistaService } from '../../../services/artista';
import { PublicacaoService } from '../../../services/publicacao';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';

@Component({
  standalone: true,
  imports: [Header, Sidebar, FormsModule, RouterLink],
  selector: 'app-publicacao-formulario',
  styleUrl: './publicacao-formulario.css',
  templateUrl: './publicacao-formulario.html',
})
export class PublicacaoFormulario implements OnInit {
  private artistaService = inject(ArtistaService);
  private publicacaoService = inject(PublicacaoService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  post: Publicacao = { id: '', artist_id: '', text: '', image: [], date: '', time: '', likes: 0 };
  mensagem: string = '';

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.mensagem = 'Selecione um arquivo de imagem.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.mensagem = 'A imagem deve ter no máximo 5 MB.';
      input.value = '';
      return;
    }

    this.mensagem = '';
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.post.image = [reader.result];
        this.cdr.detectChanges();
      }
    };
    reader.onerror = () => {
      this.mensagem = 'Não foi possível ler a imagem selecionada.';
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);
  }

  removerImagem(input: HTMLInputElement): void {
    this.post.image = [];
    input.value = '';
  }

  ngOnInit(): void {
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
    if (!usuarioSalvo) {
      this.router.navigate(['/login']);
      return;
    }

    const usuario: Usuario = JSON.parse(usuarioSalvo);

    this.artistaService.getArtistas().subscribe({
      next: (artistas) => {
        const artista = artistas.find(a => String(a.user_id) == String(usuario.id));
        if (artista) {
          this.post.artist_id = String(artista.id);
        } else {
          this.mensagem = 'Somente artistas podem fazer publicações.';
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensagem = 'Não foi possível carregar o perfil de artista.';
        this.cdr.detectChanges();
      }
    });
  }

  salvar(): void {
    this.mensagem = '';

    if (this.post.artist_id == '') {
      this.mensagem = 'Somente artistas podem fazer publicações.';
      return;
    }

    const agora = new Date();
    this.post.date = agora.toISOString().slice(0, 10);   // 2026-11-29
    this.post.time = agora.toTimeString().slice(0, 5);   // 14:30

    this.publicacaoService.incluirPublicacao(this.post).subscribe({
      next: () => {
        alert('Publicação criada com sucesso!');
        this.router.navigate(['/publicacoes']);
      },
      error: () => {
        this.mensagem = 'Não foi possível cadastrar a publicação.';
        this.cdr.detectChanges();
      }
    });
  }
}