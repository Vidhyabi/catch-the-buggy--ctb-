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
  const [selectedZone, setSelectedZone] = useState<ZoneId | null>(null);
  const [isZoneDropdownOpen, setIsZoneDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsZoneDropdownOpen(false);
      }
    };

    if (isZoneDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isZoneDropdownOpen]);

  // Filter notifications by selected zone
  const filteredNotifications = useMemo(() => {
    if (!selectedZone) return notifications;
    return notifications.filter((n) => n.zone === selectedZone);
  }, [notifications, selectedZone]);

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
      <div className="fixed top-0 right-0 h-full w-[420px] bg-white shadow-2xl border-l border-slate-200 z-50 transform transition-transform duration-300 ease-in-out">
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

            {/* Filter Section */}
            <div className="px-6 pb-4 flex items-center justify-end">
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsZoneDropdownOpen(!isZoneDropdownOpen)}
                  className={`
                    flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold font-inter transition-all border
                    ${
                      selectedZone
                        ? "bg-[#efc07b] text-[#0f3460] border-[#efc07b]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-[#efc07b]/50 hover:text-[#0f3460]"
                    }
                  `}
                >
                  <Filter size={14} />
                  <span>
                    {selectedZone ? `Zone ${selectedZone}` : "All Zones"}
                  </span>
                  {isZoneDropdownOpen ? (
                    <ChevronUp size={14} />
                  ) : (
                    <ChevronDown size={14} />
                  )}
                </button>

                {/* Zone Dropdown */}
                {isZoneDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
                    <button
                      onClick={() => {
                        setSelectedZone(null);
                        setIsZoneDropdownOpen(false);
                      }}
                      className={`
                        w-full text-left px-4 py-2 text-xs font-semibold font-inter transition-colors
                        ${
                          !selectedZone
                            ? "bg-[#efc07b]/20 text-[#0f3460]"
                            : "text-slate-600 hover:bg-slate-50"
                        }
                      `}
                    >
                      All Zones
                    </button>
                    {Object.values(ZoneId).map((zone) => (
                      <button
                        key={zone}
                        onClick={() => {
                          setSelectedZone(zone);
                          setIsZoneDropdownOpen(false);
                        }}
                        className={`
                          w-full text-left px-4 py-2 text-xs font-semibold font-inter transition-colors border-t border-slate-100
                          ${
                            selectedZone === zone
                              ? "bg-[#efc07b]/20 text-[#0f3460]"
                              : "text-slate-600 hover:bg-slate-50"
                          }
                        `}
                      >
                        Zone {zone}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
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
                          backgroundColor: `${typeColor}15`,
                          color: typeColor,
                          border: `1px solid ${typeColor}30`,
                        }}
                      >
                        {getNotificationTypeLabel(type)}
                      </span>
                      <span className="text-xs font-semibold text-slate-400 font-inter">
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
                          className={`
                            p-4 rounded-xl border transition-all cursor-pointer
                            ${
                              isUnread
                                ? "bg-blue-50 border-blue-200 shadow-sm"
                                : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm"
                            }
                          `}
                        >
                          {/* Title and Unread Indicator */}
                          <div className="flex items-start justify-between mb-2">
                            <h3
                              className={`font-manrope font-bold text-sm flex-1 ${
                                isUnread ? "text-[#0f3460]" : "text-slate-800"
                              }`}
                            >
                              {notification.title}
                            </h3>
                            {isUnread && (
                              <div className="w-2 h-2 rounded-full bg-blue-500 ml-2 flex-shrink-0 mt-1.5" />
                            )}
                          </div>

                          {/* Message */}
                          <p className="text-xs text-slate-600 mb-3 font-inter leading-relaxed">
                            {notification.message}
                          </p>

                          {/* Zone and Raised By */}
                          <div className="flex items-center gap-3 mb-3">
                            <div className="flex items-center gap-1">
                              <MapPin size={12} className="text-slate-400" />
                              <span className="text-xs font-semibold text-slate-600 font-inter">
                                Zone {notification.zone}
                              </span>
                            </div>
                            {notification.raisedBy !== RequestRaisedBy.Guest &&
                              notification.raisedBy !== RequestRaisedBy.VIP && (
                                <div className="text-xs text-slate-500 font-inter">
                                  Raised by {notification.raisedBy}
                                </div>
                              )}
                          </div>

                          {/* Priority Tag and Timestamp */}
                          <div className="flex items-center justify-between mb-3">
                            <span
                              className="px-2 py-0.5 rounded text-xs font-semibold font-inter"
                              style={{
                                backgroundColor: `${priorityColor}15`,
                                color: priorityColor,
                                border: `1px solid ${priorityColor}30`,
                              }}
                            >
                              {notification.priority}
                            </span>
                            <div className="flex items-center gap-1 text-xs text-slate-400 font-inter">
                              <Clock size={12} />
                              {notification.displayTime}
                            </div>
                          </div>

                          {/* Quick Actions */}
                          <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                            {onAssignBuggy && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAssignBuggy(notification.id);
                                }}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all font-inter"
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
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-all font-inter"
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
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-all font-inter ml-auto"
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
