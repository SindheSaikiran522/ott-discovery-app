import { useParams, Link } from "wouter";
import { useMovieDetails } from "@/hooks/use-movies";
import { useWatchlist, useAddToWatchlist, useRemoveFromWatchlist } from "@/hooks/use-watchlist";
import { Navbar } from "@/components/Navbar";
import { getImageUrl } from "@/lib/tmdb";
import { Play, Plus, Check, Star, Calendar, Clock, ArrowLeft } from "lucide-react";
import ReactPlayer from "react-player";
import { motion } from "framer-motion";

export default function Movie() {
  const { id } = useParams<{ id: string }>();
  const movieId = parseInt(id);
  const { data: movie, isLoading } = useMovieDetails(movieId);
  
  const { data: watchlist } = useWatchlist();
  const addMutation = useAddToWatchlist();
  const removeMutation = useRemoveFromWatchlist();

  if (isLoading) {
    return <div className="min-h-screen bg-background animate-pulse" />;
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background pt-24 text-center">
        <Navbar />
        <h1 className="text-3xl text-foreground font-display">Movie not found</h1>
        <Link href="/" className="text-primary mt-4 inline-block hover:underline">Go Home</Link>
      </div>
    );
  }

  const isInWatchlist = watchlist?.some((item) => item.movieId === movieId);
  const trailer = movie.videos?.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');

  const toggleWatchlist = () => {
    if (isInWatchlist) {
      removeMutation.mutate(movieId);
    } else {
      addMutation.mutate({
        movieId: movie.id,
        title: movie.title,
        posterPath: movie.poster_path,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      {/* Hero Backdrop */}
      <div className="relative w-full h-[50vh] sm:h-[70vh]">
        <div className="absolute inset-0">
          <img
            src={getImageUrl(movie.backdrop_path, 'original')}
            alt={movie.title}
            className="w-full h-full object-cover object-top opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        </div>

        <Link href="/" className="absolute top-24 left-4 sm:left-12 z-20 flex items-center gap-2 text-white/70 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </Link>
      </div>

      <main className="relative z-10 max-w-[1920px] mx-auto px-4 sm:px-12 -mt-32 sm:-mt-64 flex flex-col md:flex-row gap-8 lg:gap-12">
        {/* Left Column: Poster */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-none hidden sm:block w-64 lg:w-80 rounded-xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10"
        >
          <img src={getImageUrl(movie.poster_path)} alt={movie.title} className="w-full h-auto" />
        </motion.div>

        {/* Right Column: Details */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="flex-1 text-white"
        >
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl mb-4 tracking-tight">
            {movie.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm sm:text-base font-medium text-gray-300 mb-8">
            <div className="flex items-center gap-1.5 text-yellow-500">
              <Star className="w-5 h-5 fill-yellow-500" />
              <span>{movie.vote_average.toFixed(1)} Rating</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-5 h-5 opacity-70" />
              <span>{new Date(movie.release_date).getFullYear()}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-5 h-5 opacity-70" />
              <span>{movie.runtime} min</span>
            </div>
            {movie.genres?.slice(0,3).map(g => (
              <span key={g.id} className="px-3 py-1 bg-white/10 rounded-full text-xs uppercase tracking-wider">{g.name}</span>
            ))}
          </div>

          <p className="text-base sm:text-lg text-gray-300 mb-8 leading-relaxed max-w-3xl">
            {movie.overview}
          </p>

          <div className="flex items-center gap-4 mb-16">
            {trailer && (
              <a href="#trailer" className="flex items-center gap-2 px-8 py-3.5 bg-white text-black rounded-lg font-bold hover:bg-white/90 hover:scale-105 transition-all">
                <Play className="w-5 h-5 fill-black" />
                Play Trailer
              </a>
            )}
            <button 
              onClick={toggleWatchlist}
              disabled={addMutation.isPending || removeMutation.isPending}
              className="flex items-center gap-2 px-8 py-3.5 bg-secondary/80 backdrop-blur-md text-white border border-white/20 rounded-lg font-bold hover:bg-secondary hover:scale-105 transition-all"
            >
              {isInWatchlist ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {isInWatchlist ? "In My List" : "Add to List"}
            </button>
          </div>

          {/* Cast */}
          {movie.credits?.cast && movie.credits.cast.length > 0 && (
            <div className="mb-16">
              <h2 className="font-display text-2xl font-bold mb-6">Top Cast</h2>
              <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-4">
                {movie.credits.cast.slice(0, 10).map((actor) => (
                  <div key={actor.id} className="flex-none w-24 sm:w-32 text-center group">
                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden mb-3 border-2 border-transparent group-hover:border-primary transition-colors">
                      <img 
                        src={getImageUrl(actor.profile_path)} 
                        alt={actor.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="font-semibold text-sm line-clamp-1">{actor.name}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-1">{actor.character}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trailer Embed */}
          {trailer && (
            <div id="trailer" className="mt-12 mb-20 scroll-mt-24">
              <h2 className="font-display text-2xl font-bold mb-6">Official Trailer</h2>
              <div className="w-full aspect-video rounded-xl overflow-hidden shadow-2xl border border-white/10 bg-black">
                <ReactPlayer
                  url={`https://www.youtube.com/watch?v=${trailer.key}`}
                  width="100%"
                  height="100%"
                  controls
                  playing={false}
                  light={true} // Shows thumbnail until clicked
                />
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
