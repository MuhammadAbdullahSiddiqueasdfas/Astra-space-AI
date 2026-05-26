import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Heart, Filter, X, ArrowRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

export default function Catalog() {
  const { isAuthenticated } = useAuth();
  const { data: allLaptops = [] } = trpc.laptops.getAll.useQuery();
  const { data: stats } = trpc.laptops.getStats.useQuery();
  const { data: wishlistItems = [] } = trpc.wishlist.getAll.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const [search, setSearch] = useState("");
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedRam, setSelectedRam] = useState<string>("any");
  const [sortBy, setSortBy] = useState("score");
  const [showFilters, setShowFilters] = useState(false);

  const wishlistLaptopIds = new Set(wishlistItems.map((item: any) => item.id));
  const addWishlist = trpc.wishlist.add.useMutation();
  const removeWishlist = trpc.wishlist.remove.useMutation();

  const handleWishlistToggle = (laptopId: number) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add to wishlist");
      return;
    }

    if (wishlistLaptopIds.has(laptopId)) {
      removeWishlist.mutate(
        { laptopId },
        {
          onSuccess: () => {
            toast.success("Removed from wishlist");
          },
        }
      );
    } else {
      addWishlist.mutate(
        { laptopId },
        {
          onSuccess: () => {
            toast.success("Added to wishlist");
          },
        }
      );
    }
  };

  const filteredLaptops = useMemo(() => {
    let result = allLaptops;

    // Search filter
    if (search) {
      result = result.filter(
        (laptop: any) =>
          laptop.name.toLowerCase().includes(search.toLowerCase()) ||
          laptop.brand.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Price filter
    result = result.filter(
      (laptop: any) =>
        parseFloat(laptop.price) >= priceRange[0] &&
        parseFloat(laptop.price) <= priceRange[1]
    );

    // Brand filter
    if (selectedBrands.length > 0) {
      result = result.filter((laptop: any) =>
        selectedBrands.includes(laptop.brand)
      );
    }

    // Category filter
    if (selectedCategories.length > 0) {
      result = result.filter((laptop: any) =>
        selectedCategories.includes(laptop.category)
      );
    }

    // RAM filter
    if (selectedRam !== "any") {
      const minRam = parseInt(selectedRam);
      result = result.filter((laptop: any) => laptop.ram >= minRam);
    }

    // Sorting
    if (sortBy === "price-asc") {
      result = [...result].sort(
        (a: any, b: any) => parseFloat(a.price) - parseFloat(b.price)
      );
    } else if (sortBy === "price-desc") {
      result = [...result].sort(
        (a: any, b: any) => parseFloat(b.price) - parseFloat(a.price)
      );
    } else if (sortBy === "newest") {
      result = [...result].sort(
        (a: any, b: any) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } else {
      // Default: sort by score
      result = [...result].sort(
        (a: any, b: any) =>
          (b.specs?.overallScore || 0) - (a.specs?.overallScore || 0)
      );
    }

    return result;
  }, [allLaptops, search, priceRange, selectedBrands, selectedCategories, selectedRam, sortBy]);

  const hasActiveFilters =
    search ||
    priceRange[0] > 0 ||
    priceRange[1] < 5000 ||
    selectedBrands.length > 0 ||
    selectedCategories.length > 0 ||
    selectedRam !== "any";

  const handleClearFilters = () => {
    setSearch("");
    setPriceRange([0, 5000]);
    setSelectedBrands([]);
    setSelectedCategories([]);
    setSelectedRam("any");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="section-title mb-2">Laptop Catalog</h1>
          <p className="section-subtitle">
            Browse and filter {allLaptops.length} laptops
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Filters */}
          <div
            className={`lg:col-span-1 ${
              showFilters ? "block" : "hidden lg:block"
            }`}
          >
            <div className="sticky top-20 space-y-6 bg-card p-4 rounded-lg border border-border lg:p-6">
              <div className="flex items-center justify-between lg:hidden">
                <h3 className="font-semibold">Filters</h3>
                <button onClick={() => setShowFilters(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Search</Label>
                <Input
                  placeholder="Search laptops..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full"
                />
              </div>

              {/* Price Range */}
              <div>
                <Label className="text-sm font-medium mb-4 block">
                  Price Range: ${priceRange[0]} - ${priceRange[1]}
                </Label>
                <Slider
                  min={0}
                  max={5000}
                  step={100}
                  value={priceRange}
                  onValueChange={setPriceRange}
                  className="w-full"
                />
              </div>

              {/* RAM */}
              <div>
                <Label className="text-sm font-medium mb-3 block">
                  Minimum RAM
                </Label>
                <Select value={selectedRam} onValueChange={setSelectedRam}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="8">8GB+</SelectItem>
                    <SelectItem value="16">16GB+</SelectItem>
                    <SelectItem value="32">32GB+</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Brands */}
              {stats && (
                <div>
                  <Label className="text-sm font-medium mb-3 block">
                    Brands
                  </Label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {stats.brands.map((brand: string) => (
                      <div key={brand} className="flex items-center">
                        <Checkbox
                          id={`brand-${brand}`}
                          checked={selectedBrands.includes(brand)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedBrands([...selectedBrands, brand]);
                            } else {
                              setSelectedBrands(
                                selectedBrands.filter((b) => b !== brand)
                              );
                            }
                          }}
                        />
                        <Label
                          htmlFor={`brand-${brand}`}
                          className="ml-2 text-sm cursor-pointer"
                        >
                          {brand}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Categories */}
              {stats && (
                <div>
                  <Label className="text-sm font-medium mb-3 block">
                    Categories
                  </Label>
                  <div className="space-y-2">
                    {stats.categories.map((category: string) => (
                      <div key={category} className="flex items-center">
                        <Checkbox
                          id={`category-${category}`}
                          checked={selectedCategories.includes(category)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedCategories([
                                ...selectedCategories,
                                category,
                              ]);
                            } else {
                              setSelectedCategories(
                                selectedCategories.filter((c) => c !== category)
                              );
                            }
                          }}
                        />
                        <Label
                          htmlFor={`category-${category}`}
                          className="ml-2 text-sm cursor-pointer capitalize"
                        >
                          {category}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Clear Filters */}
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  onClick={handleClearFilters}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Sort and Filter Button */}
            <div className="flex items-center justify-between mb-6 gap-4">
              <div className="flex-1">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="score">Best Score</SelectItem>
                    <SelectItem value="price-asc">Price: Low to High</SelectItem>
                    <SelectItem value="price-desc">Price: High to Low</SelectItem>
                    <SelectItem value="newest">Newest</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden"
              >
                <Filter className="w-5 h-5" />
              </Button>
            </div>

            {/* Results Count */}
            <p className="text-sm text-foreground/70 mb-6">
              Showing {filteredLaptops.length} of {allLaptops.length} laptops
            </p>

            {/* Laptop Grid */}
            {filteredLaptops.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLaptops.map((laptop: any) => (
                  <Card
                    key={laptop.id}
                    className="overflow-hidden hover-lift flex flex-col"
                  >
                    {/* Image placeholder */}
                    <div className="w-full h-40 gradient-primary flex items-center justify-center text-white relative group">
                      <span className="text-sm text-center px-2">{laptop.name}</span>
                      <button
                        onClick={() => handleWishlistToggle(laptop.id)}
                        className="absolute top-2 right-2 p-2 bg-background/80 rounded-lg hover:bg-background transition-colors"
                      >
                        <Heart
                          className={`w-5 h-5 ${
                            wishlistLaptopIds.has(laptop.id)
                              ? "fill-red-500 text-red-500"
                              : "text-foreground"
                          }`}
                        />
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
                            Compare
                          </Button>
                        </a>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-foreground/70 mb-4">No laptops found</p>
                {hasActiveFilters && (
                  <Button onClick={handleClearFilters} variant="outline">
                    Clear Filters
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
