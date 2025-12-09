import React, { useMemo } from "react";
import {
  X,
  User,
  Settings,
  Shield,
  MessageCircle,
  CheckCircle,
  UserPlus,
  UserMinus,
  UserCheck,
  UserX,
  MapPin,
  Car,
  AlertTriangle,
  Lock,
  Unlock,
  Key,
  Clock,
  Filter,
} from "lucide-react";
import { Notification, NotificationPriority } from "../types";

interface AdminNotificationPanelProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onNotificationClick: (notification: Notification) => void;
}

type AdminNotificationCategory = "all" | "user" | "system" | "security" | "chat";

interface AdminNotification extends Notification {
  category?: AdminNotificationCategory;
  actor?: string; // Who performed the action
  icon?: React.ReactNode;
}

// Helper: Get category from notification
const getNotificationCategory = (notification: Notification): AdminNotificationCategory => {
  const title = notification.title.toLowerCase();
  const message = notification.message.toLowerCase();

  // Chat notifications
  if (title.includes("message") || title.includes("chat") || message.includes("unread message")) {
    return "chat";
  }

  // Security notifications
  if (
    title.includes("login") ||
    title.includes("security") ||
    title.includes("password") ||
    title.includes("account") ||
    title.includes("locked") ||
    title.includes("unlocked") ||
    title.includes("failed") ||
    title.includes("suspicious")
  ) {
    return "security";
  }

  // System notifications
  if (
    title.includes("zone") ||
    title.includes("priority") ||
    title.includes("maintenance category") ||
    title.includes("shift preset") ||
    title.includes("buggy list") ||
    title.includes("system") ||
    title.includes("configuration")
  ) {
    return "system";
  }

  // User notifications (default for admin)
  return "user";
};

// Helper: Get icon for notification
const getNotificationIcon = (notification: Notification): React.ReactNode => {
  const category = getNotificationCategory(notification);
  const title = notification.title.toLowerCase();

  switch (category) {
    case "chat":
      return <MessageCircle size={18} className="text-blue-600" />;
    case "security":
      if (title.includes("locked") || title.includes("unlocked")) {
        return title.includes("locked") ? (
          <Lock size={18} className="text-red-600" />
        ) : (
          <Unlock size={18} className="text-green-600" />
        );
      }
      if (title.includes("password")) {
        return <Key size={18} className="text-orange-600" />;
      }
      return <Shield size={18} className="text-red-600" />;
    case "system":
      return <Settings size={18} className="text-purple-600" />;
    case "user":
      if (title.includes("created") || title.includes("added")) {
        return <UserPlus size={18} className="text-green-600" />;
      }
      if (title.includes("deleted") || title.includes("removed")) {
        return <UserMinus size={18} className="text-red-600" />;
      }
      if (title.includes("suspended")) {
        return <UserX size={18} className="text-orange-600" />;
      }
      if (title.includes("reactivated") || title.includes("activated")) {
        return <UserCheck size={18} className="text-green-600" />;
      }
      if (title.includes("role") || title.includes("assignment")) {
        return <UserCheck size={18} className="text-blue-600" />;
      }
      return <User size={18} className="text-slate-600" />;
    default:
      return <User size={18} className="text-slate-600" />;
  }
};

// Helper: Extract actor from notification message
const extractActor = (notification: Notification): string | undefined => {
  const message = notification.message;
  // Try to extract actor name from common patterns
  const patterns = [
    /by\s+([A-Z][a-z]+\s+[A-Z][a-z]+)/,
    /from\s+([A-Z][a-z]+\s+[A-Z][a-z]+)/,
    /User\s+([A-Z][a-z]+\s+[A-Z][a-z]+)/,
    /([A-Z][a-z]+\s+[A-Z][a-z]+)\s+(created|deleted|updated|changed)/,
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match) {
      return match[1];
    }
  }

  // Fallback: use raisedBy if available
  return notification.raisedBy;
};

// Helper: Format timestamp
const formatTimestamp = (timestamp: string): string => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffMs = now.getTime() - time.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return time.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

// Helper: Get priority color
const getPriorityColor = (priority: NotificationPriority): string => {
  switch (priority) {
    case NotificationPriority.Critical:
      return "#ff5f56"; // Red
    case NotificationPriority.High:
      return "#F6A723"; // Orange
    case NotificationPriority.Normal:
      return "#61b5ff"; // Blue
    default:
      return "#64748b";
  }
};

export const AdminNotificationPanel: React.FC<AdminNotificationPanelProps> = ({
  notifications,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
  onNotificationClick,
}) => {
  // Filter and enrich notifications
  const adminNotifications = useMemo(() => {
    return notifications.map((n) => ({
      ...n,
      category: getNotificationCategory(n),
      actor: extractActor(n),
      icon: getNotificationIcon(n),
    })) as AdminNotification[];
  }, [notifications]);

  // Sort: unread first, then by timestamp (newest first)
  const sortedNotifications = useMemo(() => {
    return [...adminNotifications].sort((a, b) => {
      if (a.isRead !== b.isRead) {
        return a.isRead ? 1 : -1;
      }
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  }, [adminNotifications]);

  const unreadCount = useMemo(() => {
    return sortedNotifications.filter((n) => !n.isRead).length;
  }, [sortedNotifications]);

  const handleNotificationClick = (notification: AdminNotification) => {
    onMarkAsRead(notification.id);
    onNotificationClick(notification);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed top-16 right-0 h-[calc(100vh-4rem)] w-[420px] shadow-2xl z-50 transform transition-transform duration-300 ease-in-out overflow-hidden" style={{ backgroundColor: '#16213e', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex flex-col" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="flex items-center justify-between p-6">
              <h2 className="text-xl font-manrope font-bold" style={{ color: '#ffffff' }}>
                Admin Notifications
              </h2>
              <button
                onClick={onClose}
                className="p-2 rounded-full transition-colors"
                style={{ color: 'rgba(223,230,242,0.6)' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <X size={20} />
              </button>
            </div>

            {/* Mark All as Read */}
            {unreadCount > 0 && (
              <div className="px-6 pb-4">
                <button
                  onClick={onMarkAllAsRead}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                  style={{ backgroundColor: '#0f3460', color: '#ffffff' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2a4d'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
                >
                  <CheckCircle size={14} />
                  Mark all as read ({unreadCount})
                </button>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3" style={{ backgroundColor: '#16213e' }}>
            {sortedNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64" style={{ color: 'rgba(223,230,242,0.6)' }}>
                <CheckCircle size={48} className="mb-4 opacity-50" style={{ color: 'rgba(223,230,242,0.6)' }} />
                <p className="text-lg font-semibold font-manrope" style={{ color: '#ffffff' }}>
                  No notifications
                </p>
                <p className="text-sm font-inter" style={{ color: 'rgba(223,230,242,0.6)' }}>
                  You're all caught up!
                </p>
              </div>
            ) : (
              sortedNotifications.map((notification) => {
                const priorityColor = getPriorityColor(notification.priority);
                const isUnread = !notification.isRead;

                return (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className="p-4 rounded-xl border cursor-pointer transition-all"
                    style={{
                      backgroundColor: isUnread ? '#1f2a44' : '#1a1a2e',
                      borderColor: 'rgba(255,255,255,0.1)',
                      borderRadius: '12px'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1f2a44'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isUnread ? '#1f2a44' : '#1a1a2e'}
                  >
                    {/* Header with Icon and Timestamp */}
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="p-1.5 rounded-lg"
                          style={{
                            backgroundColor: isUnread ? 'rgba(239,192,123,0.2)' : 'rgba(255,255,255,0.1)',
                            color: '#efc07b'
                          }}
                        >
                          {notification.icon}
                        </div>
                        <span
                          className="px-2 py-0.5 rounded-md text-xs font-semibold"
                          style={{
                            backgroundColor: `${priorityColor}20`,
                            color: priorityColor,
                            border: `1px solid ${priorityColor}40`,
                          }}
                        >
                          {notification.category?.toUpperCase()}
                        </span>
                        {isUnread && (
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: '#efc07b' }}
                          />
                        )}
                      </div>
                      <span className="text-xs flex items-center gap-1" style={{ color: 'rgba(223,230,242,0.6)' }}>
                        <Clock size={12} style={{ color: '#efc07b' }} />
                        {formatTimestamp(notification.timestamp)}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-manrope font-bold text-sm mb-2" style={{ color: '#ffffff' }}>
                      {notification.title}
                    </h3>

                    {/* Message */}
                    <p className="text-xs mb-3 font-inter leading-relaxed" style={{ color: 'rgba(223,230,242,0.6)' }}>
                      {notification.message}
                    </p>

                    {/* Actor and Additional Info */}
                    <div className="flex items-center gap-3 flex-wrap">
                      {notification.actor && (
                        <div className="flex items-center gap-1.5">
                          <User size={12} style={{ color: '#efc07b' }} />
                          <span className="text-xs font-semibold" style={{ color: '#ffffff' }}>
                            {notification.actor}
                          </span>
                        </div>
                      )}
                      {notification.zone && (
                        <div className="flex items-center gap-1.5">
                          <MapPin size={12} style={{ color: '#efc07b' }} />
                          <span className="text-xs font-semibold" style={{ color: 'rgba(223,230,242,0.6)' }}>
                            Zone {notification.zone}
                          </span>
                        </div>
                      )}
                      {notification.assignedBuggyId && (
                        <div className="flex items-center gap-1.5">
                          <Car size={12} style={{ color: '#efc07b' }} />
                          <span className="text-xs font-semibold" style={{ color: '#ffffff' }}>
                            Buggy {notification.assignedBuggyId}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Priority Badge (if critical) */}
                    {notification.priority === NotificationPriority.Critical && (
                      <div className="mt-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <AlertTriangle size={14} style={{ color: priorityColor }} />
                          <span
                            className="text-xs font-semibold"
                            style={{ color: priorityColor }}
                          >
                            Critical Priority
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
};

