import React, { useMemo, useEffect } from "react";
import {
  X,
  Clock,
  Bell,
  Shield,
  MessageCircle,
  Wrench,
  AlertTriangle,
  ClipboardList,
} from "lucide-react";
import {
  Notification,
  NotificationType,
  NotificationPriority,
  RequestRaisedBy,
  ZoneId,
} from "../types";

// Driver Notification Section Categories
type NotificationSection = "TASKS" | "MESSAGES" | "BUGGY STATUS" | "EMERGENCY";

// Mock current driver info (in real app, this would come from context/props)
const CURRENT_DRIVER_ID = "DRV001";
const CURRENT_DRIVER_BUGGY_ID = "A12";

// Mock Driver Notifications with driver-specific fields
const DRIVER_MOCK_NOTIFICATIONS: Notification[] = [
  // EMERGENCY NOTIFICATIONS
  {
    id: "DN001",
    type: NotificationType.Emergency,
    priority: NotificationPriority.Critical,
    title: "Emergency Pickup Required",
    message: "Medical emergency at Villa 203. Immediate response needed.",
    zone: ZoneId.C,
    raisedBy: RequestRaisedBy.Emergency,
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    displayTime: "5 min ago",
    isRead: false,
    driverId: "DRV001",
    relatedRequestId: "R012",
  },

  // TASK NOTIFICATIONS
  {
    id: "DN002",
    type: NotificationType.VIP,
    priority: NotificationPriority.High,
    title: "VIP Pickup Assigned",
    message: "VIP guest pickup at Grand Lobby. Priority handling required. Guest name: Mr. Anderson.",
    zone: ZoneId.A,
    raisedBy: RequestRaisedBy.VIP,
    timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
    displayTime: "2 min ago",
    isRead: false,
    relatedRequestId: "R015",
    driverId: "DRV001",
  },
  {
    id: "DN003",
    type: NotificationType.Supervisor,
    priority: NotificationPriority.Normal,
    title: "Airport Transfer Scheduled",
    message: "Airport pickup scheduled for 3:00 PM at Villa 142. Guests: 4 passengers with luggage.",
    zone: ZoneId.D,
    raisedBy: RequestRaisedBy.Supervisor,
    timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
    displayTime: "25 min ago",
    isRead: false,
    relatedRequestId: "R016",
    driverId: "DRV001",
  },
  {
    id: "DN004",
    type: NotificationType.Supervisor,
    priority: NotificationPriority.Normal,
    title: "Beach Shuttle Service",
    message: "Multiple guests waiting at Beach Shack for return to resort. Estimated 6-8 passengers.",
    zone: ZoneId.B,
    raisedBy: RequestRaisedBy.Supervisor,
    timestamp: new Date(Date.now() - 40 * 60000).toISOString(),
    displayTime: "40 min ago",
    isRead: false,
    relatedRequestId: "R017",
    driverId: "DRV001",
  },
  {
    id: "DN005",
    type: NotificationType.Supervisor,
    priority: NotificationPriority.Normal,
    title: "Dining Transfer Request",
    message: "Pickup requested from Villa 88 to Main Dining Hall at 7:00 PM. 2 guests, anniversary celebration.",
    zone: ZoneId.E,
    raisedBy: RequestRaisedBy.Supervisor,
    timestamp: new Date(Date.now() - 55 * 60000).toISOString(),
    displayTime: "55 min ago",
    isRead: true,
    relatedRequestId: "R018",
    driverId: "DRV001",
  },
  {
    id: "DN006",
    type: NotificationType.Supervisor,
    priority: NotificationPriority.Normal,
    title: "Task Completed - Villa 105",
    message: "Pickup task at Villa 105 marked as completed. Great job on timely service!",
    zone: ZoneId.B,
    raisedBy: RequestRaisedBy.Supervisor,
    timestamp: new Date(Date.now() - 75 * 60000).toISOString(),
    displayTime: "1 hour ago",
    isRead: true,
    driverId: "DRV001",
    relatedRequestId: "R008",
  },

  // MESSAGE NOTIFICATIONS
  {
    id: "DN007",
    type: NotificationType.Supervisor,
    priority: NotificationPriority.High,
    title: "Route Change - Beach Road Closed",
    message: "Please take alternate route via Beach Road due to maintenance work. Expected to reopen at 5:00 PM.",
    zone: ZoneId.B,
    raisedBy: RequestRaisedBy.Supervisor,
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    displayTime: "15 min ago",
    isRead: false,
    driverId: "DRV001",
  },
  {
    id: "DN008",
    type: NotificationType.Supervisor,
    priority: NotificationPriority.Normal,
    title: "Shift Update",
    message: "Reminder: Your shift ends at 6:00 PM. Please complete current tasks by 5:45 PM for handover.",
    zone: ZoneId.A,
    raisedBy: RequestRaisedBy.Supervisor,
    timestamp: new Date(Date.now() - 90 * 60000).toISOString(),
    displayTime: "1.5 hours ago",
    isRead: true,
    driverId: "DRV001",
  },
  {
    id: "DN009",
    type: NotificationType.Driver,
    priority: NotificationPriority.Normal,
    title: "Break Reminder",
    message: "You've been on duty for 4 hours. Consider taking a 15-minute break at the next depot.",
    zone: ZoneId.A,
    raisedBy: RequestRaisedBy.Driver,
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
    displayTime: "30 min ago",
    isRead: true,
    driverId: "DRV001",
  },
  {
    id: "DN010",
    type: NotificationType.Supervisor,
    priority: NotificationPriority.Normal,
    title: "Performance Update",
    message: "Great work today! You've completed 12 trips with 100% on-time performance. Keep it up!",
    zone: ZoneId.A,
    raisedBy: RequestRaisedBy.Supervisor,
    timestamp: new Date(Date.now() - 180 * 60000).toISOString(),
    displayTime: "3 hours ago",
    isRead: true,
    driverId: "DRV001",
  },

  // BUGGY STATUS NOTIFICATIONS
  {
    id: "DN011",
    type: NotificationType.Maintenance,
    priority: NotificationPriority.Critical,
    title: "Low Battery Warning",
    message: "Your buggy battery is at 18%. Please proceed to nearest charging station immediately.",
    zone: ZoneId.A,
    raisedBy: RequestRaisedBy.Maintenance,
    timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
    displayTime: "10 min ago",
    isRead: false,
    assignedBuggyId: "A12",
    driverId: "DRV001",
  },
  {
    id: "DN012",
    type: NotificationType.Maintenance,
    priority: NotificationPriority.High,
    title: "Tire Pressure Alert",
    message: "Front left tire pressure is low. Please visit maintenance depot for inspection when convenient.",
    zone: ZoneId.A,
    raisedBy: RequestRaisedBy.Maintenance,
    timestamp: new Date(Date.now() - 50 * 60000).toISOString(),
    displayTime: "50 min ago",
    isRead: false,
    assignedBuggyId: "A12",
    driverId: "DRV001",
  },
  {
    id: "DN013",
    type: NotificationType.Maintenance,
    priority: NotificationPriority.Normal,
    title: "Scheduled Maintenance Reminder",
    message: "Your buggy A12 is due for scheduled maintenance tomorrow at 8:00 AM. Please park at Depot Zone A.",
    zone: ZoneId.A,
    raisedBy: RequestRaisedBy.Maintenance,
    timestamp: new Date(Date.now() - 120 * 60000).toISOString(),
    displayTime: "2 hours ago",
    isRead: true,
    assignedBuggyId: "A12",
    driverId: "DRV001",
  },

  // Notification for different driver (should be filtered out)
  {
    id: "DN014",
    type: NotificationType.Supervisor,
    priority: NotificationPriority.Normal,
    title: "Task for Another Driver",
    message: "Pickup at Villa 250. This is assigned to Driver 002.",
    zone: ZoneId.D,
    raisedBy: RequestRaisedBy.Supervisor,
    timestamp: new Date(Date.now() - 20 * 60000).toISOString(),
    displayTime: "20 min ago",
    isRead: false,
    driverId: "DRV002", // Different driver - will be filtered out
  },

  // Emergency for different driver (should be filtered out)
  {
    id: "DN015",
    type: NotificationType.Emergency,
    priority: NotificationPriority.Critical,
    title: "Emergency - Other Driver",
    message: "This emergency is assigned to another driver.",
    zone: ZoneId.F,
    raisedBy: RequestRaisedBy.Emergency,
    timestamp: new Date(Date.now() - 8 * 60000).toISOString(),
    displayTime: "8 min ago",
    isRead: false,
    driverId: "DRV003", // Different driver - will be filtered out
  },
];

// Helper Functions
const categorizeNotification = (
  notification: Notification
): NotificationSection | null => {
  const message = notification.message.toLowerCase();

  // EMERGENCY - highest priority
  if (notification.type === NotificationType.Emergency) {
    return "EMERGENCY";
  }

  // BUGGY STATUS - maintenance and buggy-related
  if (
    notification.type === NotificationType.Maintenance ||
    message.includes("buggy") ||
    message.includes("battery") ||
    message.includes("tire") ||
    notification.assignedBuggyId
  ) {
    return "BUGGY STATUS";
  }

  // TASKS - task assignments and updates (check BEFORE messages)
  if (
    notification.type === NotificationType.VIP ||
    message.includes("task") ||
    message.includes("pickup") ||
    message.includes("transfer") ||
    message.includes("shuttle") ||
    message.includes("airport") ||
    message.includes("dining") ||
    message.includes("beach") ||
    message.includes("villa") ||
    notification.relatedRequestId
  ) {
    return "TASKS";
  }

  // MESSAGES - supervisor instructions, announcements, breaks
  if (
    notification.type === NotificationType.Supervisor ||
    notification.type === NotificationType.Driver ||
    message.includes("route") ||
    message.includes("shift") ||
    message.includes("break") ||
    message.includes("performance") ||
    message.includes("reminder")
  ) {
    return "MESSAGES";
  }

  // Default to MESSAGES if not categorized
  return "MESSAGES";
};

const filterDriverNotifications = (
  notifications: Notification[],
  currentDriverId: string,
  currentBuggyId: string
): Notification[] => {
  return notifications.filter((notification) => {
    // Emergency notifications - only if assigned to this driver
    if (notification.type === NotificationType.Emergency) {
      return notification.driverId === currentDriverId;
    }

    // Buggy alerts - only for driver's assigned buggy
    if (notification.assignedBuggyId) {
      return (
        notification.assignedBuggyId === currentBuggyId &&
        notification.driverId === currentDriverId
      );
    }

    // All other notifications - only if addressed to this driver
    return notification.driverId === currentDriverId;
  });
};

const getNotificationIcon = (notification: Notification) => {
  const section = categorizeNotification(notification);

  switch (section) {
    case "EMERGENCY":
      return AlertTriangle;
    case "TASKS":
      return ClipboardList;
    case "MESSAGES":
      return notification.type === NotificationType.Supervisor
        ? Shield
        : MessageCircle;
    case "BUGGY STATUS":
      return Wrench;
    default:
      return Bell;
  }
};

const getStatusTagStyle = (notification: Notification) => {
  if (!notification.isRead) {
    if (notification.priority === NotificationPriority.Critical) {
      return {
        label: "Urgent",
        className:
          "px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700 border border-red-300",
      };
    }
    return {
      label: "New",
      className:
        "px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-300",
    };
  }
  return {
    label: "Info",
    className:
      "px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-300",
  };
};

// Component Props
interface DriverNotificationPanelProps {
  notifications?: Notification[];
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onNotificationClick: (notification: Notification) => void;
  currentDriverId?: string;
  currentBuggyId?: string;
}

export const DriverNotificationPanel: React.FC<
  DriverNotificationPanelProps
> = ({
  notifications = DRIVER_MOCK_NOTIFICATIONS,
  onClose,
  onMarkAsRead,
  onNotificationClick,
  currentDriverId = CURRENT_DRIVER_ID,
  currentBuggyId = CURRENT_DRIVER_BUGGY_ID,
}) => {
  // Body scroll lock
  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  // Filter notifications for current driver
  const driverNotifications = useMemo(() => {
    return filterDriverNotifications(
      notifications,
      currentDriverId,
      currentBuggyId
    );
  }, [notifications, currentDriverId, currentBuggyId]);

  // Group notifications by section
  const groupedNotifications = useMemo(() => {
    const groups: Record<NotificationSection, Notification[]> = {
      EMERGENCY: [],
      TASKS: [],
      MESSAGES: [],
      "BUGGY STATUS": [],
    };

    driverNotifications.forEach((notification) => {
      const section = categorizeNotification(notification);
      if (section) {
        groups[section].push(notification);
      }
    });

    // Sort each group: unread first, then by timestamp (newest first)
    Object.keys(groups).forEach((section) => {
      groups[section as NotificationSection].sort((a, b) => {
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
  }, [driverNotifications]);

  // Define section order (Emergency first, then Tasks, Messages, Buggy Status)
  const sectionOrder: NotificationSection[] = [
    "EMERGENCY",
    "TASKS",
    "MESSAGES",
    "BUGGY STATUS",
  ];

  // Get section header styling
  const getSectionHeaderStyle = (section: NotificationSection) => {
    switch (section) {
      case "EMERGENCY":
        return "text-red-700 bg-red-50 border-red-200";
      case "TASKS":
        return "text-blue-700 bg-blue-50 border-blue-200";
      case "MESSAGES":
        return "text-purple-700 bg-purple-50 border-purple-200";
      case "BUGGY STATUS":
        return "text-orange-700 bg-orange-50 border-orange-200";
    }
  };

  const handleNotificationClick = (notification: Notification) => {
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
      <div className="fixed top-0 right-0 h-full w-[420px] bg-white shadow-2xl border-l border-slate-200 z-50 transform transition-transform duration-300 ease-in-out">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex flex-col border-b border-slate-200 bg-white">
            <div className="flex items-center justify-between p-6">
              <div>
                <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
                  Notifications
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Driver Alerts & Updates
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Content - Scrollable Grouped Notifications */}
          <div className="flex-1 overflow-y-auto">
            {driverNotifications.length > 0 ? (
              <div className="p-6 space-y-6">
                {sectionOrder.map((section) => {
                  const sectionNotifications = groupedNotifications[section];
                  if (sectionNotifications.length === 0) return null;

                  return (
                    <div key={section} className="space-y-3">
                      {/* Section Header */}
                      <div
                        className={`sticky top-0 z-10 px-4 py-2 rounded-lg border font-manrope font-bold text-sm uppercase tracking-wider ${getSectionHeaderStyle(
                          section
                        )}`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{section}</span>
                          <span className="text-xs font-semibold opacity-70">
                            {sectionNotifications.length}
                          </span>
                        </div>
                      </div>

                      {/* Notification Cards */}
                      <div className="space-y-2">
                        {sectionNotifications.map((notification) => {
                          const Icon = getNotificationIcon(notification);
                          const statusTag = getStatusTagStyle(notification);
                          const isUnread = !notification.isRead;

                          return (
                            <div
                              key={notification.id}
                              onClick={() => handleNotificationClick(notification)}
                              className={`
                                p-4 rounded-xl border transition-all cursor-pointer
                                ${
                                  isUnread
                                    ? "bg-blue-50 border-blue-200 shadow-sm"
                                    : "bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm"
                                }
                              `}
                            >
                              {/* Icon + Title + Unread Indicator */}
                              <div className="flex items-start gap-3 mb-2">
                                <div
                                  className={`
                                    p-2 rounded-lg flex-shrink-0
                                    ${
                                      isUnread
                                        ? "bg-blue-100 text-[#0f3460]"
                                        : "bg-slate-100 text-slate-600"
                                    }
                                  `}
                                >
                                  <Icon size={18} />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-start justify-between">
                                    <h3
                                      className={`font-manrope font-bold text-sm flex-1 ${
                                        isUnread
                                          ? "text-[#0f3460]"
                                          : "text-slate-800"
                                      }`}
                                    >
                                      {notification.title}
                                    </h3>
                                    {isUnread && (
                                      <div className="w-2 h-2 rounded-full bg-blue-500 ml-2 flex-shrink-0 mt-1.5" />
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Message */}
                              <p className="text-xs text-slate-600 mb-3 font-inter leading-relaxed pl-11">
                                {notification.message}
                              </p>

                              {/* Status Tag and Timestamp */}
                              <div className="flex items-center justify-between pl-11">
                                <span className={statusTag.className}>
                                  {statusTag.label}
                                </span>
                                <div className="flex items-center gap-1 text-xs text-slate-400 font-inter">
                                  <Clock size={12} />
                                  {notification.displayTime}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 p-6">
                <Bell size={48} className="mb-4 opacity-50" />
                <p className="text-lg font-semibold font-manrope">
                  No notifications
                </p>
                <p className="text-sm font-inter text-center">
                  You're all caught up!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
