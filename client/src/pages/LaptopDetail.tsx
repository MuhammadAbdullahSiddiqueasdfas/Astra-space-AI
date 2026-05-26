import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, ArrowLeft, Zap } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

export default function LaptopDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const [isInWishlist, setIsInWishlist] = useState(false);

  const { data: laptop } = trpc.laptops.getById.useQuery({
    id: parseInt(id || "0"),
  });

  const { data: inWishlist } = trpc.wishlist.isInWishlist.useQuery(
    { laptopId: parseInt(id || "0") },
    { enabled: isAuthenticated }
  );

  const { data: explanation } = trpc.recommendations.getExplanation.useQuery(
    {
      laptopName: laptop?.name || "",
      specs: {
        cpu: laptop?.cpu || "",
        gpu: laptop?.gpu || "",
        ram: laptop?.ram || 0,
        storage: laptop?.storage || 0,
        displaySize: parseFloat(laptop?.displaySize || "0"),
        price: parseFloat(laptop?.price || "0"),
      },
      useCase: "general",
    },
    { enabled: !!laptop }
  );

  const addWishlist = trpc.wishlist.add.useMutation();
  const removeWishlist = trpc.wishlist.remove.useMutation();

  useEffect(() => {
    setIsInWishlist(inWishlist || false);
  }, [inWishlist]);

  const handleWishlistToggle = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add to wishlist");
      return;
    }

    if (isInWishlist) {
      removeWishlist.mutate(
        { laptopId: parseInt(id || "0") },
        {
          onSuccess: () => {
            setIsInWishlist(false);
            toast.success("Removed from wishlist");
          },
        }
      );
    } else {
      addWishlist.mutate(
        { laptopId: parseInt(id || "0") },
        {
          onSuccess: () => {
            setIsInWishlist(true);
            toast.success("Added to wishlist");
          },
        }
      );
    }
  };

  if (!laptop) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-foreground/70">Loading...</p>
      </div>
    );
  }

  const batteryData = [
    { name: "Office", hours: parseFloat((laptop.specs?.batteryOfficeWork || 0).toString()) },
    { name: "Gaming", hours: parseFloat((laptop.specs?.batteryGaming || 0).toString()) },
    { name: "Programming", hours: parseFloat((laptop.specs?.batteryProgramming || 0).toString()) },
    { name: "AI/ML", hours: parseFloat((laptop.specs?.batteryAiMl || 0).toString()) },
  ];

  const getThermalColor = (temp: number) => {
    if (temp < 55) return "#10b981"; // green
    if (temp < 75) return "#f59e0b"; // yellow
    return "#ef4444"; // red
  };

  const getThermalLabel = (temp: number) => {
    if (temp < 55) return "Cool";
    if (temp < 75) return "Moderate";
    return "Hot";
  };

  const thermalCards = [
    {
      label: "Light Load",
      temp: laptop.specs?.thermalLightLoad || 0,
    },
    {
      label: "Medium Load",
      temp: laptop.specs?.thermalMediumLoad || 0,
    },
    {
      label: "Heavy Load",
      temp: laptop.specs?.thermalHeavyLoad || 0,
    },
  ];

  const performanceScores = [
    { label: "Gaming", score: laptop.specs?.gamingScore || 0 },
    { label: "Productivity", score: laptop.specs?.productivityScore || 0 },
    { label: "AI/ML", score: laptop.specs?.aiMlScore || 0 },
    { label: "Portability", score: laptop.specs?.portabilityScore || 0 },
    { label: "Thermal", score: laptop.specs?.thermalScore || 0 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate("/catalog")}
          className="flex items-center gap-2 text-foreground/70 hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Catalog
        </button>

        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Image */}
          <div className="gradient-primary rounded-lg h-96 flex items-center justify-center text-white animate-fade-in">
            <span className="text-2xl text-center px-4">{laptop.name}</span>
          </div>

          {/* Specs */}
          <div className="animate-fade-in">
            <div className="mb-6">
              <p className="text-sm text-foreground/60 uppercase tracking-wide mb-2">
                {laptop.brand}
              </p>
              <h1 className="text-4xl font-bold mb-4">{laptop.name}</h1>
              <div className="flex items-baseline gap-4 mb-6">
                <span className="text-5xl font-bold text-accent">
                  ${parseFloat(laptop.price).toFixed(0)}
                </span>
                {laptop.specs && (
                  <span className="badge-score-high text-lg px-3 py-1">
                    {laptop.specs.overallScore}/100
                  </span>
                )}
              </div>
            </div>

            <Card className="p-6 mb-6 border border-border">
              <h3 className="font-semibold mb-4">Key Specifications</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-foreground/60">Processor</p>
                  <p className="font-medium">{laptop.cpu}</p>
                </div>
                <div>
                  <p className="text-foreground/60">Graphics</p>
                  <p className="font-medium">{laptop.gpu}</p>
                </div>
                <div>
                  <p className="text-foreground/60">RAM</p>
                  <p className="font-medium">{laptop.ram}GB</p>
                </div>
                <div>
                  <p className="text-foreground/60">Storage</p>
                  <p className="font-medium">
                    {laptop.storage}GB {laptop.storageType}
                  </p>
                </div>
                <div>
                  <p className="text-foreground/60">Display</p>
                  <p className="font-medium">
                    {laptop.displaySize}" {laptop.displayResolution}
                  </p>
                </div>
                <div>
                  <p className="text-foreground/60">Refresh Rate</p>
                  <p className="font-medium">{laptop.refreshRate}Hz</p>
                </div>
                <div>
                  <p className="text-foreground/60">Weight</p>
                  <p className="font-medium">{laptop.weight}kg</p>
                </div>
                <div>
                  <p className="text-foreground/60">Category</p>
                  <p className="font-medium capitalize">{laptop.category}</p>
                </div>
              </div>
            </Card>

            <div className="flex gap-3">
              <a href={`/compare?add=${laptop.id}`} className="flex-1">
                <Button className="w-full">Add to Comparison</Button>
              </a>
              <Button
                variant="outline"
                size="icon"
                onClick={handleWishlistToggle}
                className="px-4"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isInWishlist
                      ? "fill-red-500 text-red-500"
                      : "text-foreground"
                  }`}
                />
              </Button>
            </div>
          </div>
        </div>

        {/* Performance Scores */}
        <Card className="p-8 mb-8 border border-border">
          <h2 className="section-title mb-8">Performance Scores</h2>
          <div className="space-y-6">
            {performanceScores.map((item, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{item.label}</span>
                  <span className="badge-score-high">{item.score}</span>
                </div>
                <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full gradient-primary rounded-full progress-bar-fill"
                    style={{
                      "--target-width": `${item.score}%`,
                    } as any}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Battery Life */}
        {batteryData.some((d) => d.hours > 0) && (
          <Card className="p-8 mb-8 border border-border">
            <h2 className="section-title mb-8">Battery Life</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={batteryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--foreground))" />
                <YAxis stroke="hsl(var(--foreground))" label={{ value: "Hours", angle: -90, position: "insideLeft" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                  }}
                />
                <Bar
                  dataKey="hours"
                  fill="oklch(0.623 0.214 259.815)"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Thermal Analysis */}
        <Card className="p-8 mb-8 border border-border">
          <h2 className="section-title mb-8">Thermal Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {thermalCards.map((card, idx) => (
              <div
                key={idx}
                className="p-6 rounded-lg border-2"
                style={{
                  borderColor: getThermalColor(card.temp),
                  backgroundColor: `${getThermalColor(card.temp)}15`,
                }}
              >
                <p className="text-sm text-foreground/70 mb-2">{card.label}</p>
                <div className="text-4xl font-bold mb-2" style={{ color: getThermalColor(card.temp) }}>
                  {card.temp}°C
                </div>
                <p className="text-sm font-medium">{getThermalLabel(card.temp)}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-foreground/60 mb-3">Thermal Efficiency</p>
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Score</span>
                <span className="badge-score-high">
                  {laptop.thermalEfficiency}
                </span>
              </div>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full gradient-primary rounded-full progress-bar-fill"
                  style={{
                    "--target-width": `${laptop.thermalEfficiency}%`,
                  } as any}
                />
              </div>
            </div>

            <div>
              <p className="text-sm text-foreground/60 mb-3">Cooling Score</p>
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Score</span>
                <span className="badge-score-high">{laptop.coolingScore}</span>
              </div>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full gradient-primary rounded-full progress-bar-fill"
                  style={{
                    "--target-width": `${laptop.coolingScore}%`,
                  } as any}
                />
              </div>
              <p className="text-xs text-foreground/60 mt-2 capitalize">
                Fan Noise: {laptop.fanNoiseLevel}
              </p>
            </div>
          </div>
        </Card>

        {/* AI Insights */}
        {explanation && (
          <Card className="p-8 border-l-4 border-accent bg-accent/5">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <Zap className="w-6 h-6 text-accent mt-1" />
              </div>
              <div>
                <h3 className="font-semibold mb-2">AI Insights</h3>
                <p className="text-foreground/80">{typeof explanation.explanation === 'string' ? explanation.explanation : 'This laptop offers excellent value and performance for your needs.'}</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
