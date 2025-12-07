import React, { useState, useMemo, useEffect } from "react";
import {
  LayoutDashboard,
  Car,
  Users,
  Briefcase,
  FileText,
  Bell,
  Search,
  Settings,
  ChevronDown,
  Map,
  Home,
  MessageCircle,
} from "lucide-react";
import { Dashboard } from "./components/Dashboard";
import { Buggies } from "./components/Buggies";
import { Drivers } from "./components/Drivers";
import { Staff } from "./components/Staff";
import { Requests } from "./components/Requests";
import { NotificationsPanel } from "./components/NotificationsPanel";
import { RoleSwitchDrawer } from "./components/RoleSwitchDrawer";
import { DriverDashboard } from "./components/DriverDashboard";
import { DriverMap } from "./components/DriverMap";
import { DriverBuggy } from "./components/DriverBuggy";
import { DriverChat } from "./components/DriverChat";
import { DriverNotifications } from "./components/DriverNotifications";
import { DriverNotificationPanel } from "./components/DriverNotificationPanel";
import { MaintenanceDashboard } from "./components/MaintenanceDashboard";
import { MaintenanceBuggies } from "./components/MaintenanceBuggies";
import { SupervisorDashboard } from "./components/SupervisorDashboard";
import { SupervisorChat } from "./components/SupervisorChat";
import { AdminDashboard } from "./components/AdminDashboard";
import { RoleProvider, useRole } from "./contexts/RoleContext";
import {
  Notification,
  NotificationType,
  NotificationPriority,
  ZoneId,
  RequestRaisedBy,
} from "./types";

// Define the navigation tabs for Operations
const OPS_NAV_TABS = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Map", icon: Map },
  { name: "Buggies", icon: Car },
  { name: "Drivers", icon: Users },
  { name: "Staff", icon: Briefcase },
  { name: "Requests", icon: FileText },
];

// Define the navigation tabs for Driver
const DRIVER_NAV_TABS = [
  { name: "Dashboard", icon: Home },
  { name: "Buggy", icon: Car },
  { name: "Map", icon: Map },
  { name: "Chat", icon: MessageCircle },
];

// Define the navigation tabs for Maintenance Staff
const MAINTENANCE_NAV_TABS = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Buggies", icon: Car },
  { name: "Staff", icon: Users },
  { name: "Chat", icon: MessageCircle },
  { name: "Notifications", icon: Bell },
];

// Helper function to format timestamps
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

// Mock notification data
const createMockNotifications = (): Notification[] => {
  const now = new Date();
  const notifications: Notification[] = [
    // Emergency
    {
      id: "N001",
      type: NotificationType.Emergency,
      priority: NotificationPriority.Critical,
      title: "Medical Emergency",
      message:
        "Medical emergency reported at Villa 110. Immediate response required.",
      zone: ZoneId.B,
      raisedBy: RequestRaisedBy.Emergency,
      timestamp: new Date(now.getTime() - 2 * 60000).toISOString(), // 2 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 2 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R013",
    },
    {
      id: "N002",
      type: NotificationType.Emergency,
      priority: NotificationPriority.Critical,
      title: "Emergency Response Completed",
      message:
        "Emergency response at Beach Shack has been completed successfully.",
      zone: ZoneId.E,
      raisedBy: RequestRaisedBy.Emergency,
      timestamp: new Date(now.getTime() - 35 * 60000).toISOString(), // 35 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 35 * 60000).toISOString()
      ),
      isRead: true,
      relatedRequestId: "R014",
    },
    // VIP
    {
      id: "N003",
      type: NotificationType.VIP,
      priority: NotificationPriority.High,
      title: "VIP Request Pending",
      message:
        "VIP guest at Villa 105 has requested pickup. Priority handling required.",
      zone: ZoneId.B,
      raisedBy: RequestRaisedBy.VIP,
      timestamp: new Date(now.getTime() - 1 * 60000).toISOString(), // 1 min ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 1 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R005",
    },
    {
      id: "N004",
      type: NotificationType.VIP,
      priority: NotificationPriority.High,
      title: "VIP Request Assigned",
      message:
        "VIP request from Grand Lobby has been assigned to driver Jessica Lee.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.VIP,
      timestamp: new Date(now.getTime() - 3 * 60000).toISOString(), // 3 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 3 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R012",
    },
    // Supervisor
    {
      id: "N005",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.High,
      title: "Zone Coordination Required",
      message:
        "Supervisor request: Handle VIP request at Villa 102. Zone A coordination needed.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 4 * 60000).toISOString(), // 4 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 4 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R007",
    },
    {
      id: "N006",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Critical,
      title: "Routing Issue Resolved",
      message:
        "Routing issue in Zone C has been resolved by driver Alex Rodriguez.",
      zone: ZoneId.C,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 10 * 60000).toISOString(), // 10 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 10 * 60000).toISOString()
      ),
      isRead: true,
      relatedRequestId: "R008",
    },
    // Driver
    {
      id: "N007",
      type: NotificationType.Driver,
      priority: NotificationPriority.Normal,
      title: "Driver Break Request",
      message: "Driver has requested break time. Current location: Zone A.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Driver,
      timestamp: new Date(now.getTime() - 6 * 60000).toISOString(), // 6 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 6 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R009",
    },
    {
      id: "N008",
      type: NotificationType.Driver,
      priority: NotificationPriority.Normal,
      title: "Equipment Check Completed",
      message:
        "Driver Mike Thompson has completed equipment check at Workshop.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Driver,
      timestamp: new Date(now.getTime() - 20 * 60000).toISOString(), // 20 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 20 * 60000).toISOString()
      ),
      isRead: true,
      relatedRequestId: "R010",
    },
    // Maintenance
    {
      id: "N009",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Critical,
      title: "Buggy Maintenance Required",
      message:
        "Buggy A3 requires immediate maintenance. Low battery and mechanical issues reported.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Maintenance,
      timestamp: new Date(now.getTime() - 3 * 60000).toISOString(), // 3 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 3 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R011",
    },
    {
      id: "N010",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Normal,
      title: "Charging Station Repair",
      message:
        "Charging station repair in progress at Zone D. Assigned to driver Patricia Moore.",
      zone: ZoneId.D,
      raisedBy: RequestRaisedBy.Maintenance,
      timestamp: new Date(now.getTime() - 7 * 60000).toISOString(), // 7 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 7 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R012",
    },
    {
      id: "N011",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Normal,
      title: "Scheduled Maintenance",
      message:
        "Routine maintenance scheduled for Buggy #12 has been completed.",
      zone: ZoneId.B,
      raisedBy: RequestRaisedBy.Maintenance,
      timestamp: new Date(now.getTime() - 60 * 60000).toISOString(), // 1 hour ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 60 * 60000).toISOString()
      ),
      isRead: true,
    },
  ];

  return notifications;
};

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
  const [isDriverNotificationPanelOpen, setIsDriverNotificationPanelOpen] =
    useState(false);
  const [isRoleDrawerOpen, setIsRoleDrawerOpen] = useState(false);
  const { activeRole } = useRole();
  const [notifications, setNotifications] = useState<Notification[]>(
    createMockNotifications()
  );

  // Listen for custom event to switch to Map tab
  useEffect(() => {
    const handleSwitchToMapTab = (e: Event) => {
      const customEvent = e as CustomEvent;
      // Switch if from DriverMapPreview or DriverQuickActions
      if (
        customEvent.detail?.source === "DriverMapPreview" ||
        customEvent.detail?.source === "DriverQuickActions"
      ) {
        console.log("Switching to Map tab via custom event");
        setActiveTab("Map");

        // If there's a pending directions request, ensure it's processed
        // The Map component will pick it up when it mounts
        if ((window as any).__pendingDriverDirections) {
          console.log(
            "Pending directions found, Map component will process it"
          );
        }
      }
    };
    window.addEventListener("switchToMapTab", handleSwitchToMapTab);
    return () => {
      window.removeEventListener("switchToMapTab", handleSwitchToMapTab);
    };
  }, []);

  // Calculate unread count
  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.isRead).length;
  }, [notifications]);

  // Handle mark as read
  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  // Handle assign buggy (placeholder)
  const handleAssignBuggy = (id: string) => {
    console.log("Assign buggy for notification:", id);
    // TODO: Implement buggy assignment logic
  };

  // Handle view on map (placeholder)
  const handleViewOnMap = (zone: ZoneId) => {
    console.log("View zone on map:", zone);
    setActiveTab("Dashboard");
    setIsNotificationPanelOpen(false);
    // TODO: Implement map navigation with zone highlight
  };

  // Handle driver notification click
  const handleDriverNotificationClick = (notification: Notification) => {
    // Categorize and navigate
    const message = notification.message.toLowerCase();

    if (
      notification.type === NotificationType.Supervisor ||
      message.includes("message") ||
      message.includes("instruction")
    ) {
      setActiveTab("Chat");
    } else if (
      notification.type === NotificationType.Maintenance ||
      message.includes("buggy") ||
      message.includes("battery")
    ) {
      setActiveTab("Buggy");
    } else if (
      message.includes("task") ||
      message.includes("assigned") ||
      message.includes("pickup")
    ) {
      setActiveTab("Dashboard");
    } else {
      setActiveTab("Dashboard"); // Default
    }

    handleMarkAsRead(notification.id);
    setIsDriverNotificationPanelOpen(false);
  };

  const isDriver = activeRole === "driver";
  const isSupervisor = activeRole === "zone_supervisor";
  const isMaintenance = activeRole === "maintenance_staff";

  // Filter nav tabs based on role
  const navTabs = isDriver
    ? DRIVER_NAV_TABS
    : isSupervisor
    ? OPS_NAV_TABS.filter((tab) => tab.name !== "Map" && tab.name !== "Staff")
    : isMaintenance
    ? MAINTENANCE_NAV_TABS
    : OPS_NAV_TABS;

  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-50 font-inter text-slate-900">
      {/* Top App Bar */}
      <header
        className={`flex-none h-16 px-6 flex items-center justify-between border-b sticky top-0 z-50 ${
          isDriver
            ? "bg-slate-50/95 backdrop-blur-sm border-slate-100"
            : "bg-white/90 backdrop-blur-md border-slate-200"
        }`}
      >
        {/* Left: Logo */}
        <div className="flex items-center gap-3 w-64">
          <div
            className={`w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0f3460] to-[#1a1a2e] flex items-center justify-center border border-white/10 ${
              isDriver ? "shadow-md" : "shadow-lg"
            }`}
          >
            <div className="w-4 h-4 rounded-full border-2 border-[#efc07b]" />
          </div>
          <div>
            <h1 className="font-manrope font-bold text-lg tracking-tight text-slate-900">
              Catch The Buggy
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
              {isDriver
                ? "Driver"
                : isMaintenance
                ? "MAINTENANCE OPS"
                : isSupervisor
                ? "Zone Supervisor"
                : "Resort Ops"}
            </p>
          </div>
        </div>

        {/* Center: Main Nav */}
        <nav
          className={`flex items-center gap-1 p-1 rounded-full border ${
            isDriver
              ? "bg-slate-50 border-slate-200"
              : "bg-slate-100 border-slate-200"
          }`}
        >
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.name;
            const Icon = tab.icon;
            return (
              <button
                key={tab.name}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log(
                    "Tab clicked:",
                    tab.name,
                    "Current activeTab:",
                    activeTab
                  );
                  setActiveTab((prev) => {
                    console.log(
                      "setActiveTab called, prev:",
                      prev,
                      "new:",
                      tab.name
                    );
                    return tab.name;
                  });
                }}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300
                  ${
                    isActive
                      ? isDriver
                        ? "bg-slate-100 text-[#0f3460] shadow-sm"
                        : "bg-white text-[#0f3460] shadow-sm ring-1 ring-slate-200"
                      : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                  }
                `}
              >
                <Icon
                  size={16}
                  className={
                    isActive
                      ? isDriver
                        ? "text-[#0f3460]"
                        : "text-[#efc07b]"
                      : ""
                  }
                />
                {tab.name}
              </button>
            );
          })}

          {/* Chat Tab - Only for Zone Supervisors (Maintenance Staff has Chat in navTabs) */}
          {!isDriver && activeRole === "zone_supervisor" && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActiveTab("Chat");
              }}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300
                ${
                  activeTab === "Chat"
                    ? "bg-white text-[#0f3460] shadow-sm ring-1 ring-slate-200"
                    : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                }
              `}
            >
              <MessageCircle
                size={16}
                className={activeTab === "Chat" ? "text-[#efc07b]" : ""}
              />
              Chat
            </button>
          )}

          {/* Notifications Badge - Only show for non-driver and non-maintenance (they have Notifications tab) */}
          {!isDriver && !isMaintenance && (
            <button
              onClick={() =>
                setIsNotificationPanelOpen(!isNotificationPanelOpen)
              }
              className="relative p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-white ml-2 transition-colors"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>
          )}

          {/* Notifications Badge - Driver version */}
          {isDriver && (
            <button
              onClick={() =>
                setIsDriverNotificationPanelOpen(!isDriverNotificationPanelOpen)
              }
              className="relative p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 ml-2 transition-colors"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>
          )}
        </nav>

        {/* Right: User & Meta */}
        <div className="flex items-center justify-end gap-5 w-64">
          <div className="hidden xl:block text-right">
            <p className="text-xs font-semibold text-slate-800 font-manrope">
              Oct 24, 2023
            </p>
            <p className="text-[10px] text-slate-500">09:42 AM</p>
          </div>

          <div className="h-8 w-px bg-slate-200 mx-1" />

          <div className="flex items-center gap-3">
            {!isDriver && (
              <button className="p-2 text-slate-400 hover:text-slate-700 transition-colors">
                <Search size={18} />
              </button>
            )}
            <button
              onClick={() => setIsRoleDrawerOpen(true)}
              className="flex items-center gap-2 cursor-pointer hover:bg-slate-100 p-1 rounded-lg transition-colors"
            >
              <img
                src="https://picsum.photos/40/40"
                alt="User"
                className="w-8 h-8 rounded-lg object-cover border border-slate-200 shadow-sm"
              />
              <ChevronDown size={14} className="text-slate-400" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area - Flows naturally with the page */}
      <main className="w-full max-w-[1600px] mx-auto">
        {isDriver ? (
          /* Driver-specific routing */
          <>
            {activeTab === "Dashboard" && <DriverDashboard />}
            {activeTab === "Buggy" && <DriverBuggy />}
            {activeTab === "Map" && <DriverMap />}
            {activeTab === "Chat" && <DriverChat />}
            {activeTab === "Notifications" && <DriverNotifications />}
          </>
        ) : (
          /* Operations routing */
          <>
            {activeTab === "Dashboard" && (
              <>
                {activeRole === "operations_manager" && <Dashboard />}
                {activeRole === "maintenance_staff" && <MaintenanceDashboard />}
                {activeRole === "zone_supervisor" && <SupervisorDashboard />}
                {activeRole === "admin" && <AdminDashboard />}
                {![
                  "operations_manager",
                  "maintenance_staff",
                  "zone_supervisor",
                  "admin",
                ].includes(activeRole) && (
                  <div className="w-full px-6 py-6">
                    <div className="max-w-4xl mx-auto text-center py-20">
                      <p className="text-slate-500">
                        No dashboard available for current role
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}
            {activeTab === "Map" && (
              <div className="w-full px-6 py-6">
                <div className="max-w-4xl mx-auto text-center py-20">
                  <p className="text-slate-500">
                    Map view available for drivers only
                  </p>
                </div>
              </div>
            )}
            {activeTab === "Buggies" &&
              (activeRole === "maintenance_staff" ? (
                <MaintenanceBuggies />
              ) : (
                <Buggies />
              ))}
            {activeTab === "Drivers" && <Drivers />}
            {activeTab === "Staff" && <Staff />}
            {activeTab === "Requests" && <Requests />}
            {activeTab === "Chat" &&
              (activeRole === "zone_supervisor" ||
                activeRole === "maintenance_staff") && <SupervisorChat />}
            {activeTab === "Notifications" &&
              activeRole === "maintenance_staff" && (
                <div className="w-full px-6 py-6">
                  <NotificationsPanel
                    notifications={notifications}
                    onClose={() => setIsNotificationPanelOpen(false)}
                    onMarkAsRead={handleMarkAsRead}
                    onAssignBuggy={handleAssignBuggy}
                  />
                </div>
              )}
          </>
        )}
      </main>

      {/* Notification Panel - Only for non-driver roles */}
      {!isDriver && isNotificationPanelOpen && (
        <NotificationsPanel
          notifications={notifications}
          onClose={() => setIsNotificationPanelOpen(false)}
          onMarkAsRead={handleMarkAsRead}
          onAssignBuggy={handleAssignBuggy}
          onViewOnMap={handleViewOnMap}
        />
      )}

      {/* Driver Notification Panel - Only for driver role */}
      {isDriver && isDriverNotificationPanelOpen && (
        <DriverNotificationPanel
          onClose={() => setIsDriverNotificationPanelOpen(false)}
          onMarkAsRead={handleMarkAsRead}
          onNotificationClick={handleDriverNotificationClick}
        />
      )}

      {/* Role Switch Drawer */}
      <RoleSwitchDrawer
        isOpen={isRoleDrawerOpen}
        onClose={() => setIsRoleDrawerOpen(false)}
      />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <RoleProvider>
      <AppContent />
    </RoleProvider>
  );
};

export default App;
