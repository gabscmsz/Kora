import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Artista } from '../../models/artista.model';
import { Evento } from '../../models/evento.model';

export interface EventoCardItem {
  id: string | number;
  imagem: string;
  dia: string;
  mes: string;
  titulo: string;
  artistaGenero: string;
  localBairro: string;
  dataHorario: string;
  precoBadge: string;
}

export type EventoComId = Evento & { id: string | number };

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-event-card',
  styleUrl: './event-card.css',
  templateUrl: './event-card.html',
})
export class EventCard {
  @Input({ required: true }) evento!: EventoCardItem;
}

export function criarEventoCardItem(evento: EventoComId, artistas: Artista[]): EventoCardItem {
  const artistasDoEvento = (evento.artist_ids ?? [])
    .map(id => artistas.find(artista => String(artista.id) === String(id)))
    .filter((artista): artista is Artista => artista !== undefined)
    .map(artista => artista.stage_name);
  const generos = evento.genres ?? [];
  const [dia, mes] = formatarDiaMes(evento.date);
  const artistasGeneros = [
    artistasDoEvento.join(', '),
    generos.join(' / '),
  ].filter(Boolean).join(' • ');
  const local = [evento.venue, [evento.city, evento.state].filter(Boolean).join(', ')]
    .filter(Boolean)
    .join(' • ');
  const preco = evento.price <= 0
    ? 'Entrada gratuita'
    : `Ingressos a partir de ${new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(evento.price)}`;

  return {
    id: evento.id,
    imagem: formatarCapa(evento.cover),
    dia,
    mes,
    titulo: evento.name,
    artistaGenero: artistasGeneros || 'Cena independente',
    localBairro: local,
    dataHorario: formatarDataHorario(evento.date, evento.time),
    precoBadge: preco,
  };
}

function formatarCapa(cover: string): string {
  if (!cover) {
    return '/assets/img/user3-128x128.jpg';
  }

  let caminho = cover.split('\\').join('/');
  if (caminho.startsWith('./')) {
    let caminhoPublico = caminho.slice(2);
    while (caminhoPublico.startsWith('/')) {
      caminhoPublico = caminhoPublico.slice(1);
    }
    if (caminhoPublico.startsWith('public/')) {
      caminho = `/${caminhoPublico.slice(7)}`;
    }
  } else if (caminho.startsWith('public/')) {
    caminho = `/${caminho.slice(7)}`;
  }

  return caminho.startsWith('http://') || caminho.startsWith('https://') || caminho.startsWith('/')
    ? caminho
    : `/${caminho}`;
}

function formatarDiaMes(value: string): [string, string] {
  const date = criarDataLocal(value);
  if (!date) {
    return ['--', ''];
  }

  return [
    String(date.getDate()).padStart(2, '0'),
    date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase(),
  ];
}

function formatarDataHorario(dateValue: string, time: string): string {
  const date = criarDataLocal(dateValue);
  const diaSemana = date
    ? date.toLocaleDateString('pt-BR', { weekday: 'long' })
    : dateValue;
  const diaFormatado = diaSemana
    ? `${diaSemana.charAt(0).toUpperCase()}${diaSemana.slice(1)}`
    : '';
  const partesHorario = time.split(':');
  const hora = Number(partesHorario[0]);
  const minuto = Number(partesHorario[1]);
  const horaValida = (partesHorario[0].length === 1 || partesHorario[0].length === 2)
    && partesHorario[0].split('').every(caractere => caractere >= '0' && caractere <= '9');
  const minutoValido = partesHorario[1]?.length === 2
    && partesHorario[1].split('').every(caractere => caractere >= '0' && caractere <= '9');
  const horarioValido = partesHorario.length === 2
    && horaValida
    && minutoValido;
  const horarioFormatado = horarioValido
    ? minuto === 0
      ? `${hora}h`
      : `${hora}h${String(minuto).padStart(2, '0')}`
    : time;

  return [diaFormatado, horarioFormatado].filter(Boolean).join(', ');
}

function criarDataLocal(value: string): Date | null {
  const partesData = value.slice(0, 10).split('-');
  if (
    partesData.length !== 3 ||
    partesData[0].length !== 4 ||
    partesData[1].length !== 2 ||
    partesData[2].length !== 2 ||
    !partesData.every(parte => parte.split('').every(caractere => caractere >= '0' && caractere <= '9'))
  ) {
    return null;
  }

  const ano = Number(partesData[0]);
  const mes = Number(partesData[1]);
  const dia = Number(partesData[2]);
  const date = new Date(ano, mes - 1, dia);

  return Number.isNaN(date.getTime()) ? null : date;
}
