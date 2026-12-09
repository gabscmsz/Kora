import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Header } from '../../../components/header/header';
import { Sidebar } from '../../../components/sidebar/sidebar';

export interface DetalheEvento {
  id: number;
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

  evento: DetalheEvento = {
    id: 1,
    titulo: 'Sons do Quintal',
    artistaGenero: 'Lia Maré • MPB / Folk',
    descricao:
      'Um encontro intimista de voz e violão. Canções autorais de Lia Maré e boas conversas no quintal da Casa Aurora.',
    quando: '21 de novembro de 2026 • sábado, 19h',
    ondeTitulo: 'Casa Aurora',
    ondeEndereco: 'Rua Harmonia, 120 • Santa Tereza',
    ondeCidade: 'Belo Horizonte, MG',
    ingressoTitulo: 'Entrada gratuita',
    ingressoDescricao: 'É só chegar e viver a cena daqui.',
    imagem:
      'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=1000&q=80',
  };

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.evento.id = Number(idParam) || 1;
    }
  }

  excluirEvento(): void {
    const confirmar = confirm(`Desejas mesmo excluir o evento "${this.evento.titulo}"?`);
    if (confirmar) {
      this.router.navigate(['/eventos']);
    }
  }
}