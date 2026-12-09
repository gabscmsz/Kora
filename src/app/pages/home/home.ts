import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Header } from '../../components/header/header';
import { Sidebar } from '../../components/sidebar/sidebar';
import { PostCard } from '../../components/post-card/post-card';
import { ArtistaService } from '../../services/artista';
import { EventoService } from '../../services/evento';
import { Artista } from '../../models/artista.model';
import { Evento } from '../../models/evento.model';

export interface ArtistaHome {
  id: string | number;
  nome: string;
  cidadeEstado: string;
  generoTag: string;
  categoriaRitmo: string;
  imagem: string;
}

export interface EventoProximo {
  id: string | number;
  dia: string;
  mes: string;
  titulo: string;
  localCidade: string;
}

export interface PublicacaoComunidade {
  id: number;
  autor: string;
  autorHandle: string;
  tempoRelativo: string;
  avatar: string;
  texto: string;
  imagem: string;
  legendaImagem: string;
  curtidas: number;
  curtido: boolean;
  comentarios: number;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, RouterLink, Header, Sidebar, PostCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private artistaService = inject(ArtistaService);
  private eventoService = inject(EventoService);

  termoBusca: string = '';
  cidadeSelecionada: string = 'Belo Horizonte (MG)';
  generoSelecionado: string = 'Todos os gêneros';

  cidades: string[] = [
    'Todas as cidades',
    'Belo Horizonte (MG)',
    'Contagem (MG)',
    'Nova Lima (MG)',
  ];

  generos: string[] = [
    'Todos os gêneros',
    'MPB & Brasilidades',
    'Indie & Alternativo',
    'Soul & R&B',
  ];

  artistasDestaque: ArtistaHome[] = [];
  artistasExibidos: ArtistaHome[] = [];
  proximosRoles: EventoProximo[] = [];
  mensagemArtistas = '';
  mensagemEventos = '';

  publicacoes: PublicacaoComunidade[] = [
    {
      id: 1,
      autor: 'Lia Maré',
      autorHandle: '@liamare',
      tempoRelativo: 'há 2 horas',
      avatar:
        'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=120&q=80',
      texto:
        'Ensaio novo rolando na Savassi! Som acústico com arranjos inéditos para o show da semana que vem. Quem vem cantar junto?',
      imagem:
        'https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=900&q=80',
      legendaImagem: 'Aquecendo as cordas no estúdio • BH',
      curtidas: 128,
      curtido: false,
      comentarios: 14,
    },
  ];

  ngOnInit(): void {
    this.carregarArtistas();
    this.carregarEventos();
  }

  private carregarArtistas(): void {
    this.artistaService.getArtistas().subscribe({
      next: (artistas) => {
        this.artistasDestaque = artistas
          .filter((artista): artista is Artista & { id: string | number } => artista.id !== undefined)
          .map((artista) => this.mapearArtista(artista));
        this.aplicarFiltros();
      },
      error: () => {
        this.mensagemArtistas = 'Não foi possível carregar os artistas.';
      }
    });
  }

  private carregarEventos(): void {
    this.eventoService.getEventos().subscribe({
      next: (eventos) => {
        this.proximosRoles = eventos
          .filter((evento): evento is Evento & { id: string | number } => evento.id !== undefined)
          .slice()
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(0, 3)
          .map((evento) => this.mapearEvento(evento));
      },
      error: () => {
        this.mensagemEventos = 'Não foi possível carregar os eventos.';
      }
    });
  }

  private mapearArtista(artista: Artista & { id: string | number }): ArtistaHome {
    const categoriaRitmo = artista.genres.includes('MPB')
      ? 'MPB & Brasilidades'
      : artista.genres.some((genero) => ['Indie', 'Alternativo'].includes(genero))
        ? 'Indie & Alternativo'
        : artista.genres.some((genero) => ['Soul', 'R&B'].includes(genero))
          ? 'Soul & R&B'
          : artista.genres[0] || '';

    return {
      id: artista.id,
      nome: artista.stage_name,
      cidadeEstado: `${artista.city} (${artista.state})`,
      generoTag: artista.genres.join(' • '),
      categoriaRitmo,
      imagem:
        artista.photo ||
        'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=600&q=80'
    };
  }

  private mapearEvento(evento: Evento & { id: string | number }): EventoProximo {
    const data = new Date(`${evento.date}T00:00:00`);

    return {
      id: evento.id,
      dia: data.toLocaleDateString('pt-BR', { day: '2-digit' }),
      mes: data.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase(),
      titulo: evento.name,
      localCidade: `${evento.venue} • ${evento.city}`
    };
  }

  atualizarBusca(termo: string): void {
    this.termoBusca = termo;
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    this.artistasExibidos = this.artistasDestaque.filter((artista) => {
      const matchCidade =
        this.cidadeSelecionada === 'Todas as cidades' ||
        artista.cidadeEstado === this.cidadeSelecionada;

      const matchGenero =
        this.generoSelecionado === 'Todos os gêneros' ||
        artista.categoriaRitmo === this.generoSelecionado;

      const busca = this.termoBusca.trim().toLowerCase();
      const matchBusca =
        !busca ||
        artista.nome.toLowerCase().includes(busca) ||
        artista.generoTag.toLowerCase().includes(busca);

      return matchCidade && matchGenero && matchBusca;
    });
  }

  alternarCurtida(pub: PublicacaoComunidade): void {
    pub.curtido = !pub.curtido;
    pub.curtidas += pub.curtido ? 1 : -1;
  }
}