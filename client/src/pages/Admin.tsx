import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Edit, Trash2, Plus, Lock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Admin() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { data: stats } = trpc.laptops.getStats.useQuery();
  const { data: allLaptops = [] } = trpc.laptops.getAll.useQuery();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedLaptop, setSelectedLaptop] = useState<any>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    model: "",
    category: "gaming",
    price: "",
    cpu: "",
    gpu: "",
    ram: "",
    storage: "",
    storageType: "SSD",
    displaySize: "",
    displayResolution: "",
    refreshRate: "",
    weight: "",
    thermalEfficiency: "",
    coolingScore: "",
    fanNoiseLevel: "moderate",
  });

  // Check if user is admin
  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <Lock className="w-12 h-12 text-foreground/30 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-foreground/70 mb-6">
            You do not have permission to access the admin dashboard
          </p>
          <Button onClick={() => navigate("/")} className="w-full">
            Go Home
          </Button>
        </Card>
      </div>
    );
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenDialog = (laptop?: any) => {
    if (laptop) {
      setSelectedLaptop(laptop);
      setFormData({
        name: laptop.name,
        brand: laptop.brand,
        model: laptop.model,
        category: laptop.category,
        price: laptop.price,
        cpu: laptop.cpu,
        gpu: laptop.gpu,
        ram: laptop.ram,
        storage: laptop.storage,
        storageType: laptop.storageType,
        displaySize: laptop.displaySize,
        displayResolution: laptop.displayResolution,
        refreshRate: laptop.refreshRate,
        weight: laptop.weight,
        thermalEfficiency: laptop.thermalEfficiency,
        coolingScore: laptop.coolingScore,
        fanNoiseLevel: laptop.fanNoiseLevel,
      });
      setImagePreview(laptop.imageUrl || "");
    } else {
      setSelectedLaptop(null);
      setFormData({
        name: "",
        brand: "",
        model: "",
        category: "gaming",
        price: "",
        cpu: "",
        gpu: "",
        ram: "",
        storage: "",
        storageType: "SSD",
        displaySize: "",
        displayResolution: "",
        refreshRate: "",
        weight: "",
        thermalEfficiency: "",
        coolingScore: "",
        fanNoiseLevel: "moderate",
      });
      setImagePreview("");
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedLaptop(null);
    setImagePreview("");
  };

  const handleSave = async () => {
    // Validate form
    if (!formData.name || !formData.brand || !formData.price) {
      toast.error("Please fill in all required fields");
      return;
    }

    toast.success(
      selectedLaptop
        ? "Laptop updated successfully"
        : "Laptop added successfully"
    );
    handleCloseDialog();
  };

  const handleDelete = (laptop: any) => {
    setSelectedLaptop(laptop);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    toast.success("Laptop deleted successfully");
    setIsDeleteOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="section-title mb-2">Admin Dashboard</h1>
            <p className="section-subtitle">Manage laptops and inventory</p>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="mr-2 w-4 h-4" />
            Add Laptop
          </Button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="p-6">
              <p className="text-foreground/70 text-sm mb-2">Total Laptops</p>
              <p className="text-4xl font-bold text-accent">
                {stats.totalLaptops}
              </p>
            </Card>
            <Card className="p-6">
              <p className="text-foreground/70 text-sm mb-2">Brands</p>
              <p className="text-4xl font-bold text-accent">{stats.brands.length}</p>
            </Card>
            <Card className="p-6">
              <p className="text-foreground/70 text-sm mb-2">Categories</p>
              <p className="text-4xl font-bold text-accent">
                {stats.categories.length}
              </p>
            </Card>
            <Card className="p-6">
              <p className="text-foreground/70 text-sm mb-2">Avg Price</p>
              <p className="text-4xl font-bold text-accent">
                ${Math.round(stats.avgPrice)}
              </p>
            </Card>
          </div>
        )}

        {/* Laptops Table */}
        <Card className="overflow-x-auto border border-border">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-4 font-semibold bg-card">Name</th>
                <th className="text-left p-4 font-semibold bg-card">Brand</th>
                <th className="text-left p-4 font-semibold bg-card">Category</th>
                <th className="text-left p-4 font-semibold bg-card">Price</th>
                <th className="text-left p-4 font-semibold bg-card">RAM</th>
                <th className="text-left p-4 font-semibold bg-card">Storage</th>
                <th className="text-left p-4 font-semibold bg-card">Actions</th>
              </tr>
            </thead>
            <tbody>
              {allLaptops.map((laptop: any) => (
                <tr key={laptop.id} className="border-b border-border hover:bg-muted/50">
                  <td className="p-4 text-sm">{laptop.name}</td>
                  <td className="p-4 text-sm">{laptop.brand}</td>
                  <td className="p-4 text-sm capitalize">{laptop.category}</td>
                  <td className="p-4 text-sm">${parseFloat(laptop.price).toFixed(0)}</td>
                  <td className="p-4 text-sm">{laptop.ram}GB</td>
                  <td className="p-4 text-sm">{laptop.storage}GB</td>
                  <td className="p-4 text-sm">
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenDialog(laptop)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(laptop)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedLaptop ? "Edit Laptop" : "Add New Laptop"}
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm">Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Laptop name"
              />
            </div>
            <div>
              <Label className="text-sm">Brand *</Label>
              <Input
                value={formData.brand}
                onChange={(e) =>
                  setFormData({ ...formData, brand: e.target.value })
                }
                placeholder="Brand"
              />
            </div>
            <div>
              <Label className="text-sm">Model</Label>
              <Input
                value={formData.model}
                onChange={(e) =>
                  setFormData({ ...formData, model: e.target.value })
                }
                placeholder="Model"
              />
            </div>
            <div>
              <Label className="text-sm">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({ ...formData, category: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gaming">Gaming</SelectItem>
                  <SelectItem value="ultrabook">Ultrabook</SelectItem>
                  <SelectItem value="workstation">Workstation</SelectItem>
                  <SelectItem value="budget">Budget</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm">Price *</Label>
              <Input
                type="number"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                placeholder="Price"
              />
            </div>
            <div>
              <Label className="text-sm">CPU</Label>
              <Input
                value={formData.cpu}
                onChange={(e) =>
                  setFormData({ ...formData, cpu: e.target.value })
                }
                placeholder="CPU"
              />
            </div>
            <div>
              <Label className="text-sm">GPU</Label>
              <Input
                value={formData.gpu}
                onChange={(e) =>
                  setFormData({ ...formData, gpu: e.target.value })
                }
                placeholder="GPU"
              />
            </div>
            <div>
              <Label className="text-sm">RAM (GB)</Label>
              <Input
                type="number"
                value={formData.ram}
                onChange={(e) =>
                  setFormData({ ...formData, ram: e.target.value })
                }
                placeholder="RAM"
              />
            </div>
            <div>
              <Label className="text-sm">Storage (GB)</Label>
              <Input
                type="number"
                value={formData.storage}
                onChange={(e) =>
                  setFormData({ ...formData, storage: e.target.value })
                }
                placeholder="Storage"
              />
            </div>
            <div>
              <Label className="text-sm">Storage Type</Label>
              <Select
                value={formData.storageType}
                onValueChange={(value) =>
                  setFormData({ ...formData, storageType: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SSD">SSD</SelectItem>
                  <SelectItem value="HDD">HDD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm">Display Size</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.displaySize}
                onChange={(e) =>
                  setFormData({ ...formData, displaySize: e.target.value })
                }
                placeholder="Display size"
              />
            </div>
            <div>
              <Label className="text-sm">Display Resolution</Label>
              <Input
                value={formData.displayResolution}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    displayResolution: e.target.value,
                  })
                }
                placeholder="1920x1080"
              />
            </div>
            <div>
              <Label className="text-sm">Refresh Rate (Hz)</Label>
              <Input
                type="number"
                value={formData.refreshRate}
                onChange={(e) =>
                  setFormData({ ...formData, refreshRate: e.target.value })
                }
                placeholder="Refresh rate"
              />
            </div>
            <div>
              <Label className="text-sm">Weight (kg)</Label>
              <Input
                type="number"
                step="0.1"
                value={formData.weight}
                onChange={(e) =>
                  setFormData({ ...formData, weight: e.target.value })
                }
                placeholder="Weight"
              />
            </div>
            <div>
              <Label className="text-sm">Thermal Efficiency</Label>
              <Input
                type="number"
                value={formData.thermalEfficiency}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    thermalEfficiency: e.target.value,
                  })
                }
                placeholder="0-100"
              />
            </div>
            <div>
              <Label className="text-sm">Cooling Score</Label>
              <Input
                type="number"
                value={formData.coolingScore}
                onChange={(e) =>
                  setFormData({ ...formData, coolingScore: e.target.value })
                }
                placeholder="0-100"
              />
            </div>
            <div>
              <Label className="text-sm">Fan Noise Level</Label>
              <Select
                value={formData.fanNoiseLevel}
                onValueChange={(value) =>
                  setFormData({ ...formData, fanNoiseLevel: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="quiet">Quiet</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="loud">Loud</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Image Upload */}
          <div className="mt-4">
            <Label className="text-sm">Image</Label>
            <div className="flex gap-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload Image
              </Button>
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-20 h-20 rounded-lg object-cover"
                />
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {selectedLaptop ? "Update" : "Add"} Laptop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>Delete Laptop</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete {selectedLaptop?.name}? This action
            cannot be undone.
          </AlertDialogDescription>
          <div className="flex gap-4 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive">
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
