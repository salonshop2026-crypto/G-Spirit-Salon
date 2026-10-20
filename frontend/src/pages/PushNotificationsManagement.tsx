import React, { useState, type ChangeEvent } from 'react';
import {
  Bell,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Send,
  Calendar,
  Sparkles,
  Users,
  CheckCircle2,
  Clock,
  Tag,
  Percent,
  Gift,
  Scissors,
  ExternalLink,
  Upload,
  AlertCircle,
  X,
  Radio,
  Smartphone,
  Info
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  usePublicNotifications, 
  PublicNotificationItem, 
  NotificationCategory, 
  NotificationAudience, 
  NotificationStatus 
} from '@/contexts/PublicNotificationsContext';
import { showLocalNotification, requestNotificationPermission, getNotificationPermission, isPushSupported } from '@/lib/pushNotifications';
import { toast } from 'sonner';

export default function PushNotificationsManagement() {
  const {
    notifications,
    createNotification,
    updateNotification,
    deleteNotification,
    publishNow,
    cancelScheduled,
  } = usePublicNotifications();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'scheduled' | 'draft' | 'cancelled'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNotification, setEditingNotification] = useState<PublicNotificationItem | null>(null);
  const [previewNotification, setPreviewNotification] = useState<PublicNotificationItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    imageUrl: '',
    ctaText: 'Explore Offer',
    ctaUrl: '/services',
    category: 'offer' as NotificationCategory,
    audience: 'all' as NotificationAudience,
    deliveryMode: 'now' as 'now' | 'schedule' | 'draft',
    scheduledAt: '',
    expiresAt: '',
  });

  const resetForm = () => {
    setEditingNotification(null);
    setFormData({
      title: '',
      message: '',
      imageUrl: '',
      ctaText: 'Explore Offer',
      ctaUrl: '/services',
      category: 'offer',
      audience: 'all',
      deliveryMode: 'now',
      scheduledAt: '',
      expiresAt: '',
    });
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (n: PublicNotificationItem) => {
    setEditingNotification(n);
    setFormData({
      title: n.title,
      message: n.message,
      imageUrl: n.imageUrl || '',
      ctaText: n.ctaText || '',
      ctaUrl: n.ctaUrl || '',
      category: n.category,
      audience: n.audience,
      deliveryMode: n.status === 'scheduled' ? 'schedule' : n.status === 'draft' ? 'draft' : 'now',
      scheduledAt: n.scheduledAt ? n.scheduledAt.slice(0, 16) : '',
      expiresAt: n.expiresAt ? n.expiresAt.slice(0, 16) : '',
    });
    setIsFormOpen(true);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Please choose a JPG, PNG, or WebP image');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2 MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((prev) => ({ ...prev, imageUrl: reader.result as string }));
        toast.success('Promotional image loaded');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Please enter a notification title');
      return;
    }
    if (!formData.message.trim()) {
      toast.error('Please enter a notification message body');
      return;
    }

    let status: NotificationStatus = 'published';
    if (formData.deliveryMode === 'draft') {
      status = 'draft';
    } else if (formData.deliveryMode === 'schedule') {
      if (!formData.scheduledAt) {
        toast.error('Please specify a schedule date & time');
        return;
      }
      status = 'scheduled';
    }

    try {
      if (editingNotification) {
        await updateNotification(editingNotification.id, {
          title: formData.title.trim(),
          message: formData.message.trim(),
          imageUrl: formData.imageUrl.trim() || undefined,
          ctaText: formData.ctaText.trim() || undefined,
          ctaUrl: formData.ctaUrl.trim() || undefined,
          category: formData.category,
          audience: formData.audience,
          status,
          scheduledAt: formData.scheduledAt ? new Date(formData.scheduledAt).toISOString() : undefined,
          expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : undefined,
        });
        toast.success('Notification updated successfully');
      } else {
        await createNotification({
          title: formData.title.trim(),
          message: formData.message.trim(),
          imageUrl: formData.imageUrl.trim() || undefined,
          ctaText: formData.ctaText.trim() || undefined,
          ctaUrl: formData.ctaUrl.trim() || undefined,
          category: formData.category,
          audience: formData.audience,
          status,
          scheduledAt: formData.scheduledAt ? new Date(formData.scheduledAt).toISOString() : undefined,
          expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : undefined,
        });

        toast.success(
          status === 'published'
            ? 'Broadcast notification published to public users!'
            : status === 'scheduled'
            ? 'Broadcast scheduled for publication'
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
    toast.success('Notification deleted');
    setDeleteConfirmId(null);
  };

  // Test local browser push
  const handleTestDevicePush = async (n?: PublicNotificationItem) => {
    const title = n?.title || formData.title || 'G-Spirit Salon Flash Offer';
    const body = n?.message || formData.message || 'Book your master hair ritual this weekend and enjoy 30% instant off!';
    const image = n?.imageUrl || formData.imageUrl;
    const url = n?.ctaUrl || formData.ctaUrl || '/services';

    if (!isPushSupported()) {
      toast.error('Web Notifications are not supported in this browser.');
      return;
    }

    const permission = await requestNotificationPermission();
    if (permission !== 'granted') {
      toast.error(`Browser notification permission is ${permission}. Please allow notifications in browser settings.`);
      return;
    }

    const sent = await showLocalNotification(title, {
      body,
      image,
      url,
    });

    if (sent) {
      toast.success('Device push notification sent to your operating system!');
    } else {
      toast.error('Could not display device push notification. Ensure notifications are allowed.');
    }
  };

  // Category Icon & Badge
  const getCategoryDetails = (cat: NotificationCategory) => {
    switch (cat) {
      case 'offer':
        return {
          label: 'Offer',
          icon: Percent,
          badgeClass: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        };
      case 'announcement':
        return {
          label: 'Announcement',
          icon: Gift,
          badgeClass: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
        };
      case 'appointment':
        return {
          label: 'Appointment',
          icon: Scissors,
          badgeClass: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
        };
      case 'general':
      default:
        return {
          label: 'General',
          icon: Bell,
          badgeClass: 'bg-stone-500/10 text-stone-400 border-stone-500/20',
        };
    }
  };

  // Filtered Notifications
  const filteredNotifications = notifications.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.message.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;
    if (statusFilter !== 'all' && n.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && n.category !== categoryFilter) return false;

    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                Push Notification Management
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Broadcast announcements, flash offers, and booking alerts to public salon customers.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => handleTestDevicePush()}
            variant="outline"
            size="sm"
            className="text-xs border-amber-500/30 text-amber-500 hover:bg-amber-500/10"
            title="Trigger test notification on this device"
          >
            <Smartphone className="h-3.5 w-3.5 mr-1.5" />
            Test Device Push
          </Button>

          <Button
            onClick={handleOpenAdd}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold shadow-md shadow-amber-500/20"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            New Broadcast Notification
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card/60 backdrop-blur-xs border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total Broadcasts</p>
              <h3 className="text-2xl font-bold text-foreground mt-0.5">{notifications.length}</h3>
            </div>
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Bell className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-xs border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Active in Bell</p>
              <h3 className="text-2xl font-bold text-emerald-500 mt-0.5">
                {notifications.filter((n) => n.status === 'published').length}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-xs border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Scheduled Later</p>
              <h3 className="text-2xl font-bold text-amber-500 mt-0.5">
                {notifications.filter((n) => n.status === 'scheduled').length}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/60 backdrop-blur-xs border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Audience Reads</p>
              <h3 className="text-2xl font-bold text-purple-400 mt-0.5">
                {notifications.reduce((acc, n) => acc + (n.readCount || 0), 0)}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Card: Delivery Channels Distinction */}
      <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-start gap-2.5">
          <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-foreground">Two-Tier Delivery Channels:</span>{' '}
            <span>
              <strong>In-App Notifications</strong> update dynamically inside the public top-right bell.
              <strong> Device Push Notifications</strong> deliver to customer phones/desktops when granted permission.
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="outline" className="text-[10px] bg-card border-border">
            Permission: {getNotificationPermission()}
          </Badge>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-muted/40 rounded-xl border border-border/50 text-xs">
          {(['all', 'published', 'scheduled', 'draft', 'cancelled'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg capitalize font-medium transition-all ${
                statusFilter === tab
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-36 text-xs h-9">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="offer">Offers</SelectItem>
              <SelectItem value="announcement">Announcements</SelectItem>
              <SelectItem value="appointment">Appointments</SelectItem>
              <SelectItem value="general">General</SelectItem>
            </SelectContent>
          </Select>

          <div className="relative w-full sm:w-60">
            <Input
              placeholder="Search notifications..."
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
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <Card className="p-8 text-center bg-card/40 border-dashed border-border/80">
            <Bell className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-50" />
            <h3 className="text-sm font-semibold text-foreground">No broadcast notifications found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Create a promotional offer or announcement to engage with public website visitors.
            </p>
            <Button onClick={handleOpenAdd} size="sm" className="mt-4 bg-amber-500 text-slate-950 font-bold">
              <Plus className="h-3.5 w-3.5 mr-1" /> Create Notification
            </Button>
          </Card>
        ) : (
          filteredNotifications.map((n) => {
            const cat = getCategoryDetails(n.category);
            const Icon = cat.icon;

            return (
              <Card
                key={n.id}
                className="overflow-hidden bg-card/80 border-border/70 hover:border-amber-500/40 transition-all shadow-xs"
              >
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between p-4 gap-4">
                  {/* Left: Category Icon, Title, Message, Metadata */}
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <Badge variant="outline" className={`text-[10px] uppercase font-bold px-1.5 py-0 ${cat.badgeClass}`}>
                          {cat.label}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="text-[10px] uppercase font-medium text-muted-foreground px-1.5 py-0"
                        >
                          Target: {n.audience}
                        </Badge>
                        {n.status === 'published' ? (
                          <Badge className="text-[10px] bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                            Published
                          </Badge>
                        ) : n.status === 'scheduled' ? (
                          <Badge className="text-[10px] bg-amber-500/20 text-amber-400 border-amber-500/30">
                            Scheduled
                          </Badge>
                        ) : n.status === 'draft' ? (
                          <Badge className="text-[10px] bg-stone-500/20 text-stone-400 border-stone-500/30">
                            Draft
                          </Badge>
                        ) : (
                          <Badge className="text-[10px] bg-rose-500/20 text-rose-400 border-rose-500/30">
                            Cancelled
                          </Badge>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-foreground truncate max-w-md">
                        {n.title}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 max-w-xl mt-0.5">
                        {n.message}
                      </p>

                      <div className="flex items-center gap-4 text-[11px] text-muted-foreground mt-2 flex-wrap">
                        {n.ctaText && (
                          <span className="text-amber-500/90 font-medium">
                            CTA: {n.ctaText} ({n.ctaUrl || '/services'})
                          </span>
                        )}
                        <span>Impressions: {n.sentCount || 0}</span>
                        <span>Reads: {n.readCount || 0}</span>
                        <span>Clicks: {n.clickCount || 0}</span>
                        {n.scheduledAt && (
                          <span className="text-amber-400">
                            Scheduled for: {new Date(n.scheduledAt).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center justify-end gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-border/40">
                    {n.status === 'scheduled' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => cancelScheduled(n.id)}
                        className="text-xs h-8 px-2.5 text-amber-500"
                        title="Cancel Scheduled Broadcast"
                      >
                        Cancel
                      </Button>
                    )}

                    {n.status !== 'published' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => publishNow(n.id)}
                        className="text-xs h-8 px-2.5 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/10"
                        title="Publish Immediately to Public Site"
                      >
                        <Send className="h-3 w-3 mr-1" />
                        Publish
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTestDevicePush(n)}
                      className="text-xs h-8 px-2.5"
                      title="Test Push Notification on Device"
                    >
                      <Smartphone className="h-3.5 w-3.5 mr-1 text-amber-400" />
                      Test
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewNotification(n)}
                      className="text-xs h-8 px-2.5"
                      title="Preview Customer Bell Card"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenEdit(n)}
                      className="text-xs h-8 px-2.5"
                      title="Edit Notification"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirmId(n.id)}
                      className="text-xs h-8 px-2 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10"
                      title="Delete Notification"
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

      {/* CREATE / EDIT NOTIFICATION DIALOG */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              {editingNotification ? 'Edit Broadcast Notification' : 'Create Public Broadcast Notification'}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Send promotional offers, booking reminders, or salon updates to the public website and device push.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Notification Title *</Label>
                <Input
                  placeholder="e.g. Flat 30% Off on Hair Rituals"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="text-xs h-9 font-medium"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Category / Type</Label>
                <Select
                  value={formData.category}
                  onValueChange={(val: NotificationCategory) => setFormData({ ...formData, category: val })}
                >
                  <SelectTrigger className="text-xs h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="offer">Offer / Promotional Discount</SelectItem>
                    <SelectItem value="announcement">Announcement / Update</SelectItem>
                    <SelectItem value="appointment">Appointment / Booking</SelectItem>
                    <SelectItem value="general">General Broadcast</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Message Body *</Label>
              <Textarea
                placeholder="e.g. Book any Kérastase or Balayage treatment this week and get instant 30% savings discount."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="text-xs min-h-[72px]"
                required
              />
            </div>

            {/* Target Audience & Delivery Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Target Audience</Label>
                <Select
                  value={formData.audience}
                  onValueChange={(val: NotificationAudience) => setFormData({ ...formData, audience: val })}
                >
                  <SelectTrigger className="text-xs h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Public Customers</SelectItem>
                    <SelectItem value="women">Women Clients</SelectItem>
                    <SelectItem value="men">Men Clients</SelectItem>
                    <SelectItem value="vip">VIP Members</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Delivery Mode</Label>
                <Select
                  value={formData.deliveryMode}
                  onValueChange={(val: any) => setFormData({ ...formData, deliveryMode: val })}
                >
                  <SelectTrigger className="text-xs h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="now">Publish Immediately</SelectItem>
                    <SelectItem value="schedule">Schedule for Later</SelectItem>
                    <SelectItem value="draft">Save as Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Scheduled Datetime if mode == schedule */}
            {formData.deliveryMode === 'schedule' && (
              <div className="space-y-1.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <Label className="text-xs font-semibold text-amber-500">Scheduled Date & Time *</Label>
                <Input
                  type="datetime-local"
                  value={formData.scheduledAt}
                  onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                  className="text-xs h-9 bg-card"
                  required
                />
              </div>
            )}

            {/* Optional Promotional Image */}
            <div className="space-y-1.5 border border-border/60 rounded-xl p-3 bg-muted/20">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold">Promotional Image (Optional)</Label>
                <label className="text-[11px] text-amber-500 hover:text-amber-400 font-medium cursor-pointer inline-flex items-center gap-1">
                  <Upload className="h-3 w-3" /> Upload File
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
              <Input
                placeholder="https://... or paste image URL"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                className="text-xs h-9"
              />
            </div>

            {/* CTA Button */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">CTA Button Text (Optional)</Label>
                <Input
                  placeholder="e.g. View Services, Book Now"
                  value={formData.ctaText}
                  onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">CTA Destination URL (Optional)</Label>
                <Input
                  placeholder="e.g. /services, /products"
                  value={formData.ctaUrl}
                  onChange={(e) => setFormData({ ...formData, ctaUrl: e.target.value })}
                  className="text-xs h-9"
                />
              </div>
            </div>

            {/* Expiry Date */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Auto-Expire Date (Optional)</Label>
              <Input
                type="datetime-local"
                value={formData.expiresAt}
                onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                className="text-xs h-9"
              />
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
                {editingNotification ? 'Update Notification' : 'Save Notification'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* LIVE PREVIEW MODAL */}
      <Dialog open={Boolean(previewNotification)} onOpenChange={() => setPreviewNotification(null)}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold flex items-center gap-2">
              <Eye className="h-4 w-4 text-amber-500" />
              Customer Bell Preview
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              How this notification renders inside the public website's notification drawer.
            </DialogDescription>
          </DialogHeader>

          {previewNotification && (
            <div className="space-y-3 mt-2">
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5 space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                    <Percent className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                        {previewNotification.category}
                      </span>
                      <span className="text-[10px] text-muted-foreground">Just now</span>
                    </div>
                    <h4 className="text-xs font-bold text-foreground mt-0.5">{previewNotification.title}</h4>
                    <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                      {previewNotification.message}
                    </p>
                  </div>
                </div>

                {previewNotification.imageUrl && (
                  <div className="w-full h-32 rounded-lg overflow-hidden border border-border/60">
                    <img
                      src={previewNotification.imageUrl}
                      alt="Promotional Banner"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {previewNotification.ctaText && (
                  <div className="pt-1">
                    <div className="w-full py-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs text-center">
                      {previewNotification.ctaText}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter className="mt-3">
            <Button size="sm" variant="outline" onClick={() => setPreviewNotification(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <Dialog open={Boolean(deleteConfirmId)} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2 text-rose-500">
              <AlertCircle className="h-5 w-5" />
              Confirm Notification Deletion
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Are you sure you want to delete this notification? It will immediately disappear from the public website bell for all customers.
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
              Delete Broadcast
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
