import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Artista } from '../../../models/artista.model';
import { Usuario } from '../../../models/usuario.model';
import { ArtistaService } from '../../../services/artista';
import { UsuarioService } from '../../../services/usuario.service';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, NgSelectModule ,Header, Sidebar],
  selector: 'app-artista-formulario',
  styleUrl: './artista-formulario.css',
  templateUrl: './artista-formulario.html',
})
export class ArtistaFormulario implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private artistaService = inject(ArtistaService);
  private usuarioService = inject(UsuarioService);

  artista: Artista = {
    user_id: '',
    stage_name: '',
    bio: '',
    photo: '',
    city: '',
    state: '',
    genres: [],
    spotify: '',
    instagram: '',
    likes: 0
  };

  generosDisponiveis = ['MPB', 'Rock', 'Pop', 'Samba', 'Sertanejo', 'Funk', 'Rap', 'Jazz', 'Blues', 'Eletronica'];
  estados = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];

  confirmarSenha: string = '';
  mensagem: string = '';
  fotoNome: string = '';

  ngOnInit(): void {
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
    if (!usuarioSalvo) {
      this.router.navigate(['/login']);
      return;
    }

    const id = this.route.snapshot.params['id'];

    if (id) {
      this.artistaService.getArtistaById(id).subscribe({
        next: dado => this.carregarArtista(dado),
        error: () => {
          this.mensagem = 'Nao foi possivel carregar o perfil de artista.';
          this.cdr.detectChanges();
        }
      });
      return;
    }

    const usuario: Usuario = JSON.parse(usuarioSalvo);
    if (!usuario.id) {
      this.mensagem = 'Nao foi possivel identificar o usuario desta sessao.';
      return;
    }

    this.artista.user_id = usuario.id;
    this.artistaService.getArtistas().subscribe({
      next: artistas => {
        const artistaExistente = artistas.find(
          artista => String(artista.user_id) === String(usuario.id)
        );
        if (artistaExistente) {
          this.carregarArtista(artistaExistente);
        }
      },
      error: () => {
        this.mensagem = 'Nao foi possivel verificar seu perfil de artista.';
        this.cdr.detectChanges();
      }
    });
  }

  private carregarArtista(artista: Artista): void {
    this.artista = artista;
    this.cdr.detectChanges();
  }

  salvar(): void {
    this.mensagem = '';

    if (this.artista.id) {
      this.alterarArtista();
    } else {
      this.incluirArtista();
    }
  }

alterarArtista(): void {
  this.usuarioService.getUsuarioById(this.artista.user_id).subscribe({
    next: (usuario) => {
      if (usuario.password != this.confirmarSenha) {
        this.mensagem = 'A senha informada não confere.';
        this.cdr.detectChanges();
        return;
      }

      this.artistaService.alterarArtista(this.artista).subscribe({
        next: () => {
          this.confirmarSenha = '';
          alert('Artista alterado com sucesso!');
          this.router.navigate(
            this.route.snapshot.routeConfig?.path === 'perfil-artista'
              ? ['/perfil-artista']
              : ['/artistas', this.artista.id, 'editar']
          );
        },
        error: () => {
          this.mensagem = 'Não foi possível alterar o artista.';
          this.cdr.detectChanges();
        }
      });
    },
    error: () => {
      this.mensagem = 'Não foi possível confirmar sua senha.';
      this.cdr.detectChanges();
    }
  });
}

  incluirArtista(): void {
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
    if (!usuarioSalvo) {
      this.mensagem = 'Entre na sua conta para criar um perfil de artista.';
      return;
    }

    if (this.confirmarSenha == '') {
      this.mensagem = 'Confirme sua senha para criar o perfil de artista.';
      return;
    }

    const usuario: Usuario = JSON.parse(usuarioSalvo);

    this.usuarioService.getUsuarioById(usuario.id!).subscribe({
      next: (usuarioAtual) => {
        if (usuarioAtual.password != this.confirmarSenha) {
          this.mensagem = 'A senha informada não confere.';
          this.cdr.detectChanges();
          return;
        }

        this.artista.user_id = usuarioAtual.id!;
        this.artistaService.incluirArtista(this.artista).subscribe({
          next: () => {
            alert('Artista cadastrado com sucesso!');
            this.router.navigate(
              this.route.snapshot.routeConfig?.path === 'perfil-artista'
                ? ['/perfil-artista']
                : ['/artistas']
            );
          },
          error: () => {
            this.mensagem = 'Não foi possível cadastrar o artista.';
            this.cdr.detectChanges();
          }
        });
      },
      error: () => {
        this.mensagem = 'Não foi possível confirmar sua senha.';
        this.cdr.detectChanges();
      }
    });
  }

  excluir(): void {
    if (!confirm('Deseja realmente excluir este artista?')) {
      return;
    }

    this.artistaService.excluirArtista(this.artista.id!).subscribe({
      next: () => {
        alert('Artista excluído!');
        this.router.navigate(['/perfil']);
      },
      error: () => {
        this.mensagem = 'Não foi possível excluir o artista.';
        this.cdr.detectChanges();
      }
    });
  }

  carregarFoto(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    const foto = input.files?.[0];
    if (!foto) {
      return;
    }

    if (!foto.type.startsWith('image/')) {
      this.mensagem = 'Selecione um arquivo de imagem.';
      input.value = '';
      return;
    }

    if (foto.size > 5 * 1024 * 1024) {
      this.mensagem = 'A imagem deve ter no máximo 5 MB.';
      input.value = '';
      return;
    }

    this.mensagem = '';
    const leitor = new FileReader();
    leitor.onload = () => {
      if (typeof leitor.result === 'string') {
        this.artista.photo = leitor.result;
        this.fotoNome = foto.name;
        this.cdr.detectChanges();
      }
    };
    leitor.onerror = () => {
      this.mensagem = 'Não foi possível ler a imagem selecionada.';
      this.cdr.detectChanges();
    };
    leitor.readAsDataURL(foto);
  }
}