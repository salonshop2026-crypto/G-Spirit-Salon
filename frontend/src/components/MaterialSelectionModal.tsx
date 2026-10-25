import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Package, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  Boxes, 
  X, 
  DollarSign, 
  Filter, 
  Tag, 
  Info,
  Check
} from 'lucide-react';
import { useInventory, InventoryItem } from '@/contexts/InventoryContext';
import { AppointmentMaterialUsage } from '@/contexts/AppointmentsContext';
import { toast } from 'sonner';

interface MaterialSelectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointmentId: string;
  customerName?: string;
  stylistName?: string;
  initialMaterials?: AppointmentMaterialUsage[];
  onSaveMaterials: (materials: AppointmentMaterialUsage[]) => Promise<void> | void;
}

const CATEGORIES = [
  'All',
  'Hair Care',
  'Skin Care',
  'Color & Chemical',
  'Nails',
  'Consumables & Tools'
];

const COMMON_UNITS = [
  { value: 'ml', label: 'Millilitres (ml)' },
  { value: 'g', label: 'Grams (g)' },
  { value: 'pcs', label: 'Pieces (pcs)' },
  { value: 'bottle', label: 'Bottle' },
  { value: 'tube', label: 'Tube' },
  { value: 'kit', label: 'Kit' },
  { value: 'strips', label: 'Strips' }
];

export function MaterialSelectionModal({
  open,
  onOpenChange,
  appointmentId,
  customerName = 'Customer',
  stylistName = 'Staff',
  initialMaterials = [],
  onSaveMaterials,
}: MaterialSelectionModalProps) {
  const { items, addItem, recordAppointmentMaterialUsage } = useInventory();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low_stock'>('all');

  // Selected material IDs (simply tracks whether an item is used in this appointment)
  const [selectedMaterialIds, setSelectedMaterialIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Secondary Create Material Dialog state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newMaterialData, setNewMaterialData] = useState({
    name: '',
    category: 'Hair Care',
    brand: '',
    sku: '',
    unit: 'ml',
    stock: 500,
    cost: 1.0,
    price: 500,
    minThreshold: 100,
    description: '',
    supplier: '',
  });

  // Initialize/sync selection from initialMaterials when modal opens
  useEffect(() => {
    if (open) {
      const initialIds = (initialMaterials || []).map((m) => m.materialId);
      setSelectedMaterialIds(initialIds);
      setSearchTerm('');
      setSelectedCategory('All');
      setStockFilter('all');
    }
  }, [open, initialMaterials]);

  // Filtered materials list
  const filteredMaterials = useMemo(() => {
    return items.filter((item) => {
      // Search matching
      const matchesSearch =
        searchTerm.trim() === '' ||
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.brand && item.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.sku && item.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.category && item.category.toLowerCase().includes(searchTerm.toLowerCase()));

      // Category matching
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;

      // Stock status matching
      let matchesStock = true;
      if (stockFilter === 'in_stock') {
        matchesStock = item.stock > 0;
      } else if (stockFilter === 'low_stock') {
        matchesStock = item.stock <= item.minThreshold && item.stock > 0;
      }

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [items, searchTerm, selectedCategory, stockFilter]);

  // Handle toggling material selection (Used / Not Used)
  const handleToggleSelect = (item: InventoryItem) => {
    setSelectedMaterialIds((prev) => {
      if (prev.includes(item.id)) {
        return prev.filter((id) => id !== item.id);
      } else {
        return [...prev, item.id];
      }
    });
  };

  const selectedCount = selectedMaterialIds.length;

  // Handle Save
  const handleSave = async () => {
    if (selectedCount === 0) {
      toast.error('Please select at least one material used.');
      return;
    }

    setIsSaving(true);
    try {
      const formattedSelections = selectedMaterialIds.map((materialId) => ({
        materialId,
        quantity: 1, // nominal quantity for backend/context tracking
      }));

      const result = recordAppointmentMaterialUsage(
        appointmentId,
        formattedSelections,
        initialMaterials,
        stylistName
      );

      if (!result.success) {
        toast.error(result.error || 'Failed to record material usage.');
        setIsSaving(false);
        return;
      }

      await onSaveMaterials(result.materialsUsed);
      toast.success(
        `Recorded ${result.materialsUsed.length} material(s) used for appointment #${appointmentId.slice(0, 8)}.`
      );
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Error saving material usage.');
    } finally {
      setIsSaving(false);
    }
  };

  // Open Create Material modal with pre-generated SKU
  const handleOpenCreateModal = () => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    setNewMaterialData({
      name: '',
      category: 'Hair Care',
      brand: '',
      sku: `SKU-MAT-${randomSuffix}`,
      unit: 'ml',
      stock: 500,
      cost: 1.0,
      price: 500,
      minThreshold: 50,
      description: '',
      supplier: '',
    });
    setIsCreateOpen(true);
  };

  // Submit Create New Material
  const handleCreateMaterialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMaterialData.name.trim()) {
      toast.error('Material name is required');
      return;
    }

    // Check SKU duplicate
    if (newMaterialData.sku.trim()) {
      const skuExists = items.some(
        (i) => i.sku?.toLowerCase() === newMaterialData.sku.trim().toLowerCase()
      );
      if (skuExists) {
        toast.error('This SKU is already assigned to another product. Please use a unique SKU.');
        return;
      }
    }

    const created = addItem({
      name: newMaterialData.name.trim(),
      category: newMaterialData.category,
      brand: newMaterialData.brand.trim() || 'Salon Custom',
      sku: newMaterialData.sku.trim() || `SKU-MAT-${Date.now().toString().slice(-5)}`,
      unit: newMaterialData.unit,
      stock: Number(newMaterialData.stock) || 0,
      minThreshold: Number(newMaterialData.minThreshold) || 10,
      price: Number(newMaterialData.price) || 0,
      cost: Number(newMaterialData.cost) || 0,
      image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754366/saloniq/public/general/gen_1556228578-0d85.jpg',
      description: newMaterialData.description.trim() || undefined,
      supplier: newMaterialData.supplier.trim() || undefined,
    });

    // Automatically select the new material as used for this appointment
    setSelectedMaterialIds((prev) => (prev.includes(created.id) ? prev : [...prev, created.id]));

    setIsCreateOpen(false);
    toast.success(`Created "${created.name}" and marked as used for this appointment!`);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-4xl sm:w-full p-0 overflow-hidden bg-background border-2 border-border shadow-2xl rounded-2xl max-h-[92vh] flex flex-col">
          {/* Header */}
          <DialogHeader className="p-5 pb-3.5 bg-muted/40 border-b border-border/80 shrink-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Boxes className="w-5 h-5" />
                  </span>
                  <DialogTitle className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                    Select Materials Used
                  </DialogTitle>
                </div>
                <DialogDescription className="text-xs text-muted-foreground mt-1">
                  Track salon consumables for <strong>{customerDisplayName(customerName)}</strong> • Stylist:{' '}
                  <strong>{stylistName}</strong>
                </DialogDescription>
              </div>

              {/* Add New Material Button */}
              <Button
                type="button"
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs h-8 shadow-xs gap-1.5 shrink-0"
                onClick={handleOpenCreateModal}
              >
                <Plus className="w-4 h-4" /> Add New Material
              </Button>
            </div>

            {/* Search and Filters */}
            <div className="mt-4 space-y-2.5">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search materials by name, SKU, category, or brand..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 h-9 text-xs bg-background"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Category Pills & Stock Filter */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition-all ${
                        selectedCategory === cat
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-muted/70 text-muted-foreground hover:text-foreground hover:bg-muted'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Stock filter pill switcher */}
                <div className="flex items-center rounded-lg border border-border bg-muted/40 p-0.5 text-xs shrink-0">
                  <button
                    type="button"
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                      stockFilter === 'all' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'
                    }`}
                    onClick={() => setStockFilter('all')}
                  >
                    All ({items.length})
                  </button>
                  <button
                    type="button"
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                      stockFilter === 'in_stock' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'
                    }`}
                    onClick={() => setStockFilter('in_stock')}
                  >
                    In Stock
                  </button>
                  <button
                    type="button"
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all ${
                      stockFilter === 'low_stock' ? 'bg-background text-amber-600 shadow-xs' : 'text-muted-foreground'
                    }`}
                    onClick={() => setStockFilter('low_stock')}
                  >
                    Low Stock
                  </button>
                </div>
              </div>
            </div>
          </DialogHeader>

          {/* Scrollable Materials List */}
          <div className="overflow-y-auto p-5 flex-1 space-y-2.5 scrollbar-thin">
            {filteredMaterials.length > 0 ? (
              filteredMaterials.map((item) => {
                const isSelected = selectedMaterialIds.includes(item.id);
                const isOutOfStock = item.stock <= 0;
                const isLowStock = item.stock <= item.minThreshold && item.stock > 0;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3.5 transition-all ${
                      isSelected
                        ? 'border-indigo-400 bg-indigo-50/40 dark:border-indigo-800 dark:bg-indigo-950/20 shadow-xs'
                        : 'border-border/80 bg-card hover:border-border'
                    } ${isOutOfStock && !isSelected ? 'opacity-60 bg-muted/20' : ''}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      {/* Left: Checkbox + Thumbnail + Product Info */}
                      <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={isOutOfStock && !isSelected}
                          onChange={() => handleToggleSelect(item)}
                          className="w-4 h-4 mt-1 sm:mt-0 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer disabled:cursor-not-allowed shrink-0"
                        />

                        {/* Thumbnail image */}
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-11 h-11 rounded-lg object-cover border border-border shrink-0 bg-background"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0">
                            <Package className="w-5 h-5" />
                          </div>
                        )}

                        {/* Name & Badges */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="font-bold text-xs text-foreground truncate" title={item.name}>
                              {item.name}
                            </h4>
                            {item.sku && (
                              <Badge variant="outline" className="text-[9px] font-mono font-semibold px-1 py-0">
                                {item.sku}
                              </Badge>
                            )}
                            <Badge variant="secondary" className="text-[9px] font-semibold px-1.5 py-0">
                              {item.category}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                            <span>
                              Brand: <strong className="text-foreground">{item.brand || 'Salon Brand'}</strong>
                            </span>
                            <span>•</span>
                            {/* Stock Indicator without raw quantity numbers */}
                            {isOutOfStock ? (
                              <span className="font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-1.5 py-0.5 rounded text-[10px]">
                                Out of Stock
                              </span>
                            ) : isLowStock ? (
                              <span className="font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> Low Stock
                              </span>
                            ) : (
                              <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                <Check className="w-3 h-3" /> In Stock
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Used Status Badge & Action */}
                      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-border/60">
                        {isSelected ? (
                          <div className="flex items-center gap-2">
                            <Badge className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800 font-bold px-2.5 py-1 text-xs flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Used in Appointment
                            </Badge>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                              onClick={() => handleToggleSelect(item)}
                              title="Remove from appointment"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isOutOfStock}
                            className="h-7 text-xs font-bold shrink-0 bg-background hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-300 dark:hover:bg-indigo-950/40"
                            onClick={() => handleToggleSelect(item)}
                          >
                            <Plus className="w-3.5 h-3.5 mr-1" /> Mark as Used
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center rounded-xl border border-dashed border-border/80 bg-muted/20 text-xs text-muted-foreground">
                <Package className="w-8 h-8 mx-auto text-muted-foreground/40 mb-2" />
                <p className="font-bold text-foreground">No materials found</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Try adjusting your search query or category filter, or click <strong>+ Add New Material</strong> to create one.
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="mt-3 text-xs font-bold"
                  onClick={handleOpenCreateModal}
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add New Material
                </Button>
              </div>
            )}
          </div>

          {/* Sticky Summary Footer */}
          <DialogFooter className="p-4 bg-muted/40 border-t border-border/80 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Selected: </span>
              <strong className="text-foreground font-bold">
                {selectedCount} Material{selectedCount === 1 ? '' : 's'} marked as used
              </strong>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2 justify-end w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                className="text-xs font-bold min-h-[40px] sm:min-h-0 sm:h-8 w-full sm:w-auto"
                onClick={() => onOpenChange(false)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs min-h-[40px] sm:min-h-0 sm:h-8 px-4 gap-1.5 shadow-xs w-full sm:w-auto"
                onClick={handleSave}
                disabled={isSaving || selectedCount === 0}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isSaving ? 'Saving...' : 'Save Materials Used'}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Secondary Dialog: Create New Material */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-lg sm:w-full max-h-[90vh] overflow-y-auto p-4 sm:p-5 bg-background border-2 border-border shadow-2xl rounded-2xl">
          <DialogHeader className="pb-2 border-b border-border/80">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <Plus className="w-4 h-4" />
              </span>
              <DialogTitle className="text-base font-bold text-foreground">
                Add New Inventory Material
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Create a new salon material in inventory and select it immediately for this appointment.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateMaterialSubmit} className="space-y-3.5 mt-2">
            <div>
              <Label className="text-xs font-bold">Material / Product Name *</Label>
              <Input
                required
                placeholder="e.g., L'Oréal Mythic Hair Oil 100ml"
                value={newMaterialData.name}
                onChange={(e) => setNewMaterialData({ ...newMaterialData, name: e.target.value })}
                className="h-8 text-xs mt-1"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-bold">Category</Label>
                <Select
                  value={newMaterialData.category}
                  onValueChange={(val) => setNewMaterialData({ ...newMaterialData, category: val })}
                >
                  <SelectTrigger className="h-8 text-xs mt-1 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <SelectItem key={cat} value={cat} className="text-xs">
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-bold">SKU / Product Code</Label>
                <Input
                  placeholder="SKU-MAT-01"
                  value={newMaterialData.sku}
                  onChange={(e) => setNewMaterialData({ ...newMaterialData, sku: e.target.value })}
                  className="h-8 text-xs mt-1 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label className="text-xs font-bold">Unit of Measure</Label>
                <Select
                  value={newMaterialData.unit}
                  onValueChange={(val) => setNewMaterialData({ ...newMaterialData, unit: val })}
                >
                  <SelectTrigger className="h-8 text-xs mt-1 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COMMON_UNITS.map((u) => (
                      <SelectItem key={u.value} value={u.value} className="text-xs">
                        {u.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-bold">Opening Stock</Label>
                <Input
                  type="number"
                  min="0"
                  value={newMaterialData.stock}
                  onChange={(e) => setNewMaterialData({ ...newMaterialData, stock: Number(e.target.value) })}
                  className="h-8 text-xs mt-1"
                />
              </div>

              <div>
                <Label className="text-xs font-bold">Cost / Unit (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={newMaterialData.cost}
                  onChange={(e) => setNewMaterialData({ ...newMaterialData, cost: Number(e.target.value) })}
                  className="h-8 text-xs mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-bold">Low-Stock Alert Level</Label>
                <Input
                  type="number"
                  min="0"
                  value={newMaterialData.minThreshold}
                  onChange={(e) => setNewMaterialData({ ...newMaterialData, minThreshold: Number(e.target.value) })}
                  className="h-8 text-xs mt-1"
                />
              </div>

              <div>
                <Label className="text-xs font-bold">Brand / Supplier</Label>
                <Input
                  placeholder="e.g., Matrix / L'Oréal"
                  value={newMaterialData.brand}
                  onChange={(e) => setNewMaterialData({ ...newMaterialData, brand: e.target.value })}
                  className="h-8 text-xs mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-bold">Description (Optional)</Label>
              <Textarea
                placeholder="Product usage instructions or notes..."
                value={newMaterialData.description}
                onChange={(e) => setNewMaterialData({ ...newMaterialData, description: e.target.value })}
                className="text-xs min-h-[60px] mt-1 resize-y"
              />
            </div>

            <DialogFooter className="pt-2 border-t border-border/80 flex flex-col-reverse sm:flex-row gap-2">
              <Button
                type="button"
                variant="outline"
                className="text-xs min-h-[40px] sm:min-h-0 w-full sm:w-auto"
                onClick={() => setIsCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs min-h-[40px] sm:min-h-0 w-full sm:w-auto"
              >
                Save & Select for Appointment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function customerDisplayName(name?: string) {
  return name && name.trim() ? name : 'Customer';
}
