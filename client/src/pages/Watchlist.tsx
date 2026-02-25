import { useWatchlist } from "@/hooks/use-watchlist";
import { Navbar } from "@/components/Navbar";
import { MovieCard } from "@/components/MovieCard";
import { BookmarkIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

export default function Watchlist() {
  const { data: user, isLoading: authLoading } = useAuth();
  const { data: watchlist, isLoading } = useWatchlist();
  const [, setLocation] = useLocation();

  if (!authLoading && !user) {
    setLocation("/auth");
    return null;
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-8 flex items-center gap-3">
          <BookmarkIcon className="w-8 h-8 text-primary" />
          My List
        </h1>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="aspect-[2/3] bg-muted animate-pulse rounded-md" />
            ))}
          </div>
        ) : !watchlist || watchlist.length === 0 ? (
          <div className="text-center py-32 border-2 border-dashed border-border rounded-2xl bg-secondary/50">
            <BookmarkIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">Your list is empty</h2>
            <p className="text-muted-foreground">Movies and TV shows you save will appear here.</p>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6"
          >
            {watchlist.map((item) => (
              <MovieCard 
                key={item.movieId} 
                movie={{
                  id: item.movieId,
                  title: item.title,
                  poster_path: item.posterPath,
                  overview: "",
                  backdrop_path: null,
                  release_date: "",
                  vote_average: 0
                } as any} 
              />
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
