import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';

export interface Artista {
  id: number;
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

  artistas: Artista[] = [
    {
      id: 1,
      nome: 'Lia Maré',
      cidade: 'Belo Horizonte',
      estado: 'MG',
      generoTag: 'MPB • Folk',
      categoriaRitmo: 'MPB & Brasilidades',
      bio: 'Canções sobre o que fica. Voz, violão e poesia nas noites mineiras.',
      imagem:
        'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=600&q=80',
      destaque: true,
    },
    {
      id: 2,
      nome: 'Os Satélites',
      cidade: 'Belo Horizonte',
      estado: 'MG',
      generoTag: 'Indie • Rock',
      categoriaRitmo: 'Indie & Alternativo',
      bio: 'Um som que encontra você fora da órbita do comum.',
      imagem:
        'https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=600&q=80',
      destaque: false,
    },
    {
      id: 3,
      nome: 'Caio Luz',
      cidade: 'Belo Horizonte',
      estado: 'MG',
      generoTag: 'Soul • R&B',
      categoriaRitmo: 'Soul & R&B',
      bio: 'Grooves quentes, histórias reais e uma voz inesquecível.',
      imagem:
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
      destaque: true,
    },
  ];

  artistasFiltrados: Artista[] = [];

  ngOnInit(): void {
    this.filtrarArtistas();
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
        artista.nome.toLowerCase().includes(this.termoBusca.toLowerCase()) ||
        artista.generoTag.toLowerCase().includes(this.termoBusca.toLowerCase());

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