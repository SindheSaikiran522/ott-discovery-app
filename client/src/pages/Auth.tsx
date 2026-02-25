import { useState } from "react";
import { useLogin, useRegister } from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { Clapperboard } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const login = useLogin();
  const register = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      login.mutate({ username, password });
    } else {
      register.mutate({ username, password });
    }
  };

  const isPending = login.isPending || register.isPending;

  return (
    <div className="min-h-screen relative flex flex-col bg-background">
      {/* Cinematic Background - stock photo of theater/movie vibe */}
      <div className="absolute inset-0 z-0">
        {/* auth page background cinematic */}
        <img 
          src="https://images.unsplash.com/photo-1595769816263-9b910be24d5f?q=80&w=1920&auto=format&fit=crop" 
          alt="Cinema Background" 
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-black" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-6">
        <Link href="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity w-fit">
          <Clapperboard className="w-10 h-10 fill-primary" />
          <span className="font-display font-bold text-3xl tracking-tighter">STREAMFLIX</span>
        </Link>
      </header>

      {/* Form Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md glass-panel p-10 rounded-2xl shadow-2xl"
        >
          <h1 className="font-display font-bold text-3xl text-white mb-8">
            {isLogin ? "Sign In" : "Sign Up"}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Input 
                type="text" 
                placeholder="Username" 
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-14 bg-secondary/80 border-gray-600 text-white placeholder:text-gray-400 focus-visible:ring-primary text-lg"
              />
            </div>
            <div>
              <Input 
                type="password" 
                placeholder="Password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-14 bg-secondary/80 border-gray-600 text-white placeholder:text-gray-400 focus-visible:ring-primary text-lg"
              />
            </div>

            <button
              type="submit"
              disabled={isPending || !username || !password}
              className="w-full h-14 rounded-md font-semibold text-lg bg-primary text-white hover:bg-primary/90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "Please wait..." : isLogin ? "Sign In" : "Sign Up"}
            </button>
          </form>

          <div className="mt-8 text-gray-400">
            {isLogin ? "New to Streamflix? " : "Already have an account? "}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-white hover:underline font-medium"
            >
              {isLogin ? "Sign up now" : "Sign in"}
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
