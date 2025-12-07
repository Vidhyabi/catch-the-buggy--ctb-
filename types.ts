export enum BuggyStatus {
  Active = "Active",
  Idle = "Idle",
  Charging = "Charging",
  Maintenance = "Maintenance",
}

export enum ZoneId {
  A = "A",
  B = "B",
  C = "C",
  D = "D",
  E = "E",
  F = "F",
}

export interface ZoneData {
  id: ZoneId;
  name: string;
  color: string;
  buggyCount: number;
  status: "Shortage" | "OK" | "Excess";
  demandLevel: number; // 0-100
}

export interface PickupPoint {
  id: string;
  name: string;
  zone: ZoneId;
  queueCount: number;
  buggiesEnRoute: number;
  avgWaitTime: string;
  status: "Normal" | "Busy" | "Critical";
}

export interface Alert {
  id: string;
  type: "Warning" | "Info" | "Critical";
  message: string;
  timestamp: string;
  zone?: ZoneId;
}

export interface FleetStats {
  total: number;
  active: number;
  idle: number;
  charging: number;
  maintenance: number;
}

export enum DriverStatus {
  Available = "Available",
  OnRide = "On Ride",
  Idle = "Idle",
  Break = "Break",
  OffShift = "Off Shift",
}

export interface Driver {
  id: string;
  name: string;
  employeeId: string;
  avatar: string;
  status: DriverStatus;
  assignedBuggy: string | null;
  assignedZone: ZoneId | null;
  tripsToday: number;
  lastUpdated: string;
  contactNumber: string;
  yearsExperience: number;
  currentPickupPoint: string | null;
  activeRequest: string | null;
  hasAlerts: boolean;
  avgTripTime: string;
  historicalTrips: Array<{
    id: string;
    date: string;
    from: string;
    to: string;
    duration: string;
  }>;
}

export enum StaffStatus {
  Active = "Active",
  Break = "Break",
  OffDuty = "Off Duty",
}

export enum StaffRole {
  Driver = "Driver",
  Supervisor = "Supervisor",
  Maintenance = "Maintenance",
}

export interface StaffMember {
  id: string;
  name: string;
  employeeId: string;
  avatar: string;
  role: StaffRole;
  status: StaffStatus;
  assignedBuggy: string | null;
  currentTask: string | null;
  lastUpdated: string;
  contactNumber: string;
  assignedZone: ZoneId | null;
  supervisorType?: "Supervisor" | "Assistant Supervisor";
  taskHistory: Array<{
    id: string;
    date: string;
    task: string;
    status: string;
  }>;
}

export enum RequestStatus {
  Pending = "Pending",
  Assigned = "Assigned",
  EnRoute = "En Route",
  Completed = "Completed",
  Cancelled = "Cancelled",
}

export enum RequestPriority {
  Normal = "Normal",
  VIP = "VIP",
  Critical = "Critical",
}

export enum RequestRaisedBy {
  Guest = "Guest",
  VIP = "VIP",
  Supervisor = "Supervisor",
  Driver = "Driver",
  Maintenance = "Maintenance",
  Emergency = "Emergency",
}

export interface Request {
  id: string;
  requestNumber: string;
  status: RequestStatus;
  priority: RequestPriority;
  raisedBy: RequestRaisedBy;
  requestType: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupZone: ZoneId;
  dropoffZone: ZoneId;
  guestName: string;
  guestRoom: string | null;
  assignedDriver: string | null;
  assignedBuggy: string | null;
  requestedAt: string;
  estimatedPickup: string | null;
  completedAt: string | null;
  notes: string | null;
  passengers?: number; // Number of passengers
  timeline: Array<{
    status: RequestStatus;
    timestamp: string;
    note?: string;
  }>;
}

export enum NotificationType {
  Emergency = "Emergency",
  VIP = "VIP",
  Supervisor = "Supervisor",
  Driver = "Driver",
  Maintenance = "Maintenance",
}

export enum NotificationPriority {
  Normal = "Normal",
  High = "High",
  Critical = "Critical",
}

export interface Notification {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  zone: ZoneId;
  raisedBy: RequestRaisedBy;
  timestamp: string; // ISO timestamp for sorting
  displayTime: string; // Formatted: "just now", "3 min ago", "Today", "Yesterday"
  isRead: boolean;
  relatedRequestId?: string;
  driverId?: string; // Driver this notification is assigned to
  assignedBuggyId?: string; // Buggy this notification relates to
}
