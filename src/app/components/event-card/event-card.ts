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

  const caminho = cover
    .replace(/\\/g, '/')
    .replace(/^\.\/+public\//, '/')
    .replace(/^public\//, '/');

  return /^https?:\/\//.test(caminho) || caminho.startsWith('/')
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
    date.toLocaleDateString('pt-BR', { month: 'short' }).replace(/\.$/, '').toUpperCase(),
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
  const horario = /^(\d{1,2}):(\d{2})$/.exec(time);
  const horarioFormatado = horario
    ? Number(horario[2]) === 0
      ? `${Number(horario[1])}h`
      : `${Number(horario[1])}h${horario[2]}`
    : time;

  return [diaFormatado, horarioFormatado].filter(Boolean).join(', ');
}

function criarDataLocal(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) {
    return null;
  }

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}
