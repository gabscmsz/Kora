import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Header } from '../../components/header/header';
import { Sidebar } from '../../components/sidebar/sidebar';
import { PostCard } from '../../components/post-card/post-card';

export interface ArtistaHome {
  id: number;
  nome: string;
  cidadeEstado: string;
  generoTag: string;
  categoriaRitmo: string;
  imagem: string;
}

export interface EventoProximo {
  id: number;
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

  artistasDestaque: ArtistaHome[] = [
    {
      id: 1,
      nome: 'Lia Maré',
      cidadeEstado: 'Belo Horizonte (MG)',
      generoTag: 'MPB • Folk',
      categoriaRitmo: 'MPB & Brasilidades',
      imagem:
        'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 3,
      nome: 'Caio Luz',
      cidadeEstado: 'Belo Horizonte (MG)',
      generoTag: 'Soul • R&B',
      categoriaRitmo: 'Soul & R&B',
      imagem:
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    },
  ];

  artistasExibidos: ArtistaHome[] = [];

  proximosRoles: EventoProximo[] = [
    {
      id: 1,
      dia: '19',
      mes: 'ABR',
      titulo: 'Noite na Savassi',
      localCidade: 'Savassi • BH',
    },
    {
      id: 2,
      dia: '24',
      mes: 'ABR',
      titulo: 'Encontro no Galpão',
      localCidade: 'Santa Tereza • BH',
    },
    {
      id: 3,
      dia: '29',
      mes: 'ABR',
      titulo: 'Acústico na Praça',
      localCidade: 'Centro • BH',
    },
  ];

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
    this.aplicarFiltros();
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