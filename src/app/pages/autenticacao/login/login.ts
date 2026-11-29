import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Header } from '../../../components/header/header';
import { Usuario } from '../../../models/usuario.model';
import { UsuarioService } from '../../../services/usuario.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, Header],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  email: string = '';
  password: string = '';
  mensagem: string = '';

  entrar(): void {
    this.mensagem = '';

    this.usuarioService.getUsuarios().subscribe({
      next: (usuarios) => {
        const usuario = usuarios.find(u =>
          u.email.toLowerCase() == this.email.trim().toLowerCase() && u.password == this.password
        );

        if (!usuario) {
          this.mensagem = 'E-mail ou senha inválidos.';
          this.cdr.detectChanges();
          return;
        }

        sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
        this.router.navigate(['/perfil']);
      },
      error: () => {
        this.mensagem = 'Não foi possível realizar o login.';
        this.cdr.detectChanges();
      }
    });
  }
}