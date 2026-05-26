import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import {
  Zap,
  BarChart3,
  Thermometer,
  Battery,
  DollarSign,
  Heart,
  ArrowRight,
} from "lucide-react";

export default function Home() {
  const { data: stats } = trpc.laptops.getStats.useQuery();
  const { data: featured } = trpc.laptops.getFeatured.useQuery({ limit: 4 });

  const features = [
    {
      icon: Zap,
      title: "AI Recommendations",
      description: "Get personalized laptop suggestions based on your needs",
    },
    {
      icon: BarChart3,
      title: "Performance Metrics",
      description: "Detailed scoring for gaming, productivity, and AI workloads",
    },
    {
      icon: Thermometer,
      title: "Thermal Analysis",
      description: "Real-time thermal performance under different loads",
    },
    {
      icon: Battery,
      title: "Battery Prediction",
      description: "Estimated battery life for various use cases",
    },
    {
      icon: DollarSign,
      title: "Budget Optimization",
      description: "Find the best value laptops within your price range",
    },
    {
      icon: Heart,
      title: "Wishlist & Compare",
      description: "Save favorites and compare specs side-by-side",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="gradient-primary py-20 md:py-32 text-white">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Find Your Perfect Laptop
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90">
              AI-powered recommendations tailored to your workflow, budget, and performance needs
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/recommend">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-white text-accent hover:bg-white/90"
                >
                  Get Recommendations
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </a>
              <a href="/catalog">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto border-white text-white hover:bg-white/10"
                >
                  Browse Catalog
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* Decorative blobs */}
        <div className="absolute top-10 left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
      </section>

      {/* Stats Bar */}
      {stats && (
        <section className="py-12 md:py-16 bg-card border-b border-border">
          <div className="container">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-accent mb-2">
                  {stats.totalLaptops}
                </div>
                <p className="text-foreground/70">Laptops</p>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-accent mb-2">
                  {stats.brands.length}
                </div>
                <p className="text-foreground/70">Brands</p>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-accent mb-2">
                  {stats.categories.length}
                </div>
                <p className="text-foreground/70">Categories</p>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-accent mb-2">
                  ${Math.round(stats.avgPrice)}
                </div>
                <p className="text-foreground/70">Avg Price</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="section-title mb-4">Why Choose AstraSpec AI?</h2>
            <p className="section-subtitle">
              Everything you need to make the perfect laptop choice
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={idx}
                  className="p-6 hover-lift border border-border hover:border-accent/50 transition-all duration-300"
                >
                  <div className="w-12 h-12 gradient-primary rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-foreground/70">{feature.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Laptops */}
      {featured && featured.length > 0 && (
        <section className="py-20 md:py-28 bg-card border-y border-border">
          <div className="container">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="section-title mb-2">Top Rated Laptops</h2>
                <p className="section-subtitle">
                  Highest-rated laptops across all categories
                </p>
              </div>
              <a href="/catalog">
                <Button variant="outline" className="hidden sm:flex">
                  View All
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((laptop: any) => (
                <a key={laptop.id} href={`/laptop/${laptop.id}`}>
                  <Card className="overflow-hidden hover-lift h-full">
                    {/* Image placeholder */}
                    <div className="w-full h-48 gradient-primary flex items-center justify-center text-white">
                      <span className="text-sm">{laptop.name}</span>
                    </div>

                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-xs text-foreground/60 uppercase tracking-wide">
                            {laptop.brand}
                          </p>
                          <h3 className="font-semibold text-sm line-clamp-2">
                            {laptop.name}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-bold text-accent">
                          ${parseFloat(laptop.price).toFixed(0)}
                        </span>
                        {laptop.specs && (
                          <span className="badge-score-high">
                            {laptop.specs.overallScore}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 text-xs text-foreground/70">
                        <p>
                          <span className="font-medium">{laptop.ram}GB</span> RAM
                        </p>
                        <p>
                          <span className="font-medium">{laptop.storage}GB</span>{" "}
                          Storage
                        </p>
                        <p className="capitalize">{laptop.category}</p>
                      </div>
                    </div>
                  </Card>
                </a>
              ))}
            </div>

            <div className="flex justify-center mt-8 sm:hidden">
              <a href="/catalog">
                <Button variant="outline">
                  View All Laptops
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </a>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="gradient-primary py-16 md:py-24 text-white">
        <div className="container text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Find Your Laptop?
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Start our AI-powered recommendation quiz and get personalized suggestions
            based on your specific needs and budget.
          </p>
          <a href="/recommend">
            <Button
              size="lg"
              className="bg-white text-accent hover:bg-white/90"
            >
              Start Recommendation Quiz
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12 md:py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">A</span>
                </div>
                <span className="font-bold">AstraSpec AI</span>
              </div>
              <p className="text-foreground/70 text-sm">
                AI-powered laptop recommendations for every need
              </p>
            </div>

            {/* Navigation */}
            <div>
              <h4 className="font-semibold mb-4">Navigation</h4>
              <ul className="space-y-2 text-sm text-foreground/70">
                <li>
                  <a href="/" className="hover:text-foreground transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="/catalog" className="hover:text-foreground transition-colors">
                    Catalog
                  </a>
                </li>
                <li>
                  <a href="/recommend" className="hover:text-foreground transition-colors">
                    Recommend
                  </a>
                </li>
                <li>
                  <a href="/compare" className="hover:text-foreground transition-colors">
                    Compare
                  </a>
                </li>
              </ul>
            </div>

            {/* Features */}
            <div>
              <h4 className="font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-sm text-foreground/70">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    AI Recommendations
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Performance Metrics
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Thermal Analysis
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Battery Prediction
                  </a>
                </li>
              </ul>
            </div>

            {/* Stats */}
            <div>
              <h4 className="font-semibold mb-4">Statistics</h4>
              {stats && (
                <ul className="space-y-2 text-sm text-foreground/70">
                  <li>
                    <span className="text-accent font-semibold">
                      {stats.totalLaptops}
                    </span>{" "}
                    Laptops
                  </li>
                  <li>
                    <span className="text-accent font-semibold">
                      {stats.brands.length}
                    </span>{" "}
                    Brands
                  </li>
                  <li>
                    <span className="text-accent font-semibold">
                      {stats.categories.length}
                    </span>{" "}
                    Categories
                  </li>
                  <li>
                    <span className="text-accent font-semibold">
                      ${Math.round(stats.avgPrice)}
                    </span>{" "}
                    Avg Price
                  </li>
                </ul>
              )}
            </div>
          </div>

          <div className="border-t border-border pt-8">
            <p className="text-center text-sm text-foreground/60">
              © 2026 AstraSpec AI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
