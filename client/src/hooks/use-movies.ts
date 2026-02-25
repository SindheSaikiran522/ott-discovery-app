import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { TMDBMovie, TMDBMovieDetails } from "../lib/tmdb";

interface TMDBResponse {
  results: TMDBMovie[];
}

export function useTrendingMovies() {
  return useQuery<TMDBResponse>({
    queryKey: [api.movies.trending.path],
    queryFn: async () => {
      const res = await fetch(api.movies.trending.path);
      if (!res.ok) throw new Error("Failed to fetch trending");
      return res.json();
    },
  });
}

export function usePopularMovies() {
  return useQuery<TMDBResponse>({
    queryKey: [api.movies.popular.path],
    queryFn: async () => {
      const res = await fetch(api.movies.popular.path);
      if (!res.ok) throw new Error("Failed to fetch popular");
      return res.json();
    },
  });
}

export function useSearchMovies(query: string) {
  return useQuery<TMDBResponse>({
    queryKey: [api.movies.search.path, query],
    queryFn: async () => {
      if (!query) return { results: [] };
      const url = `${api.movies.search.path}?q=${encodeURIComponent(query)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: query.length > 0,
  });
}

export function useMovieDetails(id: number) {
  return useQuery<TMDBMovieDetails>({
    queryKey: [api.movies.details.path, id],
    queryFn: async () => {
      const url = buildUrl(api.movies.details.path, { id });
      const res = await fetch(url);
      if (res.status === 404) throw new Error("Movie not found");
      if (!res.ok) throw new Error("Failed to fetch movie details");
      return res.json();
    },
    enabled: !!id,
  });
}
