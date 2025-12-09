import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  Filter,
  MapPin,
  User,
  X,
  ChevronRight,
  Car,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  Star,
  Crown,
  Wrench,
  Shield,
  Edit,
  ChevronDown,
  Plus,
  Minus,
  ArrowRight,
  Users,
} from "lucide-react";
import {
  ZoneId,
  RequestStatus,
  RequestPriority,
  RequestRaisedBy,
  Request,
  BuggyStatus,
} from "../types";
import { useRole } from "../contexts/RoleContext";
import { filterRequestsByZone } from "../utils/zoneFilters";
import { ZONE_STOPS } from "../utils/constants";

// --- MOCK DATA ---

const MOCK_REQUESTS: Request[] = [
  // Guest Requests
  {
    id: "R001",
    requestNumber: "REQ-001",
    status: RequestStatus.Pending,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Guest,
    requestType: "Pickup Request",
    pickupLocation: "Villa 102",
    dropoffLocation: "Grand Lobby",
    pickupZone: ZoneId.B,
    dropoffZone: ZoneId.A,
    guestName: "John Smith",
    guestRoom: "Villa 102",
    assignedDriver: null,
    assignedBuggy: null,
    requestedAt: "2 mins ago",
    estimatedPickup: null,
    completedAt: null,
    notes: null,
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "2 mins ago",
        note: "Request created",
      },
    ],
  },
  {
    id: "R002",
    requestNumber: "REQ-002",
    status: RequestStatus.Assigned,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Guest,
    requestType: "Pickup Request",
    pickupLocation: "Arrival Porch",
    dropoffLocation: "Pool Bar",
    pickupZone: ZoneId.A,
    dropoffZone: ZoneId.D,
    guestName: "Sarah Johnson",
    guestRoom: "Villa 205",
    assignedDriver: "John Davis",
    assignedBuggy: "A2",
    requestedAt: "5 mins ago",
    estimatedPickup: "3 mins",
    completedAt: null,
    notes: null,
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "5 mins ago",
        note: "Request created",
      },
      {
        status: RequestStatus.Assigned,
        timestamp: "3 mins ago",
        note: "Assigned to John Davis",
      },
    ],
  },
  {
    id: "R003",
    requestNumber: "REQ-003",
    status: RequestStatus.EnRoute,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Guest,
    requestType: "Pickup Request",
    pickupLocation: "Beach Shack",
    dropoffLocation: "Grand Lobby",
    pickupZone: ZoneId.E,
    dropoffZone: ZoneId.A,
    guestName: "Michael Brown",
    guestRoom: "Villa 301",
    assignedDriver: "Sarah Martinez",
    assignedBuggy: "A1",
    requestedAt: "8 mins ago",
    estimatedPickup: "2 mins",
    completedAt: null,
    notes: null,
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "8 mins ago",
        note: "Request created",
      },
      {
        status: RequestStatus.Assigned,
        timestamp: "6 mins ago",
        note: "Assigned to Sarah Martinez",
      },
      {
        status: RequestStatus.EnRoute,
        timestamp: "2 mins ago",
        note: "Driver en route",
      },
    ],
  },
  {
    id: "R004",
    requestNumber: "REQ-004",
    status: RequestStatus.Completed,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Guest,
    requestType: "Pickup Request",
    pickupLocation: "Pool Bar",
    dropoffLocation: "Villa 201",
    pickupZone: ZoneId.D,
    dropoffZone: ZoneId.C,
    guestName: "David Wilson",
    guestRoom: "Villa 201",
    assignedDriver: "Lisa Anderson",
    assignedBuggy: "A5",
    requestedAt: "15 mins ago",
    estimatedPickup: "5 mins",
    completedAt: "2 mins ago",
    notes: null,
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "15 mins ago",
        note: "Request created",
      },
      {
        status: RequestStatus.Assigned,
        timestamp: "12 mins ago",
        note: "Assigned to Lisa Anderson",
      },
      {
        status: RequestStatus.EnRoute,
        timestamp: "8 mins ago",
        note: "Driver en route",
      },
      {
        status: RequestStatus.Completed,
        timestamp: "2 mins ago",
        note: "Request completed",
      },
    ],
  },
  // VIP Requests
  {
    id: "R005",
    requestNumber: "REQ-005",
    status: RequestStatus.Pending,
    priority: RequestPriority.VIP,
    raisedBy: RequestRaisedBy.VIP,
    requestType: "Pickup Request",
    pickupLocation: "Villa 105",
    dropoffLocation: "Dining Hall",
    pickupZone: ZoneId.B,
    dropoffZone: ZoneId.D,
    guestName: "Emily Davis",
    guestRoom: "Villa 105",
    assignedDriver: null,
    assignedBuggy: null,
    requestedAt: "1 min ago",
    estimatedPickup: null,
    completedAt: null,
    notes: "VIP guest - Priority handling",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "1 min ago",
        note: "VIP request created",
      },
    ],
  },
  {
    id: "R006",
    requestNumber: "REQ-006",
    status: RequestStatus.Assigned,
    priority: RequestPriority.VIP,
    raisedBy: RequestRaisedBy.VIP,
    requestType: "Pickup Request",
    pickupLocation: "Grand Lobby",
    dropoffLocation: "Villa 501",
    pickupZone: ZoneId.A,
    dropoffZone: ZoneId.B,
    guestName: "Susan Lee",
    guestRoom: "Villa 501",
    assignedDriver: "Jessica Lee",
    assignedBuggy: "A7",
    requestedAt: "3 mins ago",
    estimatedPickup: "1 min",
    completedAt: null,
    notes: "VIP - Priority handling",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "3 mins ago",
        note: "VIP request created",
      },
      {
        status: RequestStatus.Assigned,
        timestamp: "1 min ago",
        note: "Assigned to Jessica Lee",
      },
    ],
  },
  // Supervisor Requests
  {
    id: "R007",
    requestNumber: "REQ-007",
    status: RequestStatus.Pending,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Supervisor,
    requestType: "Zone Coordination",
    pickupLocation: "Zone A Hub",
    dropoffLocation: "Zone B Hub",
    pickupZone: ZoneId.A,
    dropoffZone: ZoneId.B,
    guestName: "N/A",
    guestRoom: null,
    assignedDriver: null,
    assignedBuggy: null,
    requestedAt: "4 mins ago",
    estimatedPickup: null,
    completedAt: null,
    notes: "Handle VIP request at Villa 102",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "4 mins ago",
        note: "Supervisor request created",
      },
    ],
  },
  {
    id: "R008",
    requestNumber: "REQ-008",
    status: RequestStatus.EnRoute,
    priority: RequestPriority.Critical,
    raisedBy: RequestRaisedBy.Supervisor,
    requestType: "Routing Issue",
    pickupLocation: "Zone C Junction",
    dropoffLocation: "Zone D Junction",
    pickupZone: ZoneId.C,
    dropoffZone: ZoneId.D,
    guestName: "N/A",
    guestRoom: null,
    assignedDriver: "Alex Rodriguez",
    assignedBuggy: "A6",
    requestedAt: "10 mins ago",
    estimatedPickup: "1 min",
    completedAt: null,
    notes: "Resolve routing issue Zone C",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "10 mins ago",
        note: "Supervisor request created",
      },
      {
        status: RequestStatus.Assigned,
        timestamp: "8 mins ago",
        note: "Assigned to Alex Rodriguez",
      },
      {
        status: RequestStatus.EnRoute,
        timestamp: "2 mins ago",
        note: "Driver en route",
      },
    ],
  },
  // Driver Requests
  {
    id: "R009",
    requestNumber: "REQ-009",
    status: RequestStatus.Pending,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Driver,
    requestType: "Break Request",
    pickupLocation: "Current Location",
    dropoffLocation: "Break Area",
    pickupZone: ZoneId.A,
    dropoffZone: ZoneId.A,
    guestName: "N/A",
    guestRoom: null,
    assignedDriver: null,
    assignedBuggy: null,
    requestedAt: "6 mins ago",
    estimatedPickup: null,
    completedAt: null,
    notes: "Driver break request",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "6 mins ago",
        note: "Driver request created",
      },
    ],
  },
  {
    id: "R010",
    requestNumber: "REQ-010",
    status: RequestStatus.Completed,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Driver,
    requestType: "Equipment Check",
    pickupLocation: "Workshop",
    dropoffLocation: "Zone E",
    pickupZone: ZoneId.A,
    dropoffZone: ZoneId.E,
    guestName: "N/A",
    guestRoom: null,
    assignedDriver: "Mike Thompson",
    assignedBuggy: "A3",
    requestedAt: "20 mins ago",
    estimatedPickup: "5 mins",
    completedAt: "5 mins ago",
    notes: "Equipment check completed",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "20 mins ago",
        note: "Driver request created",
      },
      {
        status: RequestStatus.Assigned,
        timestamp: "18 mins ago",
        note: "Assigned to Mike Thompson",
      },
      {
        status: RequestStatus.EnRoute,
        timestamp: "12 mins ago",
        note: "Driver en route",
      },
      {
        status: RequestStatus.Completed,
        timestamp: "5 mins ago",
        note: "Request completed",
      },
    ],
  },
  // Maintenance Requests
  {
    id: "R011",
    requestNumber: "REQ-011",
    status: RequestStatus.Pending,
    priority: RequestPriority.Critical,
    raisedBy: RequestRaisedBy.Maintenance,
    requestType: "Buggy Maintenance",
    pickupLocation: "Buggy A3 Location",
    dropoffLocation: "Workshop",
    pickupZone: ZoneId.A,
    dropoffZone: ZoneId.A,
    guestName: "N/A",
    guestRoom: null,
    assignedDriver: null,
    assignedBuggy: null,
    requestedAt: "3 mins ago",
    estimatedPickup: null,
    completedAt: null,
    notes: "Buggy A3 maintenance required",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "3 mins ago",
        note: "Maintenance request created",
      },
    ],
  },
  {
    id: "R012",
    requestNumber: "REQ-012",
    status: RequestStatus.Assigned,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Maintenance,
    requestType: "Charging Station Repair",
    pickupLocation: "Charging Station 2",
    dropoffLocation: "Charging Station 2",
    pickupZone: ZoneId.D,
    dropoffZone: ZoneId.D,
    guestName: "N/A",
    guestRoom: null,
    assignedDriver: "Patricia Moore",
    assignedBuggy: "B2",
    requestedAt: "7 mins ago",
    estimatedPickup: "2 mins",
    completedAt: null,
    notes: "Charging station repair needed",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "7 mins ago",
        note: "Maintenance request created",
      },
      {
        status: RequestStatus.Assigned,
        timestamp: "4 mins ago",
        note: "Assigned to Patricia Moore",
      },
    ],
  },
  // Emergency Requests
  {
    id: "R013",
    requestNumber: "REQ-013",
    status: RequestStatus.EnRoute,
    priority: RequestPriority.Critical,
    raisedBy: RequestRaisedBy.Emergency,
    requestType: "Emergency Response",
    pickupLocation: "Villa 110",
    dropoffLocation: "Medical Center",
    pickupZone: ZoneId.B,
    dropoffZone: ZoneId.A,
    guestName: "Maria Garcia",
    guestRoom: "Villa 110",
    assignedDriver: "Richard Martinez",
    assignedBuggy: "B1",
    requestedAt: "5 mins ago",
    estimatedPickup: "1 min",
    completedAt: null,
    notes: "Medical emergency - Immediate response required",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "5 mins ago",
        note: "Emergency request created",
      },
      {
        status: RequestStatus.Assigned,
        timestamp: "4 mins ago",
        note: "Assigned to Richard Martinez",
      },
      {
        status: RequestStatus.EnRoute,
        timestamp: "1 min ago",
        note: "Driver en route",
      },
    ],
  },
  {
    id: "R014",
    requestNumber: "REQ-014",
    status: RequestStatus.Completed,
    priority: RequestPriority.Critical,
    raisedBy: RequestRaisedBy.Emergency,
    requestType: "Emergency Response",
    pickupLocation: "Beach Shack",
    dropoffLocation: "Medical Center",
    pickupZone: ZoneId.E,
    dropoffZone: ZoneId.A,
    guestName: "Jennifer Rodriguez",
    guestRoom: "Villa 206",
    assignedDriver: "Emily Wilson",
    assignedBuggy: "A4",
    requestedAt: "35 mins ago",
    estimatedPickup: "6 mins",
    completedAt: "10 mins ago",
    notes: "Emergency response completed",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "35 mins ago",
        note: "Emergency request created",
      },
      {
        status: RequestStatus.Assigned,
        timestamp: "32 mins ago",
        note: "Assigned to Emily Wilson",
      },
      {
        status: RequestStatus.EnRoute,
        timestamp: "28 mins ago",
        note: "Driver en route",
      },
      {
        status: RequestStatus.Completed,
        timestamp: "10 mins ago",
        note: "Emergency response completed",
      },
    ],
  },
  // More Guest Requests
  {
    id: "R015",
    requestNumber: "REQ-015",
    status: RequestStatus.Pending,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Guest,
    requestType: "Pickup Request",
    pickupLocation: "Concierge",
    dropoffLocation: "Sunset Deck",
    pickupZone: ZoneId.A,
    dropoffZone: ZoneId.E,
    guestName: "Jessica Lee",
    guestRoom: "Villa 401",
    assignedDriver: null,
    assignedBuggy: null,
    requestedAt: "12 mins ago",
    estimatedPickup: null,
    completedAt: null,
    notes: null,
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "12 mins ago",
        note: "Request created",
      },
    ],
  },
  {
    id: "R016",
    requestNumber: "REQ-016",
    status: RequestStatus.Cancelled,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Guest,
    requestType: "Pickup Request",
    pickupLocation: "Dining Hall",
    dropoffLocation: "Villa 305",
    pickupZone: ZoneId.D,
    dropoffZone: ZoneId.C,
    guestName: "Patricia Moore",
    guestRoom: "Villa 305",
    assignedDriver: null,
    assignedBuggy: null,
    requestedAt: "30 mins ago",
    estimatedPickup: null,
    completedAt: null,
    notes: "Guest cancelled",
    timeline: [
      {
        status: RequestStatus.Pending,
        timestamp: "30 mins ago",
        note: "Request created",
      },
      {
        status: RequestStatus.Cancelled,
        timestamp: "25 mins ago",
        note: "Request cancelled by guest",
      },
    ],
  },
];

const FILTERS = {
  status: ["Pending", "Assigned", "En Route", "Completed"],
  priority: ["Normal", "VIP", "Critical"],
};

const ZONES = [
  "All Zones",
  "Zone A",
  "Zone B",
  "Zone C",
  "Zone D",
  "Zone E",
  "Zone F",
];

// Simplified Buggy interface for Requests page
interface BuggyInfo {
  id: string;
  zone: ZoneId;
  status: BuggyStatus | "En Route";
  location: string;
  driver: string | null;
  assignedRequest?: string | null;
  battery?: number; // Optional for backward compatibility
}

// Mock buggy data for supervisor's zone (simplified)
const getZoneBuggies = (zone: ZoneId | null): BuggyInfo[] => {
  if (!zone) return [];

  // Simplified buggy data - in production this would come from API/context
  const allBuggies: BuggyInfo[] = [
    // Zone A
    {
      id: "A1",
      zone: ZoneId.A,
      status: BuggyStatus.Active,
      location: "Grand Lobby",
      driver: "John Martinez",
      assignedRequest: "REQ-001",
    },
    {
      id: "A2",
      zone: ZoneId.A,
      status: "En Route" as const,
      location: "Arrival Porch",
      driver: "Sarah M.",
      assignedRequest: "REQ-002",
    },
    {
      id: "A4",
      zone: ZoneId.A,
      status: BuggyStatus.Idle,
      location: "Concierge",
      driver: null,
    },
    // Zone B
    {
      id: "B1",
      zone: ZoneId.B,
      status: BuggyStatus.Active,
      location: "Villa 102",
      driver: "Alex R.",
      assignedRequest: "REQ-005",
    },
    {
      id: "B2",
      zone: ZoneId.B,
      status: BuggyStatus.Charging,
      location: "North Station",
      driver: null,
      battery: 45,
    },
    {
      id: "B3",
      zone: ZoneId.B,
      status: BuggyStatus.Maintenance,
      location: "Workshop",
      driver: null,
      battery: 0,
    },
    {
      id: "B4",
      zone: ZoneId.B,
      status: BuggyStatus.Idle,
      location: "Villa Junction",
      driver: null,
      battery: 88,
    },
    {
      id: "B5",
      zone: ZoneId.B,
      status: BuggyStatus.Idle,
      location: "Villa 125",
      driver: null,
      battery: 92,
    },
    {
      id: "B8",
      zone: ZoneId.B,
      status: BuggyStatus.Idle,
      location: "Villa 125",
      driver: "Amit",
      battery: 85,
    },
    // Zone C
    {
      id: "C1",
      zone: ZoneId.C,
      status: BuggyStatus.Active,
      location: "Lagoon View",
      driver: "Emily W.",
      assignedRequest: "REQ-007",
    },
    {
      id: "C5",
      zone: ZoneId.C,
      status: BuggyStatus.Idle,
      location: "Villa 207",
      driver: null,
    },
    {
      id: "C8",
      zone: ZoneId.C,
      status: BuggyStatus.Idle,
      location: "Villa 215",
      driver: null,
    },
    // Zone D
    {
      id: "D1",
      zone: ZoneId.D,
      status: BuggyStatus.Active,
      location: "Pool Bar",
      driver: "Chris P.",
      assignedRequest: "REQ-009",
    },
    {
      id: "D7",
      zone: ZoneId.D,
      status: BuggyStatus.Idle,
      location: "Pool Area",
      driver: null,
    },
    {
      id: "D11",
      zone: ZoneId.D,
      status: BuggyStatus.Idle,
      location: "Outdoor Seating",
      driver: null,
    },
    {
      id: "D13",
      zone: ZoneId.D,
      status: BuggyStatus.Idle,
      location: "Wine Bar",
      driver: null,
    },
    // Zone E
    {
      id: "E1",
      zone: ZoneId.E,
      status: BuggyStatus.Active,
      location: "Beach Shack",
      driver: "Lisa K.",
      assignedRequest: "REQ-013",
    },
    {
      id: "E5",
      zone: ZoneId.E,
      status: BuggyStatus.Idle,
      location: "Pool Area",
      driver: null,
    },
    // Zone F
    {
      id: "F1",
      zone: ZoneId.F,
      status: BuggyStatus.Active,
      location: "Banquet Hall",
      driver: "David B.",
      assignedRequest: "REQ-015",
    },
    {
      id: "F4",
      zone: ZoneId.F,
      status: BuggyStatus.Idle,
      location: "Ballroom",
      driver: null,
    },
  ];

  return allBuggies.filter((buggy) => buggy.zone === zone);
};

// Helper: Get unassigned buggies for a zone
// Rules: driverAssigned == null AND battery > 25% AND maintenanceRequired == false
export const getUnassignedBuggies = (zone: ZoneId | null): BuggyInfo[] => {
  if (!zone) return [];
  return getZoneBuggies(zone).filter(
    (buggy) =>
      !buggy.driver && // No driver assigned
      (buggy.battery === undefined || buggy.battery > 25) && // Battery > 25% (default to true if not specified)
      buggy.status !== BuggyStatus.Maintenance // Not in maintenance
  );
};

// Helper: Get available buggies for a zone
// Rules: driverAssigned != null, battery > 25%, maintenanceRequired == false, not currently in an active task
export const getAvailableBuggies = (zone: ZoneId | null): BuggyInfo[] => {
  if (!zone) return [];
  return getZoneBuggies(zone).filter(
    (buggy) =>
      buggy.driver && // Must have driver assigned
      (buggy.battery === undefined || buggy.battery > 25) && // Battery > 25% (default to true if not specified)
      !buggy.assignedRequest && // Not currently in an active task
      buggy.status !== BuggyStatus.Maintenance && // Not in maintenance
      buggy.status !== BuggyStatus.Charging // Not charging
  );
};

// Helper: Get en-route/active buggies for a zone
// Rules: Has assignedRequest OR status is "En Route"
export const getEnRouteBuggies = (zone: ZoneId | null): BuggyInfo[] => {
  if (!zone) return [];
  return getZoneBuggies(zone).filter(
    (buggy) =>
      buggy.driver && // Must have driver assigned
      (buggy.assignedRequest || // Has active request
        buggy.status === "En Route") && // Status is En Route
      buggy.status !== BuggyStatus.Maintenance && // Not in maintenance
      buggy.status !== BuggyStatus.Charging // Not charging
  );
};

// Helper: Get selectable buggies for request assignment (Available + En-route/Active only)
// Excludes: Unassigned, Maintenance, Charging
export const getSelectableBuggies = (zone: ZoneId | null): BuggyInfo[] => {
  if (!zone) return [];
  const available = getAvailableBuggies(zone);
  const enRoute = getEnRouteBuggies(zone);
  // Combine and remove duplicates
  const all = [...available, ...enRoute];
  const unique = all.filter(
    (buggy, index, self) => index === self.findIndex((b) => b.id === buggy.id)
  );
  return unique;
};

// Helper: Get driver from buggy ID
export const getDriverFromBuggy = (buggyId: string | null): string | null => {
  if (!buggyId) return null;
  const allBuggies = [
    ...getZoneBuggies(ZoneId.A),
    ...getZoneBuggies(ZoneId.B),
    ...getZoneBuggies(ZoneId.C),
    ...getZoneBuggies(ZoneId.D),
    ...getZoneBuggies(ZoneId.E),
    ...getZoneBuggies(ZoneId.F),
  ];
  const buggy = allBuggies.find((b) => b.id === buggyId);
  return buggy?.driver || null;
};

// Helper: Calculate ETA based on buggy location and pickup location
export const calculateETA = (
  _buggyLocation: string,
  _pickupLocation: string,
  fromZone: ZoneId,
  toZone: ZoneId
): number => {
  // Simple zone-based calculation
  // Same zone: 2-3 min
  // Adjacent zones: 4-5 min
  // Far zones: 6-8 min

  if (fromZone === toZone) {
    return 3; // Same zone
  }

  // Zone adjacency map (simplified)
  const adjacentZones: Record<ZoneId, ZoneId[]> = {
    [ZoneId.A]: [ZoneId.B, ZoneId.D],
    [ZoneId.B]: [ZoneId.A, ZoneId.C],
    [ZoneId.C]: [ZoneId.B, ZoneId.D],
    [ZoneId.D]: [ZoneId.A, ZoneId.C, ZoneId.E],
    [ZoneId.E]: [ZoneId.D, ZoneId.F],
    [ZoneId.F]: [ZoneId.E],
  };

  const fromAdjacent = adjacentZones[fromZone] || [];
  if (fromAdjacent.includes(toZone)) {
    return 5; // Adjacent zones
  }

  return 7; // Far zones
};

// Helper: Find nearest available buggy for emergency
export const findNearestAvailableBuggy = (
  pickupZone: ZoneId,
  supervisorZone: ZoneId | null
): BuggyInfo | null => {
  // First try supervisor's zone
  if (supervisorZone) {
    const zoneBuggies = getAvailableBuggies(supervisorZone);
    if (zoneBuggies.length > 0) {
      return zoneBuggies[0];
    }
  }

  // Then try pickup zone
  const pickupBuggies = getAvailableBuggies(pickupZone);
  if (pickupBuggies.length > 0) {
    return pickupBuggies[0];
  }

  // Then try all zones
  const allZones = [ZoneId.A, ZoneId.B, ZoneId.C, ZoneId.D, ZoneId.E, ZoneId.F];
  for (const zone of allZones) {
    const buggies = getAvailableBuggies(zone);
    if (buggies.length > 0) {
      return buggies[0];
    }
  }

  return null;
};

// Urgency priority for sorting Pending requests
const getUrgencyPriority = (raisedBy: RequestRaisedBy): number => {
  switch (raisedBy) {
    case RequestRaisedBy.Emergency:
      return 1; // Highest priority
    case RequestRaisedBy.VIP:
      return 2;
    case RequestRaisedBy.Supervisor:
      return 3;
    case RequestRaisedBy.Driver:
      return 4;
    case RequestRaisedBy.Maintenance:
      return 5;
    case RequestRaisedBy.Guest:
      return 6; // Lowest priority
    default:
      return 7;
  }
};

// --- HELPER FUNCTIONS ---

// Get border color for cards
const getBorderColor = (raisedBy: RequestRaisedBy): string => {
  switch (raisedBy) {
    case RequestRaisedBy.Emergency:
      return "#AE2012"; // Red
    case RequestRaisedBy.VIP:
      return "#efc07b"; // Gold
    case RequestRaisedBy.Guest:
      return "#0f3460"; // Navy
    case RequestRaisedBy.Supervisor:
      return "#3b82f6"; // Blue
    case RequestRaisedBy.Driver:
      return "#0B6B2E"; // Green
    case RequestRaisedBy.Maintenance:
      return "#f97316"; // Orange
    default:
      return "#e2e8f0"; // Default slate
  }
};

// Get glow shadow for cards
const getGlowShadow = (raisedBy: RequestRaisedBy): string => {
  switch (raisedBy) {
    case RequestRaisedBy.Emergency:
      return "0 0 0 1px #AE2012, 0 4px 12px rgba(174, 32, 18, 0.15)"; // Red glow
    case RequestRaisedBy.VIP:
      return "0 0 0 1px #efc07b, 0 4px 12px rgba(239, 192, 123, 0.15)"; // Gold glow
    case RequestRaisedBy.Guest:
      return "0 0 0 1px #0f3460, 0 4px 12px rgba(15, 52, 96, 0.15)"; // Navy glow
    case RequestRaisedBy.Supervisor:
      return "0 0 0 1px #3b82f6, 0 4px 12px rgba(59, 130, 246, 0.15)"; // Blue glow
    case RequestRaisedBy.Driver:
      return "0 0 0 1px #0B6B2E, 0 4px 12px rgba(11, 107, 46, 0.15)"; // Green glow
    case RequestRaisedBy.Maintenance:
      return "0 0 0 1px #f97316, 0 4px 12px rgba(249, 115, 22, 0.15)"; // Orange glow
    default:
      return "0 0 0 1px #e2e8f0, 0 4px 12px rgba(0, 0, 0, 0.05)"; // Default
  }
};

// Get icon color for cards
const getIconColor = (raisedBy: RequestRaisedBy): string => {
  switch (raisedBy) {
    case RequestRaisedBy.Emergency:
      return "#AE2012"; // Red
    case RequestRaisedBy.VIP:
      return "#efc07b"; // Gold
    case RequestRaisedBy.Guest:
      return "#0f3460"; // Navy
    case RequestRaisedBy.Supervisor:
      return "#3b82f6"; // Blue
    case RequestRaisedBy.Driver:
      return "#0B6B2E"; // Green
    case RequestRaisedBy.Maintenance:
      return "#f97316"; // Orange
    default:
      return "#0f3460"; // Default navy
  }
};

const getRequestIcon = (raisedBy: RequestRaisedBy) => {
  switch (raisedBy) {
    case RequestRaisedBy.Guest:
      return User;
    case RequestRaisedBy.VIP:
      return Crown;
    case RequestRaisedBy.Supervisor:
      return Shield;
    case RequestRaisedBy.Driver:
      return Car;
    case RequestRaisedBy.Maintenance:
      return Wrench;
    case RequestRaisedBy.Emergency:
      return AlertTriangle;
    default:
      return User;
  }
};

const getStatusIcon = (status: RequestStatus) => {
  switch (status) {
    case RequestStatus.Pending:
      return Clock;
    case RequestStatus.Assigned:
      return CheckCircle2;
    case RequestStatus.EnRoute:
      return Loader2;
    case RequestStatus.Completed:
      return CheckCircle2;
    case RequestStatus.Cancelled:
      return XCircle;
    default:
      return Clock;
  }
};

// Get status color
const getStatusColor = (status: RequestStatus): string => {
  switch (status) {
    case RequestStatus.Pending:
      return "#ffdd63"; // Yellow/Orange
    case RequestStatus.Assigned:
      return "#61b5ff"; // Blue
    case RequestStatus.EnRoute:
      return "#65d686"; // Green
    case RequestStatus.Completed:
      return "#94a3b8"; // Gray
    case RequestStatus.Cancelled:
      return "#ff5f56"; // Red
    default:
      return "#dfe6f2";
  }
};

// Get priority color
const getPriorityColor = (priority: RequestPriority): string => {
  switch (priority) {
    case RequestPriority.Normal:
      return "#94a3b8"; // Gray
    case RequestPriority.VIP:
      return "#f97316"; // Orange (High)
    case RequestPriority.Critical:
      return "#ff5f56"; // Red (Urgent)
    default:
      return "#94a3b8";
  }
};

// RequestCard Component - Exact structure match
interface RequestCardProps {
  requestNumber: string;
  guestName: string;
  guestType: "guest" | "vip";
  priority: "normal" | "high" | "urgent";
  status: "pending" | "assigned" | "en_route" | "completed";
  fromLabel: string;
  toLabel: string;
  passengers: number;
  createdAt: string; // e.g., "2 mins ago"
  buggyLabel?: string;
  driverLabel?: string;
  isSelected?: boolean;
  onClick?: () => void;
  onAssignClick?: () => void;
  onAbortClick?: () => void;
}

const RequestCard: React.FC<RequestCardProps> = ({
  requestNumber,
  guestName,
  guestType,
  priority,
  status,
  fromLabel,
  toLabel,
  passengers,
  createdAt,
  buggyLabel: _buggyLabel,
  driverLabel: _driverLabel,
  isSelected = false,
  onClick,
  onAssignClick,
  onAbortClick,
}) => {
  const StatusIcon = getStatusIcon(status as RequestStatus);
  const priorityColor = getPriorityColor(
    priority === "high"
      ? RequestPriority.VIP
      : priority === "urgent"
      ? RequestPriority.Critical
      : RequestPriority.Normal
  );

  // Format time ago
  const formatTimeAgo = (timeStr: string) => {
    if (timeStr.includes("ago") || timeStr.includes("min")) {
      return timeStr;
    }
    return timeStr;
  };

  // Get status pill label
  const getStatusLabel = () => {
    switch (status) {
      case "pending":
        return "Pending";
      case "assigned":
        return "Assigned";
      case "en_route":
        return "En Route";
      case "completed":
        return "Completed";
      default:
        return status;
    }
  };

  // Get status pill color
  const getStatusPillColor = () => {
    switch (status) {
      case "pending":
        return "#ffdd63"; // Yellow
      case "assigned":
        return "#61b5ff"; // Blue
      case "en_route":
        return "#65d686"; // Green
      case "completed":
        return "#94a3b8"; // Grey
      default:
        return "#dfe6f2";
    }
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl p-4 border transition-all cursor-pointer ${
        isSelected
          ? "border-[#3b82f6] border-2 shadow-md"
          : "border-slate-200 shadow-sm hover:shadow-md"
      } ${status === "completed" ? "opacity-75" : ""}`}
    >
      {/* Top Row: REQ-xxx (left) + Status pill (right) */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-500 uppercase font-inter">
          {requestNumber}
        </span>
        <div
          className="px-2 py-0.5 rounded-full text-xs font-semibold border flex items-center gap-1.5"
          style={{
            backgroundColor: getStatusPillColor() + "20",
            color: getStatusPillColor(),
            borderColor: getStatusPillColor(),
          }}
        >
          <StatusIcon size={12} />
          <span>{getStatusLabel()}</span>
        </div>
      </div>

      {/* Second Row: Guest name + Tags (Guest/VIP) + Priority tag */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <h3 className="text-base font-manrope font-bold text-[#0f3460]">
          {guestName || "N/A"}
        </h3>
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-semibold border flex-shrink-0 ${
            guestType === "vip"
              ? "bg-yellow-100 text-yellow-700 border-yellow-300"
              : "bg-slate-100 text-slate-600 border-slate-300"
          }`}
        >
          {guestType === "vip" ? "VIP" : "Guest"}
        </span>
        <span
          className="px-2 py-0.5 rounded-full text-xs font-semibold border flex-shrink-0"
          style={{
            backgroundColor: priorityColor + "20",
            color: priorityColor,
            borderColor: priorityColor,
          }}
        >
          {priority === "high"
            ? "High"
            : priority === "urgent"
            ? "Urgent"
            : "Normal"}
        </span>
      </div>

      {/* Third Row: 👤 passenger count */}
      <div className="flex items-center gap-1 mb-3 text-sm text-slate-700">
        <Users size={14} className="text-slate-500" />
        <span>
          {passengers} passenger{passengers !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Fourth Row: From: <location> → To: <location> */}
      <div className="flex items-center gap-2 text-sm text-slate-700 mb-3">
        <span className="font-medium">From:</span>
        <span className="font-semibold">{fromLabel}</span>
        <ArrowRight size={14} className="text-slate-400 flex-shrink-0" />
        <span className="font-medium">To:</span>
        <span className="font-semibold truncate">{toLabel}</span>
      </div>

      {/* Bottom Row: Timestamp + CTA buttons (bottom-right) */}
      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <Clock size={12} />
          <span>{formatTimeAgo(createdAt)}</span>
        </div>

        {/* CTA Buttons - Bottom Right */}
        <div className="flex items-center gap-2">
          {status === "pending" && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAssignClick?.();
              }}
              className="px-4 py-2 bg-[#0f3460] text-white text-sm font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors"
            >
              Assign
            </button>
          )}
          {status === "assigned" && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAssignClick?.();
              }}
              className="px-4 py-2 bg-[#0f3460] text-white text-sm font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors"
            >
              Reassign
            </button>
          )}
          {status === "en_route" && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAbortClick?.();
                }}
                className="px-4 py-2 border-2 border-red-600 text-red-600 text-sm font-semibold rounded-lg hover:bg-red-50 transition-colors"
              >
                Abort
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAssignClick?.();
                }}
                className="px-4 py-2 bg-[#0f3460] text-white text-sm font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors"
              >
                Reassign
              </button>
            </>
          )}
          {/* Completed: No CTA buttons */}
        </div>
      </div>
    </div>
  );
};

// Unified Request Form Panel Component (Create/Edit/Emergency)
const RequestFormPanel: React.FC<{
  supervisorZone: ZoneId | null;
  mode: "create" | "edit" | "emergency";
  request?: Request | null;
  isEmergencyMode: boolean;
  onEmergencyToggle: () => void;
  onSubmit: (request: Partial<Request>) => void;
  onUpdate?: (request: Request) => void;
  onDelete?: (requestId: string) => void;
  onCancel: () => void;
}> = ({
  supervisorZone,
  mode,
  request,
  isEmergencyMode,
  onEmergencyToggle: _onEmergencyToggle,
  onSubmit,
  onUpdate,
  onDelete,
  onCancel,
}) => {
  const [guestType, setGuestType] = useState<RequestRaisedBy>(
    RequestRaisedBy.Guest
  );
  const [guestName, setGuestName] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [priority, setPriority] = useState<RequestPriority>(
    RequestPriority.Normal
  );
  const [pickupTime, setPickupTime] = useState("");
  const [fromZone, setFromZone] = useState<ZoneId | "">("");
  const [fromStop, setFromStop] = useState("");
  const [toZone, setToZone] = useState<ZoneId | "">("");
  const [toStop, setToStop] = useState("");
  const [buggyZone, setBuggyZone] = useState<ZoneId | "">("");
  const [selectedBuggy, setSelectedBuggy] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [emergencyType, setEmergencyType] = useState<string>("");
  const [emergencyOtherDescription, setEmergencyOtherDescription] =
    useState<string>("");

  const [fromZoneDropdownOpen, setFromZoneDropdownOpen] = useState(false);
  const [fromStopDropdownOpen, setFromStopDropdownOpen] = useState(false);
  const [toZoneDropdownOpen, setToZoneDropdownOpen] = useState(false);
  const [toStopDropdownOpen, setToStopDropdownOpen] = useState(false);
  const [buggyZoneDropdownOpen, setBuggyZoneDropdownOpen] = useState(false);
  const [buggyDropdownOpen, setBuggyDropdownOpen] = useState(false);

  // Pre-fill form when in edit mode
  useEffect(() => {
    if (mode === "edit" && request) {
      setGuestType(request.raisedBy);
      setGuestName(request.guestName || "");
      setPassengers(request.passengers || 1);
      setPriority(request.priority);
      setFromZone(request.pickupZone);
      setFromStop(request.pickupLocation);
      setToZone(request.dropoffZone);
      setToStop(request.dropoffLocation);
      setSelectedBuggy(request.assignedBuggy || "");
      setNotes(request.notes || "");
      // Set buggyZone if buggy is assigned
      if (request.assignedBuggy) {
        // Find the zone of the assigned buggy
        const allBuggies = [
          ...getZoneBuggies(ZoneId.A),
          ...getZoneBuggies(ZoneId.B),
          ...getZoneBuggies(ZoneId.C),
          ...getZoneBuggies(ZoneId.D),
          ...getZoneBuggies(ZoneId.E),
          ...getZoneBuggies(ZoneId.F),
        ];
        const buggy = allBuggies.find((b) => b.id === request.assignedBuggy);
        if (buggy) {
          setBuggyZone(buggy.zone);
        }
      }
    } else if (mode === "create" && !isEmergencyMode) {
      // Reset form for create mode
      setGuestType(RequestRaisedBy.Guest);
      setGuestName("");
      setPassengers(1);
      setPriority(RequestPriority.Normal);
      setPickupTime("");
      setFromZone("");
      setFromStop("");
      setToZone("");
      setToStop("");
      setBuggyZone("");
      setSelectedBuggy("");
      setNotes("");
      setEmergencyType("");
      setEmergencyOtherDescription("");
    } else if (mode === "emergency" || isEmergencyMode) {
      // Emergency mode - force priority to Urgent
      setPriority(RequestPriority.Critical);
      setGuestType(RequestRaisedBy.Emergency);
      // Reset emergency fields if switching to emergency mode
      if (!emergencyType) {
        setEmergencyType("");
        setEmergencyOtherDescription("");
      }
    }
  }, [mode, request, isEmergencyMode]);

  // For zone supervisors, use their assigned zone directly (no zone selection needed)
  // For operations managers, use selected buggy zone or allow zone selection
  const buggyZoneForSelection: ZoneId | null =
    supervisorZone || buggyZone || null;

  // Get only selectable buggies (Available + En-route/Active, excluding Unassigned, Maintenance, Charging)
  const selectableBuggies = useMemo(
    () => getSelectableBuggies(buggyZoneForSelection),
    [buggyZoneForSelection]
  );

  // Separate into Available and En-route/Active for display
  const availableBuggies = useMemo(
    () =>
      selectableBuggies.filter(
        (buggy) => !buggy.assignedRequest && buggy.status !== "En Route"
      ),
    [selectableBuggies]
  );

  const enRouteBuggies = useMemo(
    () =>
      selectableBuggies.filter(
        (buggy) => buggy.assignedRequest || buggy.status === "En Route"
      ),
    [selectableBuggies]
  );

  const selectedBuggyData = useMemo(
    () => selectableBuggies.find((b) => b.id === selectedBuggy),
    [selectableBuggies, selectedBuggy]
  );

  const selectedDriver = useMemo(
    () => (selectedBuggy ? getDriverFromBuggy(selectedBuggy) : null),
    [selectedBuggy]
  );

  const calculatedETA = useMemo(() => {
    if (!selectedBuggyData || !fromZone || !fromStop) return null;
    return calculateETA(
      selectedBuggyData.location,
      fromStop,
      selectedBuggyData.zone,
      fromZone as ZoneId
    );
  }, [selectedBuggyData, fromZone, fromStop]);

  const availableFromStops = fromZone
    ? ZONE_STOPS[fromZone as ZoneId] || []
    : [];
  const availableToStops = toZone ? ZONE_STOPS[toZone as ZoneId] || [] : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate emergency mode fields
    if (isEmergencyMode || mode === "emergency") {
      if (!emergencyType) {
        alert("Please select an Emergency Type");
        return;
      }
      if (emergencyType === "Other" && !emergencyOtherDescription.trim()) {
        alert("Please describe the emergency");
        return;
      }
    }

    if (!guestName || !fromZone || !fromStop || !toZone || !toStop) {
      return;
    }

    if (mode === "edit" && request && onUpdate) {
      // Update existing request
      const updatedRequest: Request = {
        ...request,
        guestName,
        passengers,
        priority: isEmergencyMode ? RequestPriority.Critical : priority,
        raisedBy: isEmergencyMode ? RequestRaisedBy.Emergency : guestType,
        pickupLocation: fromStop,
        dropoffLocation: toStop,
        pickupZone: fromZone as ZoneId,
        dropoffZone: toZone as ZoneId,
        notes: notes || null,
        assignedBuggy: selectedBuggy || null,
        assignedDriver: selectedDriver,
        estimatedPickup: calculatedETA ? `~${calculatedETA} mins` : null,
      };
      onUpdate(updatedRequest);
      onCancel();
    } else if (mode === "emergency" || isEmergencyMode) {
      // Emergency request - auto-assign nearest buggy
      const nearestBuggy = findNearestAvailableBuggy(
        fromZone as ZoneId,
        supervisorZone
      );
      const driver = nearestBuggy ? getDriverFromBuggy(nearestBuggy.id) : null;
      const eta = nearestBuggy
        ? calculateETA(
            nearestBuggy.location,
            fromStop,
            nearestBuggy.zone,
            fromZone as ZoneId
          )
        : null;

      const emergencyTypeText =
        emergencyType === "Other"
          ? `Other: ${emergencyOtherDescription}`
          : emergencyType;

      const emergencyRequest: Partial<Request> = {
        guestName,
        passengers,
        priority: RequestPriority.Critical,
        raisedBy: RequestRaisedBy.Emergency,
        pickupLocation: fromStop,
        dropoffLocation: "Medical Center", // Default for emergencies
        pickupZone: fromZone as ZoneId,
        dropoffZone: ZoneId.A, // Default zone
        notes: notes
          ? `${notes}\nEmergency Type: ${emergencyTypeText}`
          : `Emergency Type: ${emergencyTypeText}`,
        status: nearestBuggy ? RequestStatus.EnRoute : RequestStatus.Pending,
        assignedBuggy: nearestBuggy?.id || null,
        assignedDriver: driver,
        estimatedPickup: eta ? `~${eta} mins` : null,
        requestType: `Emergency - ${emergencyType}`,
        requestedAt: "Just now",
      };
      onSubmit(emergencyRequest);
      onCancel();
    } else {
      // Create new request
      const newRequest: Partial<Request> = {
        guestName,
        passengers,
        priority,
        raisedBy: guestType,
        pickupLocation: fromStop,
        dropoffLocation: toStop,
        pickupZone: fromZone as ZoneId,
        dropoffZone: toZone as ZoneId,
        notes: notes || null,
        status: selectedBuggy ? RequestStatus.Assigned : RequestStatus.Pending,
        assignedBuggy: selectedBuggy || null,
        assignedDriver: selectedDriver,
        estimatedPickup: calculatedETA ? `~${calculatedETA} mins` : null,
        requestType: "Pickup Request",
        requestedAt: "Just now",
      };
      onSubmit(newRequest);
      onCancel();
    }
  };

  const getTitle = () => {
    if (isEmergencyMode || mode === "emergency") return "Emergency Request";
    if (mode === "edit") return "Edit Request";
    return "Create Request";
  };

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h2
          className={`text-xl font-manrope font-bold ${
            isEmergencyMode || mode === "emergency"
              ? "text-red-600"
              : "text-[#0f3460]"
          }`}
        >
          {getTitle()}
        </h2>
        {mode === "edit" && (
          <button
            type="button"
            onClick={onCancel}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Emergency Type - Only shown in emergency mode */}
        {(isEmergencyMode || mode === "emergency") && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Emergency Type *
            </label>
            <select
              value={emergencyType}
              onChange={(e) => {
                setEmergencyType(e.target.value);
                if (e.target.value !== "Other") {
                  setEmergencyOtherDescription("");
                }
              }}
              required
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
            >
              <option value="">Select Emergency Type</option>
              <option value="Medical Emergency">Medical Emergency</option>
              <option value="Fire / Smoke Alert">Fire / Smoke Alert</option>
              <option value="Security Concern">Security Concern</option>
              <option value="Lost Child">Lost Child</option>
              <option value="Severe Weather Assistance">
                Severe Weather Assistance
              </option>
              <option value="Elderly Guest Assistance">
                Elderly Guest Assistance
              </option>
              <option value="Wheelchair / Accessibility Emergency">
                Wheelchair / Accessibility Emergency
              </option>
              <option value="Accident / Injury">Accident / Injury</option>
              <option value="Other">Other</option>
            </select>
            {emergencyType === "Other" && (
              <div className="mt-2">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Describe Emergency *
                </label>
                <input
                  type="text"
                  value={emergencyOtherDescription}
                  onChange={(e) => setEmergencyOtherDescription(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
                  placeholder="Please describe the emergency"
                />
              </div>
            )}
          </div>
        )}

        {/* Guest Type - Hidden in emergency mode */}
        {!isEmergencyMode && mode !== "emergency" && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Guest Type
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="guestType"
                  value={RequestRaisedBy.Guest}
                  checked={guestType === RequestRaisedBy.Guest}
                  onChange={(e) =>
                    setGuestType(e.target.value as RequestRaisedBy)
                  }
                  className="w-4 h-4 text-[#0f3460]"
                />
                <span className="text-sm text-slate-700">Guest</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="guestType"
                  value={RequestRaisedBy.VIP}
                  checked={guestType === RequestRaisedBy.VIP}
                  onChange={(e) =>
                    setGuestType(e.target.value as RequestRaisedBy)
                  }
                  className="w-4 h-4 text-[#0f3460]"
                />
                <span className="text-sm text-slate-700">VIP</span>
              </label>
            </div>
          </div>
        )}

        {/* Guest Name */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Guest Name *
          </label>
          <input
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            required
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
            placeholder="Enter guest name"
          />
        </div>

        {/* Passengers Counter */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Passengers
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPassengers(Math.max(0, passengers - 1))}
              className="w-10 h-10 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-center text-slate-600 hover:text-[#0f3460] transition-colors"
            >
              <Minus size={16} />
            </button>
            <span className="text-lg font-bold text-slate-900 min-w-[2rem] text-center">
              {passengers}
            </span>
            <button
              type="button"
              onClick={() => setPassengers(Math.min(10, passengers + 1))}
              className="w-10 h-10 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-center text-slate-600 hover:text-[#0f3460] transition-colors"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Priority - Disabled in emergency mode (forced to Urgent) */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Priority *
          </label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as RequestPriority)}
            required
            disabled={isEmergencyMode || mode === "emergency"}
            className={`w-full px-4 py-2.5 rounded-lg border focus:outline-none text-sm ${
              isEmergencyMode || mode === "emergency"
                ? "bg-red-50 border-red-300 text-red-700 cursor-not-allowed"
                : "border-slate-200 focus:border-[#0f3460]"
            }`}
          >
            <option value={RequestPriority.Normal}>Normal</option>
            <option value={RequestPriority.VIP}>High</option>
            <option value={RequestPriority.Critical}>Urgent</option>
          </select>
          {(isEmergencyMode || mode === "emergency") && (
            <p className="mt-1 text-xs text-red-600">
              Priority is automatically set to Urgent for emergency requests
            </p>
          )}
        </div>

        {/* Pickup Time */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Pickup Time
          </label>
          <input
            type="time"
            value={pickupTime}
            onChange={(e) => setPickupTime(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
          />
        </div>

        {/* From Zone + Stop */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            From *
          </label>
          <div className="space-y-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setFromZoneDropdownOpen(!fromZoneDropdownOpen);
                  setToZoneDropdownOpen(false);
                  setToStopDropdownOpen(false);
                  setBuggyDropdownOpen(false);
                }}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-between text-sm"
              >
                <span>{fromZone ? `Zone ${fromZone}` : "Select Zone"}</span>
                <ChevronDown size={16} className="text-slate-400" />
              </button>
              {fromZoneDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
                  {Object.values(ZoneId).map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => {
                        setFromZone(zone);
                        setFromZoneDropdownOpen(false);
                        setFromStop("");
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm"
                    >
                      Zone {zone}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {fromZone && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setFromStopDropdownOpen(!fromStopDropdownOpen);
                    setToZoneDropdownOpen(false);
                    setToStopDropdownOpen(false);
                    setBuggyDropdownOpen(false);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-between text-sm"
                >
                  <span>{fromStop || "Select Stop"}</span>
                  <ChevronDown size={16} className="text-slate-400" />
                </button>
                {fromStopDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
                    {availableFromStops.map((stop) => (
                      <button
                        key={stop}
                        type="button"
                        onClick={() => {
                          setFromStop(stop);
                          setFromStopDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm"
                      >
                        {stop}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* To Zone + Stop */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            To *
          </label>
          <div className="space-y-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setToZoneDropdownOpen(!toZoneDropdownOpen);
                  setFromZoneDropdownOpen(false);
                  setFromStopDropdownOpen(false);
                  setBuggyDropdownOpen(false);
                }}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-between text-sm"
              >
                <span>{toZone ? `Zone ${toZone}` : "Select Zone"}</span>
                <ChevronDown size={16} className="text-slate-400" />
              </button>
              {toZoneDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
                  {Object.values(ZoneId).map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => {
                        setToZone(zone);
                        setToZoneDropdownOpen(false);
                        setToStop("");
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm"
                    >
                      Zone {zone}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {toZone && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setToStopDropdownOpen(!toStopDropdownOpen);
                    setFromZoneDropdownOpen(false);
                    setFromStopDropdownOpen(false);
                    setBuggyDropdownOpen(false);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-between text-sm"
                >
                  <span>{toStop || "Select Stop"}</span>
                  <ChevronDown size={16} className="text-slate-400" />
                </button>
                {toStopDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
                    {availableToStops.map((stop) => (
                      <button
                        key={stop}
                        type="button"
                        onClick={() => {
                          setToStop(stop);
                          setToStopDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm"
                      >
                        {stop}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Buggy Selection */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Buggy Selection (Optional)
          </label>
          <div className="space-y-2">
            {/* Zone Selection - Only show for operations managers (no supervisorZone) */}
            {!supervisorZone && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setBuggyZoneDropdownOpen(!buggyZoneDropdownOpen);
                    setFromZoneDropdownOpen(false);
                    setFromStopDropdownOpen(false);
                    setToZoneDropdownOpen(false);
                    setToStopDropdownOpen(false);
                    setBuggyDropdownOpen(false);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-between text-sm"
                >
                  <span>{buggyZone ? `Zone ${buggyZone}` : "Select Zone"}</span>
                  <ChevronDown size={16} className="text-slate-400" />
                </button>
                {buggyZoneDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
                    {Object.values(ZoneId).map((zone) => (
                      <button
                        key={zone}
                        type="button"
                        onClick={() => {
                          setBuggyZone(zone);
                          setBuggyZoneDropdownOpen(false);
                          setSelectedBuggy("");
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm"
                      >
                        Zone {zone}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {/* Show buggy dropdown if zone is selected (for ops manager) or if supervisor has a zone */}
            {(buggyZone || supervisorZone) && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setBuggyDropdownOpen(!buggyDropdownOpen);
                    setFromZoneDropdownOpen(false);
                    setFromStopDropdownOpen(false);
                    setToZoneDropdownOpen(false);
                    setToStopDropdownOpen(false);
                    setBuggyZoneDropdownOpen(false);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-between text-sm"
                >
                  <span>
                    {selectedBuggy
                      ? `Buggy ${selectedBuggy} - ${
                          selectedBuggyData?.location || ""
                        }`
                      : "Select Buggy"}
                  </span>
                  <ChevronDown size={16} className="text-slate-400" />
                </button>
                {buggyDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
                    {availableBuggies.length === 0 &&
                    enRouteBuggies.length === 0 ? (
                      <div className="px-4 py-3 text-sm text-slate-500">
                        No available buggies in Zone {buggyZoneForSelection}
                      </div>
                    ) : (
                      <>
                        {/* En-route/Active Section */}
                        {enRouteBuggies.length > 0 && (
                          <>
                            <div className="px-4 py-2 bg-blue-50 border-b border-blue-200">
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: "#3b82f6" }}
                                />
                                <span className="text-xs font-semibold text-blue-800 uppercase">
                                  En-route/Active
                                </span>
                              </div>
                            </div>
                            {enRouteBuggies.map((buggy) => (
                              <button
                                key={buggy.id}
                                type="button"
                                onClick={() => {
                                  setSelectedBuggy(buggy.id);
                                  setBuggyDropdownOpen(false);
                                }}
                                className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm border-b border-slate-100"
                              >
                                <div className="font-semibold">
                                  Buggy {buggy.id}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {buggy.location}
                                </div>
                              </button>
                            ))}
                          </>
                        )}
                        {/* Available Section */}
                        {availableBuggies.length > 0 && (
                          <>
                            <div className="px-4 py-2 bg-green-50 border-b border-green-200">
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: "#65d686" }}
                                />
                                <span className="text-xs font-semibold text-green-800 uppercase">
                                  Available
                                </span>
                              </div>
                            </div>
                            {availableBuggies.map((buggy) => (
                              <button
                                key={buggy.id}
                                type="button"
                                onClick={() => {
                                  setSelectedBuggy(buggy.id);
                                  setBuggyDropdownOpen(false);
                                }}
                                className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm border-b border-slate-100 last:border-b-0"
                              >
                                <div className="font-semibold">
                                  Buggy {buggy.id}
                                </div>
                                <div className="text-xs text-slate-500">
                                  {buggy.location}
                                </div>
                              </button>
                            ))}
                          </>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          {selectedBuggy && selectedDriver && (
            <div className="mt-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
              <p className="text-sm text-slate-700">
                <span className="font-semibold">Assigned Driver:</span>{" "}
                {selectedDriver}
              </p>
            </div>
          )}
          {selectedBuggy && calculatedETA && (
            <div className="mt-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
              <p className="text-sm text-slate-700">
                <span className="font-semibold">ETA:</span> ~{calculatedETA}{" "}
                mins
              </p>
            </div>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Notes (Optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm resize-none"
            placeholder="Internal notes..."
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          {mode === "edit" && onDelete && !isEmergencyMode && (
            <button
              type="button"
              onClick={() => {
                if (
                  request &&
                  window.confirm(
                    "Are you sure you want to delete this request?"
                  )
                ) {
                  onDelete(request.id);
                  onCancel();
                }
              }}
              className="flex-1 py-3 rounded-lg font-semibold text-red-600 border-2 border-red-600 hover:bg-red-50 transition-colors"
            >
              Delete Request
            </button>
          )}
          {isEmergencyMode || mode === "emergency" ? (
            <button
              type="submit"
              className="w-full py-3 rounded-lg font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors"
            >
              Create Emergency Request
            </button>
          ) : (
            <button
              type="submit"
              className={`flex-1 py-3 rounded-lg font-semibold text-white transition-colors ${
                selectedBuggy
                  ? "bg-[#0f3460] hover:bg-[#1a1a2e]"
                  : "bg-[#16213e] hover:bg-[#1a1a2e]"
              }`}
            >
              {mode === "edit"
                ? "Update Request"
                : selectedBuggy
                ? "Create & Assign"
                : "Create Request"}
            </button>
          )}
        </div>
        {mode === "edit" && (
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2 rounded-lg font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
        )}
      </form>
    </div>
  );
};

// EmergencyDispatchModal Component (unused - kept for future use)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const EmergencyDispatchModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  supervisorZone: ZoneId | null;
  onSubmit: (request: Partial<Request>) => void;
}> = ({ isOpen, onClose, supervisorZone, onSubmit }) => {
  const [emergencyType, setEmergencyType] = useState("Medical");
  const [locationZone, setLocationZone] = useState<ZoneId | "">("");
  const [locationStop, setLocationStop] = useState("");
  const [description, setDescription] = useState("");
  const [passengers, setPassengers] = useState(1);

  const [zoneDropdownOpen, setZoneDropdownOpen] = useState(false);
  const [stopDropdownOpen, setStopDropdownOpen] = useState(false);

  const availableStops = locationZone
    ? ZONE_STOPS[locationZone as ZoneId] || []
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationZone || !locationStop || !description) {
      return;
    }

    // Find nearest available buggy
    const nearestBuggy = findNearestAvailableBuggy(
      locationZone as ZoneId,
      supervisorZone
    );

    const driver = nearestBuggy ? getDriverFromBuggy(nearestBuggy.id) : null;
    const eta = nearestBuggy
      ? calculateETA(
          nearestBuggy.location,
          locationStop,
          nearestBuggy.zone,
          locationZone as ZoneId
        )
      : null;

    const emergencyRequest: Partial<Request> = {
      guestName: `Emergency - ${emergencyType}`,
      passengers,
      priority: RequestPriority.Critical,
      raisedBy: RequestRaisedBy.Emergency,
      pickupLocation: locationStop,
      dropoffLocation: "Medical Center", // Default for emergencies
      pickupZone: locationZone as ZoneId,
      dropoffZone: ZoneId.A, // Default zone
      notes: `Emergency Type: ${emergencyType}\n${description}`,
      status: nearestBuggy ? RequestStatus.EnRoute : RequestStatus.Pending,
      assignedBuggy: nearestBuggy?.id || null,
      assignedDriver: driver,
      estimatedPickup: eta ? `~${eta} mins` : null,
      requestType: `Emergency - ${emergencyType}`,
      requestedAt: "Just now",
    };

    onSubmit(emergencyRequest);

    // Reset form
    setEmergencyType("Medical");
    setLocationZone("");
    setLocationStop("");
    setDescription("");
    setPassengers(1);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Blurred Background */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl z-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
            Emergency Dispatch
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Emergency Type */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Emergency Type *
            </label>
            <select
              value={emergencyType}
              onChange={(e) => setEmergencyType(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
            >
              <option value="Medical">Medical</option>
              <option value="Security">Security</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Location Zone + Stop */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Location *
            </label>
            <div className="space-y-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setZoneDropdownOpen(!zoneDropdownOpen);
                    setStopDropdownOpen(false);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-between text-sm"
                >
                  <span>
                    {locationZone ? `Zone ${locationZone}` : "Select Zone"}
                  </span>
                  <ChevronDown size={16} className="text-slate-400" />
                </button>
                {zoneDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
                    {Object.values(ZoneId).map((zone) => (
                      <button
                        key={zone}
                        type="button"
                        onClick={() => {
                          setLocationZone(zone);
                          setZoneDropdownOpen(false);
                          setLocationStop("");
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm"
                      >
                        Zone {zone}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {locationZone && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setStopDropdownOpen(!stopDropdownOpen);
                      setZoneDropdownOpen(false);
                    }}
                    className="w-full px-4 py-2.5 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-between text-sm"
                  >
                    <span>{locationStop || "Select Stop"}</span>
                    <ChevronDown size={16} className="text-slate-400" />
                  </button>
                  {stopDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
                      {availableStops.map((stop) => (
                        <button
                          key={stop}
                          type="button"
                          onClick={() => {
                            setLocationStop(stop);
                            setStopDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm"
                        >
                          {stop}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Description *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm resize-none"
              placeholder="Describe the emergency..."
            />
          </div>

          {/* Passengers */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Passengers
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPassengers(Math.max(0, passengers - 1))}
                className="w-10 h-10 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-center text-slate-600 hover:text-[#0f3460] transition-colors"
              >
                <Minus size={16} />
              </button>
              <span className="text-lg font-bold text-slate-900 min-w-[2rem] text-center">
                {passengers}
              </span>
              <button
                type="button"
                onClick={() => setPassengers(Math.min(10, passengers + 1))}
                className="w-10 h-10 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-center text-slate-600 hover:text-[#0f3460] transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
          >
            Dispatch Emergency
          </button>
        </form>
      </div>
    </div>
  );
};

// RequestDetailDrawer Component (unused - kept for future use)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const RequestDetailDrawer: React.FC<{
  request: Request | null;
  isOpen: boolean;
  onClose: () => void;
  supervisorZone: ZoneId | null;
  onUpdate: (request: Request) => void;
  onDelete: (requestId: string) => void;
}> = ({ request, isOpen, onClose, supervisorZone, onUpdate, onDelete }) => {
  if (!isOpen || !request) return null;

  const [guestType, setGuestType] = useState<RequestRaisedBy>(request.raisedBy);
  const [guestName, setGuestName] = useState(request.guestName);
  const [passengers, setPassengers] = useState(request.passengers || 1);
  const [priority, setPriority] = useState<RequestPriority>(request.priority);
  const [fromZone] = useState<ZoneId>(request.pickupZone);
  const [fromStop] = useState(request.pickupLocation);
  const [toZone] = useState<ZoneId>(request.dropoffZone);
  const [toStop] = useState(request.dropoffLocation);
  const [selectedBuggy, setSelectedBuggy] = useState<string>(
    request.assignedBuggy || ""
  );
  const [status, setStatus] = useState<RequestStatus>(request.status);
  const [notes, setNotes] = useState(request.notes || "");

  const availableBuggies = useMemo(
    () => getAvailableBuggies(supervisorZone),
    [supervisorZone]
  );

  const handleUpdate = () => {
    const updatedRequest: Request = {
      ...request,
      guestName,
      passengers,
      priority,
      raisedBy: guestType,
      pickupLocation: fromStop,
      dropoffLocation: toStop,
      pickupZone: fromZone,
      dropoffZone: toZone,
      notes: notes || null,
      status,
      assignedBuggy: selectedBuggy || null,
      assignedDriver: selectedBuggy ? getDriverFromBuggy(selectedBuggy) : null,
    };
    onUpdate(updatedRequest);
    onClose();
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this request?")) {
      onDelete(request.id);
      onClose();
    }
  };

  return (
    <div
      className={`fixed top-0 right-0 h-full w-[400px] bg-white shadow-2xl border-l border-slate-200 transform transition-transform duration-300 ease-in-out z-30 ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
              Edit Request
            </h2>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
              {request.requestNumber}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Guest Type */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Guest Type
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="guestType"
                  value={RequestRaisedBy.Guest}
                  checked={guestType === RequestRaisedBy.Guest}
                  onChange={(e) =>
                    setGuestType(e.target.value as RequestRaisedBy)
                  }
                  className="w-4 h-4 text-[#0f3460]"
                />
                <span className="text-sm text-slate-700">Guest</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="guestType"
                  value={RequestRaisedBy.VIP}
                  checked={guestType === RequestRaisedBy.VIP}
                  onChange={(e) =>
                    setGuestType(e.target.value as RequestRaisedBy)
                  }
                  className="w-4 h-4 text-[#0f3460]"
                />
                <span className="text-sm text-slate-700">VIP</span>
              </label>
            </div>
          </div>

          {/* Guest Name */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Guest Name
            </label>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
            />
          </div>

          {/* Passengers */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Passengers
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPassengers(Math.max(0, passengers - 1))}
                className="w-10 h-10 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-center text-slate-600 hover:text-[#0f3460] transition-colors"
              >
                <Minus size={16} />
              </button>
              <span className="text-lg font-bold text-slate-900 min-w-[2rem] text-center">
                {passengers}
              </span>
              <button
                type="button"
                onClick={() => setPassengers(Math.min(10, passengers + 1))}
                className="w-10 h-10 rounded-lg border border-slate-200 hover:border-[#0f3460] flex items-center justify-center text-slate-600 hover:text-[#0f3460] transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as RequestPriority)}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
            >
              <option value={RequestPriority.Normal}>Normal</option>
              <option value={RequestPriority.VIP}>High</option>
              <option value={RequestPriority.Critical}>Urgent</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as RequestStatus)}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
            >
              <option value={RequestStatus.Pending}>Pending</option>
              <option value={RequestStatus.Assigned}>Assigned</option>
              <option value={RequestStatus.EnRoute}>En Route</option>
              <option value={RequestStatus.Completed}>Completed</option>
              <option value={RequestStatus.Cancelled}>Cancelled</option>
            </select>
          </div>

          {/* From */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              From
            </label>
            <input
              type="text"
              value={`Zone ${fromZone} - ${fromStop}`}
              readOnly
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm"
            />
          </div>

          {/* To */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              To
            </label>
            <input
              type="text"
              value={`Zone ${toZone} - ${toStop}`}
              readOnly
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm"
            />
          </div>

          {/* Buggy Selection */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Assigned Buggy
            </label>
            <select
              value={selectedBuggy}
              onChange={(e) => setSelectedBuggy(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
            >
              <option value="">None</option>
              {availableBuggies.map((buggy) => (
                <option key={buggy.id} value={buggy.id}>
                  Buggy {buggy.id} - {buggy.location}
                </option>
              ))}
            </select>
            {selectedBuggy && (
              <p className="mt-2 text-sm text-slate-600">
                Driver:{" "}
                {getDriverFromBuggy(selectedBuggy) || "No driver assigned"}
              </p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm resize-none"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-100 space-y-2">
          <button
            onClick={handleUpdate}
            className="w-full py-3 bg-[#0f3460] text-white font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors"
          >
            Update Request
          </button>
          <button
            onClick={handleDelete}
            className="w-full py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
          >
            Delete Request
          </button>
        </div>
      </div>

      {/* Request Detail Drawer for Operations Manager - handled by existing panel */}
    </div>
  );
};

// --- COMPONENT ---

export const Requests: React.FC = () => {
  const { activeRole, supervisorAssignedZone } = useRole();
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({
    status: [],
    priority: [],
  });
  const [selectedZone, setSelectedZone] = useState<string>("All Zones");
  const [isZoneDropdownOpen, setIsZoneDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isEmergencyMode, setIsEmergencyMode] = useState(false);
  const [panelMode, setPanelMode] = useState<"create" | "edit" | "emergency">(
    "create"
  );
  const [requests, setRequests] = useState<Request[]>(MOCK_REQUESTS);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({
    message: "",
    visible: false,
  });
  const zoneDropdownRef = useRef<HTMLDivElement>(null);

  // Apply zone filtering for supervisors
  const baseRequests = useMemo(() => {
    if (activeRole === "zone_supervisor" && supervisorAssignedZone) {
      return filterRequestsByZone(requests, supervisorAssignedZone);
    }
    return requests;
  }, [activeRole, supervisorAssignedZone, requests]);

  // Generate next request number
  const getNextRequestNumber = (): string => {
    const maxNum = Math.max(
      ...requests.map((r) => {
        const match = r.requestNumber.match(/\d+$/);
        return match ? parseInt(match[0]) : 0;
      })
    );
    return `REQ-${String(maxNum + 1).padStart(3, "0")}`;
  };

  // Handle request creation
  const handleCreateRequest = (requestData: Partial<Request>) => {
    const newRequest: Request = {
      id: `R${String(requests.length + 1).padStart(3, "0")}`,
      requestNumber: getNextRequestNumber(),
      status: requestData.status || RequestStatus.Pending,
      priority: requestData.priority || RequestPriority.Normal,
      raisedBy: requestData.raisedBy || RequestRaisedBy.Guest,
      requestType: requestData.requestType || "Pickup Request",
      pickupLocation: requestData.pickupLocation || "",
      dropoffLocation: requestData.dropoffLocation || "",
      pickupZone: requestData.pickupZone || ZoneId.A,
      dropoffZone: requestData.dropoffZone || ZoneId.A,
      guestName: requestData.guestName || "",
      guestRoom: null,
      assignedDriver: requestData.assignedDriver || null,
      assignedBuggy: requestData.assignedBuggy || null,
      requestedAt: requestData.requestedAt || "Just now",
      estimatedPickup: requestData.estimatedPickup || null,
      completedAt: null,
      notes: requestData.notes || null,
      passengers: requestData.passengers || 1,
      timeline: [
        {
          status: requestData.status || RequestStatus.Pending,
          timestamp: "Just now",
          note: "Request created",
        },
      ],
    };
    setRequests([...requests, newRequest]);
    console.log(activeRole);
    // Show toast notification
    if (activeRole === "zone_supervisor") {
      // For supervisors, show message based on buggy assignment
      const toastMessage = requestData.assignedBuggy
        ? `Request created and assigned to ${requestData.assignedBuggy}`
        : "Request created";
      console.log(toastMessage);
      setToast({ message: toastMessage, visible: true });
      setTimeout(() => {
        setToast({ message: "", visible: false });
      }, 3000);
    } else if (activeRole === "operations_manager") {
      // For operations managers, show different message based on buggy assignment
      const toastMessage = requestData.assignedBuggy
        ? `Request created and assigned to ${requestData.assignedBuggy}`
        : "Request created";
      setToast({ message: toastMessage, visible: true });
      setTimeout(() => {
        setToast({ message: "", visible: false });
      }, 3000);
    }
  };

  // Handle request update
  const handleUpdateRequest = (updatedRequest: Request) => {
    setRequests(
      requests.map((r) => (r.id === updatedRequest.id ? updatedRequest : r))
    );
    setSelectedRequest(null);
  };

  // Handle request delete
  const handleDeleteRequest = (requestId: string) => {
    setRequests(requests.filter((r) => r.id !== requestId));
    setSelectedRequest(null);
    setIsPanelOpen(false);
  };

  // Close zone dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        zoneDropdownRef.current &&
        !zoneDropdownRef.current.contains(event.target as Node)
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

  // Toggle filter
  const toggleFilter = (category: string, filter: string) => {
    setActiveFilters((prev) => {
      const current = prev[category] || [];
      const updated = current.includes(filter)
        ? current.filter((f) => f !== filter)
        : [...current, filter];
      return { ...prev, [category]: updated };
    });
  };

  // Filter and group requests
  const { filteredRequests, groupedRequests } = useMemo(() => {
    let filtered = baseRequests.filter((request) => {
      // Search filter
      const matchesSearch =
        request.requestNumber
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        request.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.pickupLocation
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        request.dropoffLocation
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        (request.guestRoom &&
          request.guestRoom.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // Zone filter
      if (selectedZone !== "All Zones") {
        const zoneLetter = selectedZone.split(" ")[1];
        const matchesZone =
          request.pickupZone === zoneLetter ||
          request.dropoffZone === zoneLetter;
        if (!matchesZone) return false;
      }

      // Status filter
      if (activeFilters.status.length > 0) {
        const matchesStatus = activeFilters.status.some((status) => {
          return request.status === status;
        });
        if (!matchesStatus) return false;
      }

      // Priority filter
      if (activeFilters.priority.length > 0) {
        const matchesPriority = activeFilters.priority.some((priority) => {
          return request.priority === priority;
        });
        if (!matchesPriority) return false;
      }

      return true;
    });

    // Group by status
    const grouped: Record<string, Request[]> = {
      [RequestStatus.Pending]: [],
      [RequestStatus.Assigned]: [],
      [RequestStatus.EnRoute]: [],
      [RequestStatus.Completed]: [],
      [RequestStatus.Cancelled]: [],
    };

    filtered.forEach((request) => {
      grouped[request.status].push(request);
    });

    // Sort Pending requests by urgency priority
    grouped[RequestStatus.Pending].sort((a, b) => {
      const priorityA = getUrgencyPriority(a.raisedBy);
      const priorityB = getUrgencyPriority(b.raisedBy);
      return priorityA - priorityB;
    });

    return { filteredRequests: filtered, groupedRequests: grouped };
  }, [baseRequests, activeFilters, searchQuery, selectedZone]);

  const handleRequestClick = (request: Request) => {
    setSelectedRequest(request);
    setPanelMode("edit");
    setIsPanelOpen(true);
    setIsEmergencyMode(false);
  };

  const handleEmergencyToggle = () => {
    setIsEmergencyMode(!isEmergencyMode);
    setPanelMode(isEmergencyMode ? "create" : "emergency");
    if (!isEmergencyMode) {
      setSelectedRequest(null);
    }
  };

  // Handle ESC key to exit emergency mode
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isEmergencyMode) {
        setIsEmergencyMode(false);
        setPanelMode("create");
        if (selectedRequest) {
          setSelectedRequest(null);
        }
      }
    };

    if (isEmergencyMode) {
      document.addEventListener("keydown", handleEscKey);
      return () => {
        document.removeEventListener("keydown", handleEscKey);
      };
    }
    return undefined;
  }, [isEmergencyMode, selectedRequest]);

  const handleCancelEdit = () => {
    setSelectedRequest(null);
    setPanelMode("create");
    setIsPanelOpen(false);
    setIsEmergencyMode(false);
  };

  const handleCreateRequestWithReset = (requestData: Partial<Request>) => {
    handleCreateRequest(requestData);
    // Reset emergency mode after creating emergency request
    if (isEmergencyMode) {
      setIsEmergencyMode(false);
      setPanelMode("create");
    }
  };

  const clearAllFilters = () => {
    setActiveFilters({
      status: [],
      priority: [],
    });
    setSelectedZone("All Zones");
  };

  const hasActiveFilters =
    Object.values(activeFilters).some((arr: string[]) => arr.length > 0) ||
    selectedZone !== "All Zones";

  // Group requests by status for supervisor view
  const supervisorGroupedRequests = useMemo(() => {
    const grouped: Record<string, Request[]> = {
      [RequestStatus.Pending]: [],
      [RequestStatus.Assigned]: [],
      [RequestStatus.EnRoute]: [],
      [RequestStatus.Completed]: [],
    };
    baseRequests.forEach((request) => {
      if (grouped[request.status]) {
        grouped[request.status].push(request);
      }
    });
    return grouped;
  }, [baseRequests]);

  // Render supervisor two-column layout
  if (activeRole === "zone_supervisor") {
    return (
      <>
        <div className="flex h-[calc(100vh-64px)] overflow-hidden relative bg-slate-50">
          {/* LEFT SIDE - Request Cards */}
          <div
            className={`flex-[2] flex flex-col overflow-hidden transition-all ${
              isEmergencyMode ? "blur-sm pointer-events-none" : ""
            }`}
          >
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Pending */}
              {supervisorGroupedRequests[RequestStatus.Pending].length > 0 && (
                <div>
                  <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-4">
                    Pending (
                    {supervisorGroupedRequests[RequestStatus.Pending].length})
                  </h3>
                  <div className="space-y-3">
                    {supervisorGroupedRequests[RequestStatus.Pending].map(
                      (request) => {
                        const driverName = request.assignedBuggy
                          ? getDriverFromBuggy(request.assignedBuggy)
                          : null;
                        return (
                          <RequestCard
                            key={request.id}
                            requestNumber={request.requestNumber}
                            guestName={request.guestName}
                            guestType={
                              request.raisedBy === RequestRaisedBy.VIP
                                ? "vip"
                                : "guest"
                            }
                            priority={
                              request.priority === RequestPriority.VIP
                                ? "high"
                                : request.priority === RequestPriority.Critical
                                ? "urgent"
                                : "normal"
                            }
                            status={
                              request.status === RequestStatus.Pending
                                ? "pending"
                                : request.status === RequestStatus.Assigned
                                ? "assigned"
                                : request.status === RequestStatus.EnRoute
                                ? "en_route"
                                : request.status === RequestStatus.Completed
                                ? "completed"
                                : "completed"
                            }
                            fromLabel={request.pickupLocation}
                            toLabel={request.dropoffLocation}
                            passengers={request.passengers || 1}
                            createdAt={request.requestedAt}
                            buggyLabel={request.assignedBuggy || undefined}
                            driverLabel={driverName || undefined}
                            isSelected={selectedRequest?.id === request.id}
                            onClick={() => handleRequestClick(request)}
                            onAssignClick={() => handleRequestClick(request)}
                            onAbortClick={() => {
                              // Handle abort logic
                              handleRequestClick(request);
                            }}
                          />
                        );
                      }
                    )}
                  </div>
                </div>
              )}

              {/* Assigned */}
              {supervisorGroupedRequests[RequestStatus.Assigned].length > 0 && (
                <div>
                  <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-4">
                    Assigned (
                    {supervisorGroupedRequests[RequestStatus.Assigned].length})
                  </h3>
                  <div className="space-y-3">
                    {supervisorGroupedRequests[RequestStatus.Assigned].map(
                      (request) => {
                        const driverName = request.assignedBuggy
                          ? getDriverFromBuggy(request.assignedBuggy)
                          : null;
                        return (
                          <RequestCard
                            key={request.id}
                            requestNumber={request.requestNumber}
                            guestName={request.guestName}
                            guestType={
                              request.raisedBy === RequestRaisedBy.VIP
                                ? "vip"
                                : "guest"
                            }
                            priority={
                              request.priority === RequestPriority.VIP
                                ? "high"
                                : request.priority === RequestPriority.Critical
                                ? "urgent"
                                : "normal"
                            }
                            status={
                              request.status === RequestStatus.Pending
                                ? "pending"
                                : request.status === RequestStatus.Assigned
                                ? "assigned"
                                : request.status === RequestStatus.EnRoute
                                ? "en_route"
                                : request.status === RequestStatus.Completed
                                ? "completed"
                                : "completed"
                            }
                            fromLabel={request.pickupLocation}
                            toLabel={request.dropoffLocation}
                            passengers={request.passengers || 1}
                            createdAt={request.requestedAt}
                            buggyLabel={request.assignedBuggy || undefined}
                            driverLabel={driverName || undefined}
                            isSelected={selectedRequest?.id === request.id}
                            onClick={() => handleRequestClick(request)}
                            onAssignClick={() => handleRequestClick(request)}
                            onAbortClick={() => {
                              // Handle abort logic
                              handleRequestClick(request);
                            }}
                          />
                        );
                      }
                    )}
                  </div>
                </div>
              )}

              {/* En-route */}
              {supervisorGroupedRequests[RequestStatus.EnRoute].length > 0 && (
                <div>
                  <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-4">
                    En-route (
                    {supervisorGroupedRequests[RequestStatus.EnRoute].length})
                  </h3>
                  <div className="space-y-3">
                    {supervisorGroupedRequests[RequestStatus.EnRoute].map(
                      (request) => {
                        const driverName = request.assignedBuggy
                          ? getDriverFromBuggy(request.assignedBuggy)
                          : null;
                        return (
                          <RequestCard
                            key={request.id}
                            requestNumber={request.requestNumber}
                            guestName={request.guestName}
                            guestType={
                              request.raisedBy === RequestRaisedBy.VIP
                                ? "vip"
                                : "guest"
                            }
                            priority={
                              request.priority === RequestPriority.VIP
                                ? "high"
                                : request.priority === RequestPriority.Critical
                                ? "urgent"
                                : "normal"
                            }
                            status={
                              request.status === RequestStatus.Pending
                                ? "pending"
                                : request.status === RequestStatus.Assigned
                                ? "assigned"
                                : request.status === RequestStatus.EnRoute
                                ? "en_route"
                                : request.status === RequestStatus.Completed
                                ? "completed"
                                : "completed"
                            }
                            fromLabel={request.pickupLocation}
                            toLabel={request.dropoffLocation}
                            passengers={request.passengers || 1}
                            createdAt={request.requestedAt}
                            buggyLabel={request.assignedBuggy || undefined}
                            driverLabel={driverName || undefined}
                            isSelected={selectedRequest?.id === request.id}
                            onClick={() => handleRequestClick(request)}
                            onAssignClick={() => handleRequestClick(request)}
                            onAbortClick={() => {
                              // Handle abort logic
                              handleRequestClick(request);
                            }}
                          />
                        );
                      }
                    )}
                  </div>
                </div>
              )}

              {/* Completed */}
              <div>
                <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-4">
                  Completed (
                  {supervisorGroupedRequests[RequestStatus.Completed].length})
                </h3>
                {supervisorGroupedRequests[RequestStatus.Completed].length >
                0 ? (
                  <div className="space-y-3">
                    {supervisorGroupedRequests[RequestStatus.Completed].map(
                      (request) => {
                        const driverName = request.assignedBuggy
                          ? getDriverFromBuggy(request.assignedBuggy)
                          : null;
                        return (
                          <RequestCard
                            key={request.id}
                            requestNumber={request.requestNumber}
                            guestName={request.guestName}
                            guestType={
                              request.raisedBy === RequestRaisedBy.VIP
                                ? "vip"
                                : "guest"
                            }
                            priority={
                              request.priority === RequestPriority.VIP
                                ? "high"
                                : request.priority === RequestPriority.Critical
                                ? "urgent"
                                : "normal"
                            }
                            status={
                              request.status === RequestStatus.Pending
                                ? "pending"
                                : request.status === RequestStatus.Assigned
                                ? "assigned"
                                : request.status === RequestStatus.EnRoute
                                ? "en_route"
                                : request.status === RequestStatus.Completed
                                ? "completed"
                                : "completed"
                            }
                            fromLabel={request.pickupLocation}
                            toLabel={request.dropoffLocation}
                            passengers={request.passengers || 1}
                            createdAt={request.requestedAt}
                            buggyLabel={request.assignedBuggy || undefined}
                            driverLabel={driverName || undefined}
                            isSelected={selectedRequest?.id === request.id}
                            onClick={() => handleRequestClick(request)}
                            onAssignClick={() => handleRequestClick(request)}
                            onAbortClick={() => {
                              // Completed requests don't have abort
                            }}
                          />
                        );
                      }
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 italic">
                    No completed requests
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE - Unified Request Form Panel */}
          <div
            className="flex-[1] border-l border-slate-200 overflow-hidden relative transition-all duration-300"
            style={
              isEmergencyMode
                ? { backgroundColor: "rgba(255, 0, 0, 0.05)" }
                : {}
            }
          >
            {/* Emergency Button - Top Right */}
            <div className="absolute top-4 right-4 z-20">
              <button
                onClick={handleEmergencyToggle}
                className={`px-4 py-2 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center text-sm font-semibold ${
                  isEmergencyMode
                    ? "bg-slate-600 text-white hover:bg-slate-700"
                    : "bg-red-500 text-white hover:bg-red-600"
                }`}
                title={
                  isEmergencyMode
                    ? "Close Emergency Mode"
                    : "Emergency Dispatch"
                }
              >
                {isEmergencyMode ? (
                  <>
                    <X size={16} className="mr-1" />
                    Close
                  </>
                ) : (
                  "Emergency"
                )}
              </button>
            </div>

            {/* Form Panel */}
            <div className="h-full overflow-y-auto">
              <RequestFormPanel
                supervisorZone={supervisorAssignedZone}
                mode={panelMode}
                request={selectedRequest}
                isEmergencyMode={isEmergencyMode}
                onEmergencyToggle={handleEmergencyToggle}
                onSubmit={handleCreateRequestWithReset}
                onUpdate={handleUpdateRequest}
                onDelete={handleDeleteRequest}
                onCancel={handleCancelEdit}
              />
            </div>
          </div>
        </div>

        {/* Toast Notification - Outside overflow container */}
        {toast.visible && (
          <div
            className="fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-[9999] flex items-center gap-3 transition-all duration-300"
            style={{
              backgroundColor: "#1a1a2e",
              border: "1px solid rgba(101, 214, 134, 0.3)",
              transform: "translateX(0)",
              opacity: 1,
            }}
          >
            <CheckCircle2 size={20} style={{ color: "#65d686" }} />
            <span
              className="text-sm font-semibold"
              style={{ color: "#ffffff" }}
            >
              {toast.message}
            </span>
          </div>
        )}
      </>
    );
  }

  // Original operations manager layout
  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden relative bg-slate-50">
      {/* MAIN CONTENT AREA */}
      <div
        className={`flex-[2] flex flex-col gap-6 p-6 overflow-y-auto transition-all duration-300 ${
          isPanelOpen ? "mr-[400px]" : ""
        }`}
      >
        {/* 1. SEARCH BAR */}
        <div className="relative w-full">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search requests by number, guest name, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#efc07b] shadow-sm transition-all"
          />
        </div>

        {/* 2. FILTER BAR */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <Filter size={16} className="text-[#efc07b] min-w-[16px]" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2 whitespace-nowrap">
            Filters:
          </span>

          {/* Status Filters */}
          {FILTERS.status.map((filter) => {
            const isSelected = activeFilters.status.includes(filter);
            return (
              <button
                key={`status-${filter}`}
                onClick={() => toggleFilter("status", filter)}
                className={`
                  whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all border
                  ${
                    isSelected
                      ? "bg-[#efc07b] text-[#0f3460] border-[#efc07b]"
                      : "bg-white text-slate-600 border-slate-200 hover:border-[#efc07b]/50 hover:text-[#0f3460]"
                  }
                `}
              >
                {filter}
              </button>
            );
          })}

          {/* Priority Filters */}
          {FILTERS.priority.map((filter) => {
            const isSelected = activeFilters.priority.includes(filter);
            return (
              <button
                key={`priority-${filter}`}
                onClick={() => toggleFilter("priority", filter)}
                className={`
                  whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all border
                  ${
                    isSelected
                      ? "bg-[#efc07b] text-[#0f3460] border-[#efc07b]"
                      : "bg-white text-slate-600 border-slate-200 hover:border-[#efc07b]/50 hover:text-[#0f3460]"
                  }
                `}
              >
                {filter}
              </button>
            );
          })}

          {/* Zone Dropdown */}
          <div className="relative ml-auto" ref={zoneDropdownRef}>
            <button
              onClick={() => setIsZoneDropdownOpen(!isZoneDropdownOpen)}
              className={`
                flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border whitespace-nowrap
                ${
                  selectedZone !== "All Zones"
                    ? "bg-[#efc07b] text-[#0f3460] border-[#efc07b]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-[#efc07b]/50 hover:text-[#0f3460]"
                }
              `}
            >
              {selectedZone}
              {isZoneDropdownOpen ? (
                <ChevronDown
                  size={14}
                  className="rotate-180 transition-transform"
                />
              ) : (
                <ChevronDown size={14} />
              )}
            </button>

            {/* Zone Dropdown Menu */}
            {isZoneDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
                {ZONES.map((zone) => (
                  <button
                    key={zone}
                    onClick={() => {
                      setSelectedZone(zone);
                      setIsZoneDropdownOpen(false);
                    }}
                    className={`
                      w-full text-left px-4 py-2 text-xs font-inter transition-colors
                      ${
                        selectedZone === zone
                          ? "bg-[#efc07b]/20 text-[#0f3460] font-semibold"
                          : "text-slate-600 hover:bg-slate-50"
                      }
                    `}
                  >
                    {zone}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Clear All Button */}
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="ml-2 text-xs text-red-400 hover:text-red-500 font-semibold whitespace-nowrap px-2"
            >
              Clear All
            </button>
          )}
        </div>

        {/* 3. REQUESTS LIST */}
        <div className="flex-1 overflow-y-auto pr-2 pb-10 space-y-6">
          {/* PENDING REQUESTS - CARDS */}
          {groupedRequests[RequestStatus.Pending].length > 0 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Status Section Header */}
              <div className="flex items-center justify-between mb-4 px-1">
                <h2 className="text-lg font-manrope font-bold text-[#0f3460]">
                  {RequestStatus.Pending} (
                  {groupedRequests[RequestStatus.Pending].length})
                </h2>
              </div>

              {/* Cards List - One per row, full width */}
              <div className="space-y-4">
                {groupedRequests[RequestStatus.Pending].map((request) => {
                  const borderColor = getBorderColor(request.raisedBy);
                  const glowShadow = getGlowShadow(request.raisedBy);
                  const iconColor = getIconColor(request.raisedBy);
                  const RequestIcon = getRequestIcon(request.raisedBy);
                  const statusColor = getStatusColor(request.status);
                  const StatusIcon = getStatusIcon(request.status);

                  return (
                    <div
                      key={request.id}
                      onClick={() => handleRequestClick(request)}
                      className="bg-white rounded-2xl transition-all cursor-pointer overflow-hidden group"
                      style={{
                        border: `1px solid ${borderColor}`,
                        boxShadow: glowShadow,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = glowShadow.replace(
                          "0.15",
                          "0.25"
                        );
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = glowShadow;
                      }}
                    >
                      <div className="p-5">
                        {/* Icon and Title Row */}
                        <div className="flex items-start gap-3 mb-3">
                          <div
                            className="p-2 rounded-2xl flex-shrink-0"
                            style={{
                              backgroundColor: `${iconColor}15`,
                            }}
                          >
                            <RequestIcon
                              size={20}
                              style={{
                                color: iconColor,
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-manrope font-bold text-sm mb-1 truncate text-slate-900">
                              {request.pickupLocation} – {request.requestType}
                            </h3>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-xl font-inter bg-slate-100 text-slate-700">
                                Zone {request.pickupZone}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Meta Row */}
                        <div className="flex items-center gap-2 mb-3">
                          <Clock size={12} className="text-slate-400" />
                          <span className="text-xs font-inter text-slate-500">
                            {request.requestedAt}
                          </span>
                        </div>

                        {/* Status Pill */}
                        <div className="flex items-center gap-2 mb-3">
                          <StatusIcon
                            size={14}
                            style={{ color: statusColor }}
                          />
                          <span
                            className="text-xs font-semibold px-2 py-1 rounded-full border font-inter"
                            style={{
                              color:
                                request.status === RequestStatus.Pending
                                  ? "#ffffff"
                                  : statusColor,
                              borderColor: statusColor,
                              backgroundColor:
                                request.status === RequestStatus.Pending
                                  ? statusColor
                                  : `${statusColor}15`,
                            }}
                          >
                            {request.status}
                          </span>
                        </div>

                        {/* Assigned Buggy */}
                        <div className="flex items-center gap-2 mb-4">
                          <Car size={14} className="text-slate-400" />
                          <span className="text-xs font-medium font-inter text-slate-700">
                            {request.assignedBuggy || "Not Assigned"}
                          </span>
                        </div>

                        {/* Quick Action Buttons */}
                        <div className="flex items-center gap-2">
                          {request.status === RequestStatus.Pending && (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Handle assign buggy
                                }}
                                className="flex-1 px-3 py-1.5 rounded-full text-xs font-semibold font-inter transition-all bg-slate-100 text-slate-700 hover:bg-slate-200"
                              >
                                Assign Buggy
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Handle cancel
                                }}
                                className="px-3 py-1.5 rounded-full text-xs font-semibold font-inter transition-all bg-slate-100 text-slate-700 hover:bg-slate-200"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {request.status === RequestStatus.Assigned && (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Handle reassign
                                }}
                                className="flex-1 px-3 py-1.5 rounded-full text-xs font-semibold font-inter transition-all bg-slate-100 text-slate-700 hover:bg-slate-200"
                              >
                                Reassign
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Handle mark complete
                                }}
                                className="flex-1 px-3 py-1.5 rounded-full text-xs font-semibold font-inter transition-all bg-slate-100 text-slate-700 hover:bg-slate-200"
                              >
                                Mark Complete
                              </button>
                            </>
                          )}
                          {request.status === RequestStatus.EnRoute && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                // Handle mark complete
                              }}
                              className="w-full px-3 py-1.5 rounded-full text-xs font-semibold font-inter transition-all bg-slate-100 text-slate-700 hover:bg-slate-200"
                            >
                              Mark Complete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* OTHER STATUSES - TABLE */}
          {[
            RequestStatus.Assigned,
            RequestStatus.EnRoute,
            RequestStatus.Completed,
            RequestStatus.Cancelled,
          ].map((status) => {
            const requests = groupedRequests[status];
            if (requests.length === 0) return null;

            return (
              <div
                key={status}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500"
              >
                {/* Status Section Header */}
                <div className="flex items-center justify-between mb-4 px-1">
                  <h2 className="text-lg font-manrope font-bold text-[#0f3460]">
                    {status} ({requests.length})
                  </h2>
                </div>

                {/* Table */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  {/* Table Header */}
                  <div
                    className="grid grid-cols-12 gap-4 px-4 py-3 text-xs font-semibold text-white uppercase tracking-wider font-inter"
                    style={{ backgroundColor: "#16213e" }}
                  >
                    <div className="col-span-2">Request ID</div>
                    <div className="col-span-2">Guest/Requester</div>
                    <div className="col-span-2">Pickup</div>
                    <div className="col-span-2">Dropoff</div>
                    <div className="col-span-1">Zone</div>
                    <div className="col-span-1">Buggy</div>
                    <div className="col-span-1">Time</div>
                    <div className="col-span-1">Actions</div>
                  </div>

                  {/* Table Rows */}
                  {requests.map((request) => {
                    const RequestIcon = getRequestIcon(request.raisedBy);
                    const iconColor = getIconColor(request.raisedBy);

                    return (
                      <div
                        key={request.id}
                        onClick={() => handleRequestClick(request)}
                        className="grid grid-cols-12 gap-4 px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors group"
                      >
                        {/* Request Number */}
                        <div className="col-span-2 flex items-center gap-2">
                          <RequestIcon size={16} style={{ color: iconColor }} />
                          <span className="text-sm font-semibold text-slate-800 font-inter">
                            {request.requestNumber}
                          </span>
                        </div>

                        {/* Guest/Requester */}
                        <div className="col-span-2 flex items-center">
                          <span className="text-sm text-slate-700 font-inter">
                            {request.guestName !== "N/A"
                              ? request.guestName
                              : request.raisedBy}
                          </span>
                        </div>

                        {/* Pickup */}
                        <div className="col-span-2 flex items-center">
                          <span className="text-sm text-slate-700 font-inter truncate">
                            {request.pickupLocation}
                          </span>
                        </div>

                        {/* Dropoff */}
                        <div className="col-span-2 flex items-center">
                          <span className="text-sm text-slate-700 font-inter truncate">
                            {request.dropoffLocation}
                          </span>
                        </div>

                        {/* Zone */}
                        <div className="col-span-1 flex items-center">
                          <span className="text-xs text-slate-600 font-inter">
                            {request.pickupZone}
                          </span>
                        </div>

                        {/* Buggy */}
                        <div className="col-span-1 flex items-center">
                          {request.assignedBuggy ? (
                            <span className="text-xs font-semibold text-[#0f3460] font-inter">
                              {request.assignedBuggy}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 font-inter">
                              -
                            </span>
                          )}
                        </div>

                        {/* Time */}
                        <div className="col-span-1 flex items-center">
                          <span className="text-xs text-slate-500 font-inter">
                            {request.requestedAt}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="col-span-1 flex items-center justify-end">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRequestClick(request);
                            }}
                            className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredRequests.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <Search size={48} className="mb-4 opacity-50" />
              <p className="text-lg font-semibold font-manrope">
                No requests found
              </p>
              <p className="text-sm font-inter">
                Try adjusting your filters or search query.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT SIDE - Create Request Panel (Fixed) */}
      <div
        className="flex-[1] border-l border-slate-200 overflow-hidden relative transition-all duration-300"
        style={
          isEmergencyMode ? { backgroundColor: "rgba(255, 0, 0, 0.05)" } : {}
        }
      >
        {/* Emergency Button - Top Right */}
        <div className="absolute top-4 right-4 z-20">
          <button
            onClick={handleEmergencyToggle}
            className={`px-4 py-2 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center text-sm font-semibold ${
              isEmergencyMode
                ? "bg-slate-600 text-white hover:bg-slate-700"
                : "bg-red-500 text-white hover:bg-red-600"
            }`}
            title={
              isEmergencyMode ? "Close Emergency Mode" : "Emergency Dispatch"
            }
          >
            {isEmergencyMode ? (
              <>
                <X size={16} className="mr-1" />
                Close
              </>
            ) : (
              "Emergency"
            )}
          </button>
        </div>

        {/* Form Panel */}
        <div className="h-full overflow-y-auto">
          <RequestFormPanel
            supervisorZone={null}
            mode={panelMode}
            request={selectedRequest}
            isEmergencyMode={isEmergencyMode}
            onEmergencyToggle={handleEmergencyToggle}
            onSubmit={handleCreateRequestWithReset}
            onUpdate={handleUpdateRequest}
            onDelete={handleDeleteRequest}
            onCancel={handleCancelEdit}
          />
        </div>
      </div>

      {/* 4. RIGHT SIDE PANEL (SLIDE-IN) - Request Details */}
      {selectedRequest && (
        <div
          className={`
            absolute top-0 right-0 h-full w-[400px] 
            shadow-2xl 
            transform transition-transform duration-300 ease-in-out z-20
            ${isPanelOpen ? "translate-x-0" : "translate-x-full"}
          `}
          style={{ backgroundColor: "#16213e" }}
        >
          <div className="flex flex-col h-full">
            {/* Header */}
            <div
              className="flex items-center justify-between p-6 border-b"
              style={{ borderColor: "rgba(255,255,255,0.1)" }}
            >
              <div>
                <h2
                  className="text-xl font-manrope font-bold"
                  style={{ color: "#ffffff" }}
                >
                  {selectedRequest.requestNumber}
                </h2>
                <p
                  className="text-xs font-semibold uppercase tracking-wider mt-1 font-inter"
                  style={{ color: "rgba(223,230,242,0.6)" }}
                >
                  Request Details
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedRequest(null);
                  setIsPanelOpen(false);
                }}
                className="p-2 rounded-full transition-colors"
                style={{ color: "rgba(223,230,242,0.6)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    "rgba(255,255,255,0.1)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "transparent")
                }
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Request Info */}
              <div
                className="rounded-2xl p-5 border"
                style={{
                  backgroundColor: "#1a1a2e",
                  borderColor: "rgba(255,255,255,0.1)",
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3
                      className="text-lg font-manrope font-bold"
                      style={{ color: "#ffffff" }}
                    >
                      {selectedRequest.requestType}
                    </h3>
                    <p
                      className="text-sm mt-1 font-inter"
                      style={{ color: "rgba(223,230,242,0.6)" }}
                    >
                      Requested {selectedRequest.requestedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold border font-inter"
                      style={{
                        color:
                          selectedRequest.status === RequestStatus.Pending
                            ? "#ffffff"
                            : getStatusColor(selectedRequest.status),
                        borderColor: getStatusColor(selectedRequest.status),
                        backgroundColor:
                          selectedRequest.status === RequestStatus.Pending
                            ? getStatusColor(selectedRequest.status)
                            : `${getStatusColor(selectedRequest.status)}15`,
                      }}
                    >
                      {selectedRequest.status}
                    </span>
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1 font-inter"
                      style={{
                        color:
                          selectedRequest.priority === RequestPriority.Critical
                            ? "#ff5f56"
                            : selectedRequest.priority === RequestPriority.VIP
                            ? "#efc07b"
                            : "#61b5ff",
                        borderColor:
                          selectedRequest.priority === RequestPriority.Critical
                            ? "#ff5f56"
                            : selectedRequest.priority === RequestPriority.VIP
                            ? "#efc07b"
                            : "#61b5ff",
                        backgroundColor: `${
                          selectedRequest.priority === RequestPriority.Critical
                            ? "#ff5f56"
                            : selectedRequest.priority === RequestPriority.VIP
                            ? "#efc07b"
                            : "#61b5ff"
                        }15`,
                      }}
                    >
                      {selectedRequest.priority === RequestPriority.VIP && (
                        <Star size={10} fill="#efc07b" />
                      )}
                      {selectedRequest.priority}
                    </span>
                  </div>
                </div>
              </div>

              {/* Guest Information */}
              {selectedRequest.guestName !== "N/A" && (
                <div>
                  <h3
                    className="text-sm font-bold uppercase tracking-wider mb-3 font-manrope"
                    style={{ color: "#ffffff" }}
                  >
                    Guest Information
                  </h3>
                  <div className="space-y-2">
                    <div
                      className="p-3 border rounded-2xl"
                      style={{
                        backgroundColor: "#1a1a2e",
                        borderColor: "rgba(255,255,255,0.1)",
                      }}
                    >
                      <div
                        className="text-xs mb-1 flex items-center gap-1 font-inter"
                        style={{ color: "rgba(223,230,242,0.6)" }}
                      >
                        <User size={12} /> Guest Name
                      </div>
                      <div
                        className="text-sm font-bold font-inter"
                        style={{ color: "#ffffff" }}
                      >
                        {selectedRequest.guestName}
                      </div>
                    </div>
                    {selectedRequest.guestRoom && (
                      <div
                        className="p-3 border rounded-2xl"
                        style={{
                          backgroundColor: "#1a1a2e",
                          borderColor: "rgba(255,255,255,0.1)",
                        }}
                      >
                        <div
                          className="text-xs mb-1 flex items-center gap-1 font-inter"
                          style={{ color: "rgba(223,230,242,0.6)" }}
                        >
                          <MapPin size={12} /> Room
                        </div>
                        <div
                          className="text-sm font-bold font-inter"
                          style={{ color: "#ffffff" }}
                        >
                          {selectedRequest.guestRoom}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Route Information */}
              <div>
                <h3
                  className="text-sm font-bold uppercase tracking-wider mb-3 font-manrope"
                  style={{ color: "#ffffff" }}
                >
                  Route
                </h3>
                <div className="space-y-3">
                  <div
                    className="p-3 border rounded-2xl"
                    style={{
                      backgroundColor: "#1a1a2e",
                      borderColor: "rgba(61, 181, 255, 0.3)",
                    }}
                  >
                    <div
                      className="text-xs mb-1 flex items-center gap-1 font-inter"
                      style={{ color: "#61b5ff" }}
                    >
                      <MapPin size={12} /> Pickup Location
                    </div>
                    <div
                      className="text-sm font-bold font-inter"
                      style={{ color: "#ffffff" }}
                    >
                      {selectedRequest.pickupLocation}
                    </div>
                    <div
                      className="text-xs mt-1 font-inter"
                      style={{ color: "rgba(223,230,242,0.6)" }}
                    >
                      Zone {selectedRequest.pickupZone}
                    </div>
                  </div>
                  <div
                    className="p-3 border rounded-2xl"
                    style={{
                      backgroundColor: "#1a1a2e",
                      borderColor: "rgba(101, 214, 134, 0.3)",
                    }}
                  >
                    <div
                      className="text-xs mb-1 flex items-center gap-1 font-inter"
                      style={{ color: "#65d686" }}
                    >
                      <MapPin size={12} /> Dropoff Location
                    </div>
                    <div
                      className="text-sm font-bold font-inter"
                      style={{ color: "#ffffff" }}
                    >
                      {selectedRequest.dropoffLocation}
                    </div>
                    <div
                      className="text-xs mt-1 font-inter"
                      style={{ color: "rgba(223,230,242,0.6)" }}
                    >
                      Zone {selectedRequest.dropoffZone}
                    </div>
                  </div>
                </div>
              </div>

              {/* Assignment */}
              <div>
                <h3
                  className="text-sm font-bold uppercase tracking-wider mb-3 font-manrope"
                  style={{ color: "#ffffff" }}
                >
                  Assignment
                </h3>
                <div className="space-y-2">
                  {selectedRequest.assignedDriver ? (
                    <div
                      className="p-3 border rounded-2xl"
                      style={{
                        backgroundColor: "#1a1a2e",
                        borderColor: "rgba(255,255,255,0.1)",
                      }}
                    >
                      <div
                        className="text-xs mb-1 flex items-center gap-1 font-inter"
                        style={{ color: "rgba(223,230,242,0.6)" }}
                      >
                        <User size={12} /> Assigned Driver
                      </div>
                      <div
                        className="text-sm font-bold font-inter"
                        style={{ color: "#ffffff" }}
                      >
                        {selectedRequest.assignedDriver}
                      </div>
                    </div>
                  ) : (
                    <div
                      className="p-3 border rounded-2xl"
                      style={{
                        backgroundColor: "#1a1a2e",
                        borderColor: "rgba(255, 221, 99, 0.3)",
                      }}
                    >
                      <div
                        className="text-xs mb-1 font-inter"
                        style={{ color: "#ffdd63" }}
                      >
                        No Driver Assigned
                      </div>
                      <div
                        className="text-sm font-inter"
                        style={{ color: "#ffffff" }}
                      >
                        Assign a driver to this request
                      </div>
                    </div>
                  )}
                  {selectedRequest.assignedBuggy ? (
                    <div
                      className="p-3 border rounded-2xl"
                      style={{
                        backgroundColor: "#1a1a2e",
                        borderColor: "rgba(255,255,255,0.1)",
                      }}
                    >
                      <div
                        className="text-xs mb-1 flex items-center gap-1 font-inter"
                        style={{ color: "rgba(223,230,242,0.6)" }}
                      >
                        <Car size={12} /> Assigned Buggy
                      </div>
                      <div
                        className="text-sm font-bold font-inter"
                        style={{ color: "#ffffff" }}
                      >
                        {selectedRequest.assignedBuggy}
                      </div>
                    </div>
                  ) : (
                    selectedRequest.assignedDriver && (
                      <div
                        className="p-3 border rounded-2xl"
                        style={{
                          backgroundColor: "#1a1a2e",
                          borderColor: "rgba(255, 221, 99, 0.3)",
                        }}
                      >
                        <div
                          className="text-xs mb-1 font-inter"
                          style={{ color: "#ffdd63" }}
                        >
                          No Buggy Assigned
                        </div>
                        <div
                          className="text-sm font-inter"
                          style={{ color: "#ffffff" }}
                        >
                          Assign a buggy to this request
                        </div>
                      </div>
                    )
                  )}
                  {selectedRequest.estimatedPickup && (
                    <div
                      className="p-3 border rounded-2xl"
                      style={{
                        backgroundColor: "#1a1a2e",
                        borderColor: "rgba(61, 181, 255, 0.3)",
                      }}
                    >
                      <div
                        className="text-xs mb-1 flex items-center gap-1 font-inter"
                        style={{ color: "#61b5ff" }}
                      >
                        <Clock size={12} /> Estimated Pickup
                      </div>
                      <div
                        className="text-sm font-bold font-inter"
                        style={{ color: "#ffffff" }}
                      >
                        {selectedRequest.estimatedPickup}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h3
                  className="text-sm font-bold uppercase tracking-wider mb-3 font-manrope"
                  style={{ color: "#ffffff" }}
                >
                  Timeline
                </h3>
                <div className="space-y-3">
                  {selectedRequest.timeline.map((event, idx) => {
                    const StatusIcon = getStatusIcon(event.status);
                    const statusColor = getStatusColor(event.status);
                    const isLast = idx === selectedRequest.timeline.length - 1;

                    return (
                      <div key={idx} className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className="p-2 rounded-full border-2"
                            style={{
                              backgroundColor: `${statusColor}15`,
                              borderColor: statusColor,
                            }}
                          >
                            <StatusIcon
                              size={16}
                              style={{ color: statusColor }}
                            />
                          </div>
                          {!isLast && (
                            <div
                              className="w-0.5 h-12 mt-2"
                              style={{ backgroundColor: statusColor }}
                            />
                          )}
                        </div>
                        <div className="flex-1 pt-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className="text-xs font-semibold font-inter"
                              style={{ color: statusColor }}
                            >
                              {event.status}
                            </span>
                            <span
                              className="text-xs font-inter"
                              style={{ color: "rgba(223,230,242,0.6)" }}
                            >
                              {event.timestamp}
                            </span>
                          </div>
                          {event.note && (
                            <p
                              className="text-xs font-inter"
                              style={{ color: "#ffffff" }}
                            >
                              {event.note}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Change Assigned Buggy */}
              <div>
                <h3
                  className="text-sm font-bold uppercase tracking-wider mb-3 font-manrope"
                  style={{ color: "#ffffff" }}
                >
                  Change Assigned Buggy
                </h3>
                <select
                  className="w-full px-4 py-2 rounded-2xl border focus:outline-none focus:ring-2 focus:ring-[#efc07b] font-inter"
                  style={{
                    backgroundColor: "#1a1a2e",
                    borderColor: "rgba(255,255,255,0.1)",
                    color: "#ffffff",
                  }}
                  value={selectedRequest.assignedBuggy || ""}
                  onChange={() => {
                    // Handle buggy change
                  }}
                >
                  <option value="">Select Buggy</option>
                  <option value="A1">A1</option>
                  <option value="A2">A2</option>
                  <option value="A3">A3</option>
                  <option value="B1">B1</option>
                  <option value="B2">B2</option>
                  <option value="C1">C1</option>
                </select>
              </div>

              {/* Add Note */}
              <div>
                <h3
                  className="text-sm font-bold uppercase tracking-wider mb-3 font-manrope"
                  style={{ color: "#ffffff" }}
                >
                  Add Note
                </h3>
                <textarea
                  placeholder="Add a note for supervisors..."
                  className="w-full px-4 py-3 rounded-2xl border resize-none font-inter focus:outline-none focus:ring-2 focus:ring-[#efc07b] placeholder:text-white/60"
                  style={{
                    backgroundColor: "#1a1a2e",
                    borderColor: "rgba(255,255,255,0.1)",
                    color: "#ffffff",
                  }}
                  rows={4}
                  defaultValue={selectedRequest.notes || ""}
                />
              </div>

              {/* Actions */}
              <div>
                <h3
                  className="text-sm font-bold uppercase tracking-wider mb-3 font-manrope"
                  style={{ color: "#ffffff" }}
                >
                  Actions
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {selectedRequest.status === RequestStatus.Pending && (
                    <>
                      <button
                        className="flex flex-col items-center justify-center p-4 rounded-2xl border transition-all gap-2"
                        style={{
                          backgroundColor: "#0f3460",
                          borderColor: "rgba(255,255,255,0.1)",
                          color: "#ffffff",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = "#0d2f57")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor = "#0f3460")
                        }
                      >
                        <Car size={20} style={{ color: "#ffffff" }} />
                        <span className="text-xs font-bold font-inter">
                          Assign Buggy
                        </span>
                      </button>
                      <button
                        className="flex flex-col items-center justify-center p-4 rounded-2xl border transition-all gap-2"
                        style={{
                          backgroundColor: "#0f3460",
                          borderColor: "rgba(255,255,255,0.1)",
                          color: "#ffffff",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = "#0d2f57")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor = "#0f3460")
                        }
                      >
                        <XCircle size={20} style={{ color: "#ffffff" }} />
                        <span className="text-xs font-bold font-inter">
                          Cancel
                        </span>
                      </button>
                    </>
                  )}
                  {selectedRequest.status === RequestStatus.Assigned && (
                    <>
                      <button
                        className="flex flex-col items-center justify-center p-4 rounded-2xl border transition-all gap-2"
                        style={{
                          backgroundColor: "#0f3460",
                          borderColor: "rgba(255,255,255,0.1)",
                          color: "#ffffff",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = "#0d2f57")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor = "#0f3460")
                        }
                      >
                        <Edit size={20} style={{ color: "#ffffff" }} />
                        <span className="text-xs font-bold font-inter">
                          Reassign
                        </span>
                      </button>
                      <button
                        className="flex flex-col items-center justify-center p-4 rounded-2xl border transition-all gap-2"
                        style={{
                          backgroundColor: "#0f3460",
                          borderColor: "rgba(255,255,255,0.1)",
                          color: "#ffffff",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = "#0d2f57")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor = "#0f3460")
                        }
                      >
                        <CheckCircle2 size={20} style={{ color: "#ffffff" }} />
                        <span className="text-xs font-bold font-inter">
                          Mark Complete
                        </span>
                      </button>
                    </>
                  )}
                  {selectedRequest.status === RequestStatus.EnRoute && (
                    <button
                      className="w-full flex flex-col items-center justify-center p-4 rounded-2xl border transition-all gap-2"
                      style={{
                        backgroundColor: "#0f3460",
                        borderColor: "rgba(255,255,255,0.1)",
                        color: "#ffffff",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor = "#0d2f57")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = "#0f3460")
                      }
                    >
                      <CheckCircle2 size={20} style={{ color: "#ffffff" }} />
                      <span className="text-xs font-bold font-inter">
                        Mark Complete
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast.visible && (
        <div
          className="fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-50 flex items-center gap-3 transition-all duration-300"
          style={{
            backgroundColor: "#1a1a2e",
            border: "1px solid rgba(101, 214, 134, 0.3)",
            transform: toast.visible ? "translateX(0)" : "translateX(120%)",
            opacity: toast.visible ? 1 : 0,
          }}
        >
          <CheckCircle2 size={20} style={{ color: "#65d686" }} />
          <span className="text-sm font-semibold" style={{ color: "#ffffff" }}>
            {toast.message}
          </span>
        </div>
      )}
    </div>
  );
};
