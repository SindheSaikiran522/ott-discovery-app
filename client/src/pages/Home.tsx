import { useTrendingMovies, usePopularMovies } from "@/hooks/use-movies";
import { HeroBanner } from "@/components/HeroBanner";
import { MovieCarousel } from "@/components/MovieCarousel";
import { Navbar } from "@/components/Navbar";
import { motion } from "framer-motion";

export default function Home() {
  const { data: trending, isLoading: trendingLoading } = useTrendingMovies();
  const { data: popular, isLoading: popularLoading } = usePopularMovies();

  const heroMovie = trending?.results?.[0];

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="min-h-screen bg-background pb-20"
    >
      <Navbar />
      
      <main>
        <HeroBanner movie={heroMovie} />
        
        <div className="-mt-20 sm:-mt-32 relative z-10 space-y-4 sm:space-y-8">
          <MovieCarousel 
            title="Trending Now" 
            movies={trending?.results?.slice(1) || []} 
            isLoading={trendingLoading} 
          />
          <MovieCarousel 
            title="Popular on Streamflix" 
            movies={popular?.results || []} 
            isLoading={popularLoading} 
          />
        </div>
      </main>
    </motion.div>
  );
}
