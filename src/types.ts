export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt?: string;
}

export interface Movie {
  _id: string;
  title: string;
  description: string;
  posterUrl: string;
  videoUrl: string;
  genre: string;
  year: number;
  cast: string;
  duration: string;
  rating: number;
  createdAt?: string;
}

export interface Webseries {
  _id: string;
  title: string;
  description: string;
  posterUrl: string;
  genre: string;
  year: number;
  cast: string;
  rating: number;
  createdAt?: string;
}

export interface Episode {
  _id: string;
  webseriesId: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  createdAt?: string;
}
