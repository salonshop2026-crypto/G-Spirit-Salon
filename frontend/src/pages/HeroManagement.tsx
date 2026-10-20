import React, { useState, type ChangeEvent } from 'react';
import { 
  Image as ImageIcon, 
  Plus, 
  Pencil, 
  Trash2, 
  Eye, 
  ArrowUp, 
  ArrowDown, 
  Check, 
  X, 
  Calendar, 
  Link as LinkIcon, 
  Tag, 
  Sparkles, 
  ExternalLink,
  ChevronRight,
  Layers,
  ArrowRight,
  Upload,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useHeroBanners, HeroBanner } from '@/contexts/HeroBannersContext';
import { toast } from 'sonner';

export default function HeroManagement() {
  const { banners, activeBanners, addBanner, updateBanner, deleteBanner, togglePublish, reorderBanners, resetToDefaults } = useHeroBanners();

  const [filter, setFilter] = useState<'all' | 'active' | 'scheduled' | 'inactive'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<HeroBanner | null>(null);
  const [previewBanner, setPreviewBanner] = useState<HeroBanner | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    headline: '',
    subtitle: '',
    src: '',
    mobileSrc: '',
    tag: '',
    ctaText: 'Explore Offers',
    to: '/services',
    isActive: true,
    startDate: '',
    endDate: '',
  });

  const resetForm = () => {
    setEditingBanner(null);
    setFormData({
      title: '',
      headline: '',
      subtitle: '',
      src: '',
      mobileSrc: '',
      tag: 'FESTIVAL SPECIAL',
      ctaText: 'Explore Offers',
      to: '/services',
      isActive: true,
      startDate: '',
      endDate: '',
    });
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (b: HeroBanner) => {
    setEditingBanner(b);
    setFormData({
      title: b.title,
      headline: b.headline,
      subtitle: b.subtitle,
      src: b.src,
      mobileSrc: b.mobileSrc || '',
      tag: b.tag,
      ctaText: b.ctaText,
      to: b.to,
      isActive: b.isActive,
      startDate: b.startDate ? b.startDate.slice(0, 16) : '',
      endDate: b.endDate ? b.endDate.slice(0, 16) : '',
    });
    setIsFormOpen(true);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>, field: 'src' | 'mobileSrc') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Please upload a valid JPG, PNG, or WebP image');
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      toast.error('Image size must be less than 4 MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((prev) => ({ ...prev, [field]: reader.result as string }));
        toast.success(`${field === 'src' ? 'Desktop' : 'Mobile'} image loaded successfully`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Please enter an internal banner name');
      return;
    }
    if (!formData.headline.trim()) {
      toast.error('Please enter a display headline');
      return;
    }
    if (!formData.src.trim()) {
      toast.error('Please provide a banner image URL or upload an image');
      return;
    }

    try {
      if (editingBanner) {
        await updateBanner(editingBanner.id, {
          title: formData.title.trim(),
          headline: formData.headline.trim(),
          subtitle: formData.subtitle.trim(),
          src: formData.src.trim(),
          mobileSrc: formData.mobileSrc.trim() || undefined,
          tag: formData.tag.trim(),
          ctaText: formData.ctaText.trim() || 'Explore Offers',
          to: formData.to.trim() || '/services',
          isActive: formData.isActive,
          startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
          endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
        });
        toast.success('Hero banner updated successfully');
      } else {
        await addBanner({
          title: formData.title.trim(),
          headline: formData.headline.trim(),
          subtitle: formData.subtitle.trim(),
          src: formData.src.trim(),
          mobileSrc: formData.mobileSrc.trim() || undefined,
          tag: formData.tag.trim(),
          ctaText: formData.ctaText.trim() || 'Explore Offers',
          to: formData.to.trim() || '/services',
          isActive: formData.isActive,
          startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
          endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
        });
        toast.success('New hero banner created and published');
      }
      setIsFormOpen(false);
      resetForm();
    } catch {
      toast.error('Failed to save banner. Please check inputs.');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    await deleteBanner(deleteConfirmId);
    toast.success('Banner deleted successfully');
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
    toast.success(`Banner moved ${direction}`);
  };

  // Filtered banners
  const filteredBanners = banners.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.headline.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.tag.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    const now = Date.now();
    const isScheduled = b.startDate && new Date(b.startDate).getTime() > now;
    const isExpired = b.endDate && new Date(b.endDate).getTime() < now;

    if (filter === 'active') return b.isActive && !isScheduled && !isExpired;
    if (filter === 'scheduled') return isScheduled;
    if (filter === 'inactive') return !b.isActive || isExpired;
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                Hero Section Management
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Manage public homepage carousel banners, promotional headlines, luxury visuals, and CTA buttons.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={resetToDefaults}
            variant="outline"
            size="sm"
            className="text-xs text-muted-foreground hover:text-foreground"
            title="Reset banners to initial salon showcase"
          >
            Reset Defaults
          </Button>
          <Button
            onClick={handleOpenAdd}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold shadow-md shadow-amber-500/20"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Create Hero Banner
          </Button>
        </div>
      </div>

      {/* Metric Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card/60 backdrop-blur-xs border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total Banners</p>
              <h3 className="text-2xl font-bold text-foreground mt-0.5">{banners.length}</h3>
            </div>
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Layers className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-xs border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Live on Public Site</p>
              <h3 className="text-2xl font-bold text-emerald-500 mt-0.5">{activeBanners.length}</h3>
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Check className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-xs border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Scheduled Campaigns</p>
              <h3 className="text-2xl font-bold text-amber-500 mt-0.5">
                {banners.filter((b) => b.startDate && new Date(b.startDate).getTime() > Date.now()).length}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Calendar className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-xs border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Drafts / Inactive</p>
              <h3 className="text-2xl font-bold text-muted-foreground mt-0.5">
                {banners.filter((b) => !b.isActive).length}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-lg bg-muted text-muted-foreground flex items-center justify-center">
              <X className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-muted/40 rounded-xl border border-border/50 text-xs">
          {(['all', 'active', 'scheduled', 'inactive'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg capitalize font-medium transition-all ${
                filter === tab
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Input
            placeholder="Search banners by headline, tag..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-xs h-9 pl-3 pr-8"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Banners List */}
      <div className="space-y-3">
        {filteredBanners.length === 0 ? (
          <Card className="p-8 text-center bg-card/40 border-dashed border-border/80">
            <ImageIcon className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-50" />
            <h3 className="text-sm font-semibold text-foreground">No hero banners match this filter</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Create a new hero banner or switch filters to see active and scheduled slides.
            </p>
            <Button onClick={handleOpenAdd} size="sm" className="mt-4 bg-amber-500 text-slate-950 font-bold">
              <Plus className="h-3.5 w-3.5 mr-1" /> Create Banner
            </Button>
          </Card>
        ) : (
          filteredBanners.map((banner, index) => {
            const now = Date.now();
            const isScheduled = banner.startDate && new Date(banner.startDate).getTime() > now;
            const isExpired = banner.endDate && new Date(banner.endDate).getTime() < now;

            return (
              <Card
                key={banner.id}
                className="overflow-hidden bg-card/80 border-border/70 hover:border-amber-500/40 transition-all shadow-xs"
              >
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between p-4 gap-4">
                  {/* Left: Thumbnail & Reorder controls */}
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-amber-400 disabled:opacity-30"
                        disabled={index === 0}
                        onClick={() => handleMove(index, 'up')}
                        title="Move Up in Carousel"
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
                        disabled={index === filteredBanners.length - 1}
                        onClick={() => handleMove(index, 'down')}
                        title="Move Down in Carousel"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <div className="relative w-28 sm:w-36 aspect-[16/10] rounded-lg overflow-hidden bg-stone-900 border border-border/80 shrink-0">
                      <img
                        src={banner.src}
                        alt={banner.title}
                        className="w-full h-full object-cover"
                      />
                      {banner.mobileSrc && (
                        <span className="absolute bottom-1 right-1 bg-black/70 text-[9px] text-amber-300 font-semibold px-1 rounded">
                          Mobile 9:16
                        </span>
                      )}
                    </div>

                    {/* Banner Headline & Metadata */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <Badge
                          variant="outline"
                          className="text-[10px] uppercase font-bold tracking-wider text-amber-400 border-amber-500/30 bg-amber-500/10 px-1.5 py-0"
                        >
                          {banner.tag || 'PROMOTION'}
                        </Badge>
                        {banner.isActive ? (
                          isScheduled ? (
                            <Badge className="text-[10px] bg-blue-500/20 text-blue-400 border-blue-500/30">
                              Scheduled
                            </Badge>
                          ) : isExpired ? (
                            <Badge className="text-[10px] bg-stone-500/20 text-stone-400 border-stone-500/30">
                              Expired
                            </Badge>
                          ) : (
                            <Badge className="text-[10px] bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                              Active
                            </Badge>
                          )
                        ) : (
                          <Badge className="text-[10px] bg-stone-500/20 text-stone-400 border-stone-500/30">
                            Draft / Inactive
                          </Badge>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-foreground truncate max-w-md">
                        {banner.headline}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate max-w-lg mt-0.5">
                        {banner.subtitle || banner.title}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-1.5">
                        <span className="flex items-center gap-1 text-amber-500/90 font-medium">
                          CTA: {banner.ctaText} <ArrowRight className="h-2.5 w-2.5" /> {banner.to}
                        </span>
                        {banner.startDate && (
                          <span className="hidden sm:inline-block">
                            Start: {new Date(banner.startDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center justify-end gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-border/40">
                    <div className="flex items-center gap-2 mr-2">
                      <Label htmlFor={`publish-${banner.id}`} className="text-xs text-muted-foreground cursor-pointer">
                        {banner.isActive ? 'Published' : 'Hidden'}
                      </Label>
                      <Switch
                        id={`publish-${banner.id}`}
                        checked={banner.isActive}
                        onCheckedChange={() => togglePublish(banner.id)}
                      />
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewBanner(banner)}
                      className="text-xs h-8 px-2.5"
                      title="Preview Carousel Slide"
                    >
                      <Eye className="h-3.5 w-3.5 mr-1 text-amber-400" />
                      Preview
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenEdit(banner)}
                      className="text-xs h-8 px-2.5"
                      title="Edit Banner"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirmId(banner.id)}
                      className="text-xs h-8 px-2 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10"
                      title="Delete Banner"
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

      {/* CREATE / EDIT BANNER MODAL */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              {editingBanner ? 'Edit Hero Banner' : 'Create New Hero Banner'}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Configure the banner image, headline, luxury styling, schedule, and CTA button.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Internal Banner Name *</Label>
                <Input
                  placeholder="e.g. Balayage & Colour Signature"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="text-xs h-9"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Badge / Eyebrow Tag</Label>
                <Input
                  placeholder="e.g. FESTIVAL SPECIAL, TRENDING NOW"
                  value={formData.tag}
                  onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                  className="text-xs h-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Main Luxury Headline *</Label>
              <Input
                placeholder="e.g. G-Spirit Balayage & Colour Assurance"
                value={formData.headline}
                onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                className="text-xs h-9 font-medium"
                required
              />
              <p className="text-[10px] text-muted-foreground">
                Tip: Ampersands and special keywords will automatically render with luxury gold accents on the homepage.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Subtitle Description</Label>
              <Textarea
                placeholder="e.g. Spin the wheel & win assured luxury hampers on salon services & hair rituals"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                className="text-xs min-h-[64px]"
              />
            </div>

            {/* Desktop Banner Image */}
            <div className="space-y-1.5 border border-border/60 rounded-xl p-3 bg-muted/20">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold">Desktop Banner Image (16:9 / 21:9) *</Label>
                <label className="text-[11px] text-amber-500 hover:text-amber-400 font-medium cursor-pointer inline-flex items-center gap-1">
                  <Upload className="h-3 w-3" /> Upload File
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, 'src')}
                  />
                </label>
              </div>
              <Input
                placeholder="https://images.unsplash.com/... or paste image URL"
                value={formData.src}
                onChange={(e) => setFormData({ ...formData, src: e.target.value })}
                className="text-xs h-9"
                required
              />
              {formData.src && (
                <div className="mt-2 w-full h-28 rounded-lg overflow-hidden bg-black/40 border border-border/50">
                  <img src={formData.src} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            {/* CTA Button Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">CTA Button Text</Label>
                <Input
                  placeholder="e.g. Explore Offers"
                  value={formData.ctaText}
                  onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Destination URL / Route</Label>
                <Input
                  placeholder="e.g. /services, /products, /membership"
                  value={formData.to}
                  onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                  className="text-xs h-9"
                />
              </div>
            </div>

            {/* Campaign Scheduling */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border/40 pt-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Start Date (Optional)</Label>
                <Input
                  type="datetime-local"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">End Date (Optional)</Label>
                <Input
                  type="datetime-local"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="text-xs h-9"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border/40 pt-3">
              <div className="flex items-center gap-2">
                <Switch
                  id="active-toggle"
                  checked={formData.isActive}
                  onCheckedChange={(val) => setFormData({ ...formData, isActive: val })}
                />
                <Label htmlFor="active-toggle" className="text-xs cursor-pointer font-medium">
                  {formData.isActive ? 'Active and Published immediately' : 'Save as Draft / Inactive'}
                </Label>
              </div>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
              >
                {editingBanner ? 'Update Banner' : 'Create Banner'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* LIVE HOMEPAGE PREVIEW MODAL */}
      <Dialog open={Boolean(previewBanner)} onOpenChange={() => setPreviewBanner(null)}>
        <DialogContent className="max-w-3xl p-0 overflow-hidden bg-stone-950 border-stone-800">
          <div className="p-4 border-b border-stone-800 flex items-center justify-between text-white">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Eye className="h-4 w-4" /> Live Homepage Hero Preview
            </div>
            <span className="text-[11px] text-stone-400">Simulating Public Customer Experience</span>
          </div>

          {previewBanner && (
            <div className="relative w-full aspect-[16/10] sm:aspect-[21/9] min-h-[360px] overflow-hidden bg-stone-950 group">
              <img
                src={previewBanner.src}
                alt={previewBanner.headline}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-transparent z-10" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20 z-10" />

              <div className="relative z-20 h-full flex flex-col justify-between p-6 sm:p-8">
                <div>
                  <span className="text-[10px] sm:text-xs font-bold tracking-[0.25em] text-[#E5B558] uppercase drop-shadow-sm">
                    {previewBanner.tag || 'PREMIUM PROMOTION'}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-white leading-tight mt-2 drop-shadow-md max-w-lg">
                    {previewBanner.headline}
                  </h2>
                  <p className="text-stone-200 text-xs sm:text-sm font-normal max-w-md leading-relaxed mt-2 line-clamp-2">
                    {previewBanner.subtitle}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 bg-gradient-to-r from-[#F0C968] via-[#E2B755] to-[#D4A33B] text-stone-950 font-bold text-xs px-5 py-2 rounded-full shadow-md">
                    <span>{previewBanner.ctaText}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-6 h-1.5 bg-[#E5B558] rounded-full" />
                    <span className="w-1.5 h-1.5 bg-white/45 rounded-full" />
                    <span className="w-1.5 h-1.5 bg-white/45 rounded-full" />
                  </div>
                  <div className="font-cursive text-xl sm:text-2xl text-[#F4CF74] -rotate-12">
                    Colour Your Story
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="p-3 bg-stone-900 border-t border-stone-800 flex justify-end">
            <Button size="sm" variant="outline" onClick={() => setPreviewBanner(null)}>
              Close Preview
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <Dialog open={Boolean(deleteConfirmId)} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2 text-rose-500">
              <AlertCircle className="h-5 w-5" />
              Confirm Banner Deletion
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Are you sure you want to delete this hero banner? This banner will immediately be removed from the public website carousel.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirmId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
            >
              Delete Banner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
