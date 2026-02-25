import { useState, useEffect } from "react";
import { useSearchMovies } from "@/hooks/use-movies";
import { Navbar } from "@/components/Navbar";
import { MovieCard } from "@/components/MovieCard";
import { Search as SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce"; // Will implement inline if not existing
import { motion } from "framer-motion";

// Inline debounce hook since we didn't explicitly request it
function useDebounceValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function Search() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounceValue(query, 500);
  const { data, isLoading } = useSearchMovies(debouncedQuery);

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for movies, TV shows..."
            className="w-full pl-14 pr-4 py-8 text-xl sm:text-2xl bg-secondary border-none rounded-xl text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/50"
            autoFocus
          />
        </div>

        {isLoading && debouncedQuery && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <div key={i} className="aspect-[2/3] bg-muted animate-pulse rounded-md" />
            ))}
          </div>
        )}

        {!isLoading && data?.results?.length === 0 && debouncedQuery && (
          <div className="text-center py-20">
            <h3 className="text-2xl font-medium text-muted-foreground">No results found for "{query}"</h3>
            <p className="mt-2 text-muted-foreground/60">Try searching for something else.</p>
          </div>
        )}

        {!isLoading && data?.results && data.results.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6"
          >
            {data.results.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
