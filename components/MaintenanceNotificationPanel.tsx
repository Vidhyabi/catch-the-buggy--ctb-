import React, { useMemo } from "react";
import {
  X,
  Car,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  User,
  CheckCircle,
} from "lucide-react";
import { Notification, NotificationPriority, ZoneId } from "../types";

interface MaintenanceNotificationPanelProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onNotificationClick: (notification: Notification) => void;
}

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

// Helper: Format timestamp
const formatTimestamp = (timestamp: string): string => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffMs = now.getTime() - time.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  return time.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

// Helper: Extract buggy ID from notification message
const extractBuggyId = (message: string): string | null => {
  const match =
    message.match(/Buggy\s+([A-Z]\d+)/i) || message.match(/([A-Z]\d+)/);
  return match ? match[1] : null;
};

export const MaintenanceNotificationPanel: React.FC<
  MaintenanceNotificationPanelProps
> = ({
  notifications,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
  onNotificationClick,
}) => {
  // Filter maintenance-related notifications
  const maintenanceNotifications = useMemo(() => {
    return notifications.filter((n) => {
      // Include maintenance type notifications
      if (n.type === "Maintenance") return true;
      // Include notifications mentioning buggies
      const buggyId = extractBuggyId(n.message);
      return buggyId !== null;
    });
  }, [notifications]);

  // Sort: unread first, then by timestamp (newest first)
  const sortedNotifications = useMemo(() => {
    return [...maintenanceNotifications].sort((a, b) => {
      if (a.isRead !== b.isRead) {
        return a.isRead ? 1 : -1;
      }
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  }, [maintenanceNotifications]);

  const unreadCount = useMemo(() => {
    return sortedNotifications.filter((n) => !n.isRead).length;
  }, [sortedNotifications]);

  const handleNotificationClick = (notification: Notification) => {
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
      <div className="fixed top-16 right-0 h-[calc(100vh-4rem)] w-[420px] bg-white shadow-2xl border-l border-slate-200 z-50 transform transition-transform duration-300 ease-in-out overflow-hidden">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex flex-col border-b border-slate-200 bg-white">
            <div className="flex items-center justify-between p-6">
              <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
                Notifications
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Mark All as Read */}
            {unreadCount > 0 && (
              <div className="px-6 pb-4">
                <button
                  onClick={onMarkAllAsRead}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0f3460] hover:bg-slate-100 transition-colors"
                >
                  <CheckCircle size={14} />
                  Mark all as read
                </button>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {sortedNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <CheckCircle2 size={48} className="mb-4 opacity-50" />
                <p className="text-lg font-semibold font-manrope">
                  No notifications
                </p>
                <p className="text-sm font-inter">You're all caught up!</p>
              </div>
            ) : (
              sortedNotifications.map((notification) => {
                const priorityColor = getPriorityColor(notification.priority);
                const isUnread = !notification.isRead;
                const buggyId = extractBuggyId(notification.message);

                return (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`
                      p-4 rounded-xl border-2 cursor-pointer transition-all
                      ${
                        isUnread
                          ? "bg-blue-50 border-blue-200 shadow-sm"
                          : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm"
                      }
                    `}
                    style={{
                      borderColor: isUnread
                        ? priorityColor + "40"
                        : priorityColor + "20",
                      boxShadow: isUnread
                        ? `0 0 0 1px ${priorityColor}40, 0 2px 4px -1px rgba(0, 0, 0, 0.1)`
                        : undefined,
                    }}
                  >
                    {/* Priority Indicator */}
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {notification.priority ===
                          NotificationPriority.Critical && (
                          <AlertTriangle
                            size={16}
                            style={{ color: priorityColor }}
                          />
                        )}
                        <span
                          className="px-2 py-0.5 rounded-md text-xs font-semibold"
                          style={{
                            backgroundColor: `${priorityColor}20`,
                            color: priorityColor,
                          }}
                        >
                          {notification.priority}
                        </span>
                        {isUnread && (
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: priorityColor }}
                          />
                        )}
                      </div>
                      <span className="text-xs text-slate-400">
                        {formatTimestamp(notification.timestamp)}
                      </span>
                    </div>

                    {/* Title */}
                    <h3
                      className={`font-manrope font-bold text-sm mb-2 ${
                        isUnread ? "text-[#0f3460]" : "text-slate-800"
                      }`}
                    >
                      {notification.title}
                    </h3>

                    {/* Message */}
                    <p className="text-xs text-slate-600 mb-3 font-inter leading-relaxed">
                      {notification.message}
                    </p>

                    {/* Buggy ID and Zone */}
                    <div className="flex items-center gap-3 mb-2">
                      {buggyId && (
                        <>
                          <div className="flex items-center gap-1.5">
                            <Car size={14} className="text-slate-500" />
                            <span className="text-xs font-semibold text-slate-700">
                              Buggy {buggyId}
                            </span>
                          </div>
                          {notification.zone && (
                            <div className="flex items-center gap-1.5">
                              <MapPin size={14} className="text-slate-500" />
                              <span className="text-xs font-semibold text-slate-600">
                                Zone {notification.zone}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Raised By (if available) */}
                    {notification.raisedBy && (
                      <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100">
                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center">
                          <User size={12} className="text-slate-600" />
                        </div>
                        <span className="text-xs text-slate-500">
                          Raised by {notification.raisedBy}
                        </span>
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
