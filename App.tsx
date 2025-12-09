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
  ClipboardList,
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
import { MaintenanceStaff } from "./components/MaintenanceStaff";
import { MaintenanceChat } from "./components/MaintenanceChat";
import { MaintenanceNotificationPanel } from "./components/MaintenanceNotificationPanel";
import { AdminNotificationPanel } from "./components/AdminNotificationPanel";
import { SupervisorDashboard } from "./components/SupervisorDashboard";
import { SupervisorChat } from "./components/SupervisorChat";
import { AdminDashboard } from "./components/AdminDashboard";
import { AdminUsers } from "./components/AdminUsers";
import { AdminSystem } from "./components/AdminSystem";
import { AdminLog } from "./components/AdminLog";
import { AdminChat } from "./components/AdminChat";
import { OperationsManagerChat } from "./components/OperationsManagerChat";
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
  { name: "Chat", icon: MessageCircle },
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
];

// Define the navigation tabs for Admin
const ADMIN_NAV_TABS = [
  { name: "Users", icon: Users },
  { name: "System", icon: Settings },
  { name: "Log", icon: ClipboardList },
  { name: "Chat", icon: MessageCircle },
];

// Helper function to format timestamps
const formatTimestamp = (timestamp: string): string => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffMs = now.getTime() - time.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);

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

// Mock admin-specific notifications
const createAdminNotifications = (): Notification[] => {
  const now = new Date();
  const notifications: Notification[] = [
    // User Management - User Created
    {
      id: "ADM001",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Normal,
      title: "User Created",
      message:
        "New user 'Sarah Johnson' has been created with role 'Driver' by System Admin.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 5 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 5 * 60000).toISOString()
      ),
      isRead: false,
    },
    // User Management - Role Changed
    {
      id: "ADM002",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.High,
      title: "Role Changed",
      message:
        "User 'Michael Chen' role changed from 'Driver' to 'Zone Supervisor' for Zone B by System Admin.",
      zone: ZoneId.B,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 15 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 15 * 60000).toISOString()
      ),
      isRead: false,
    },
    // User Management - User Deleted
    {
      id: "ADM003",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.High,
      title: "User Deleted",
      message:
        "User 'John Doe' has been deleted from the system by System Admin.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 30 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 30 * 60000).toISOString()
      ),
      isRead: true,
    },
    // User Management - Supervisor Assignment
    {
      id: "ADM004",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Normal,
      title: "Supervisor Assignment Changed",
      message:
        "Assistant Supervisor 'Rajesh P.' has been assigned to Zone A by System Admin.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 45 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 45 * 60000).toISOString()
      ),
      isRead: false,
    },
    // User Management - Driver Buggy Assignment
    {
      id: "ADM005",
      type: NotificationType.Driver,
      priority: NotificationPriority.Normal,
      title: "Buggy Assignment Changed",
      message:
        "Driver 'Emma Wilson' has been assigned to Buggy B12 by System Admin.",
      zone: ZoneId.B,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 60 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 60 * 60000).toISOString()
      ),
      isRead: false,
      assignedBuggyId: "B12",
    },
    // User Management - User Suspended
    {
      id: "ADM006",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.High,
      title: "User Suspended",
      message:
        "User 'David Lee' has been suspended by System Admin due to policy violation.",
      zone: ZoneId.C,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 90 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 90 * 60000).toISOString()
      ),
      isRead: false,
    },
    // User Management - User Reactivated
    {
      id: "ADM007",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Normal,
      title: "User Reactivated",
      message: "User 'Lisa Anderson' has been reactivated by System Admin.",
      zone: ZoneId.D,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 120 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 120 * 60000).toISOString()
      ),
      isRead: true,
    },
    // User Management - Zone Assignment
    {
      id: "ADM008",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Normal,
      title: "Zone Assignment Changed",
      message:
        "Driver 'James Brown' zone assignment changed to Zone E by System Admin.",
      zone: ZoneId.E,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 150 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 150 * 60000).toISOString()
      ),
      isRead: false,
    },
    // System Configuration - Zone Added
    {
      id: "ADM009",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Normal,
      title: "Zone Added",
      message:
        "New zone 'Zone G - Mountain View' has been added to the system by System Admin.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 180 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 180 * 60000).toISOString()
      ),
      isRead: true,
    },
    // System Configuration - Zone Renamed
    {
      id: "ADM010",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Normal,
      title: "Zone Renamed",
      message: "Zone A has been renamed to 'Lakeside Villas' by System Admin.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 200 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 200 * 60000).toISOString()
      ),
      isRead: false,
    },
    // System Configuration - Priority Rules Updated
    {
      id: "ADM011",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.High,
      title: "Priority Rules Updated",
      message:
        "System priority rules have been updated by System Admin. Changes affect all zones.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 240 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 240 * 60000).toISOString()
      ),
      isRead: false,
    },
    // System Configuration - Maintenance Categories Updated
    {
      id: "ADM012",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Normal,
      title: "Maintenance Categories Updated",
      message:
        "Maintenance categories have been updated. New category 'Software Update' added by System Admin.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 300 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 300 * 60000).toISOString()
      ),
      isRead: true,
    },
    // System Configuration - Shift Presets Updated
    {
      id: "ADM013",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Normal,
      title: "Shift Presets Updated",
      message:
        "Shift presets have been updated. New shift pattern 'Night Shift' added by System Admin.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 360 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 360 * 60000).toISOString()
      ),
      isRead: false,
    },
    // System Configuration - Buggy List Changed
    {
      id: "ADM014",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.High,
      title: "Buggy List Changed",
      message:
        "Buggy F15 has been added to the system. Buggy A8 has been removed by System Admin.",
      zone: ZoneId.F,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 420 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 420 * 60000).toISOString()
      ),
      isRead: false,
      assignedBuggyId: "F15",
    },
    // Security - Failed Login Attempt
    {
      id: "ADM015",
      type: NotificationType.Emergency,
      priority: NotificationPriority.Critical,
      title: "Failed Login Attempt",
      message:
        "Multiple failed login attempts detected for user 'admin@catchthebuggy.com' from IP 192.168.1.100.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 10 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 10 * 60000).toISOString()
      ),
      isRead: false,
    },
    // Security - Suspicious Login
    {
      id: "ADM016",
      type: NotificationType.Emergency,
      priority: NotificationPriority.High,
      title: "Suspicious Login Detected",
      message:
        "Login from new device detected for user 'supervisor@catchthebuggy.com' from IP 203.0.113.45.",
      zone: ZoneId.B,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 480 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 480 * 60000).toISOString()
      ),
      isRead: false,
    },
    // Security - Account Locked
    {
      id: "ADM017",
      type: NotificationType.Emergency,
      priority: NotificationPriority.Critical,
      title: "Account Locked",
      message:
        "Account for user 'driver@catchthebuggy.com' has been locked due to multiple failed login attempts.",
      zone: ZoneId.C,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 540 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 540 * 60000).toISOString()
      ),
      isRead: true,
    },
    // Security - Account Unlocked
    {
      id: "ADM018",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Normal,
      title: "Account Unlocked",
      message:
        "Account for user 'driver@catchthebuggy.com' has been unlocked by System Admin.",
      zone: ZoneId.C,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 600 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 600 * 60000).toISOString()
      ),
      isRead: false,
    },
    // Security - Password Reset
    {
      id: "ADM019",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Normal,
      title: "Password Reset",
      message:
        "Password reset request processed for user 'maintenance@catchthebuggy.com' by System Admin.",
      zone: ZoneId.D,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 660 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 660 * 60000).toISOString()
      ),
      isRead: true,
    },
    // Chat - Unread Messages
    {
      id: "ADM020",
      type: NotificationType.Supervisor,
      priority: NotificationPriority.Normal,
      title: "Unread Messages",
      message:
        "You have 3 unread messages from Operations Manager in the chat.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 2 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 2 * 60000).toISOString()
      ),
      isRead: false,
    },
    // Chat - Unread Messages
    {
      id: "ADM021",
      type: NotificationType.Driver,
      priority: NotificationPriority.Normal,
      title: "Unread Messages",
      message: "You have 1 unread message from Zone Supervisor A in the chat.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 720 * 60000).toISOString(),
      displayTime: formatTimestamp(
        new Date(now.getTime() - 720 * 60000).toISOString()
      ),
      isRead: false,
    },
  ];

  return notifications;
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
    // Maintenance - New maintenance request
    {
      id: "N009",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Critical,
      title: "New Maintenance Request",
      message: "Buggy B12 breakdown in Zone C. Emergency maintenance required.",
      zone: ZoneId.C,
      raisedBy: RequestRaisedBy.Driver,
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
      priority: NotificationPriority.High,
      title: "New Maintenance Request",
      message: "Buggy A3 requires battery replacement. Low battery reported.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Driver,
      timestamp: new Date(now.getTime() - 15 * 60000).toISOString(), // 15 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 15 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R012",
    },
    // Maintenance - Emergency upgrade
    {
      id: "N011",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Critical,
      title: "Emergency Upgrade Required",
      message:
        "Buggy D2 emergency upgrade: Electrical fault in control panel. Immediate attention needed.",
      zone: ZoneId.D,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 5 * 60000).toISOString(), // 5 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 5 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R013",
    },
    // Maintenance - Task assigned
    {
      id: "N012",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.High,
      title: "Task Assigned",
      message:
        "Buggy C5 tyre replacement task assigned to you. Deadline: 2 hours.",
      zone: ZoneId.C,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 10 * 60000).toISOString(), // 10 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 10 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R014",
    },
    // Maintenance - Task reassigned
    {
      id: "N013",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Normal,
      title: "Task Reassigned",
      message:
        "Buggy E1 cleaning task has been reassigned to another technician.",
      zone: ZoneId.E,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 20 * 60000).toISOString(), // 20 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 20 * 60000).toISOString()
      ),
      isRead: true,
      relatedRequestId: "R015",
    },
    // Maintenance - Supervisor comment
    {
      id: "N014",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Normal,
      title: "New Comment Added",
      message:
        "Supervisor added comment on Buggy B3: 'Please check motor bearings before completion.'",
      zone: ZoneId.B,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 8 * 60000).toISOString(), // 8 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 8 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R016",
    },
    // Maintenance - Driver adds details/photos
    {
      id: "N015",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Normal,
      title: "New Details Added",
      message:
        "Driver added photos and details for Buggy F4. Check updated information.",
      zone: ZoneId.F,
      raisedBy: RequestRaisedBy.Driver,
      timestamp: new Date(now.getTime() - 12 * 60000).toISOString(), // 12 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 12 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R017",
    },
    // Maintenance - Parts request approved
    {
      id: "N016",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Normal,
      title: "Parts Request Approved",
      message:
        "Parts request for Buggy D2 approved. Control Panel and Wiring Harness ordered.",
      zone: ZoneId.D,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 30 * 60000).toISOString(), // 30 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 30 * 60000).toISOString()
      ),
      isRead: true,
      relatedRequestId: "R018",
    },
    // Maintenance - Deadline approaching
    {
      id: "N017",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.High,
      title: "Deadline Approaching",
      message:
        "Buggy A3 maintenance deadline approaching in 1 hour. Please complete task soon.",
      zone: ZoneId.A,
      raisedBy: RequestRaisedBy.Supervisor,
      timestamp: new Date(now.getTime() - 2 * 60000).toISOString(), // 2 mins ago
      displayTime: formatTimestamp(
        new Date(now.getTime() - 2 * 60000).toISOString()
      ),
      isRead: false,
      relatedRequestId: "R019",
    },
    {
      id: "N018",
      type: NotificationType.Maintenance,
      priority: NotificationPriority.Normal,
      title: "Scheduled Maintenance Completed",
      message:
        "Routine maintenance for Buggy E1 has been completed successfully.",
      zone: ZoneId.E,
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

// Helper function to get the first tab name for a role
const getFirstTabForRole = (role: string): string => {
  if (role === "driver") {
    return DRIVER_NAV_TABS[0]?.name || "Dashboard";
  } else if (role === "zone_supervisor") {
    return (
      OPS_NAV_TABS.filter(
        (tab) => tab.name !== "Map" && tab.name !== "Staff"
      )[0]?.name || "Dashboard"
    );
  } else if (role === "maintenance_staff") {
    return MAINTENANCE_NAV_TABS[0]?.name || "Dashboard";
  } else if (role === "admin") {
    return ADMIN_NAV_TABS[0]?.name || "Users";
  } else {
    return OPS_NAV_TABS[0]?.name || "Dashboard";
  }
};

const AppContent: React.FC = () => {
  const { activeRole } = useRole();
  const [activeTab, setActiveTab] = useState(getFirstTabForRole(activeRole));
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
  const [isDriverNotificationPanelOpen, setIsDriverNotificationPanelOpen] =
    useState(false);
  const [isRoleDrawerOpen, setIsRoleDrawerOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(
    activeRole === "admin"
      ? createAdminNotifications()
      : createMockNotifications()
  );

  // Update notifications and activeTab when role changes
  useEffect(() => {
    setNotifications(
      activeRole === "admin"
        ? createAdminNotifications()
        : createMockNotifications()
    );
    // Reset to first tab when role changes
    setActiveTab(getFirstTabForRole(activeRole));
  }, [activeRole]);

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

  // Handle assign buggy
  const handleAssignBuggy = (id: string) => {
    const notification = notifications.find((n) => n.id === id);
    if (notification) {
      // Mark notification as read
      handleMarkAsRead(id);

      // In a real app, this would:
      // 1. Open buggy selection modal
      // 2. Assign available buggy to the request
      // 3. Update request status
      // 4. Notify driver

      // For now, show success message
      console.log("Assigning buggy for notification:", id);
      alert(
        `Buggy assignment initiated for ${notification.title}. The system will assign the nearest available buggy.`
      );
    }
  };

  // Handle view on map - navigate to Map tab and highlight zone
  const handleViewOnMap = (zone: ZoneId) => {
    console.log("View zone on map:", zone);

    // Switch to Map tab if not already there
    if (activeTab !== "Map") {
      setActiveTab("Map");
    }

    // Close notification panel
    setIsNotificationPanelOpen(false);

    // Dispatch custom event to highlight zone on map
    // The Map component should listen for this event
    window.dispatchEvent(
      new CustomEvent("highlightZone", {
        detail: { zone },
      })
    );

    // In a real app, this would:
    // 1. Switch to Map view
    // 2. Zoom to the specified zone
    // 3. Highlight zone boundaries
    // 4. Show zone-specific markers
  };

  // Handle maintenance notification click - opens buggy detail panel
  const handleMaintenanceNotificationClick = (notification: Notification) => {
    // Extract buggy ID from notification message
    const buggyIdMatch =
      notification.message.match(/Buggy\s+([A-Z]\d+)/i) ||
      notification.message.match(/([A-Z]\d+)/);
    const buggyId = buggyIdMatch ? buggyIdMatch[1] : null;

    if (buggyId) {
      // Switch to Buggies tab if not already there
      if (activeTab !== "Buggies") {
        setActiveTab("Buggies");
      }
      // Dispatch custom event to open buggy detail panel
      window.dispatchEvent(
        new CustomEvent("openBuggyDetail", { detail: { buggyId } })
      );
      // Close notification panel
      setIsNotificationPanelOpen(false);
    }
  };

  // Handle mark all as read
  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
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
  const isAdmin = activeRole === "admin";

  // Filter nav tabs based on role
  const navTabs = isDriver
    ? DRIVER_NAV_TABS
    : isSupervisor
    ? OPS_NAV_TABS.filter(
        (tab) =>
          tab.name !== "Map" && tab.name !== "Staff" && tab.name !== "Chat"
      )
    : isMaintenance
    ? MAINTENANCE_NAV_TABS
    : isAdmin
    ? ADMIN_NAV_TABS
    : activeRole === "operations_manager"
    ? OPS_NAV_TABS.filter((tab) => tab.name !== "Map")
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
                : isAdmin
                ? "Admin"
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
                  flex items-center ${
                    tab.name === "Notifications" ? "justify-center" : ""
                  } gap-2 ${
                  tab.name === "Notifications" ? "px-2" : "px-4"
                } py-2 rounded-full text-sm font-medium transition-all duration-300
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
                {tab.name !== "Notifications" && tab.name}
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

          {/* Notifications Badge - Only show for non-driver, non-maintenance, and non-admin (they have their own bells) */}
          {!isDriver && !isMaintenance && !isAdmin && (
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

          {/* Notifications Badge - Maintenance Staff (bell icon only) */}
          {isMaintenance && (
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

          {/* Notifications Badge - Admin (bell icon only) */}
          {isAdmin && (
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
            {activeTab === "Staff" &&
              (activeRole === "maintenance_staff" ? (
                <MaintenanceStaff />
              ) : (
                <Staff />
              ))}
            {activeTab === "Requests" && <Requests />}
            {activeTab === "Chat" &&
              (activeRole === "zone_supervisor" ? (
                <SupervisorChat />
              ) : activeRole === "maintenance_staff" ? (
                <MaintenanceChat />
              ) : activeRole === "admin" ? (
                <AdminChat />
              ) : activeRole === "operations_manager" ? (
                <OperationsManagerChat />
              ) : null)}
            {activeTab === "Users" && activeRole === "admin" && <AdminUsers />}
            {activeTab === "System" && activeRole === "admin" && (
              <AdminSystem />
            )}
            {activeTab === "Log" && activeRole === "admin" && <AdminLog />}
          </>
        )}
      </main>

      {/* Notification Panel - Only for non-driver, non-maintenance, and non-admin roles */}
      {!isDriver && !isMaintenance && !isAdmin && isNotificationPanelOpen && (
        <NotificationsPanel
          notifications={notifications}
          onClose={() => setIsNotificationPanelOpen(false)}
          onMarkAsRead={handleMarkAsRead}
          onAssignBuggy={handleAssignBuggy}
          onViewOnMap={handleViewOnMap}
        />
      )}

      {/* Admin Notification Panel */}
      {isAdmin && isNotificationPanelOpen && (
        <AdminNotificationPanel
          notifications={notifications}
          onClose={() => setIsNotificationPanelOpen(false)}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
          onNotificationClick={(notification) => {
            // Handle admin notification clicks (e.g., navigate to relevant page)
            console.log("Admin notification clicked:", notification);
          }}
        />
      )}

      {/* Maintenance Notification Panel */}
      {isMaintenance && isNotificationPanelOpen && (
        <MaintenanceNotificationPanel
          notifications={notifications}
          onClose={() => setIsNotificationPanelOpen(false)}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
          onNotificationClick={handleMaintenanceNotificationClick}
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
