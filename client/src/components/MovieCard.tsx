import { Link } from "wouter";
import { Play, Plus, Check, Info } from "lucide-react";
import { getImageUrl, type TMDBMovie } from "@/lib/tmdb";
import { useWatchlist, useAddToWatchlist, useRemoveFromWatchlist } from "@/hooks/use-auth"; // wait, imports are from use-watchlist.ts
import { useWatchlist as useWatchlistHook, useAddToWatchlist as useAdd, useRemoveFromWatchlist as useRemove } from "@/hooks/use-watchlist";
import { motion } from "framer-motion";

export function MovieCard({ movie, isPriority = false }: { movie: TMDBMovie, isPriority?: boolean }) {
  const { data: watchlist } = useWatchlistHook();
  const addMutation = useAdd();
  const removeMutation = useRemove();

  const isInWatchlist = watchlist?.some((item) => item.movieId === movie.id);

  const toggleWatchlist = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent Link navigation
    e.stopPropagation();
    
    if (isInWatchlist) {
      removeMutation.mutate(movie.id);
    } else {
      addMutation.mutate({
        movieId: movie.id,
        title: movie.title || movie.name || "Unknown", // Handle TV shows edge case
        posterPath: movie.poster_path,
      });
    }
  };

  return (
    <motion.div 
      whileHover={{ scale: 1.05, zIndex: 10 }}
      transition={{ duration: 0.2 }}
      className="group relative flex-none w-[140px] sm:w-[180px] md:w-[220px] aspect-[2/3] rounded-md overflow-hidden bg-muted"
    >
      <Link href={`/movie/${movie.id}`} className="block w-full h-full cursor-pointer">
        <img
          src={getImageUrl(movie.poster_path, 'w500')}
          alt={movie.title}
          loading={isPriority ? "eager" : "lazy"}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 sm:p-4">
          <h3 className="font-display font-bold text-white text-sm sm:text-base line-clamp-2 leading-tight mb-3">
            {movie.title || movie.name}
          </h3>
          
          <div className="flex items-center gap-2">
            <button className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white text-black flex items-center justify-center hover:bg-white/80 transition-colors">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-black ml-1" />
            </button>
            <button 
              onClick={toggleWatchlist}
              disabled={addMutation.isPending || removeMutation.isPending}
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-white/50 text-white flex items-center justify-center hover:border-white transition-colors"
            >
              {isInWatchlist ? <Check className="w-4 h-4 sm:w-5 sm:h-5" /> : <Plus className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
