"use client";

import { cn } from "@/lib/utils/cn";
import { useNotificationStore } from "@/stores/notification-store";

interface NotificationItemProps {
  notification: {
    id: string;
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  };
}

export function NotificationItem({ notification }: NotificationItemProps) {
  const { markAsRead } = useNotificationStore();

  return (
    <button
      type="button"
      onClick={() => markAsRead(notification.id)}
      className={cn(
        "w-full rounded-lg border p-3 text-left transition-colors hover:bg-muted/50",
        !notification.isRead && "border-primary/30 bg-primary/5",
      )}
    >
      <p className="text-sm font-medium">{notification.title}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        {notification.message}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        {new Date(notification.createdAt).toLocaleString()}
      </p>
    </button>
  );
}
