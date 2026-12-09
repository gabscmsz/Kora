import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';
import { ArtistaService } from '../../../services/artista';
import { Artista as ArtistaModel } from '../../../models/artista.model';

export interface Artista {
  id: string | number;
  nome: string;
  cidade: string;
  estado: string;
  generoTag: string;
  categoriaRitmo: string;
  bio: string;
  imagem: string;
  destaque?: boolean;
}

@Component({
  selector: 'app-artistas',
  standalone: true,
  imports: [FormsModule, RouterLink, Header, Sidebar],
  templateUrl: './artistas.html',
  styleUrl: './artistas.css',
})
export class Artistas implements OnInit {
  private artistaService = inject(ArtistaService);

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
    'Rock',
  ];

  outrosRitmos = [
    { titulo: 'MPB & Brasilidades', filtro: 'MPB & Brasilidades' },
    { titulo: 'Indie & Alternativo', filtro: 'Indie & Alternativo' },
    { titulo: 'Soul & R&B', filtro: 'Soul & R&B' },
  ];

  artistas: Artista[] = [];

  artistasFiltrados: Artista[] = [];
  mensagem = '';

  ngOnInit(): void {
    this.artistaService.getArtistas().subscribe({
      next: (artistas) => {
        const artistasComId = artistas.filter(
          (artista): artista is ArtistaModel & { id: string | number } => artista.id !== undefined
        );
        this.artistas = artistasComId.map((artista) => this.mapearArtista(artista));
        this.cidades = [
          'Todas as cidades',
          ...new Set(this.artistas.map((artista) => `${artista.cidade} (${artista.estado})`))
        ];
        this.generos = [
          'Todos os gêneros',
          ...new Set(this.artistas.map((artista) => artista.categoriaRitmo))
        ];
        if (!this.cidades.includes(this.cidadeSelecionada)) {
          this.cidadeSelecionada = 'Todas as cidades';
        }
        this.filtrarArtistas();
      },
      error: () => {
        this.mensagem = 'Não foi possível carregar os artistas.';
      }
    });
  }

  private mapearArtista(artista: ArtistaModel & { id: string | number }): Artista {
    const categoriaRitmo = this.categorizarGeneros(artista.genres);

    return {
      id: artista.id,
      nome: artista.stage_name,
      cidade: artista.city,
      estado: artista.state,
      generoTag: artista.genres.join(' • '),
      categoriaRitmo,
      bio: artista.bio,
      imagem:
        artista.photo ||
        'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=600&q=80',
      destaque: artista.likes > 0
    };
  }

  private categorizarGeneros(generos: string[]): string {
    if (generos.includes('MPB')) return 'MPB & Brasilidades';
    if (generos.some((genero) => ['Indie', 'Alternativo'].includes(genero))) {
      return 'Indie & Alternativo';
    }
    if (generos.some((genero) => ['Soul', 'R&B'].includes(genero))) return 'Soul & R&B';
    return generos[0] || 'Outros';
  }

  atualizarBusca(termo: string): void {
    this.termoBusca = termo;
    this.filtrarArtistas();
  }

  filtrarArtistas(): void {
    this.artistasFiltrados = this.artistas.filter((artista) => {
      const localFormatado = `${artista.cidade} (${artista.estado})`;
      const matchCidade =
        this.cidadeSelecionada === 'Todas as cidades' ||
        localFormatado === this.cidadeSelecionada;

      const matchGenero =
        this.generoSelecionado === 'Todos os gêneros' ||
        artista.categoriaRitmo === this.generoSelecionado;

      const matchBusca =
        !this.termoBusca.trim() ||
        artista.nome.toLowerCase().includes(this.termoBusca.trim().toLowerCase()) ||
        artista.generoTag.toLowerCase().includes(this.termoBusca.trim().toLowerCase()) ||
        artista.bio.toLowerCase().includes(this.termoBusca.trim().toLowerCase());

      return matchCidade && matchGenero && matchBusca;
    });
  }

  selecionarRitmo(ritmo: string): void {
    this.generoSelecionado = ritmo;
    this.filtrarArtistas();
  }

  limparFiltros(): void {
    this.termoBusca = '';
    this.cidadeSelecionada = 'Belo Horizonte (MG)';
    this.generoSelecionado = 'Todos os gêneros';
    this.filtrarArtistas();
  }
}