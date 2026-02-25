import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type WatchlistItem } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useWatchlist() {
  return useQuery<WatchlistItem[]>({
    queryKey: [api.watchlist.list.path],
    queryFn: async () => {
      const res = await fetch(api.watchlist.list.path);
      if (res.status === 401) return []; // Not logged in
      if (!res.ok) throw new Error("Failed to fetch watchlist");
      return res.json();
    },
  });
}

export function useAddToWatchlist() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { movieId: number; title: string; posterPath?: string | null }) => {
      const res = await fetch(api.watchlist.add.path, {
        method: api.watchlist.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.status === 401) throw new Error("UNAUTHORIZED");
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to add to watchlist");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.watchlist.list.path] });
      toast({ title: "Added to Watchlist", description: "Movie saved successfully." });
    },
    onError: (error) => {
      if (error.message === "UNAUTHORIZED") {
        toast({ variant: "destructive", title: "Login Required", description: "Please login to save movies." });
      } else {
        toast({ variant: "destructive", title: "Error", description: error.message });
      }
    }
  });
}

export function useRemoveFromWatchlist() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (movieId: number) => {
      const url = buildUrl(api.watchlist.remove.path, { movieId });
      const res = await fetch(url, { method: api.watchlist.remove.method });
      if (res.status === 401) throw new Error("UNAUTHORIZED");
      if (!res.ok) throw new Error("Failed to remove from watchlist");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.watchlist.list.path] });
      toast({ title: "Removed from Watchlist" });
    },
    onError: (error) => {
      toast({ variant: "destructive", title: "Error", description: error.message });
    }
  });
}
