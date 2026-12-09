import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';
import { EventCard, EventoCardItem } from '../../../components/event-card/event-card';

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

  eventos: EventoItem[] = [
    {
      id: 1,
      dia: '21',
      mes: 'MAY',
      titulo: 'Sons do Quintal',
      artistaGenero: 'Lia Maré • MPB / Folk',
      categoriaRitmo: 'MPB • Folk',
      localBairro: 'Casa Aurora • Santa Tereza',
      cidadeEstado: 'Belo Horizonte, MG',
      dataHorario: 'Sábado, 19h',
      periodoFiltro: 'Este fim de semana',
      precoBadge: 'Entrada gratuita',
      imagem:
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 2,
      dia: '22',
      mes: 'MAY',
      titulo: 'Domingo em vinil',
      artistaGenero: 'Seleção coletiva • Soul / MPB',
      categoriaRitmo: 'Soul • R&B',
      localBairro: 'Mercado Novo • Centro',
      cidadeEstado: 'Belo Horizonte, MG',
      dataHorario: 'Domingo, 16h',
      periodoFiltro: 'Este fim de semana',
      precoBadge: 'Entrada gratuita',
      imagem:
        'https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 3,
      dia: '28',
      mes: 'MAY',
      titulo: 'Indie de garagem',
      artistaGenero: 'Os Satélites • Indie / Rock',
      categoriaRitmo: 'Indie • Rock',
      localBairro: 'Galpão 54 • Floresta',
      cidadeEstado: 'Belo Horizonte, MG',
      dataHorario: 'Sábado, 21h',
      periodoFiltro: 'Próxima semana',
      precoBadge: 'Ingressos a partir de R$ 25',
      imagem:
        'https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=600&q=80',
    },
  ];

  eventosFiltrados: EventoItem[] = [];

  ngOnInit(): void {
    this.filtrarEventos();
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