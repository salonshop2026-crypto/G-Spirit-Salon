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
  Check,
  Image as ImageIcon,
  X,
  Send,
  Radio
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  usePublicNotifications,
  PublicNotificationItem,
  isFlyerNotification
} from '@/contexts/PublicNotificationsContext';
import {
  dispatchPushNotification,
  requestNotificationPermission,
  getWebPushConfigStatus,
  isPushSupported
} from '@/lib/pushNotifications';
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

  // Active filter tab
  const [activeTab, setActiveTab] = useState<'all' | 'notifications' | 'flyers'>('all');

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'notification' | 'flyer'>('notification');
  const [editingNotification, setEditingNotification] = useState<PublicNotificationItem | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [durationType, setDurationType] = useState<'permanent' | 'specific_date'>('permanent');
  const [expiresAt, setExpiresAt] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  // Push Config Status
  const pushConfig = getWebPushConfigStatus();

  const resetForm = () => {
    setEditingNotification(null);
    setTitle('');
    setMessage('');
    setImageUrl('');
    setDurationType('permanent');
    setExpiresAt('');
    setIsPublished(true);
  };

  const handleOpenAddNotification = () => {
    resetForm();
    setFormMode('notification');
    setIsFormOpen(true);
  };

  const handleOpenAddFlyer = () => {
    resetForm();
    setFormMode('flyer');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (n: PublicNotificationItem) => {
    setEditingNotification(n);
    const isFlyer = isFlyerNotification(n);
    setFormMode(isFlyer ? 'flyer' : 'notification');
    setTitle(n.title || '');
    setMessage(n.message || '');
    setImageUrl(n.imageUrl || '');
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
        toast.success('Image attached successfully');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (formMode === 'notification') {
      if (!title.trim()) {
        toast.error('Please enter a notification title');
        return;
      }
      if (!message.trim()) {
        toast.error('Please enter a notification message');
        return;
      }
    } else {
      if (!imageUrl.trim()) {
        toast.error('Please upload an image or provide an image URL for the flyer');
        return;
      }
    }

    if (durationType === 'specific_date' && !expiresAt) {
      toast.error('Please specify an expiration date');
      return;
    }

    try {
      const payload: Partial<PublicNotificationItem> = {
        type: formMode,
        title: formMode === 'notification' ? title.trim() : (title.trim() || 'Exclusive Flyer'),
        message: formMode === 'notification' ? message.trim() : '',
        imageUrl: imageUrl.trim() || undefined,
        durationType,
        expiresAt: durationType === 'specific_date' && expiresAt ? new Date(expiresAt).toISOString() : undefined,
        status: isPublished ? 'published' : 'draft',
      };

      if (editingNotification) {
        await updateNotification(editingNotification.id, payload);
        toast.success(
          formMode === 'notification'
            ? 'Push notification updated'
            : 'Promotional flyer updated'
        );
      } else {
        await createNotification({
          type: formMode,
          title: payload.title,
          message: payload.message,
          imageUrl: payload.imageUrl || '',
          durationType,
          expiresAt: payload.expiresAt,
          status: isPublished ? 'published' : 'draft',
        });
        toast.success(
          isPublished
            ? formMode === 'notification'
              ? 'Push notification published to customer notification center!'
              : 'Promotional flyer published to customer bell!'
            : 'Notification saved as draft'
        );
      }
      setIsFormOpen(false);
      resetForm();
    } catch {
      toast.error('Failed to save notification');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;
    await deleteNotification(deleteConfirmId);
    toast.success('Notification removed');
    setDeleteConfirmId(null);
  };

  // Test push dispatch
  const handleTestDispatch = async (n?: PublicNotificationItem) => {
    if (!isPushSupported()) {
      toast.error('Browser push notifications are not supported in this environment.');
      return;
    }

    const testTitle = n ? (n.title || 'G-Spirit Salon') : (title.trim() || 'G-Spirit Salon Notification');
    const testBody = n ? (n.message || 'Tap to view exclusive salon updates') : (message.trim() || 'Exclusive salon offers and rituals await you.');
    const testImage = n ? n.imageUrl : (imageUrl || undefined);

    const result = await dispatchPushNotification({
      title: testTitle,
      body: testBody,
      image: testImage || undefined,
      url: '/',
    });

    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  };

  const handleRequestPermission = async () => {
    const res = await requestNotificationPermission();
    if (res === 'granted') {
      toast.success('Browser notification permission granted!');
    } else {
      toast.error(`Permission was ${res}. Please update notification settings in your browser.`);
    }
  };

  // Filtered notifications
  const displayedNotifications = notifications.filter((n) => {
    const isFlyer = isFlyerNotification(n);
    if (activeTab === 'notifications') return !isFlyer;
    if (activeTab === 'flyers') return isFlyer;
    return true;
  });

  const textCount = notifications.filter(n => !isFlyerNotification(n)).length;
  const flyerCount = notifications.filter(n => isFlyerNotification(n)).length;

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
              Send text notifications with optional images or post promotional flyers to customer notification bells.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            onClick={() => handleTestDispatch()}
            variant="outline"
            size="sm"
            className="text-xs border-amber-500/30 text-amber-500 hover:bg-amber-500/10"
            title="Trigger test notification on this device"
          >
            <Smartphone className="h-3.5 w-3.5 mr-1.5" />
            Test Device Push
          </Button>

          <Button
            onClick={handleOpenAddFlyer}
            variant="outline"
            size="sm"
            className="text-xs border-border"
          >
            <Upload className="h-3.5 w-3.5 mr-1.5" />
            Upload Flyer
          </Button>

          <Button
            onClick={handleOpenAddNotification}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold shadow-md shadow-amber-500/20 text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            New Push Notification
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="bg-card/60 border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">All Broadcasts</p>
              <h3 className="text-xl font-bold text-foreground mt-0.5">{notifications.length}</h3>
            </div>
            <Bell className="h-5 w-5 text-amber-400" />
          </CardContent>
        </Card>

        <Card className="bg-card/60 border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Text Notifications</p>
              <h3 className="text-xl font-bold text-foreground mt-0.5">{textCount}</h3>
            </div>
            <Send className="h-5 w-5 text-amber-400" />
          </CardContent>
        </Card>

        <Card className="bg-card/60 border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Image Flyers</p>
              <h3 className="text-xl font-bold text-foreground mt-0.5">{flyerCount}</h3>
            </div>
            <ImageIcon className="h-5 w-5 text-amber-400" />
          </CardContent>
        </Card>

        <Card className="bg-card/60 border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Live in Bell</p>
              <h3 className="text-xl font-bold text-emerald-500 mt-0.5">{publicNotifications.length}</h3>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </CardContent>
        </Card>
      </div>

      {/* Honest Push Delivery Infrastructure Status Banner */}
      <div className="p-4 rounded-xl bg-card border border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
            <Radio className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span className="font-bold text-foreground">Delivery Mode:</span>
              <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/30 font-semibold">
                {pushConfig.mode === 'remote_push' ? 'Remote Web Push Active' : 'Local Browser Push Mode'}
              </Badge>
              <span className="text-[11px] text-muted-foreground">
                Device Permission: <strong className="text-foreground">{pushConfig.permission}</strong>
              </span>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              {pushConfig.explanation}
            </p>
          </div>
        </div>

        {pushConfig.permission !== 'granted' && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleRequestPermission}
            className="text-xs shrink-0 self-start sm:self-center border-amber-500/40 text-amber-500 hover:bg-amber-500/10"
          >
            Enable Device Push
          </Button>
        )}
      </div>

      {/* Tabs Filter Bar */}
      <div className="flex items-center gap-2 border-b border-border/50 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
            activeTab === 'all'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          All Broadcasts ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('notifications')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
            activeTab === 'notifications'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Push Notifications ({textCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('flyers')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
            activeTab === 'flyers'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Promotional Flyers ({flyerCount})
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {displayedNotifications.length === 0 ? (
          <Card className="p-8 text-center bg-card/40 border-dashed border-border/80">
            <Bell className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-40" />
            <h3 className="text-sm font-semibold text-foreground">No broadcasts in this category</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Create a new text push notification or upload an image flyer to notify customers.
            </p>
            <div className="flex items-center justify-center gap-2 mt-4">
              <Button onClick={handleOpenAddNotification} size="sm" className="bg-amber-500 text-slate-950 font-bold">
                <Plus className="h-3.5 w-3.5 mr-1" /> New Push Notification
              </Button>
              <Button onClick={handleOpenAddFlyer} size="sm" variant="outline">
                <Upload className="h-3.5 w-3.5 mr-1" /> Upload Flyer
              </Button>
            </div>
          </Card>
        ) : (
          displayedNotifications.map((n) => {
            const isFlyer = isFlyerNotification(n);
            const now = Date.now();
            const isExpired = n.durationType === 'specific_date' && n.expiresAt && new Date(n.expiresAt).getTime() < now;

            return (
              <Card
                key={n.id}
                className="overflow-hidden bg-card/80 border-border/70 hover:border-amber-500/40 transition-all shadow-xs"
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-3.5 sm:p-4 gap-4">
                  {/* Left Column: Visual Icon/Thumbnail + Content */}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {/* Visual Media */}
                    {n.imageUrl ? (
                      <div
                        className="relative w-24 sm:w-28 aspect-[4/3] rounded-lg overflow-hidden bg-stone-900 border border-border/80 shrink-0 cursor-pointer group"
                        onClick={() => setPreviewImage(n.imageUrl || null)}
                        title="Click to preview image"
                      >
                        <img
                          src={n.imageUrl}
                          alt="Notification Visual"
                          className="w-full h-full object-cover transition-transform group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <Eye className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
                        <Bell className="h-5 w-5" />
                      </div>
                    )}

                    {/* Content Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-semibold ${
                            isFlyer
                              ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                              : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                          }`}
                        >
                          {isFlyer ? 'Flyer Poster' : 'Text Push'}
                        </Badge>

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

                      {/* Title & Message */}
                      <h3 className="text-sm font-bold text-foreground leading-snug">
                        {n.title || (isFlyer ? 'Promotional Flyer' : 'Salon Notification')}
                      </h3>

                      {n.message && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                          {n.message}
                        </p>
                      )}

                      <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
                        <span>Sent: {new Date(n.createdAt).toLocaleDateString()}</span>
                        {n.durationType === 'specific_date' && n.expiresAt && (
                          <span>Expires: {new Date(n.expiresAt).toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Actions: Switch + Test Push + Edit + Delete */}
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
                      onClick={() => handleTestDispatch(n)}
                      className="text-xs h-8 px-2.5"
                      title="Test push notification"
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
                      Edit
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirmId(n.id)}
                      className="text-xs h-8 px-2 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10"
                      title="Delete"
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

      {/* CREATE / EDIT BROADCAST MODAL (Push Notification vs Image Flyer) */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-lg bg-card border-border p-5 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              {editingNotification
                ? formMode === 'notification' ? 'Edit Push Notification' : 'Edit Promotional Flyer'
                : formMode === 'notification' ? 'Send Push Notification' : 'Upload Promotional Flyer'}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {formMode === 'notification'
                ? 'Broadcast a text notification with an optional image directly to customers.'
                : 'Upload a visual poster to display in the customer notification bell.'}
            </DialogDescription>

            {/* Mode Selector Pill (if creating new) */}
            {!editingNotification && (
              <div className="flex items-center gap-1.5 p-1 bg-muted/40 rounded-xl text-xs font-semibold mt-3 border border-border/50">
                <button
                  type="button"
                  onClick={() => setFormMode('notification')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-center transition-all ${
                    formMode === 'notification'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Text Push Notification
                </button>
                <button
                  type="button"
                  onClick={() => setFormMode('flyer')}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-center transition-all ${
                    formMode === 'flyer'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Image-Only Flyer
                </button>
              </div>
            )}
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 mt-2">
            {/* TEXT NOTIFICATION SPECIFIC FIELDS */}
            {formMode === 'notification' ? (
              <>
                {/* 1. NOTIFICATION TITLE (REQUIRED) */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold flex items-center justify-between">
                    <span>Notification Title *</span>
                    <span className="text-[10px] text-muted-foreground">Required</span>
                  </Label>
                  <Input
                    placeholder="e.g. Special Weekend Offer — 20% Off"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="text-xs h-9"
                    required
                  />
                </div>

                {/* 2. NOTIFICATION MESSAGE (REQUIRED) */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold flex items-center justify-between">
                    <span>Notification Message *</span>
                    <span className="text-[10px] text-muted-foreground">Required</span>
                  </Label>
                  <Textarea
                    placeholder="e.g. Enjoy flat 20% savings on all luxury hair rituals, balayage, and restorative spas this Saturday. Book your slot now!"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={3}
                    className="text-xs resize-none"
                    required
                  />
                </div>

                {/* 3. OPTIONAL ATTACHED IMAGE */}
                <div className="space-y-2 pt-2 border-t border-border/50">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold flex items-center gap-1.5">
                      <ImageIcon className="h-3.5 w-3.5 text-amber-500" />
                      <span>Attached Image (Optional)</span>
                    </Label>
                    <div className="flex items-center gap-2">
                      {imageUrl && (
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          className="text-[11px] text-rose-500 hover:text-rose-400 font-medium inline-flex items-center gap-0.5"
                        >
                          <X className="h-3 w-3" /> Remove
                        </button>
                      )}
                      <label className="text-xs text-amber-500 hover:text-amber-400 font-medium cursor-pointer inline-flex items-center gap-1">
                        <Upload className="h-3 w-3" /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageFileChange}
                        />
                      </label>
                    </div>
                  </div>

                  <Input
                    placeholder="Paste image URL (https://...) or click Upload"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="text-xs h-8.5"
                  />

                  {imageUrl && (
                    <div className="relative w-full max-h-36 rounded-xl overflow-hidden bg-black/40 border border-border/80">
                      <img
                        src={imageUrl}
                        alt="Attached Preview"
                        className="w-full h-36 object-cover"
                      />
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* PROMOTIONAL FLYER SPECIFIC FIELDS */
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
            )}

            {/* 4. DURATION (PERMANENT OR SPECIFIC DATE) */}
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

            {/* 5. PUBLISH IMMEDIATELY TOGGLE */}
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

            {/* ACTION FOOTER */}
            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
              >
                {editingNotification
                  ? 'Update Notification'
                  : isPublished
                  ? 'Send / Publish Now'
                  : 'Save as Draft'}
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
                alt="Notification Visual Preview"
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
              Delete Broadcast?
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              This notification will immediately be removed from the public customer notification center.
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
