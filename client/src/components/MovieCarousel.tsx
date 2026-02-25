import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MovieCard } from "./MovieCard";
import type { TMDBMovie } from "@/lib/tmdb";

interface MovieCarouselProps {
  title: string;
  movies: TMDBMovie[];
  isLoading?: boolean;
}

export function MovieCarousel({ title, movies, isLoading }: MovieCarouselProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth + 100 : scrollLeft + clientWidth - 100;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <div className="py-6 sm:py-8">
        <div className="px-4 sm:px-12 mb-4">
          <div className="w-48 h-6 bg-muted animate-pulse rounded" />
        </div>
        <div className="flex gap-4 px-4 sm:px-12 overflow-hidden">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex-none w-[140px] sm:w-[180px] md:w-[220px] aspect-[2/3] bg-muted animate-pulse rounded-md" />
          ))}
        </div>
      </div>
    );
  }

  if (!movies || movies.length === 0) return null;

  return (
    <div className="py-4 sm:py-8 relative group">
      <h2 className="px-4 sm:px-12 font-display font-bold text-xl sm:text-2xl text-foreground mb-4 sm:mb-6 tracking-wide">
        {title}
      </h2>
      
      <div className="relative">
        {/* Left Control */}
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 w-12 z-20 bg-black/50 opacity-0 group-hover:opacity-100 hover:bg-black/80 transition-all duration-300 hidden sm:flex items-center justify-center"
        >
          <ChevronLeft className="w-8 h-8 text-white" />
        </button>

        {/* Scroll Container */}
        <div 
          ref={rowRef}
          className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory hide-scrollbar px-4 sm:px-12 pb-4 pt-2"
        >
          {movies.map((movie) => (
            <div key={movie.id} className="snap-start shrink-0">
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>

        {/* Right Control */}
        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 w-12 z-20 bg-black/50 opacity-0 group-hover:opacity-100 hover:bg-black/80 transition-all duration-300 hidden sm:flex items-center justify-center"
        >
          <ChevronRight className="w-8 h-8 text-white" />
        </button>
      </div>
    </div>
  );
}
