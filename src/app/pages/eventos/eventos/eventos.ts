import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';
import { EventCard, EventoCardItem } from '../../../components/event-card/event-card';
import { EventoService } from '../../../services/evento';
import { Evento as EventoModel } from '../../../models/evento.model';

export interface EventoItem extends EventoCardItem {
  categoriaRitmo: string;
  localBairro: string;
  cidadeEstado: string;
  periodoFiltro: string;
}

@Component({
  selector: 'app-eventos',
  standalone: true,
  imports: [FormsModule, RouterLink, Header, Sidebar, EventCard],
  templateUrl: './eventos.html',
  styleUrl: './eventos.css',
})
export class Eventos implements OnInit {
  private eventoService = inject(EventoService);

  termoBusca: string = '';
  cidadeSelecionada: string = 'Belo Horizonte, MG';
  generoSelecionado: string = 'Todos os gêneros';
  quandoSelecionado: string = 'Próximos eventos';

  cidades: string[] = [
    'Todas as cidades',
    'Belo Horizonte, MG',
    'Contagem, MG',
    'Nova Lima, MG',
  ];

  generos: string[] = [
    'Todos os gêneros',
    'MPB • Folk',
    'Soul • R&B',
    'Indie • Rock',
  ];

  periodos: string[] = [
    'Próximos eventos',
    'Este fim de semana',
    'Próxima semana',
  ];

  eventos: EventoItem[] = [];

  eventosFiltrados: EventoItem[] = [];
  mensagem = '';

  ngOnInit(): void {
    this.eventoService.getEventos().subscribe({
      next: (eventos) => {
        this.eventos = eventos
          .filter((evento): evento is EventoModel & { id: string | number } => evento.id !== undefined)
          .slice()
          .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
          .map((evento) => this.mapearEvento(evento));
        this.cidades = [
          'Todas as cidades',
          ...new Set(this.eventos.map((evento) => evento.cidadeEstado))
        ];
        this.generos = [
          'Todos os gêneros',
          ...new Set(this.eventos.map((evento) => evento.categoriaRitmo))
        ];
        if (!this.cidades.includes(this.cidadeSelecionada)) {
          this.cidadeSelecionada = 'Todas as cidades';
        }
        this.filtrarEventos();
      },
      error: () => {
        this.mensagem = 'Não foi possível carregar os eventos.';
      }
    });
  }

  private mapearEvento(evento: EventoModel & { id: string | number }): EventoItem {
    const data = new Date(`${evento.date}T00:00:00`);
    const categorias = evento.genres;
    const categoriaRitmo = categorias.some((genero) => ['Soul', 'R&B'].includes(genero))
      ? 'Soul • R&B'
      : categorias.some((genero) => ['Indie', 'Rock'].includes(genero))
        ? 'Indie • Rock'
        : categorias.includes('MPB')
          ? 'MPB • Folk'
          : categorias.join(' • ') || 'Outros';

    return {
      id: evento.id,
      dia: data.toLocaleDateString('pt-BR', { day: '2-digit' }),
      mes: data.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase(),
      titulo: evento.name,
      artistaGenero: categorias.join(' • '),
      categoriaRitmo,
      localBairro: `${evento.venue} • ${evento.city}`,
      cidadeEstado: `${evento.city}, ${evento.state}`,
      dataHorario: `${data.toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long'
      })}, ${evento.time}`,
      periodoFiltro: this.classificarPeriodo(data),
      precoBadge: evento.price === 0
        ? 'Entrada gratuita'
        : `Ingressos a partir de ${new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
          }).format(evento.price)}`,
      imagem:
        evento.cover ||
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80'
    };
  }

  private classificarPeriodo(dataEvento: Date): string {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const inicioSemana = new Date(hoje);
    inicioSemana.setDate(hoje.getDate() - ((hoje.getDay() + 6) % 7));
    const sabado = new Date(inicioSemana);
    sabado.setDate(inicioSemana.getDate() + 5);
    const proximaSegunda = new Date(inicioSemana);
    proximaSegunda.setDate(inicioSemana.getDate() + 7);
    const fimProximaSemana = new Date(proximaSegunda);
    fimProximaSemana.setDate(proximaSegunda.getDate() + 7);

    if (dataEvento >= sabado && dataEvento < proximaSegunda) return 'Este fim de semana';
    if (dataEvento >= proximaSegunda && dataEvento < fimProximaSemana) return 'Próxima semana';
    return '';
  }

  atualizarBusca(termo: string): void {
    this.termoBusca = termo;
    this.filtrarEventos();
  }

  filtrarEventos(): void {
    this.eventosFiltrados = this.eventos.filter((evento) => {
      const matchCidade =
        this.cidadeSelecionada === 'Todas as cidades' ||
        evento.cidadeEstado === this.cidadeSelecionada;

      const matchGenero =
        this.generoSelecionado === 'Todos os gêneros' ||
        evento.categoriaRitmo === this.generoSelecionado;

      const matchQuando =
        this.quandoSelecionado === 'Próximos eventos' ||
        evento.periodoFiltro === this.quandoSelecionado;

      const busca = this.termoBusca.trim().toLowerCase();
      const matchBusca =
        !busca ||
        evento.titulo.toLowerCase().includes(busca) ||
        evento.artistaGenero.toLowerCase().includes(busca) ||
        evento.localBairro.toLowerCase().includes(busca);

      return matchCidade && matchGenero && matchQuando && matchBusca;
    });
  }
}