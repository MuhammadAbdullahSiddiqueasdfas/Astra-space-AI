import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Compare() {
  const [, navigate] = useLocation();
  const { data: allLaptops = [] } = trpc.laptops.getAll.useQuery();
  const [selectedLaptops, setSelectedLaptops] = useState<any[]>([]);

  // Parse URL params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const addId = params.get("add");
    if (addId) {
      const laptop = allLaptops.find((l: any) => l.id === parseInt(addId));
      if (laptop && !selectedLaptops.find((l) => l.id === laptop.id)) {
        setSelectedLaptops([...selectedLaptops, laptop]);
      }
    }
  }, [allLaptops]);

  const handleAddLaptop = (laptop: any) => {
    if (selectedLaptops.length < 3 && !selectedLaptops.find((l) => l.id === laptop.id)) {
      setSelectedLaptops([...selectedLaptops, laptop]);
    }
  };

  const handleRemoveLaptop = (id: number) => {
    setSelectedLaptops(selectedLaptops.filter((l) => l.id !== id));
  };

  const handleClearComparison = () => {
    setSelectedLaptops([]);
  };

  const availableLaptops = allLaptops.filter(
    (laptop: any) => !selectedLaptops.find((l) => l.id === laptop.id)
  );

  const specs = [
    { label: "Price", key: "price", format: (v: any) => `$${parseFloat(v).toFixed(0)}` },
    { label: "CPU", key: "cpu", format: (v: any) => v },
    { label: "GPU", key: "gpu", format: (v: any) => v },
    { label: "RAM", key: "ram", format: (v: any) => `${v}GB` },
    { label: "Storage", key: "storage", format: (v: any, l: any) => `${v}GB ${l.storageType}` },
    { label: "Display", key: "displaySize", format: (v: any, laptop: any) => `${v}" ${laptop.displayResolution}` },
    { label: "Weight", key: "weight", format: (v: any) => `${v}kg` },
    { label: "Gaming Score", key: "specs.gamingScore", format: (v: any) => v },
    { label: "Productivity Score", key: "specs.productivityScore", format: (v: any) => v },
    { label: "AI/ML Score", key: "specs.aiMlScore", format: (v: any) => v },
    { label: "Thermal Score", key: "specs.thermalScore", format: (v: any) => v },
    { label: "Portability Score", key: "specs.portabilityScore", format: (v: any) => v },
  ];

  const getValue = (laptop: any, key: string) => {
    if (key.includes(".")) {
      const [parent, child] = key.split(".");
      return laptop[parent]?.[child];
    }
    return laptop[key];
  };

  const getBestValue = (key: string, isScore: boolean = false) => {
    if (selectedLaptops.length === 0) return null;
    const values = selectedLaptops.map((l) => ({
      id: l.id,
      value: getValue(l, key),
    }));

    if (isScore) {
      return values.reduce((max, v) => (v.value > max.value ? v : max)).id;
    } else if (key === "price") {
      return values.reduce((min, v) => (v.value < min.value ? v : min)).id;
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="section-title mb-2">Compare Laptops</h1>
            <p className="section-subtitle">
              {selectedLaptops.length > 0
                ? `Comparing ${selectedLaptops.length} laptop${selectedLaptops.length !== 1 ? "s" : ""}`
                : "Select up to 3 laptops to compare"}
            </p>
          </div>
          {selectedLaptops.length > 0 && (
            <Button variant="outline" onClick={handleClearComparison}>
              Clear Comparison
            </Button>
          )}
        </div>

        {/* Comparison Table */}
        {selectedLaptops.length > 0 && (
          <Card className="mb-8 overflow-x-auto border border-border">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-semibold bg-card">Specification</th>
                  {selectedLaptops.map((laptop) => (
                    <th
                      key={laptop.id}
                      className="text-left p-4 font-semibold bg-card border-l border-border"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs text-foreground/60 uppercase tracking-wide">
                            {laptop.brand}
                          </p>
                          <p className="font-semibold text-sm">{laptop.name}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveLaptop(laptop.id)}
                          className="p-1 hover:bg-muted rounded transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {specs.map((spec, idx) => {
                  const isScore = spec.label.includes("Score");
                  const isBestPrice = spec.key === "price";
                  const bestId = getBestValue(spec.key, isScore || isBestPrice);

                  return (
                    <tr key={idx} className="border-b border-border hover:bg-muted/50">
                      <td className="p-4 font-medium text-sm bg-card">{spec.label}</td>
                      {selectedLaptops.map((laptop) => {
                        const value = getValue(laptop, spec.key);
                        const isBest = bestId === laptop.id && (isScore || isBestPrice);
                        return (
                          <td
                            key={laptop.id}
                            className={`p-4 text-sm border-l border-border ${
                              isBest ? "bg-accent/10 font-semibold" : ""
                            }`}
                          >
                            {spec.format(value, laptop)}
                            {isBest && (
                              <span className="ml-2 badge-score-high text-xs">Best</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        )}

        {/* Add Laptops Section */}
        {selectedLaptops.length < 3 && (
          <div>
            <h2 className="text-xl font-semibold mb-6">
              {selectedLaptops.length === 0
                ? "Select Laptops to Compare"
                : `Add More Laptops (${3 - selectedLaptops.length} remaining)`}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableLaptops.map((laptop: any) => (
                <Card key={laptop.id} className="p-6 hover-lift flex flex-col">
                  {/* Image placeholder */}
                  <div className="w-full h-32 gradient-primary rounded-lg flex items-center justify-center text-white mb-4">
                    <span className="text-sm text-center px-2">{laptop.name}</span>
                  </div>

                  <div className="flex-1">
                    <p className="text-xs text-foreground/60 uppercase tracking-wide mb-1">
                      {laptop.brand}
                    </p>
                    <h3 className="font-semibold mb-2 line-clamp-2">{laptop.name}</h3>
                    <div className="space-y-1 text-sm text-foreground/70 mb-4">
                      <p>
                        <span className="font-medium">${parseFloat(laptop.price).toFixed(0)}</span>
                      </p>
                      <p>
                        <span className="font-medium">{laptop.ram}GB</span> RAM
                      </p>
                      <p>
                        <span className="font-medium">{laptop.storage}GB</span> Storage
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={() => handleAddLaptop(laptop)}
                    className="w-full"
                  >
                    Add to Compare
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {selectedLaptops.length === 0 && availableLaptops.length === 0 && (
          <div className="text-center py-12">
            <p className="text-foreground/70 mb-4">No laptops available</p>
          </div>
        )}

        {/* Footer Buttons */}
        {selectedLaptops.length > 0 && (
          <div className="flex gap-4 mt-8">
            <Button
              variant="outline"
              onClick={() => navigate("/catalog")}
              className="flex-1"
            >
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back to Catalog
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
