import React, { useState } from "react";
import {
  Bell,
  AlertCircle,
  Crown,
  Shield,
  CheckCircle,
  X,
  Clock,
} from "lucide-react";
import { Notification, NotificationType, NotificationPriority } from "../types";

// Mock notifications for driver
const MOCK_DRIVER_NOTIFICATIONS: Notification[] = [
  {
    id: "N001",
    type: NotificationType.VIP,
    priority: NotificationPriority.High,
    title: "VIP Request Assigned",
    message: "VIP pickup request at Grand Lobby has been assigned to you.",
    zone: "A" as any,
    raisedBy: "VIP" as any,
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    displayTime: "5 min ago",
    isRead: false,
    relatedRequestId: "R005",
  },
  {
    id: "N002",
    type: NotificationType.Supervisor,
    priority: NotificationPriority.High,
    title: "Route Update",
    message:
      "Please take the alternate route via Beach Road due to maintenance.",
    zone: "B" as any,
    raisedBy: "Supervisor" as any,
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    displayTime: "15 min ago",
    isRead: false,
    relatedRequestId: "R007",
  },
  {
    id: "N003",
    type: NotificationType.Driver,
    priority: NotificationPriority.Normal,
    title: "Break Reminder",
    message: "You've been on duty for 4 hours. Consider taking a break.",
    zone: "A" as any,
    raisedBy: "Driver" as any,
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
    displayTime: "30 min ago",
    isRead: true,
  },
  {
    id: "N004",
    type: NotificationType.Maintenance,
    priority: NotificationPriority.Critical,
    title: "Buggy Maintenance",
    message:
      "Your assigned buggy A12 requires battery check. Please visit maintenance bay.",
    zone: "A" as any,
    raisedBy: "Maintenance" as any,
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    displayTime: "45 min ago",
    isRead: true,
    relatedRequestId: "R011",
  },
];

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case NotificationType.Emergency:
      return AlertCircle;
    case NotificationType.VIP:
      return Crown;
    case NotificationType.Supervisor:
      return Shield;
    default:
      return Bell;
  }
};

const getNotificationColor = (
  type: NotificationType,
  priority: NotificationPriority
) => {
  if (priority === NotificationPriority.Critical) {
    return "bg-red-100 text-red-700 border-red-300";
  }
  if (priority === NotificationPriority.High) {
    return "bg-yellow-100 text-yellow-700 border-yellow-300";
  }
  return "bg-blue-100 text-blue-700 border-blue-300";
};

export const DriverNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>(
    MOCK_DRIVER_NOTIFICATIONS
  );

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="w-full px-6 py-6 relative pr-[400px]">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-manrope font-bold text-slate-900 mb-2">
              Notifications
            </h1>
            <p className="text-sm text-slate-600">
              {unreadCount > 0
                ? `${unreadCount} unread notification${
                    unreadCount > 1 ? "s" : ""
                  }`
                : "All caught up!"}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 transition-colors text-sm"
            >
              Mark all as read
            </button>
          )}
        </div>

        <div className="space-y-3">
          {notifications.map((notification) => {
            const Icon = getNotificationIcon(notification.type);
            const isUnread = !notification.isRead;

            return (
              <div
                key={notification.id}
                className={`bg-white rounded-xl p-4 border transition-all ${
                  isUnread
                    ? "border-[#0f3460] shadow-sm bg-blue-50/30"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`p-2 rounded-lg ${getNotificationColor(
                      notification.type,
                      notification.priority
                    )}`}
                  >
                    <Icon size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {notification.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">
                          {notification.message}
                        </p>
                      </div>
                      {isUnread && (
                        <button
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="p-1 hover:bg-slate-100 rounded-full transition-colors"
                        >
                          <X size={16} className="text-slate-400" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <Clock size={12} />
                        <span>{notification.displayTime}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold border ${getNotificationColor(
                          notification.type,
                          notification.priority
                        )}`}
                      >
                        {notification.priority}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {notifications.length === 0 && (
          <div className="bg-white rounded-xl p-12 border border-slate-200 text-center">
            <Bell size={48} className="text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No notifications</p>
          </div>
        )}
      </div>
    </div>
  );
};
