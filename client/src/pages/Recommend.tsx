import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Recommend() {
  const { data: allLaptops = [] } = trpc.laptops.getAll.useQuery();

  const [step, setStep] = useState(1);
  const [budget, setBudget] = useState(1500);
  const [useCase, setUseCase] = useState("general");
  const [performancePriority, setPerformancePriority] = useState(50);
  const [portability, setPortability] = useState(50);
  const [batteryLife, setBatteryLife] = useState(50);

  const useCases = [
    {
      id: "general",
      title: "General Use",
      description: "Browsing, office work, media consumption",
    },
    {
      id: "productivity",
      title: "Productivity",
      description: "Video editing, design, software development",
    },
    {
      id: "gaming",
      title: "Gaming",
      description: "High-performance gaming and graphics",
    },
    {
      id: "aiml",
      title: "AI/ML Development",
      description: "Machine learning, data science, training",
    },
  ];

  const getPerformanceLabel = (value: number) => {
    if (value < 33) return "Low";
    if (value < 67) return "Medium";
    return "High";
  };

  const getPortabilityLabel = (value: number) => {
    if (value < 33) return "Desktop-like";
    if (value < 67) return "Balanced";
    return "Ultra-portable";
  };

  const getBatteryLabel = (value: number) => {
    if (value < 33) return "Gaming-focused";
    if (value < 67) return "Balanced";
    return "Battery-optimized";
  };

  const recommendations = useMemo(() => {
    if (!allLaptops.length) return [];

    // Filter by budget
    let filtered = allLaptops.filter(
      (laptop: any) => parseFloat(laptop.price) <= budget
    );

    // Score each laptop based on use case and preferences
    const scored = filtered.map((laptop: any) => {
      let score = 0;

      if (!laptop.specs) {
        return { ...laptop, score: 0 };
      }

      // Use case scoring
      if (useCase === "gaming") {
        score = laptop.specs.gamingScore * 0.5;
        score += laptop.specs.portabilityScore * 0.2;
        score += laptop.specs.thermalScore * 0.3;
      } else if (useCase === "productivity") {
        score = laptop.specs.productivityScore * 0.5;
        score += laptop.specs.portabilityScore * 0.3;
        score += laptop.specs.thermalScore * 0.2;
      } else if (useCase === "aiml") {
        score = laptop.specs.aiMlScore * 0.5;
        score += laptop.specs.productivityScore * 0.3;
        score += laptop.specs.thermalScore * 0.2;
      } else {
        // general
        score = laptop.specs.overallScore * 0.4;
        score += laptop.specs.portabilityScore * 0.3;
        score += laptop.specs.thermalScore * 0.3;
      }

      // Apply preference bonuses
      if (performancePriority > 50) {
        score += (performancePriority - 50) * 0.2;
      }

      if (portability > 50) {
        score += (laptop.specs.portabilityScore / 100) * (portability - 50) * 0.1;
      }

      if (batteryLife > 50) {
        const avgBattery =
          (parseFloat(laptop.specs.batteryOfficeWork || 0) +
            parseFloat(laptop.specs.batteryGaming || 0) +
            parseFloat(laptop.specs.batteryProgramming || 0) +
            parseFloat(laptop.specs.batteryAiMl || 0)) /
          4;
        score += (avgBattery / 15) * (batteryLife - 50) * 0.1;
      }

      return { ...laptop, score: Math.min(100, Math.round(score)) };
    });

    // Sort by score and return top 5
    return scored
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 5);
  }, [allLaptops, budget, useCase, performancePriority, portability, batteryLife]);

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleReset = () => {
    setStep(1);
    setBudget(1500);
    setUseCase("general");
    setPerformancePriority(50);
    setPortability(50);
    setBatteryLife(50);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="section-title mb-2">Find Your Perfect Laptop</h1>
            <p className="section-subtitle">
              Answer a few questions to get personalized recommendations
            </p>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">
                Step {step} of 5
              </span>
              <span className="text-sm text-foreground/60">
                {Math.round((step / 5) * 100)}%
              </span>
            </div>
            <Progress value={(step / 5) * 100} className="h-2" />
          </div>

          {/* Step 1: Budget */}
          {step === 1 && (
            <Card className="p-8 animate-fade-in">
              <h2 className="text-2xl font-bold mb-6">What's your budget?</h2>
              <div className="mb-8">
                <div className="text-5xl font-bold text-accent mb-4">
                  ${budget}
                </div>
                <Slider
                  min={500}
                  max={5000}
                  step={100}
                  value={[budget]}
                  onValueChange={(value) => setBudget(value[0])}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-foreground/60 mt-2">
                  <span>$500</span>
                  <span>$5000</span>
                </div>
              </div>
              <p className="text-foreground/70 mb-6">
                Found {allLaptops.filter((l: any) => parseFloat(l.price) <= budget).length} laptops
                within your budget
              </p>
            </Card>
          )}

          {/* Step 2: Use Case */}
          {step === 2 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold mb-6">What will you use it for?</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {useCases.map((uc) => (
                  <label
                    key={uc.id}
                    className={`cursor-pointer p-4 rounded-lg border-2 transition-all ${
                      useCase === uc.id
                        ? "border-accent bg-accent/5"
                        : "border-border hover:border-accent/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <RadioGroupItem
                        value={uc.id}
                        id={uc.id}
                        checked={useCase === uc.id}
                        onChange={() => setUseCase(uc.id)}
                        className="mt-1"
                      />
                      <div>
                        <p className="font-semibold">{uc.title}</p>
                        <p className="text-sm text-foreground/70">
                          {uc.description}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Performance Priority */}
          {step === 3 && (
            <Card className="p-8 animate-fade-in">
              <h2 className="text-2xl font-bold mb-6">Performance Priority</h2>
              <div className="mb-8">
                <div className="text-center mb-6">
                  <div className="text-5xl font-bold text-accent mb-2">
                    {getPerformanceLabel(performancePriority)}
                  </div>
                  <p className="text-foreground/70">
                    {performancePriority < 33
                      ? "Prioritize efficiency and battery life"
                      : performancePriority < 67
                      ? "Balanced performance and efficiency"
                      : "Maximum performance"}
                  </p>
                </div>
                <Slider
                  min={0}
                  max={100}
                  step={1}
                  value={[performancePriority]}
                  onValueChange={(value) => setPerformancePriority(value[0])}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-foreground/60 mt-2">
                  <span>Efficiency</span>
                  <span>Performance</span>
                </div>
              </div>
            </Card>
          )}

          {/* Step 4: Portability and Battery */}
          {step === 4 && (
            <Card className="p-8 animate-fade-in">
              <h2 className="text-2xl font-bold mb-8">Portability & Battery</h2>

              <div className="mb-8">
                <h3 className="font-semibold mb-4">Portability</h3>
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-accent mb-2">
                    {getPortabilityLabel(portability)}
                  </div>
                </div>
                <Slider
                  min={0}
                  max={100}
                  step={1}
                  value={[portability]}
                  onValueChange={(value) => setPortability(value[0])}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-foreground/60 mt-2">
                  <span>Desktop-like</span>
                  <span>Ultra-portable</span>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-4">Battery Life</h3>
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold text-accent mb-2">
                    {getBatteryLabel(batteryLife)}
                  </div>
                </div>
                <Slider
                  min={0}
                  max={100}
                  step={1}
                  value={[batteryLife]}
                  onValueChange={(value) => setBatteryLife(value[0])}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-foreground/60 mt-2">
                  <span>Gaming-focused</span>
                  <span>Battery-optimized</span>
                </div>
              </div>
            </Card>
          )}

          {/* Step 5: Results */}
          {step === 5 && (
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold mb-6">Your Recommendations</h2>
              <p className="text-foreground/70 mb-6">
                Based on your preferences, here are the top 5 laptops for you:
              </p>

              <div className="space-y-4">
                {recommendations.map((laptop: any, idx: number) => (
                  <Card key={laptop.id} className="p-6 hover-lift">
                    <div className="flex items-start gap-4">
                      {/* Rank */}
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center text-white font-bold">
                          {idx + 1}
                        </div>
                      </div>

                      {/* Image placeholder */}
                      <div className="w-24 h-24 gradient-primary rounded-lg flex items-center justify-center text-white text-xs text-center flex-shrink-0">
                        {laptop.name}
                      </div>

                      {/* Details */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-xs text-foreground/60 uppercase tracking-wide">
                              {laptop.brand}
                            </p>
                            <h3 className="font-semibold text-lg">
                              {laptop.name}
                            </h3>
                          </div>
                          <span className="badge-score-high text-lg px-3 py-1">
                            {laptop.score}%
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-4 text-sm mb-4">
                          <div>
                            <p className="text-foreground/60">Price</p>
                            <p className="font-semibold">
                              ${parseFloat(laptop.price).toFixed(0)}
                            </p>
                          </div>
                          <div>
                            <p className="text-foreground/60">CPU</p>
                            <p className="font-semibold text-xs line-clamp-1">
                              {laptop.cpu}
                            </p>
                          </div>
                          <div>
                            <p className="text-foreground/60">RAM</p>
                            <p className="font-semibold">{laptop.ram}GB</p>
                          </div>
                          <div>
                            <p className="text-foreground/60">Storage</p>
                            <p className="font-semibold">{laptop.storage}GB</p>
                          </div>
                        </div>

                        <a href={`/laptop/${laptop.id}`}>
                          <Button size="sm" className="w-full">
                            View Details
                            <ArrowRight className="ml-2 w-4 h-4" />
                          </Button>
                        </a>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 mt-8">
            {step > 1 && (
              <Button
                variant="outline"
                onClick={handlePrev}
                className="flex-1"
              >
                <ArrowLeft className="mr-2 w-4 h-4" />
                Previous
              </Button>
            )}

            {step < 5 ? (
              <Button
                onClick={handleNext}
                className="flex-1"
              >
                Next
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleReset}
                className="flex-1"
              >
                Start Over
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
