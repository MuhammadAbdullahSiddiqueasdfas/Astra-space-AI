import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, ArrowLeft, ShoppingCart } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Wishlist() {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const { data: wishlistItems = [] } = trpc.wishlist.getAll.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  const removeWishlist = trpc.wishlist.remove.useMutation();

  const handleRemove = (laptopId: number) => {
    removeWishlist.mutate(
      { laptopId },
      {
        onSuccess: () => {
          toast.success("Removed from wishlist");
        },
      }
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <Heart className="w-12 h-12 text-foreground/30 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Sign in to view wishlist</h2>
          <p className="text-foreground/70 mb-6">
            Please sign in to see your saved laptops
          </p>
          <Button className="w-full">Sign In</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="section-title mb-2">My Wishlist</h1>
            <p className="section-subtitle">
              {wishlistItems.length} laptop{wishlistItems.length !== 1 ? "s" : ""} saved
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate("/catalog")}>
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Catalog
          </Button>
        </div>

        {wishlistItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map((laptop: any) => (
              <Card
                key={laptop.id}
                className="overflow-hidden hover-lift flex flex-col"
              >
                {/* Image placeholder */}
                <div className="w-full h-40 gradient-primary flex items-center justify-center text-white relative">
                  <span className="text-sm text-center px-2">{laptop.name}</span>
                  <button
                    onClick={() => handleRemove(laptop.id)}
                    className="absolute top-2 right-2 p-2 bg-background/80 rounded-lg hover:bg-background transition-colors"
                  >
                    <Heart className="w-5 h-5 fill-red-500 text-red-500" />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div className="mb-2">
                    <p className="text-xs text-foreground/60 uppercase tracking-wide">
                      {laptop.brand}
                    </p>
                    <h3 className="font-semibold text-sm line-clamp-2">
                      {laptop.name}
                    </h3>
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

                  <div className="space-y-1 text-xs text-foreground/70 mb-4 flex-1">
                    <p>
                      <span className="font-medium">{laptop.ram}GB</span> RAM
                    </p>
                    <p>
                      <span className="font-medium">{laptop.storage}GB</span>{" "}
                      {laptop.storageType}
                    </p>
                    <p className="capitalize">{laptop.category}</p>
                    <p>
                      <span className="font-medium">{laptop.cpu}</span>
                    </p>
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-border">
                    <a href={`/laptop/${laptop.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        View Details
                      </Button>
                    </a>
                    <a href={`/compare?add=${laptop.id}`}>
                      <Button variant="ghost" size="sm">
                        <ShoppingCart className="w-4 h-4" />
                      </Button>
                    </a>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Heart className="w-16 h-16 text-foreground/20 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No saved laptops yet</h2>
            <p className="text-foreground/70 mb-6">
              Start adding laptops to your wishlist to save them for later
            </p>
            <a href="/catalog">
              <Button>Browse Catalog</Button>
            </a>
          </Card>
        )}
      </div>
    </div>
  );
}
