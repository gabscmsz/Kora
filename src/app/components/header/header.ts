import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Usuario } from '../../models/usuario.model';
import { UserAvatar } from '../user-avatar/user-avatar';

@Component({
  standalone: true,
  imports: [RouterLink, UserAvatar],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  @Input() authMode = false;
  @Output() searchChange = new EventEmitter<string>();

  onSearch(event: Event): void {
    const input = event.target;
    if (input instanceof HTMLInputElement) {
      this.searchChange.emit(input.value);
    }
  }

  get usuarioLogado(): Usuario | null {
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
    if (!usuarioSalvo) {
      return null;
    }

    const usuario: Usuario = JSON.parse(usuarioSalvo);
    return usuario;
  }

  get nomeExibido(): string {
    return this.usuarioLogado?.name || 'Entrar';
  }

  get linkUsuario(): string {
    return this.usuarioLogado ? '/perfil' : '/login';
  }
}
