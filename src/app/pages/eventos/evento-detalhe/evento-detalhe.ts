import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';
import { EventoService } from '../../../services/evento';
import { Evento } from '../../../models/evento.model';

export interface DetalheEvento {
  id: string | number;
  titulo: string;
  artistaGenero: string;
  descricao: string;
  quando: string;
  ondeTitulo: string;
  ondeEndereco: string;
  ondeCidade: string;
  ingressoTitulo: string;
  ingressoDescricao: string;
  imagem: string;
}

@Component({
  selector: 'app-evento-detalhe',
  standalone: true,
  imports: [RouterLink, Header, Sidebar],
  templateUrl: './evento-detalhe.html',
  styleUrl: './evento-detalhe.css',
})
export class EventoDetalhe implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private eventoService = inject(EventoService);

  evento?: DetalheEvento;
  mensagem = '';

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.mensagem = 'Não foi possível identificar o evento.';
      return;
    }

    this.eventoService.getEventoById(idParam).subscribe({
      next: (evento) => {
        this.evento = this.mapearEvento(evento, idParam);
      },
      error: () => {
        this.mensagem = 'Não foi possível carregar os detalhes do evento.';
      }
    });
  }

  private mapearEvento(evento: Evento, id: string): DetalheEvento {
    const data = new Date(`${evento.date}T00:00:00`);
    const dataFormatada = data.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    return {
      id,
      titulo: evento.name,
      artistaGenero: evento.genres.join(' • '),
      descricao: evento.description,
      quando: `${dataFormatada} • ${evento.time}`,
      ondeTitulo: evento.venue,
      ondeEndereco: evento.address,
      ondeCidade: `${evento.city}, ${evento.state}`,
      ingressoTitulo:
        evento.price === 0
          ? 'Entrada gratuita'
          : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(evento.price),
      ingressoDescricao: evento.ticket_link || 'Consulte a organização para mais informações.',
      imagem:
        evento.cover ||
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80'
    };
  }

  excluirEvento(): void {
    const confirmar = confirm(`Desejas mesmo excluir o evento "${this.evento?.titulo}"?`);
    if (confirmar) {
      this.router.navigate(['/eventos']);
    }
  }
}