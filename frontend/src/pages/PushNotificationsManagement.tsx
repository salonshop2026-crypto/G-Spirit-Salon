import React, { useState, type ChangeEvent } from 'react';
import {
  Bell,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Sparkles,
  CheckCircle2,
  Clock,
  Upload,
  AlertCircle,
  Smartphone,
  Eye,
  Info,
  Check
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePublicNotifications, PublicNotificationItem } from '@/contexts/PublicNotificationsContext';
import { showLocalNotification, requestNotificationPermission, isPushSupported, getNotificationPermission } from '@/lib/pushNotifications';
import { toast } from 'sonner';

export default function PushNotificationsManagement() {
  const {
    notifications,
    publicNotifications,
    createNotification,
    updateNotification,
    deleteNotification,
    togglePublish,
  } = usePublicNotifications();

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNotification, setEditingNotification] = useState<PublicNotificationItem | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Simplified Form State (Image, Duration, Publish Toggle)
  const [imageUrl, setImageUrl] = useState('');
  const [durationType, setDurationType] = useState<'permanent' | 'specific_date'>('permanent');
  const [expiresAt, setExpiresAt] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const resetForm = () => {
    setEditingNotification(null);
    setImageUrl('');
    setDurationType('permanent');
    setExpiresAt('');
    setIsPublished(true);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (n: PublicNotificationItem) => {
    setEditingNotification(n);
    setImageUrl(n.imageUrl);
    setDurationType(n.durationType || (n.expiresAt ? 'specific_date' : 'permanent'));
    setExpiresAt(n.expiresAt ? n.expiresAt.slice(0, 16) : '');
    setIsPublished(n.status === 'published');
    setIsFormOpen(true);
  };

  const handleImageFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Please choose a JPG, PNG, or WebP image');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5 MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        toast.success('Promotional flyer loaded');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!imageUrl.trim()) {
      toast.error('Please upload an image or provide an image URL');
      return;
    }

    if (durationType === 'specific_date' && !expiresAt) {
      toast.error('Please specify an end date for the promotion');
      return;
    }

    try {
      if (editingNotification) {
        await updateNotification(editingNotification.id, {
          imageUrl: imageUrl.trim(),
          durationType,
          expiresAt: durationType === 'specific_date' && expiresAt ? new Date(expiresAt).toISOString() : undefined,
          status: isPublished ? 'published' : 'draft',
        });
        toast.success('Promotional notification updated');
      } else {
        await createNotification({
          imageUrl: imageUrl.trim(),
          durationType,
          expiresAt: durationType === 'specific_date' && expiresAt ? new Date(expiresAt).toISOString() : undefined,
          status: isPublished ? 'published' : 'draft',
        });
        toast.success(
          isPublished
            ? 'Promotional flyer published to customer notification bell!'
            : 'Notification flyer saved as draft'
        );
      }
      setIsFormOpen(false);
      resetForm();
    } catch {
      toast.error('Failed to save promotional notification');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    await deleteNotification(deleteConfirmId);
    toast.success('Notification deleted');
    setDeleteConfirmId(null);
  };

  // Test local OS push
  const handleTestDevicePush = async (imgUrl?: string) => {
    if (!isPushSupported()) {
      toast.error('Web Notifications are not supported in this browser.');
      return;
    }

    const permission = await requestNotificationPermission();
    if (permission !== 'granted') {
      toast.error(`Browser notification permission is ${permission}. Please allow notifications in browser settings.`);
      return;
    }

    const sent = await showLocalNotification('G-Spirit Salon Promotion', {
      body: 'Tap to view exclusive salon offer flyer',
      image: imgUrl || imageUrl || undefined,
      url: '/',
    });

    if (sent) {
      toast.success('Test device push notification sent to your operating system!');
    } else {
      toast.error('Could not display device push notification. Ensure notifications are allowed.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              Push Notification Management
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Send promotional offer flyers and announcements directly to public customers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => handleTestDevicePush()}
            variant="outline"
            size="sm"
            className="text-xs border-amber-500/30 text-amber-500 hover:bg-amber-500/10"
            title="Trigger test OS notification"
          >
            <Smartphone className="h-3.5 w-3.5 mr-1.5" />
            Test Device Push
          </Button>

          <Button
            onClick={handleOpenAdd}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold shadow-md shadow-amber-500/20"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Send Image Flyer
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Card className="bg-card/60 border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Total Image Flyers</p>
              <h3 className="text-xl font-bold text-foreground mt-0.5">{notifications.length}</h3>
            </div>
            <Bell className="h-5 w-5 text-amber-400" />
          </CardContent>
        </Card>

        <Card className="bg-card/60 border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Live in Public Bell</p>
              <h3 className="text-xl font-bold text-emerald-500 mt-0.5">{publicNotifications.length}</h3>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </CardContent>
        </Card>

        <Card className="bg-card/60 border-border/60 col-span-2 sm:col-span-1">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Expiring Offers</p>
              <h3 className="text-xl font-bold text-amber-500 mt-0.5">
                {notifications.filter(n => n.durationType === 'specific_date' && n.expiresAt).length}
              </h3>
            </div>
            <Clock className="h-5 w-5 text-amber-500" />
          </CardContent>
        </Card>
      </div>

      {/* Info Notice: In-App Image Flyers vs OS Push */}
      <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 flex items-start gap-2.5 text-xs text-muted-foreground">
        <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="text-foreground">Image-First System:</strong> Promotional flyers display instantly in the website's top-right notification bell. Operating system browser push notifications require user permission (Permission status:{' '}
          <span className="font-semibold text-foreground">{getNotificationPermission()}</span>).
        </div>
      </div>

      {/* Notifications List (Promotional Image Flyers) */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <Card className="p-8 text-center bg-card/40 border-dashed border-border/80">
            <Bell className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-40" />
            <h3 className="text-sm font-semibold text-foreground">No promotional flyers sent</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Upload an image flyer to notify public customers about salon deals.
            </p>
            <Button onClick={handleOpenAdd} size="sm" className="mt-4 bg-amber-500 text-slate-950 font-bold">
              <Plus className="h-3.5 w-3.5 mr-1" /> Send Image Flyer
            </Button>
          </Card>
        ) : (
          notifications.map((n) => {
            const now = Date.now();
            const isExpired = n.durationType === 'specific_date' && n.expiresAt && new Date(n.expiresAt).getTime() < now;

            return (
              <Card
                key={n.id}
                className="overflow-hidden bg-card/80 border-border/70 hover:border-amber-500/40 transition-all shadow-xs"
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-3.5 sm:p-4 gap-4">
                  {/* Left: Thumbnail & Duration Status */}
                  <div className="flex items-center gap-3">
                    <div 
                      className="relative w-28 sm:w-36 aspect-[4/3] rounded-lg overflow-hidden bg-stone-900 border border-border/80 shrink-0 cursor-pointer group"
                      onClick={() => setPreviewImage(n.imageUrl)}
                    >
                      <img
                        src={n.imageUrl}
                        alt="Promotional Flyer"
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Eye className="h-4 w-4 text-white" />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {n.durationType === 'permanent' || !n.expiresAt ? (
                          <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-semibold">
                            Permanent
                          </Badge>
                        ) : isExpired ? (
                          <Badge variant="outline" className="text-[10px] bg-rose-500/10 text-rose-400 border-rose-500/30 font-semibold">
                            Expired
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-400 border-amber-500/30 font-semibold">
                            Until {new Date(n.expiresAt).toLocaleDateString()}
                          </Badge>
                        )}

                        {n.status === 'published' ? (
                          <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active in Bell
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-stone-500" /> Draft
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground">
                        {n.durationType === 'permanent'
                          ? 'Visible continuously until disabled'
                          : n.expiresAt
                          ? `Auto-expires: ${new Date(n.expiresAt).toLocaleString()}`
                          : 'Permanent duration'}
                      </p>

                      <p className="text-[10px] text-muted-foreground mt-1">
                        Sent on {new Date(n.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Right Actions: Switch + Replace + Delete */}
                  <div className="flex items-center justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/40">
                    <div className="flex items-center gap-2 mr-2">
                      <Switch
                        id={`switch-notif-${n.id}`}
                        checked={n.status === 'published'}
                        onCheckedChange={() => togglePublish(n.id)}
                        aria-label="Toggle published status"
                      />
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestDevicePush(n.imageUrl)}
                      className="text-xs h-8 px-2.5"
                      title="Test OS Notification"
                    >
                      <Smartphone className="h-3.5 w-3.5 mr-1 text-amber-400" />
                      Test Push
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenEdit(n)}
                      className="text-xs h-8 px-2.5"
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1" />
                      Replace
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirmId(n.id)}
                      className="text-xs h-8 px-2 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10"
                      title="Delete Flyer"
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

      {/* ULTRA-SIMPLE MODAL (Upload Image, Duration, Publish Toggle) */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-lg bg-card border-border p-5">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              {editingNotification ? 'Replace Notification Flyer' : 'Send Promotional Image Flyer'}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Broadcast an image flyer directly to the public website notification bell.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 mt-2">
            {/* 1. UPLOAD IMAGE */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold">Promotional Flyer Image *</Label>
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
                placeholder="Paste flyer URL (https://...) or click Upload File"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="text-xs h-9"
                required
              />

              {/* Live Image Preview */}
              {imageUrl ? (
                <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-black/40 border border-border/80">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-full aspect-[4/3] rounded-xl border border-dashed border-border/80 flex flex-col items-center justify-center text-muted-foreground p-4 bg-muted/20">
                  <Bell className="h-8 w-8 mb-1 opacity-50 text-amber-400" />
                  <p className="text-xs font-medium">No flyer selected</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Upload a square or 4:3 promotional flyer</p>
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
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="text-xs h-8.5 bg-card"
                    required
                  />
                </div>
              )}
            </div>

            {/* 3. PUBLISH / UNPUBLISH TOGGLE */}
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <Label htmlFor="notif-active-switch" className="text-xs font-medium cursor-pointer">
                {isPublished ? 'Publish to notification bell immediately' : 'Save as Draft'}
              </Label>
              <Switch
                id="notif-active-switch"
                checked={isPublished}
                onCheckedChange={setIsPublished}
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
                {editingNotification ? 'Update Flyer' : 'Publish Flyer'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* FULL-SIZE IMAGE PREVIEW MODAL */}
      <Dialog open={Boolean(previewImage)} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="max-w-lg p-0 overflow-hidden bg-black border-stone-800">
          {previewImage && (
            <div className="relative w-full aspect-[4/3] bg-black">
              <img
                src={previewImage}
                alt="Promotional Flyer"
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <div className="p-3 bg-stone-900 border-t border-stone-800 flex justify-end">
            <Button size="sm" variant="outline" onClick={() => setPreviewImage(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <Dialog open={Boolean(deleteConfirmId)} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="max-w-sm bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold flex items-center gap-2 text-rose-500">
              <AlertCircle className="h-4 w-4" />
              Delete Promotional Flyer?
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              This flyer will immediately be removed from the public customer notification bell.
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
