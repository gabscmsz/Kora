import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { Router, RouterLink } from '@angular/router';
import { Usuario } from '../../../models/usuario.model';
import { UsuarioService } from '../../../services/usuario.service';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';

@Component({
  standalone: true,
  imports: [FormsModule, NgSelectModule, RouterLink, Header, Sidebar],
  selector: 'app-editar-perfil',
  styleUrl: './editar-perfil.css',
  templateUrl: './editar-perfil.html',
})
export class EditarPerfil implements OnInit {
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  usuario: Usuario = {
    id: '',
    username: '',
    name: '',
    email: '',
    password: '',
    city: '',
    state: '',
    fav_genres: [],
    artists_liked: [],
    events_saved: []
  };

  generosDisponiveis = ['MPB', 'Rock', 'Pop', 'Samba', 'Sertanejo', 'Funk', 'Rap', 'Jazz', 'Blues', 'Eletronica'];
  estados = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];

  mensagem = '';

  ngOnInit(): void {
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');

    if (!usuarioSalvo) {
      this.router.navigate(['/login']);
      return;
    }

    const logado: Usuario = JSON.parse(usuarioSalvo);
    if (!logado.id) {
      this.mensagem = 'Nao foi possivel identificar o usuario desta sessao.';
      return;
    }

    this.usuarioService.getUsuarioById(logado.id).subscribe({
      next: dado => {
        this.usuario = dado;
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensagem = 'Nao foi possivel carregar os dados do perfil.';
        this.cdr.detectChanges();
      }
    });
  }

  salvar(): void {
    if (!this.usuario.id) {
      this.mensagem = 'Nao foi possivel identificar o usuario desta sessao.';
      return;
    }

    this.mensagem = '';
    this.usuarioService.alterarUsuario(this.usuario).subscribe({
      next: usuario => {
        this.usuario = usuario;
        sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
        alert('Perfil atualizado com sucesso!');
        this.router.navigate(['/perfil']);
      },
      error: () => {
        this.mensagem = 'Nao foi possivel atualizar o perfil.';
        this.cdr.detectChanges();
      }
    });
  }

}