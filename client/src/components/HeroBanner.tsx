import { Link } from "wouter";
import { Play, Info } from "lucide-react";
import { getImageUrl, type TMDBMovie } from "@/lib/tmdb";
import { motion } from "framer-motion";

export function HeroBanner({ movie }: { movie?: TMDBMovie }) {
  if (!movie) {
    return <div className="w-full h-[60vh] sm:h-[85vh] bg-muted animate-pulse" />;
  }

  return (
    <div className="relative w-full h-[60vh] sm:h-[85vh] text-white">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={getImageUrl(movie.backdrop_path || movie.poster_path, 'original')}
          alt={movie.title}
          className="w-full h-full object-cover object-top"
          loading="eager"
        />
        {/* Gradient Overlays for depth and blending into the content below */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />
      </div>

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-center px-4 sm:px-12 lg:px-24">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-2xl"
        >
          <h1 className="font-display font-extrabold text-4xl sm:text-6xl md:text-7xl mb-4 text-shadow-lg tracking-tight leading-tight">
            {movie.title || movie.name}
          </h1>
          <p className="text-sm sm:text-lg text-gray-200 mb-8 line-clamp-3 md:line-clamp-4 text-shadow-md max-w-xl font-medium">
            {movie.overview}
          </p>
          
          <div className="flex items-center gap-4">
            <Link href={`/movie/${movie.id}`} className="flex items-center gap-2 px-6 sm:px-8 py-2 sm:py-3 bg-white text-black rounded-md font-bold hover:bg-white/80 transition-colors">
              <Play className="w-5 h-5 fill-black" />
              Play
            </Link>
            <Link href={`/movie/${movie.id}`} className="flex items-center gap-2 px-6 sm:px-8 py-2 sm:py-3 bg-gray-500/50 backdrop-blur-sm text-white rounded-md font-bold hover:bg-gray-500/70 transition-colors">
              <Info className="w-5 h-5" />
              More Info
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
