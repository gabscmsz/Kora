export interface Publicacao {
  id?: string | number;
  artist_id: string | number;
  text: string;
  image: string[];
  date: string;
  time: string;
  likes: number;
  liked_by?: string[];
}
