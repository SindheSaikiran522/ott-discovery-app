import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Search, Bell, User, LogOut, Clapperboard } from "lucide-react";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [location] = useLocation();
  const { data: user } = useAuth();
  const logout = useLogout();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-colors duration-300 ${isScrolled ? "bg-background/95 backdrop-blur-md shadow-lg shadow-black/20" : "bg-gradient-to-b from-black/80 to-transparent"}`}>
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
              <Clapperboard className="w-8 h-8 fill-primary" />
              <span className="font-display font-bold text-2xl tracking-tighter hidden sm:block">STREAMFLIX</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
              <Link href="/" className={`hover:text-foreground transition-colors ${location === '/' ? 'text-foreground font-semibold' : ''}`}>Home</Link>
              {user && (
                <Link href="/watchlist" className={`hover:text-foreground transition-colors ${location === '/watchlist' ? 'text-foreground font-semibold' : ''}`}>My List</Link>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/search" className="text-foreground hover:text-primary transition-colors">
              <Search className="w-5 h-5" />
            </Link>
            
            {user ? (
              <div className="flex items-center gap-4">
                <Bell className="w-5 h-5 text-foreground hidden sm:block" />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="outline-none">
                      <Avatar className="w-8 h-8 border border-border hover:border-primary transition-colors">
                        <AvatarFallback className="bg-primary text-primary-foreground font-bold">
                          {user.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 bg-card border-border">
                    <DropdownMenuLabel>Hi, {user.username}</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-border" />
                    <DropdownMenuItem className="cursor-pointer" onClick={() => logout.mutate()}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <Button asChild variant="default" size="sm" className="bg-primary hover:bg-primary/90 text-white font-semibold rounded-md px-6">
                <Link href="/auth">Sign In</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
