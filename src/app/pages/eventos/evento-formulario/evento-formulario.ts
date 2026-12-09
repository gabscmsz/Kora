import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';
import { Evento } from '../../../models/evento.model';
import { Artista } from '../../../models/artista.model';
import { Usuario } from '../../../models/usuario.model';
import { EventoService } from '../../../services/evento';
import { ArtistaService } from '../../../services/artista';

@Component({
  standalone: true,
  imports: [FormsModule, NgSelectModule, Header, Sidebar, RouterLink],
  selector: 'app-evento-formulario',
  styleUrl: './evento-formulario.css',
  templateUrl: './evento-formulario.html',
})
export class EventoFormulario implements OnInit {
  private eventoService = inject(EventoService);
  private artistaService = inject(ArtistaService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  evento: Evento = {
    owner_id: '', 
    artist_ids: [], 
    name: '', 
    description: '', 
    cover: '',
    genres: [], 
    city: '', state: '', 
    date: '', 
    time: '', 
    venue: '',
    address: '', 
    price: 0, 
    ticket_link: '',
  };

  artistas: Artista[] = [];
  generosDisponiveis = ['MPB', 'Rock', 'Pop', 'Samba', 'Sertanejo', 'Funk', 'Rap', 'Jazz', 'Blues', 'Eletronica'];
  estados = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];
  mensagem: string = '';

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    const usuarioSalvo = sessionStorage.getItem('usuarioLogado');
    if (!usuarioSalvo) {
      this.router.navigate(['/login']);
      return;
    }

    const usuario: Usuario = JSON.parse(usuarioSalvo);

    this.artistaService.getArtistas().subscribe({
      next: artistas => {
        this.artistas = artistas;
        if (!id) {
          const artista = artistas.find(
            item => String(item.user_id) === String(usuario.id)
          );
          if (artista) {
            this.evento.owner_id = artista.id!;
          }
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensagem = 'Não foi possível carregar os artistas.';
        this.cdr.detectChanges();
      }
    });

    if (id) {
      this.eventoService.getEventoById(id).subscribe({
        next: (dado) => {
          this.evento = dado;
          this.cdr.detectChanges();
        },
        error: () => {
          this.mensagem = 'Não foi possível carregar o evento.';
          this.cdr.detectChanges();
        }
      });
    }
  }

  salvar(): void {
    this.mensagem = '';

    if (this.evento.id) {
      this.eventoService.alterarEvento(this.evento).subscribe({
        next: () => {
          alert('Evento alterado com sucesso!');
          this.router.navigate(['/eventos']);
        },
        error: () => {
          this.mensagem = 'Não foi possível alterar o evento.';
          this.cdr.detectChanges();
        }
      });
    } else {
      this.eventoService.incluirEvento(this.evento).subscribe({
        next: () => {
          alert('Evento cadastrado com sucesso!');
          this.router.navigate(['/eventos']);
        },
        error: () => {
          this.mensagem = 'Não foi possível cadastrar o evento.';
          this.cdr.detectChanges();
        }
      });
    }
  }

  excluir(): void {
    if (!confirm('Deseja realmente excluir este evento?')) {
      return;
    }

    this.eventoService.excluirEvento(this.evento.id!).subscribe({
      next: () => {
        alert('Evento excluído!');
        this.router.navigate(['/eventos']);
      },
      error: () => {
        this.mensagem = 'Não foi possível excluir o evento.';
        this.cdr.detectChanges();
      }
    });
  }

  carregarCapa(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.files?.length) {
      return;
    }

    this.evento.cover = './/public/img/' + input.files[0].name;
  }
}