import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  X,
  Car,
  MapPin,
  Clock,
  AlertTriangle,
  Crown,
  Shield,
  Wrench,
  CheckCircle2,
  Eye,
  Map,
  ChevronDown,
  ChevronUp,
  Filter,
} from "lucide-react";
import {
  Notification,
  NotificationType,
  NotificationPriority,
  ZoneId,
  RequestRaisedBy,
} from "../types";
import { useRole } from "../contexts/RoleContext";
import { filterNotificationsByZone } from "../utils/zoneFilters";

// --- HELPER FUNCTIONS ---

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

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const notificationDate = new Date(
    time.getFullYear(),
    time.getMonth(),
    time.getDate()
  );
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (notificationDate.getTime() === today.getTime()) return "Today";
  if (notificationDate.getTime() === yesterday.getTime()) return "Yesterday";

  return time.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: time.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
};

const getNotificationTypeColor = (type: NotificationType): string => {
  switch (type) {
    case NotificationType.Emergency:
      return "#AE2012"; // Red
    case NotificationType.VIP:
      return "#efc07b"; // Gold
    case NotificationType.Supervisor:
      return "#0f3460"; // Navy Blue
    case NotificationType.Driver:
      return "#0B6B2E"; // Forest Green
    case NotificationType.Maintenance:
      return "#16213e"; // Dark Grey
    default:
      return "#64748b";
  }
};

const getPriorityColor = (priority: NotificationPriority): string => {
  switch (priority) {
    case NotificationPriority.Critical:
      return "#ff5f56"; // Red
    case NotificationPriority.High:
      return "#ff9800"; // Orange
    case NotificationPriority.Normal:
      return "#61b5ff"; // Blue
    default:
      return "#64748b";
  }
};

const getNotificationTypeLabel = (type: NotificationType): string => {
  return type;
};

// --- COMPONENT ---

interface NotificationsPanelProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onAssignBuggy?: (id: string) => void;
  onViewOnMap?: (zone: ZoneId) => void;
}

export const NotificationsPanel: React.FC<NotificationsPanelProps> = ({
  notifications,
  onClose,
  onMarkAsRead,
  onAssignBuggy,
  onViewOnMap,
}) => {
  const { supervisorAssignedZone } = useRole();

  // Filter notifications by supervisor's assigned zone
  const filteredNotifications = useMemo(() => {
    if (supervisorAssignedZone) {
      return filterNotificationsByZone(notifications, supervisorAssignedZone);
    }
    return notifications;
  }, [notifications, supervisorAssignedZone]);

  // Group notifications by type
  const groupedNotifications = useMemo(() => {
    const groups: Record<NotificationType, Notification[]> = {
      [NotificationType.Emergency]: [],
      [NotificationType.VIP]: [],
      [NotificationType.Supervisor]: [],
      [NotificationType.Driver]: [],
      [NotificationType.Maintenance]: [],
    };

    filteredNotifications.forEach((notification) => {
      groups[notification.type].push(notification);
    });

    // Sort each group by timestamp (newest first), unread first
    Object.keys(groups).forEach((type) => {
      groups[type as NotificationType].sort((a, b) => {
        // Unread first
        if (a.isRead !== b.isRead) {
          return a.isRead ? 1 : -1;
        }
        // Then by timestamp (newest first)
        return (
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
      });
    });

    return groups;
  }, [filteredNotifications]);

  const handleMarkAsSeen = (id: string) => {
    onMarkAsRead(id);
  };

  const handleAssignBuggy = (id: string) => {
    if (onAssignBuggy) {
      onAssignBuggy(id);
    }
  };

  const handleViewOnMap = (zone: ZoneId) => {
    if (onViewOnMap) {
      onViewOnMap(zone);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed top-0 right-0 h-full w-[420px] shadow-2xl z-50 transform transition-transform duration-300 ease-in-out" style={{ backgroundColor: '#16213e', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex flex-col" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="flex items-center justify-between p-6">
              <h2 className="text-xl font-manrope font-bold" style={{ color: '#ffffff' }}>
                Notifications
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

            {/* Zone Indicator (for supervisors) */}
            {supervisorAssignedZone && (
              <div className="px-6 pb-4 flex items-center justify-end">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold font-inter" style={{ backgroundColor: '#1a1a2e', color: '#efc07b', border: '1px solid rgba(239,192,123,0.3)' }}>
                  <MapPin size={14} />
                  <span>Zone {supervisorAssignedZone}</span>
                </div>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ backgroundColor: '#16213e' }}>
            {[
              NotificationType.Emergency,
              NotificationType.VIP,
              NotificationType.Supervisor,
              NotificationType.Driver,
              NotificationType.Maintenance,
            ].map((type) => {
              const typeNotifications = groupedNotifications[type];
              if (typeNotifications.length === 0) return null;

              const typeColor = getNotificationTypeColor(type);

              return (
                <div key={type} className="space-y-3">
                  {/* Section Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-bold font-inter"
                        style={{
                          backgroundColor: `${typeColor}20`,
                          color: typeColor,
                          border: `1px solid ${typeColor}40`,
                        }}
                      >
                        {getNotificationTypeLabel(type)}
                      </span>
                      <span className="text-xs font-semibold font-inter" style={{ color: 'rgba(223,230,242,0.6)' }}>
                        {typeNotifications.length}
                      </span>
                    </div>
                  </div>

                  {/* Notification Cards */}
                  <div className="space-y-2">
                    {typeNotifications.map((notification) => {
                      const priorityColor = getPriorityColor(
                        notification.priority
                      );
                      const isUnread = !notification.isRead;

                      return (
                        <div
                          key={notification.id}
                          className="p-4 rounded-xl border transition-all cursor-pointer"
                          style={{
                            backgroundColor: isUnread ? '#1f2a44' : '#1a1a2e',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderRadius: '12px'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1f2a44'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isUnread ? '#1f2a44' : '#1a1a2e'}
                        >
                          {/* Title and Unread Indicator */}
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-manrope font-bold text-sm flex-1" style={{ color: '#ffffff' }}>
                              {notification.title}
                            </h3>
                            {isUnread && (
                              <div className="w-2 h-2 rounded-full ml-2 flex-shrink-0 mt-1.5" style={{ backgroundColor: '#efc07b' }} />
                            )}
                          </div>

                          {/* Message */}
                          <p className="text-xs mb-3 font-inter leading-relaxed" style={{ color: 'rgba(223,230,242,0.6)' }}>
                            {notification.message}
                          </p>

                          {/* Zone and Raised By */}
                          <div className="flex items-center gap-3 mb-3">
                            <div className="flex items-center gap-1">
                              <MapPin size={12} style={{ color: '#efc07b' }} />
                              <span className="text-xs font-semibold font-inter" style={{ color: 'rgba(223,230,242,0.6)' }}>
                                Zone {notification.zone}
                              </span>
                            </div>
                            {notification.raisedBy !== RequestRaisedBy.Guest &&
                              notification.raisedBy !== RequestRaisedBy.VIP && (
                                <div className="text-xs font-inter" style={{ color: 'rgba(223,230,242,0.6)' }}>
                                  Raised by {notification.raisedBy}
                                </div>
                              )}
                          </div>

                          {/* Priority Tag and Timestamp */}
                          <div className="flex items-center justify-between mb-3">
                            <span
                              className="px-2 py-0.5 rounded text-xs font-semibold font-inter"
                              style={{
                                backgroundColor: `${priorityColor}20`,
                                color: priorityColor,
                                border: `1px solid ${priorityColor}40`,
                              }}
                            >
                              {notification.priority}
                            </span>
                            <div className="flex items-center gap-1 text-xs font-inter" style={{ color: 'rgba(223,230,242,0.6)' }}>
                              <Clock size={12} style={{ color: '#efc07b' }} />
                              {notification.displayTime}
                            </div>
                          </div>

                          {/* Quick Actions */}
                          <div className="flex items-center gap-2 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                            {onAssignBuggy && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAssignBuggy(notification.id);
                                }}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all font-inter"
                                style={{ backgroundColor: '#0f3460', color: '#ffffff' }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2a4d'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
                              >
                                <Car size={12} />
                                Assign Buggy
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkAsSeen(notification.id);
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all font-inter"
                              style={{ backgroundColor: '#0f3460', color: '#ffffff' }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2a4d'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
                            >
                              <Eye size={12} />
                              Mark as Seen
                            </button>
                            {onViewOnMap && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewOnMap(notification.zone);
                                }}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all font-inter ml-auto"
                                style={{ backgroundColor: '#0f3460', color: '#ffffff' }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2a4d'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
                              >
                                <Map size={12} />
                                View on Map
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {filteredNotifications.length === 0 && (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <CheckCircle2 size={48} className="mb-4 opacity-50" />
                <p className="text-lg font-semibold font-manrope">
                  No notifications
                </p>
                <p className="text-sm font-inter">You're all caught up!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
