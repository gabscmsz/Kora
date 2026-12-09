
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Usuario } from '../../models/usuario.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {
  get cidadeUsuario(): string {
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
    if (!usuarioSalvo) {
      return 'Adicione sua cidade';
    }

    const usuario: Usuario = JSON.parse(usuarioSalvo);
    return [usuario.city, usuario.state].filter(Boolean).join(', ') || 'Adicione sua cidade';
  }
}
