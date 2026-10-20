import React, { useState } from 'react';
import {
  Bell,
  Send,
  Trash2,
  AlertCircle,
  Clock,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePublicNotifications, PublicNotificationItem } from '@/contexts/PublicNotificationsContext';
import { dispatchPushNotification, isPushSupported } from '@/lib/pushNotifications';
import { toast } from 'sonner';

export default function PushNotificationsManagement() {
  const {
    notifications,
    createNotification,
    deleteNotificationGlobal,
  } = usePublicNotifications();

  // Form State - ONLY Title & Message
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirmation Dialog State
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedMessage = message.trim();

    if (!trimmedTitle) {
      toast.error('Notification title is required.');
      return;
    }

    if (!trimmedMessage) {
      toast.error('Notification message is required.');
      return;
    }

    try {
      setIsSubmitting(true);

      // 1. Create in-app public notification (persisted globally to Supabase & local state)
      await createNotification({
        title: trimmedTitle,
        message: trimmedMessage,
      });

      // 2. Dispatch browser push notification if supported
      if (isPushSupported()) {
        try {
          await dispatchPushNotification({
            title: trimmedTitle,
            body: trimmedMessage,
            url: '/',
          });
        } catch (pushErr) {
          console.warn('Browser push delivery background note:', pushErr);
        }
      }

      toast.success('Notification published successfully to public users!');
      setTitle('');
      setMessage('');
    } catch (err) {
      console.error('Failed to send notification:', err);
      toast.error('Failed to publish notification. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmId) return;

    try {
      setIsDeleting(true);
      await deleteNotificationGlobal(deleteConfirmId);
      toast.success('Notification deleted globally.');
      setDeleteConfirmId(null);
    } catch (err) {
      console.error('Failed to delete notification:', err);
      toast.error('Failed to delete notification.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex items-center gap-3 border-b border-border/40 pb-5">
        <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
          <Bell className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            Push Notifications
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Send text notifications directly to salon customers and manage sent broadcasts.
          </p>
        </div>
      </div>

      {/* Admin Notification Form (ONLY: Title, Message, Send / Publish button) */}
      <Card className="border-border/70 shadow-xs bg-card">
        <CardHeader className="pb-4 border-b border-border/40">
          <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
            <Send className="h-4 w-4 text-amber-500" />
            Send New Notification
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Broadcast a text notification instantly to all customers visiting the salon website.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 1. Notification Title (Required) */}
            <div className="space-y-1.5">
              <Label htmlFor="notif-title" className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Notification Title <span className="text-rose-500">*</span></span>
                <span className="text-[10px] text-muted-foreground">Required</span>
              </Label>
              <Input
                id="notif-title"
                placeholder="e.g. Festival Hair Care & Spa Special — 20% Off"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-sm h-10 bg-background"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* 2. Notification Message (Required) */}
            <div className="space-y-1.5">
              <Label htmlFor="notif-message" className="text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Notification Message <span className="text-rose-500">*</span></span>
                <span className="text-[10px] text-muted-foreground">Required</span>
              </Label>
              <Textarea
                id="notif-message"
                placeholder="e.g. Enjoy flat 20% savings on all balayage, keratin, and restorative hair spa rituals this week. Walk-ins and online reservations welcome!"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="text-sm resize-none bg-background leading-relaxed"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* 3. Send / Publish Button */}
            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                disabled={isSubmitting || !title.trim() || !message.trim()}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-6 shadow-sm shadow-amber-500/20"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send / Publish
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Sent Notifications List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-foreground">Sent Notifications</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              {notifications.length}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Deleting here removes the notification globally for all users.
          </p>
        </div>

        {notifications.length === 0 ? (
          <Card className="p-8 text-center bg-card/40 border-dashed border-border/80">
            <Bell className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-40" />
            <h3 className="text-sm font-semibold text-foreground">No notifications sent yet</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Use the form above to enter a title and message, then click Send / Publish.
            </p>
          </Card>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n: PublicNotificationItem) => {
              const formattedDate = new Date(n.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <Card
                  key={n.id}
                  className="bg-card/80 border-border/70 hover:border-amber-500/30 transition-colors shadow-2xs"
                >
                  <CardContent className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" title="Active" />
                        <h3 className="text-sm font-bold text-foreground leading-snug">
                          {n.title}
                        </h3>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {n.message}
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground pt-1">
                        <Clock className="h-3 w-3" />
                        <span>Sent: {formattedDate}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end shrink-0 pt-2 sm:pt-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteConfirmId(n.id)}
                        className="text-xs h-8 px-2.5 text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 gap-1"
                        title="Delete globally for all users"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Global Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteConfirmId)} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="max-w-sm bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold flex items-center gap-2 text-rose-500">
              <AlertCircle className="h-4 w-4" />
              Delete Notification Globally?
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              This will permanently delete this notification for ALL users across the salon website and notification center.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 mt-3">
            <Button
              variant="outline"
              size="sm"
              disabled={isDeleting}
              onClick={() => setDeleteConfirmId(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              disabled={isDeleting}
              onClick={handleDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold"
            >
              {isDeleting ? 'Deleting...' : 'Delete Globally'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
