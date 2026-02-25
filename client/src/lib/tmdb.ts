/**
 * Helper to construct TMDB image URLs
 */
export function getImageUrl(path: string | null | undefined, size: 'w500' | 'original' = 'w500') {
  if (!path) return "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=500&auto=format&fit=crop"; // fallback cinematic stock image
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genre_ids?: number[];
}

export interface TMDBMovieDetails extends TMDBMovie {
  runtime: number;
  genres: { id: number; name: string }[];
  videos?: {
    results: {
      key: string;
      site: string;
      type: string;
    }[];
  };
  credits?: {
    cast: {
      id: number;
      name: string;
      character: string;
      profile_path: string | null;
    }[];
  };
}
