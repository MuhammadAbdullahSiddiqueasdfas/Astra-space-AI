import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Heart, Menu, Moon, Sun, X } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";

export default function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const { theme, toggleTheme, switchable } = useTheme();
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const { data: wishlistCount = 0 } = trpc.wishlist.getCount.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path: string) => location === path;

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Catalog", href: "/catalog" },
    { label: "Recommend", href: "/recommend" },
    { label: "Compare", href: "/compare" },
  ];

  return (
    <nav
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? "bg-background/80 backdrop-blur-md border-b border-border"
          : "bg-background border-b border-border/50"
      }`}
    >
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2 hover-lift">
          <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">A</span>
          </div>
          <span className="font-bold text-lg hidden sm:inline">AstraSpec AI</span>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors duration-200 ${
                isActive(link.href)
                  ? "text-accent"
                  : "text-foreground/70 hover:text-foreground"
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Dark Mode Toggle */}
          {switchable && toggleTheme && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="transition-colors duration-300"
              title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
            >
              {theme === "light" ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </Button>
          )}

          {/* Wishlist */}
          {isAuthenticated && (
            <a href="/wishlist" className="relative hover-lift">
              <Button
                variant="ghost"
                size="icon"
                className="relative"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                )}
              </Button>
            </a>
          )}

          {/* Sign In / User Menu */}
          {isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-sm text-foreground/70">{user?.name}</span>
              {user?.role === "admin" && (
                <a href="/admin">
                  <Button variant="outline" size="sm">
                    Admin
                  </Button>
                </a>
              )}
            </div>
          ) : (
            <a href={getLoginUrl()}>
              <Button variant="default" size="sm">
                Sign In
              </Button>
            </a>
          )}

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-border bg-background animate-slide-down">
          <div className="container py-4 space-y-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`block py-2 text-sm font-medium transition-colors duration-200 ${
                  isActive(link.href)
                    ? "text-accent"
                    : "text-foreground/70 hover:text-foreground"
                }`}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
              </a>
            ))}
            {isAuthenticated && user?.role === "admin" && (
              <a
                href="/admin"
                className="block py-2 text-sm font-medium text-foreground/70 hover:text-foreground"
                onClick={() => setIsOpen(false)}
              >
                Admin Dashboard
              </a>
            )}
            {!isAuthenticated && (
              <a href={getLoginUrl()} onClick={() => setIsOpen(false)}>
                <Button variant="default" className="w-full">
                  Sign In
                </Button>
              </a>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
