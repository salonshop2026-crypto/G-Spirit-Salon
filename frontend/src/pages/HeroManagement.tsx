import React, { useState, type ChangeEvent } from 'react';
import { 
  Image as ImageIcon, 
  Plus, 
  Pencil, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Calendar, 
  Upload, 
  AlertCircle, 
  Check, 
  X, 
  Clock, 
  Sparkles 
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useHeroBanners, HeroBanner } from '@/contexts/HeroBannersContext';
import { toast } from 'sonner';
import { uploadImageToCloudinary } from '@/services/cloudinaryUploadService';

export default function HeroManagement() {
  const { 
    banners, 
    activeBanners, 
    addBanner, 
    updateBanner, 
    deleteBanner, 
    togglePublish, 
    reorderBanners, 
    resetToDefaults 
  } = useHeroBanners();

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<HeroBanner | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Simplified Form State (Only Image, Duration, Publish Toggle)
  const [imageUrl, setImageUrl] = useState('');
  const [durationType, setDurationType] = useState<'permanent' | 'specific_date'>('permanent');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(true);

  const resetForm = () => {
    setEditingBanner(null);
    setImageUrl('');
    setDurationType('permanent');
    setEndDate('');
    setIsActive(true);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (b: HeroBanner) => {
    setEditingBanner(b);
    setImageUrl(b.src);
    setDurationType(b.durationType || (b.endDate ? 'specific_date' : 'permanent'));
    setEndDate(b.endDate ? b.endDate.slice(0, 16) : '');
    setIsActive(b.isActive);
    setIsFormOpen(true);
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Please choose a JPG, PNG, or WebP image');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5 MB');
      return;
    }

    try {
      const uploadedUrl = await uploadImageToCloudinary(file, 'saloniq/public/banners', 'banner');
      setImageUrl(uploadedUrl);
      toast.success('Promotional image uploaded');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Image upload failed.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!imageUrl.trim()) {
      toast.error('Please upload an image or provide an image URL');
      return;
    }

    if (durationType === 'specific_date' && !endDate) {
      toast.error('Please select an end date for the promotion');
      return;
    }

    try {
      if (editingBanner) {
        await updateBanner(editingBanner.id, {
          src: imageUrl.trim(),
          durationType,
          endDate: durationType === 'specific_date' && endDate ? new Date(endDate).toISOString() : undefined,
          isActive,
        });
        toast.success('Hero banner updated successfully');
      } else {
        await addBanner({
          src: imageUrl.trim(),
          durationType,
          endDate: durationType === 'specific_date' && endDate ? new Date(endDate).toISOString() : undefined,
          isActive,
        });
        toast.success('Hero banner added to carousel');
      }
      setIsFormOpen(false);
      resetForm();
    } catch {
      toast.error('Failed to save banner');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    await deleteBanner(deleteConfirmId);
    toast.success('Banner deleted');
    setDeleteConfirmId(null);
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= banners.length) return;

    const list = [...banners];
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    await reorderBanners(list);
    toast.success(`Slide moved ${direction}`);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
            <ImageIcon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              Hero Section Management
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Upload and organize promotional carousel images for the public homepage.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={resetToDefaults}
            variant="outline"
            size="sm"
            className="text-xs text-muted-foreground"
            title="Restore default salon images"
          >
            Reset Defaults
          </Button>
          <Button
            onClick={handleOpenAdd}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold shadow-md shadow-amber-500/20"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Image
          </Button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Card className="bg-card/60 border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Total Carousel Images</p>
              <h3 className="text-xl font-bold text-foreground mt-0.5">{banners.length}</h3>
            </div>
            <ImageIcon className="h-5 w-5 text-amber-400" />
          </CardContent>
        </Card>

        <Card className="bg-card/60 border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Live on Public Site</p>
              <h3 className="text-xl font-bold text-emerald-500 mt-0.5">{activeBanners.length}</h3>
            </div>
            <Check className="h-5 w-5 text-emerald-500" />
          </CardContent>
        </Card>

        <Card className="bg-card/60 border-border/60 col-span-2 sm:col-span-1">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Expiring / Scheduled</p>
              <h3 className="text-xl font-bold text-amber-500 mt-0.5">
                {banners.filter(b => b.durationType === 'specific_date' && b.endDate).length}
              </h3>
            </div>
            <Clock className="h-5 w-5 text-amber-500" />
          </CardContent>
        </Card>
      </div>

      {/* Banners List */}
      <div className="space-y-3">
        {banners.length === 0 ? (
          <Card className="p-8 text-center bg-card/40 border-dashed border-border/80">
            <ImageIcon className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-40" />
            <h3 className="text-sm font-semibold text-foreground">No hero images configured</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Add a promotional image to show in the public homepage carousel.
            </p>
            <Button onClick={handleOpenAdd} size="sm" className="mt-4 bg-amber-500 text-slate-950 font-bold">
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Image
            </Button>
          </Card>
        ) : (
          banners.map((banner, index) => {
            const now = Date.now();
            const isExpired = banner.durationType === 'specific_date' && banner.endDate && new Date(banner.endDate).getTime() < now;

            return (
              <Card
                key={banner.id}
                className="overflow-hidden bg-card/80 border-border/70 hover:border-amber-500/40 transition-all shadow-xs"
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-3.5 sm:p-4 gap-4">
                  {/* Left: Reorder + Thumbnail + Duration Status */}
                  <div className="flex items-center gap-3">
                    {/* Reorder Buttons */}
                    <div className="flex flex-col gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-amber-400 disabled:opacity-30"
                        disabled={index === 0}
                        onClick={() => handleMove(index, 'up')}
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <span className="text-[10px] text-center font-bold text-muted-foreground">
                        #{index + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-amber-400 disabled:opacity-30"
                        disabled={index === banners.length - 1}
                        onClick={() => handleMove(index, 'down')}
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    {/* Image Preview Thumbnail */}
                    <div className="relative w-36 sm:w-44 aspect-[16/9] rounded-lg overflow-hidden bg-stone-900 border border-border/80 shrink-0">
                      <img
                        src={banner.src}
                        alt="Promotional Banner"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Duration Info */}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {banner.durationType === 'permanent' || !banner.endDate ? (
                          <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-semibold">
                            Permanent
                          </Badge>
                        ) : isExpired ? (
                          <Badge variant="outline" className="text-[10px] bg-rose-500/10 text-rose-400 border-rose-500/30 font-semibold">
                            Expired
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-400 border-amber-500/30 font-semibold">
                            Until {new Date(banner.endDate).toLocaleDateString()}
                          </Badge>
                        )}

                        {banner.isActive ? (
                          <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Published
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-stone-500" /> Hidden
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground">
                        {banner.durationType === 'permanent'
                          ? 'Visible until manually disabled'
                          : banner.endDate
                          ? `Auto-expires: ${new Date(banner.endDate).toLocaleString()}`
                          : 'Permanent duration'}
                      </p>
                    </div>
                  </div>

                  {/* Right Actions: Switch + Edit + Delete */}
                  <div className="flex items-center justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/40">
                    <div className="flex items-center gap-2 mr-2">
                      <Switch
                        id={`switch-${banner.id}`}
                        checked={banner.isActive}
                        onCheckedChange={() => togglePublish(banner.id)}
                        aria-label="Toggle active status"
                      />
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenEdit(banner)}
                      className="text-xs h-8 px-2.5"
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1" />
                      Replace
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirmId(banner.id)}
                      className="text-xs h-8 px-2 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10"
                      title="Delete Image"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* ULTRA-SIMPLE ADD / EDIT MODAL (Image, Duration, Publish Toggle) */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-lg bg-card border-border p-5">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              {editingBanner ? 'Replace Hero Image' : 'Upload Hero Image'}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Add a promotional banner image for the public homepage carousel.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 mt-2">
            {/* 1. UPLOAD IMAGE */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold">Promotional Image *</Label>
                <label className="text-xs text-amber-500 hover:text-amber-400 font-medium cursor-pointer inline-flex items-center gap-1">
                  <Upload className="h-3 w-3" /> Upload File
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageFileChange}
                  />
                </label>
              </div>

              <Input
                placeholder="Paste image URL (https://...) or click Upload File"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="text-xs h-9"
                required
              />

              {/* Live Preview Box */}
              {imageUrl ? (
                <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-black/40 border border-border/80">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-full aspect-[16/9] rounded-xl border border-dashed border-border/80 flex flex-col items-center justify-center text-muted-foreground p-4 bg-muted/20">
                  <ImageIcon className="h-8 w-8 mb-1 opacity-50" />
                  <p className="text-xs">No image selected</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Recommended 16:9 or 21:9 ratio</p>
                </div>
              )}
            </div>

            {/* 2. DISPLAY DURATION */}
            <div className="space-y-2 pt-2 border-t border-border/50">
              <Label className="text-xs font-semibold">Display Duration</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDurationType('permanent')}
                  className={`p-2.5 rounded-xl border text-xs font-medium text-left transition-all ${
                    durationType === 'permanent'
                      ? 'border-amber-500 bg-amber-500/10 text-foreground font-bold shadow-xs'
                      : 'border-border/60 hover:border-border text-muted-foreground'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span>Permanent</span>
                    {durationType === 'permanent' && <Check className="h-3 w-3 text-amber-500" />}
                  </div>
                  <p className="text-[10px] text-muted-foreground font-normal">Show until manually disabled</p>
                </button>

                <button
                  type="button"
                  onClick={() => setDurationType('specific_date')}
                  className={`p-2.5 rounded-xl border text-xs font-medium text-left transition-all ${
                    durationType === 'specific_date'
                      ? 'border-amber-500 bg-amber-500/10 text-foreground font-bold shadow-xs'
                      : 'border-border/60 hover:border-border text-muted-foreground'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span>Specific Date</span>
                    {durationType === 'specific_date' && <Calendar className="h-3 w-3 text-amber-500" />}
                  </div>
                  <p className="text-[10px] text-muted-foreground font-normal">Auto-hide after end date</p>
                </button>
              </div>

              {durationType === 'specific_date' && (
                <div className="space-y-1 mt-2 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20">
                  <Label className="text-[11px] font-semibold text-amber-500">End Date & Time *</Label>
                  <Input
                    type="datetime-local"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="text-xs h-8.5 bg-card"
                    required
                  />
                </div>
              )}
            </div>

            {/* 3. PUBLISH / UNPUBLISH TOGGLE */}
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <Label htmlFor="active-switch" className="text-xs font-medium cursor-pointer">
                {isActive ? 'Published to homepage immediately' : 'Save as Hidden'}
              </Label>
              <Switch
                id="active-switch"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>

            {/* 4. SAVE BUTTON */}
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
              >
                {editingBanner ? 'Update Image' : 'Save Image'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <Dialog open={Boolean(deleteConfirmId)} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="max-w-sm bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold flex items-center gap-2 text-rose-500">
              <AlertCircle className="h-4 w-4" />
              Delete Hero Image?
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              This promotional image will immediately be removed from the public website carousel.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 mt-3">
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirmId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
