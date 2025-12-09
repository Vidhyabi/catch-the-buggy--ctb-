import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  Filter,
  Battery,
  MapPin,
  User,
  CheckSquare,
  Square,
  X,
  Zap,
  Wrench,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  MoveRight,
  History,
  Trash2,
  CheckCircle2,
  Calendar,
  Car,
  ArrowRight,
  Users,
  Plus,
  Clock,
  CheckCircle,
} from "lucide-react";
import { ZoneId, BuggyStatus } from "../types";
import { useRole } from "../contexts/RoleContext";
import { ZONE_STOPS, getZoneDisplayName } from "../utils/zoneConstants";

// --- TYPES & MOCK DATA ---

type ExtendedStatus = BuggyStatus | "Low Battery" | "Offline" | "En Route";

interface Buggy {
  id: string;
  zone: ZoneId;
  status: ExtendedStatus;
  battery: number;
  location: string;
  driver: string | null;
  lastUpdated: string;
  // New fields for card layout
  year: number;
  lastServiced: string;
  mileage: number;
  assignedRequest?: string;
  currentTask?: {
    from: string;
    to: string;
    passengers: number;
    notes?: string;
  };
  breakReason?: "Charging" | "On Break" | "Cool Down";
  issueType?: string;
  driverAvatar?: string;
  maintenanceRequired?: boolean;
  serviceOverdue?: boolean;
}

// Helper function to get driver avatar by name
const getDriverAvatar = (driverName: string | null): string | undefined => {
  if (!driverName) return undefined;
  // Map of common driver names to avatar URLs
  const driverAvatars: Record<string, string> = {
    "John Martinez": "https://i.pravatar.cc/150?img=1",
    "Sarah M.": "https://i.pravatar.cc/150?img=2",
    "Mike T.": "https://i.pravatar.cc/150?img=3",
    "Alex R.": "https://i.pravatar.cc/150?img=7",
    "Emily W.": "https://i.pravatar.cc/150?img=4",
    "Chris P.": "https://i.pravatar.cc/150?img=5",
    "Lisa K.": "https://i.pravatar.cc/150?img=6",
    "Tom H.": "https://i.pravatar.cc/150?img=8",
    "David B.": "https://i.pravatar.cc/150?img=9",
  };
  return driverAvatars[driverName];
};

const MOCK_BUGGIES: Buggy[] = [
  // Zone A
  {
    id: "A1",
    zone: ZoneId.A,
    status: BuggyStatus.Active,
    battery: 85,
    location: "Grand Lobby",
    driver: "John Martinez",
    lastUpdated: "1 min ago",
    year: 2023,
    lastServiced: "2024-01-15",
    mileage: 1250,
    assignedRequest: "REQ-001",
    currentTask: {
      from: "Grand Lobby",
      to: "Villa 105",
      passengers: 2,
      notes: "VIP guest - priority handling",
    },
    driverAvatar: getDriverAvatar("John Martinez"),
  },
  {
    id: "A2",
    zone: ZoneId.A,
    status: "En Route" as const,
    battery: 72,
    location: "Arrival Porch",
    driver: "Sarah M.",
    lastUpdated: "3 mins ago",
    year: 2023,
    lastServiced: "2024-01-10",
    mileage: 2100,
    assignedRequest: "REQ-002",
    currentTask: {
      from: "Arrival Porch",
      to: "Beach Area",
      passengers: 4,
      notes: "Family with beach equipment",
    },
    driverAvatar: getDriverAvatar("Sarah M."),
  },
  {
    id: "A3",
    zone: ZoneId.A,
    status: BuggyStatus.Maintenance,
    battery: 15,
    location: "Workshop",
    driver: "Mike T.",
    lastUpdated: "10 mins ago",
    year: 2022,
    lastServiced: "2023-12-20",
    mileage: 4500,
    issueType: "Battery replacement required",
    driverAvatar: getDriverAvatar("Mike T."),
  },
  {
    id: "A4",
    zone: ZoneId.A,
    status: BuggyStatus.Idle,
    battery: 90,
    location: "Concierge",
    driver: null,
    lastUpdated: "30 mins ago",
    year: 2024,
    lastServiced: "2024-01-20",
    mileage: 500,
  },
  // Zone B
  {
    id: "B1",
    zone: ZoneId.B,
    status: BuggyStatus.Active,
    battery: 65,
    location: "Villa 102",
    driver: "Alex R.",
    lastUpdated: "5 mins ago",
    year: 2023,
    lastServiced: "2024-01-12",
    mileage: 1800,
    assignedRequest: "REQ-005",
    currentTask: {
      from: "Villa 102",
      to: "Grand Lobby",
      passengers: 2,
      notes: "VIP transfer",
    },
    driverAvatar: getDriverAvatar("Alex R."),
  },
  {
    id: "B2",
    zone: ZoneId.B,
    status: BuggyStatus.Charging,
    battery: 45,
    location: "North Station",
    driver: null,
    lastUpdated: "1 hour ago",
    year: 2023,
    lastServiced: "2024-01-18",
    mileage: 2200,
    breakReason: "Charging",
    maintenanceRequired: false,
    serviceOverdue: false,
  },
  {
    id: "B3",
    zone: ZoneId.B,
    status: BuggyStatus.Maintenance,
    battery: 0,
    location: "Workshop",
    driver: null,
    lastUpdated: "2 days ago",
    year: 2022,
    lastServiced: "2023-11-15",
    mileage: 5200,
    issueType: "Motor inspection needed",
    maintenanceRequired: true,
  },
  {
    id: "B4",
    zone: ZoneId.B,
    status: BuggyStatus.Idle,
    battery: 88,
    location: "Villa Junction",
    driver: null,
    lastUpdated: "15 mins ago",
    year: 2024,
    lastServiced: "2024-01-22",
    mileage: 600,
    breakReason: "On Break",
    maintenanceRequired: false,
    serviceOverdue: false,
  },
  {
    id: "B5",
    zone: ZoneId.B,
    status: BuggyStatus.Idle,
    battery: 92,
    location: "Villa 125",
    driver: null,
    lastUpdated: "20 mins ago",
    year: 2023,
    lastServiced: "2024-01-14",
    mileage: 1500,
  },
  {
    id: "B6",
    zone: ZoneId.B,
    status: "En Route" as const,
    battery: 70,
    location: "Villa 115",
    driver: "Sam L.",
    lastUpdated: "Just now",
    year: 2023,
    lastServiced: "2024-01-16",
    mileage: 1900,
    assignedRequest: "REQ-006",
    currentTask: {
      from: "Villa 115",
      to: "Beach Area",
      passengers: 3,
    },
  },
  {
    id: "B7",
    zone: ZoneId.B,
    status: BuggyStatus.Active,
    battery: 78,
    location: "Villa 120",
    driver: "Maria G.",
    lastUpdated: "2 mins ago",
    year: 2024,
    lastServiced: "2024-01-21",
    mileage: 400,
    assignedRequest: "REQ-007",
    currentTask: {
      from: "Villa 120",
      to: "Dining Hall",
      passengers: 2,
    },
  },
  {
    id: "B8",
    zone: ZoneId.B,
    status: BuggyStatus.Idle,
    battery: 85,
    location: "Villa 125",
    driver: "Amit",
    lastUpdated: "25 mins ago",
    year: 2023,
    lastServiced: "2024-01-13",
    mileage: 1700,
    driverAvatar: getDriverAvatar("Amit"),
  },
  // Zone C
  {
    id: "C1",
    zone: ZoneId.C,
    status: BuggyStatus.Active,
    battery: 55,
    location: "Lagoon View",
    driver: "Emily W.",
    lastUpdated: "2 mins ago",
    year: 2023,
    lastServiced: "2024-01-11",
    mileage: 2300,
    assignedRequest: "REQ-007",
    currentTask: {
      from: "Lagoon View",
      to: "Pool Bar",
      passengers: 1,
    },
    driverAvatar: getDriverAvatar("Emily W."),
  },
  {
    id: "C2",
    zone: ZoneId.C,
    status: BuggyStatus.Active,
    battery: 68,
    location: "Villa 201",
    driver: "Chris T.",
    lastUpdated: "3 mins ago",
    year: 2023,
    lastServiced: "2024-01-09",
    mileage: 2000,
    assignedRequest: "REQ-008",
    currentTask: {
      from: "Villa 201",
      to: "Grand Lobby",
      passengers: 2,
    },
  },
  {
    id: "C3",
    zone: ZoneId.C,
    status: "En Route" as const,
    battery: 75,
    location: "Villa 203",
    driver: "Lisa P.",
    lastUpdated: "Just now",
    year: 2024,
    lastServiced: "2024-01-19",
    mileage: 300,
    assignedRequest: "REQ-008",
    currentTask: {
      from: "Villa 203",
      to: "Beach Area",
      passengers: 4,
      notes: "Group with luggage",
    },
  },
  {
    id: "C4",
    zone: ZoneId.C,
    status: BuggyStatus.Active,
    battery: 70,
    location: "Villa 205",
    driver: "Robert H.",
    lastUpdated: "1 min ago",
    year: 2023,
    lastServiced: "2024-01-17",
    mileage: 1600,
    assignedRequest: "REQ-009",
    currentTask: {
      from: "Villa 205",
      to: "Dining Hall",
      passengers: 2,
    },
  },
  {
    id: "C5",
    zone: ZoneId.C,
    status: BuggyStatus.Idle,
    battery: 85,
    location: "Villa 207",
    driver: null,
    lastUpdated: "18 mins ago",
    year: 2024,
    lastServiced: "2024-01-23",
    mileage: 200,
  },
  {
    id: "C6",
    zone: ZoneId.C,
    status: "En Route" as const,
    battery: 66,
    location: "Villa 209",
    driver: "Nancy L.",
    lastUpdated: "Just now",
    year: 2023,
    lastServiced: "2024-01-08",
    mileage: 2400,
    assignedRequest: "REQ-010",
    currentTask: {
      from: "Villa 209",
      to: "Pool Bar",
      passengers: 3,
    },
  },
  {
    id: "C7",
    zone: ZoneId.C,
    status: BuggyStatus.Active,
    battery: 73,
    location: "Villa 211",
    driver: "Kevin M.",
    lastUpdated: "2 mins ago",
    year: 2023,
    lastServiced: "2024-01-07",
    mileage: 2100,
    assignedRequest: "REQ-011",
    currentTask: {
      from: "Villa 211",
      to: "Grand Lobby",
      passengers: 1,
    },
  },
  {
    id: "C8",
    zone: ZoneId.C,
    status: BuggyStatus.Idle,
    battery: 90,
    location: "Villa 215",
    driver: null,
    lastUpdated: "22 mins ago",
    year: 2024,
    lastServiced: "2024-01-24",
    mileage: 100,
  },
  {
    id: "C9",
    zone: ZoneId.C,
    status: BuggyStatus.Active,
    battery: 77,
    location: "Villa 220",
    driver: "Susan D.",
    lastUpdated: "1 min ago",
    year: 2023,
    lastServiced: "2024-01-06",
    mileage: 2500,
    assignedRequest: "REQ-012",
    currentTask: {
      from: "Villa 220",
      to: "Beach Area",
      passengers: 2,
    },
  },
  // Zone D
  {
    id: "D1",
    zone: ZoneId.D,
    status: BuggyStatus.Active,
    battery: 88,
    location: "Pool Bar",
    driver: "Chris P.",
    lastUpdated: "Just now",
    year: 2023,
    lastServiced: "2024-01-05",
    mileage: 2800,
    assignedRequest: "REQ-009",
    currentTask: {
      from: "Pool Bar",
      to: "Villa 102",
      passengers: 2,
    },
    driverAvatar: getDriverAvatar("Chris P."),
  },
  {
    id: "D2",
    zone: ZoneId.D,
    status: "En Route" as const,
    battery: 78,
    location: "Dining Hall",
    driver: "Anna K.",
    lastUpdated: "Just now",
    year: 2023,
    lastServiced: "2024-01-04",
    mileage: 2700,
    assignedRequest: "REQ-010",
    currentTask: {
      from: "Dining Hall",
      to: "Grand Lobby",
      passengers: 4,
      notes: "Family dinner",
    },
  },
  {
    id: "D3",
    zone: ZoneId.D,
    status: BuggyStatus.Active,
    battery: 80,
    location: "Restaurant",
    driver: "Mark R.",
    lastUpdated: "2 mins ago",
    year: 2024,
    lastServiced: "2024-01-25",
    mileage: 50,
    assignedRequest: "REQ-011",
    currentTask: {
      from: "Restaurant",
      to: "Villa 105",
      passengers: 1,
    },
  },
  {
    id: "D4",
    zone: ZoneId.D,
    status: BuggyStatus.Active,
    battery: 75,
    location: "Cafe",
    driver: "Tom H.",
    lastUpdated: "3 mins ago",
    year: 2023,
    lastServiced: "2024-01-03",
    mileage: 2900,
    assignedRequest: "REQ-012",
    currentTask: {
      from: "Cafe",
      to: "Beach Area",
      passengers: 2,
    },
    driverAvatar: getDriverAvatar("Tom H."),
  },
  {
    id: "D5",
    zone: ZoneId.D,
    status: "En Route" as const,
    battery: 72,
    location: "Lounge",
    driver: "Linda S.",
    lastUpdated: "Just now",
    year: 2023,
    lastServiced: "2024-01-02",
    mileage: 3000,
    assignedRequest: "REQ-013",
    currentTask: {
      from: "Lounge",
      to: "Villa 110",
      passengers: 3,
    },
  },
  {
    id: "D6",
    zone: ZoneId.D,
    status: BuggyStatus.Active,
    battery: 68,
    location: "Bar Area",
    driver: "Paul W.",
    lastUpdated: "1 min ago",
    year: 2023,
    lastServiced: "2024-01-01",
    mileage: 3100,
    assignedRequest: "REQ-014",
    currentTask: {
      from: "Bar Area",
      to: "Dining Hall",
      passengers: 2,
    },
  },
  {
    id: "D7",
    zone: ZoneId.D,
    status: BuggyStatus.Idle,
    battery: 88,
    location: "Pool Area",
    driver: null,
    lastUpdated: "12 mins ago",
    year: 2024,
    lastServiced: "2024-01-26",
    mileage: 150,
  },
  {
    id: "D8",
    zone: ZoneId.D,
    status: BuggyStatus.Active,
    battery: 82,
    location: "Terrace",
    driver: "Carol B.",
    lastUpdated: "2 mins ago",
    year: 2023,
    lastServiced: "2023-12-30",
    mileage: 3200,
    assignedRequest: "REQ-015",
    currentTask: {
      from: "Terrace",
      to: "Grand Lobby",
      passengers: 1,
    },
  },
  {
    id: "D9",
    zone: ZoneId.D,
    status: "En Route" as const,
    battery: 70,
    location: "Garden View",
    driver: "Frank J.",
    lastUpdated: "Just now",
    year: 2023,
    lastServiced: "2023-12-29",
    mileage: 3300,
    assignedRequest: "REQ-016",
    currentTask: {
      from: "Garden View",
      to: "Villa 120",
      passengers: 2,
    },
  },
  {
    id: "D10",
    zone: ZoneId.D,
    status: BuggyStatus.Active,
    battery: 76,
    location: "Main Dining",
    driver: "Grace L.",
    lastUpdated: "1 min ago",
    year: 2023,
    lastServiced: "2023-12-28",
    mileage: 3400,
    assignedRequest: "REQ-017",
    currentTask: {
      from: "Main Dining",
      to: "Pool Bar",
      passengers: 4,
    },
  },
  {
    id: "D11",
    zone: ZoneId.D,
    status: BuggyStatus.Idle,
    battery: 90,
    location: "Outdoor Seating",
    driver: null,
    lastUpdated: "18 mins ago",
    year: 2024,
    lastServiced: "2024-01-27",
    mileage: 80,
  },
  {
    id: "D12",
    zone: ZoneId.D,
    status: BuggyStatus.Active,
    battery: 74,
    location: "Private Dining",
    driver: "Henry M.",
    lastUpdated: "2 mins ago",
    year: 2023,
    lastServiced: "2023-12-27",
    mileage: 3500,
    assignedRequest: "REQ-018",
    currentTask: {
      from: "Private Dining",
      to: "Villa 102",
      passengers: 2,
    },
  },
  {
    id: "D13",
    zone: ZoneId.D,
    status: BuggyStatus.Idle,
    battery: 86,
    location: "Wine Bar",
    driver: null,
    lastUpdated: "15 mins ago",
    year: 2024,
    lastServiced: "2024-01-28",
    mileage: 120,
  },
  {
    id: "D14",
    zone: ZoneId.D,
    status: "En Route" as const,
    battery: 69,
    location: "Buffet Area",
    driver: "Irene N.",
    lastUpdated: "Just now",
    year: 2023,
    lastServiced: "2023-12-26",
    mileage: 3600,
    assignedRequest: "REQ-019",
    currentTask: {
      from: "Buffet Area",
      to: "Grand Lobby",
      passengers: 3,
    },
  },
  // Zone E
  {
    id: "E1",
    zone: ZoneId.E,
    status: BuggyStatus.Active,
    battery: 78,
    location: "Beach Shack",
    driver: "Lisa K.",
    lastUpdated: "2 mins ago",
    year: 2023,
    lastServiced: "2024-01-16",
    mileage: 1400,
    assignedRequest: "REQ-013",
    currentTask: {
      from: "Beach Shack",
      to: "Villa 105",
      passengers: 2,
    },
    driverAvatar: getDriverAvatar("Lisa K."),
  },
  {
    id: "E2",
    zone: ZoneId.E,
    status: "En Route" as const,
    battery: 72,
    location: "Sunset Deck",
    driver: "Paul S.",
    lastUpdated: "Just now",
    year: 2023,
    lastServiced: "2024-01-15",
    mileage: 1300,
    assignedRequest: "REQ-014",
    currentTask: {
      from: "Sunset Deck",
      to: "Beach Area",
      passengers: 1,
    },
  },
  {
    id: "E3",
    zone: ZoneId.E,
    status: BuggyStatus.Active,
    battery: 75,
    location: "Beach Area",
    driver: "Karen M.",
    lastUpdated: "1 min ago",
    year: 2024,
    lastServiced: "2024-01-29",
    mileage: 250,
    assignedRequest: "REQ-020",
    currentTask: {
      from: "Beach Area",
      to: "Pool Bar",
      passengers: 3,
    },
  },
  {
    id: "E4",
    zone: ZoneId.E,
    status: BuggyStatus.Active,
    battery: 68,
    location: "Water Sports",
    driver: "Oliver T.",
    lastUpdated: "3 mins ago",
    year: 2023,
    lastServiced: "2024-01-14",
    mileage: 1200,
    assignedRequest: "REQ-021",
    currentTask: {
      from: "Water Sports",
      to: "Grand Lobby",
      passengers: 2,
    },
  },
  {
    id: "E5",
    zone: ZoneId.E,
    status: BuggyStatus.Idle,
    battery: 88,
    location: "Pool Area",
    driver: null,
    lastUpdated: "20 mins ago",
    year: 2024,
    lastServiced: "2024-01-30",
    mileage: 180,
  },
  {
    id: "E6",
    zone: ZoneId.E,
    status: "En Route" as const,
    battery: 70,
    location: "Recreation Zone",
    driver: "Patricia V.",
    lastUpdated: "Just now",
    year: 2023,
    lastServiced: "2024-01-13",
    mileage: 1100,
    assignedRequest: "REQ-014",
    currentTask: {
      from: "Recreation Zone",
      to: "Villa 110",
      passengers: 4,
      notes: "Group activity",
    },
  },
  // Zone F
  {
    id: "F1",
    zone: ZoneId.F,
    status: BuggyStatus.Active,
    battery: 76,
    location: "Banquet Hall",
    driver: "David B.",
    lastUpdated: "2 mins ago",
    year: 2023,
    lastServiced: "2024-01-12",
    mileage: 900,
    assignedRequest: "REQ-015",
    currentTask: {
      from: "Banquet Hall",
      to: "Grand Lobby",
      passengers: 2,
    },
    driverAvatar: getDriverAvatar("David B."),
  },
  {
    id: "F2",
    zone: ZoneId.F,
    status: "En Route" as const,
    battery: 73,
    location: "Conference Room",
    driver: "Steve W.",
    lastUpdated: "Just now",
    year: 2023,
    lastServiced: "2024-01-11",
    mileage: 800,
    assignedRequest: "REQ-015",
    currentTask: {
      from: "Conference Room",
      to: "Villa 102",
      passengers: 1,
    },
  },
  {
    id: "F3",
    zone: ZoneId.F,
    status: BuggyStatus.Active,
    battery: 68,
    location: "Event Space",
    driver: "Rachel T.",
    lastUpdated: "1 min ago",
    year: 2024,
    lastServiced: "2024-01-31",
    mileage: 70,
    assignedRequest: "REQ-016",
    currentTask: {
      from: "Event Space",
      to: "Dining Hall",
      passengers: 3,
    },
  },
  {
    id: "F4",
    zone: ZoneId.F,
    status: BuggyStatus.Idle,
    battery: 85,
    location: "Ballroom",
    driver: null,
    lastUpdated: "25 mins ago",
    year: 2023,
    lastServiced: "2024-01-10",
    mileage: 700,
  },
  // Additional buggies for better coverage
  // Zone A - Additional
  {
    id: "A5",
    zone: ZoneId.A,
    status: BuggyStatus.Active,
    battery: 82,
    location: "Main Reception",
    driver: "James K.",
    lastUpdated: "4 mins ago",
    year: 2023,
    lastServiced: "2024-01-14",
    mileage: 1100,
    assignedRequest: "REQ-020",
    currentTask: {
      from: "Main Reception",
      to: "Villa 102",
      passengers: 2,
    },
    driverAvatar: getDriverAvatar("James K."),
  },
  {
    id: "A6",
    zone: ZoneId.A,
    status: BuggyStatus.Idle,
    battery: 95,
    location: "Concierge Desk",
    driver: null,
    lastUpdated: "10 mins ago",
    year: 2024,
    lastServiced: "2024-01-25",
    mileage: 300,
  },
  {
    id: "A7",
    zone: ZoneId.A,
    status: BuggyStatus.Active,
    battery: 70,
    location: "Parking Hub A",
    driver: "Emma L.",
    lastUpdated: "1 min ago",
    year: 2023,
    lastServiced: "2024-01-13",
    mileage: 1900,
    assignedRequest: "REQ-021",
    currentTask: {
      from: "Parking Hub A",
      to: "Grand Lobby",
      passengers: 1,
    },
  },
  {
    id: "A8",
    zone: ZoneId.A,
    status: BuggyStatus.Charging,
    battery: 40,
    location: "Charging Bay A",
    driver: null,
    lastUpdated: "45 mins ago",
    year: 2023,
    lastServiced: "2024-01-11",
    mileage: 2000,
    breakReason: "Charging",
  },
  // Zone B - Additional
  {
    id: "B9",
    zone: ZoneId.B,
    status: BuggyStatus.Active,
    battery: 80,
    location: "Villa 101",
    driver: "Raj K.",
    lastUpdated: "3 mins ago",
    year: 2024,
    lastServiced: "2024-01-26",
    mileage: 350,
    assignedRequest: "REQ-022",
    currentTask: {
      from: "Villa 101",
      to: "Dining Hall",
      passengers: 2,
    },
  },
  {
    id: "B10",
    zone: ZoneId.B,
    status: BuggyStatus.Idle,
    battery: 87,
    location: "Villa 103",
    driver: null,
    lastUpdated: "12 mins ago",
    year: 2023,
    lastServiced: "2024-01-17",
    mileage: 1400,
  },
  // Zone C - Additional
  {
    id: "C10",
    zone: ZoneId.C,
    status: BuggyStatus.Active,
    battery: 79,
    location: "Villa 202",
    driver: "Tom R.",
    lastUpdated: "2 mins ago",
    year: 2023,
    lastServiced: "2024-01-15",
    mileage: 1700,
    assignedRequest: "REQ-023",
    currentTask: {
      from: "Villa 202",
      to: "Beach Area",
      passengers: 3,
    },
  },
  {
    id: "C11",
    zone: ZoneId.C,
    status: BuggyStatus.Idle,
    battery: 91,
    location: "Villa 204",
    driver: null,
    lastUpdated: "8 mins ago",
    year: 2024,
    lastServiced: "2024-01-28",
    mileage: 250,
  },
  // Zone D - Additional
  {
    id: "D15",
    zone: ZoneId.D,
    status: BuggyStatus.Active,
    battery: 71,
    location: "Spa & Wellness Center",
    driver: "Sophie M.",
    lastUpdated: "1 min ago",
    year: 2023,
    lastServiced: "2024-01-09",
    mileage: 2800,
    assignedRequest: "REQ-024",
    currentTask: {
      from: "Spa & Wellness Center",
      to: "Villa 105",
      passengers: 1,
    },
  },
  {
    id: "D16",
    zone: ZoneId.D,
    status: BuggyStatus.Idle,
    battery: 89,
    location: "Gym & Activity Center",
    driver: null,
    lastUpdated: "14 mins ago",
    year: 2024,
    lastServiced: "2024-01-29",
    mileage: 200,
  },
  // Zone E - Additional
  {
    id: "E7",
    zone: ZoneId.E,
    status: BuggyStatus.Active,
    battery: 77,
    location: "Sea View Cabanas",
    driver: "Michael P.",
    lastUpdated: "2 mins ago",
    year: 2023,
    lastServiced: "2024-01-18",
    mileage: 1000,
    assignedRequest: "REQ-025",
    currentTask: {
      from: "Sea View Cabanas",
      to: "Grand Lobby",
      passengers: 2,
    },
  },
  {
    id: "E8",
    zone: ZoneId.E,
    status: BuggyStatus.Idle,
    battery: 84,
    location: "Beach Access Gate",
    driver: null,
    lastUpdated: "16 mins ago",
    year: 2024,
    lastServiced: "2024-01-30",
    mileage: 220,
  },
  // Zone F - Additional
  {
    id: "F5",
    zone: ZoneId.F,
    status: BuggyStatus.Active,
    battery: 81,
    location: "Event Hall 1",
    driver: "Jennifer A.",
    lastUpdated: "1 min ago",
    year: 2023,
    lastServiced: "2024-01-08",
    mileage: 850,
    assignedRequest: "REQ-026",
    currentTask: {
      from: "Event Hall 1",
      to: "Villa 110",
      passengers: 4,
    },
  },
  {
    id: "F6",
    zone: ZoneId.F,
    status: BuggyStatus.Idle,
    battery: 92,
    location: "Conference Center",
    driver: null,
    lastUpdated: "11 mins ago",
    year: 2024,
    lastServiced: "2024-02-01",
    mileage: 150,
  },
];

type FilterType = BuggyCategory | "Charging";

const FILTERS: FilterType[] = [
  "Available",
  "En-route/Active", // Displayed as "En-Route"
  "Needs Maintenance",
  "Unassigned",
  "Charging",
];

// Helper to get display name for filter
const getFilterDisplayName = (filter: FilterType): string => {
  if (filter === "En-route/Active") return "En-Route";
  return filter;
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

// --- COMPONENTS ---

// Buggy category type
type BuggyCategory =
  | "Available"
  | "En-route/Active"
  | "Needs Maintenance"
  | "Unassigned";

// Categorize buggy based on status and properties
// Priority order: En-route/Active > Needs Maintenance > Available > Unassigned
const categorizeBuggy = (buggy: Buggy): BuggyCategory => {
  // 1. EN-ROUTE / ACTIVE: Has active task
  if (buggy.currentTask || buggy.assignedRequest) {
    return "En-route/Active";
  }

  // 2. NEEDS MAINTENANCE: Battery <= 25% OR maintenanceRequired OR serviceOverdue
  const needsMaintenance =
    buggy.battery <= 25 ||
    buggy.maintenanceRequired === true ||
    buggy.serviceOverdue === true ||
    buggy.status === BuggyStatus.Maintenance;

  if (needsMaintenance) {
    return "Needs Maintenance";
  }

  // 3. AVAILABLE: Has driver AND battery > 25% AND no maintenance issues AND no active task
  if (
    buggy.driver &&
    buggy.battery > 25 &&
    buggy.maintenanceRequired !== true &&
    buggy.serviceOverdue !== true &&
    !buggy.currentTask &&
    !buggy.assignedRequest
  ) {
    return "Available";
  }

  // 4. UNASSIGNED: No driver AND battery > 25% AND no maintenance issues
  if (
    !buggy.driver &&
    buggy.battery > 25 &&
    buggy.maintenanceRequired !== true &&
    buggy.serviceOverdue !== true
  ) {
    return "Unassigned";
  }

  // Default fallback (shouldn't happen with proper data)
  return "Needs Maintenance";
};

// Helper: Check if buggy matches a filter category
const matchesFilter = (buggy: Buggy, filter: FilterType): boolean => {
  // Special handling for "Charging" filter
  if (filter === "Charging") {
    return (
      buggy.status === BuggyStatus.Charging || buggy.breakReason === "Charging"
    );
  }

  // For other filters, use categorization
  const category = categorizeBuggy(buggy);
  return category === filter;
};

// Get filter color for styling
const getFilterColor = (
  filter: FilterType
): {
  activeBg: string;
  activeText: string;
  activeBorder: string;
  inactiveBorder: string;
  inactiveHover: string;
} => {
  switch (filter) {
    case "Available":
      return {
        activeBg: "#65d68620",
        activeText: "#65d686",
        activeBorder: "#65d686",
        inactiveBorder: "rgb(226, 232, 240)",
        inactiveHover: "#65d68650",
      };
    case "En-route/Active":
      return {
        activeBg: "#61b5ff20",
        activeText: "#61b5ff",
        activeBorder: "#61b5ff",
        inactiveBorder: "rgb(226, 232, 240)",
        inactiveHover: "#61b5ff50",
      };
    case "Needs Maintenance":
      return {
        activeBg: "#ff5f5620",
        activeText: "#ff5f56",
        activeBorder: "#ff5f56",
        inactiveBorder: "rgb(226, 232, 240)",
        inactiveHover: "#ff5f5650",
      };
    case "Unassigned":
      return {
        activeBg: "#F6A72320",
        activeText: "#F6A723",
        activeBorder: "#F6A723",
        inactiveBorder: "rgb(226, 232, 240)",
        inactiveHover: "#F6A72350",
      };
    case "Charging":
      return {
        activeBg: "#ffdd6320",
        activeText: "#ffdd63",
        activeBorder: "#ffdd63",
        inactiveBorder: "rgb(226, 232, 240)",
        inactiveHover: "#ffdd6350",
      };
    default:
      return {
        activeBg: "#efc07b",
        activeText: "#0f3460",
        activeBorder: "#efc07b",
        inactiveBorder: "rgb(226, 232, 240)",
        inactiveHover: "#efc07b50",
      };
  }
};

// Get driver info helper (lookup by name)
const getDriverInfo = (driverName: string | null) => {
  if (!driverName) return null;
  // In a real app, this would lookup from MOCK_DRIVERS
  // For now, return basic info with avatar
  return {
    name: driverName,
    avatar: getDriverAvatar(driverName) || "https://i.pravatar.cc/150?img=1",
  };
};

// Get status dot color
const getStatusDotColor = (category: BuggyCategory): string => {
  switch (category) {
    case "Available":
      return "#65d686"; // Green
    case "En-route/Active":
      return "#61b5ff"; // Blue
    case "Needs Maintenance":
      return "#ff5f56"; // Red
    case "Unassigned":
      return "#F6A723"; // Orange
    default:
      return "#dfe6f2";
  }
};

// Get battery bar color
const getBatteryColor = (battery: number): string => {
  if (battery > 50) return "bg-green-500";
  if (battery > 20) return "bg-yellow-500";
  return "bg-red-500";
};

// BuggyCard Component
const BuggyCard: React.FC<{ buggy: Buggy }> = ({ buggy }) => {
  const category = categorizeBuggy(buggy);
  const statusDotColor = getStatusDotColor(category);
  const driverInfo = getDriverInfo(buggy.driver);

  // Determine border color based on category
  const borderColor =
    category === "Unassigned" ? "#F6A723" : "rgb(226, 232, 240)";
  const borderWidth = category === "Unassigned" ? 2 : 1;

  return (
    <div
      className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow h-full flex flex-col"
      style={{
        borderWidth: `${borderWidth}px`,
        borderColor: borderColor,
        borderStyle: "solid",
      }}
    >
      {/* Header: Buggy ID with status dot */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-manrope font-bold text-[#0f3460]">
            {buggy.id}
          </h3>
          <p className="text-xs text-slate-500 font-inter mt-0.5">
            Electric Buggy • Year {buggy.year}
          </p>
        </div>
        <div
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: statusDotColor }}
        />
      </div>

      {/* Battery Section */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2">
            <Battery size={14} className="text-slate-600" />
            <span className="text-xs font-semibold text-slate-600">
              Battery
            </span>
          </div>
          <span className="text-sm font-bold text-slate-900">
            {buggy.battery}%
          </span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${getBatteryColor(
              buggy.battery
            )}`}
            style={{ width: `${buggy.battery}%` }}
          />
        </div>
      </div>

      {/* Driver Info (if assigned) - shown for all categories except Available and Unassigned */}
      {driverInfo && category !== "Available" && category !== "Unassigned" && (
        <div className="flex items-center gap-3 mb-4 p-3 bg-slate-50 rounded-lg border border-slate-100 flex-shrink-0">
          <img
            src={driverInfo.avatar}
            alt={driverInfo.name}
            className="w-10 h-10 rounded-full object-cover border-2 border-slate-200 flex-shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {driverInfo.name}
            </p>
            <p className="text-xs text-slate-500 truncate">Assigned Driver</p>
          </div>
        </div>
      )}

      {/* Category-specific content */}
      {category === "Unassigned" && (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 flex flex-col min-h-0">
            {/* Driver Required Message */}
            <div className="flex items-center gap-3 mb-4 p-3 bg-orange-50 rounded-lg border border-orange-200 flex-shrink-0">
              <div className="w-10 h-10 rounded-full bg-orange-200 flex items-center justify-center flex-shrink-0">
                <User size={20} className="text-[#F6A723]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-orange-800 truncate">
                  Driver Required
                </p>
                <p className="text-xs text-orange-600 truncate">
                  No driver assigned
                </p>
              </div>
            </div>
            {/* Detail rows */}
            <div className="space-y-2 mb-4 flex-shrink-0">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Calendar size={14} />
                <span>Last Serviced: {buggy.lastServiced}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Car size={14} />
                <span>Mileage: {buggy.mileage} km</span>
              </div>
            </div>
          </div>
          {/* CTA - Always at bottom */}
          <button
            className="w-full py-2.5 text-white font-semibold rounded-lg hover:opacity-90 transition-colors text-sm mt-auto"
            style={{ backgroundColor: "#F6A723" }}
          >
            Assign Driver
          </button>
        </div>
      )}

      {category === "Available" && (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 flex flex-col min-h-0">
            {/* Driver Info - Always shown for Available buggies (must have driver) */}
            {driverInfo && (
              <div className="flex items-center gap-3 mb-4 p-3 bg-slate-50 rounded-lg border border-slate-100 flex-shrink-0">
                <img
                  src={driverInfo.avatar}
                  alt={driverInfo.name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-slate-200 flex-shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {driverInfo.name}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    Assigned Driver
                  </p>
                </div>
              </div>
            )}
            {/* Detail rows */}
            <div className="space-y-2 mb-4 flex-shrink-0">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Calendar size={14} />
                <span>Last Serviced: {buggy.lastServiced}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Car size={14} />
                <span>Mileage: {buggy.mileage} km</span>
              </div>
            </div>
          </div>
          {/* CTA - Always at bottom */}
          <button className="w-full py-2.5 bg-[#0f3460] text-white font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors text-sm mt-auto">
            Reassign
          </button>
        </div>
      )}

      {category === "En-route/Active" && (
        <div className="flex flex-col flex-1 min-h-0">
          {/* Content area that can scroll if needed */}
          <div className="flex-1 flex flex-col min-h-0">
            {buggy.currentTask && (
              <div className="mb-4 space-y-3 flex-shrink-0">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin size={14} className="text-slate-600" />
                    <span className="text-xs font-semibold text-slate-600 uppercase">
                      Current Task
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-slate-800 truncate">
                      {buggy.currentTask.from}
                    </span>
                    <ArrowRight
                      size={14}
                      className="text-slate-400 flex-shrink-0"
                    />
                    <span className="text-sm font-medium text-slate-800 truncate">
                      {buggy.currentTask.to}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-600">
                    <div className="flex items-center gap-1">
                      <Users size={12} />
                      <span>{buggy.currentTask.passengers} passengers</span>
                    </div>
                  </div>
                  {buggy.currentTask.notes && (
                    <p
                      className="text-xs text-slate-500 mt-2 italic truncate"
                      style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {buggy.currentTask.notes}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-1 rounded-full text-xs font-bold border"
                    style={{
                      backgroundColor: statusDotColor + "20",
                      color: statusDotColor,
                      borderColor: statusDotColor,
                    }}
                  >
                    {buggy.status === "En Route"
                      ? "Heading to Pickup"
                      : "On Trip"}
                  </span>
                </div>
              </div>
            )}
            {/* Detail rows */}
            <div className="space-y-2 mb-4 flex-shrink-0">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Calendar size={14} />
                <span>Last Serviced: {buggy.lastServiced}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Car size={14} />
                <span>Mileage: {buggy.mileage} km</span>
              </div>
            </div>
          </div>
          {/* CTA - Always at bottom */}
          <button className="w-full py-2.5 bg-[#0f3460] text-white font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors text-sm mt-auto">
            View Trip Details
          </button>
        </div>
      )}

      {category === "Needs Maintenance" && (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 flex flex-col min-h-0">
            {buggy.issueType && (
              <div className="mb-4 p-3 bg-red-50 rounded-lg border border-red-200 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    size={14}
                    className="text-red-600 flex-shrink-0"
                  />
                  <span
                    className="text-sm font-semibold text-red-800 truncate"
                    style={{
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {buggy.issueType}
                  </span>
                </div>
              </div>
            )}
            {/* Detail rows */}
            <div className="space-y-2 mb-4 flex-shrink-0">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Calendar size={14} />
                <span>Last Serviced: {buggy.lastServiced}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Car size={14} />
                <span>Mileage: {buggy.mileage} km</span>
              </div>
            </div>
          </div>
          {/* CTA - Always at bottom */}
          <button className="w-full py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors text-sm mt-auto">
            Mark Fixed
          </button>
        </div>
      )}
    </div>
  );
};

export const Buggies: React.FC = () => {
  const { activeRole, supervisorAssignedZone } = useRole();
  const [activeFilters, setActiveFilters] = useState<FilterType[]>([]);
  const [selectedZone, setSelectedZone] = useState<string>("All Zones");
  const [isZoneDropdownOpen, setIsZoneDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isAssignTaskOpen, setIsAssignTaskOpen] = useState(false);
  const [assignTaskForm, setAssignTaskForm] = useState({
    from: "",
    to: "",
    pickupTime: "",
    notes: "",
  });
  const [tasksAssigned, setTasksAssigned] = useState<
    Array<{
      id: string;
      from: string;
      to: string;
      pickupTime: string;
      selectedBuggies: string[];
      assignedDrivers: string[];
      status: "Pending";
      notes?: string;
      createdAt: string;
    }>
  >([]);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({
    message: "",
    visible: false,
  });
  const [fromDropdownOpen, setFromDropdownOpen] = useState(false);
  const [toDropdownOpen, setToDropdownOpen] = useState(false);
  const zoneDropdownRef = useRef<HTMLDivElement>(null);
  const fromDropdownRef = useRef<HTMLDivElement>(null);
  const toDropdownRef = useRef<HTMLDivElement>(null);

  // Get all locations (zones + stops) for dropdowns
  const allLocations = useMemo(() => {
    const locations: Array<{ value: string; label: string }> = [];
    Object.values(ZoneId).forEach((zone) => {
      locations.push({
        value: `zone-${zone}`,
        label: getZoneDisplayName(zone),
      });
      ZONE_STOPS[zone].forEach((stop) => {
        locations.push({
          value: `stop-${zone}-${stop}`,
          label: `${stop} (Zone ${zone})`,
        });
      });
    });
    return locations;
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        zoneDropdownRef.current &&
        !zoneDropdownRef.current.contains(event.target as Node)
      ) {
        setIsZoneDropdownOpen(false);
      }
      if (
        fromDropdownRef.current &&
        !fromDropdownRef.current.contains(event.target as Node)
      ) {
        setFromDropdownOpen(false);
      }
      if (
        toDropdownRef.current &&
        !toDropdownRef.current.contains(event.target as Node)
      ) {
        setToDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // --- FILTERS LOGIC ---
  const toggleFilter = (filter: FilterType) => {
    setActiveFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((f) => f !== filter)
        : [...prev, filter]
    );
  };

  // Apply zone filtering for supervisors
  const baseBuggies = useMemo(() => {
    if (activeRole === "zone_supervisor" && supervisorAssignedZone) {
      return MOCK_BUGGIES.filter(
        (buggy) => buggy.zone === supervisorAssignedZone
      );
    }
    return MOCK_BUGGIES;
  }, [activeRole, supervisorAssignedZone]);

  const filteredBuggies = useMemo(() => {
    return baseBuggies.filter((buggy) => {
      // 1. Search Filter
      const matchesSearch =
        buggy.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (buggy.driver &&
          buggy.driver.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // 2. Zone Filter from dropdown (only if not supervisor)
      const zoneMatch =
        activeRole === "zone_supervisor"
          ? true // Supervisors already filtered by assigned zone
          : selectedZone === "All Zones"
          ? true
          : `Zone ${buggy.zone}` === selectedZone;

      // 3. Category Filters (using new categorization system)
      if (activeFilters.length === 0) {
        return zoneMatch;
      }

      const categoryMatch = activeFilters.some((filter) =>
        matchesFilter(buggy, filter)
      );

      return zoneMatch && categoryMatch;
    });
  }, [activeFilters, searchQuery, selectedZone, baseBuggies, activeRole]);

  // Group by Category (for supervisor card view)
  // Order: Available > En-route/Active > Needs Maintenance > Unassigned
  const groupedByCategory = useMemo(() => {
    const groups: Record<BuggyCategory, Buggy[]> = {
      Available: [],
      "En-route/Active": [],
      "Needs Maintenance": [],
      Unassigned: [],
    };

    filteredBuggies.forEach((buggy) => {
      const category = categorizeBuggy(buggy);
      groups[category].push(buggy);
    });
    return groups;
  }, [filteredBuggies]);

  // Group by Zone (for non-supervisor table view)
  const groupedBuggies = useMemo(() => {
    const groups: Record<string, Buggy[]> = {};
    Object.values(ZoneId).forEach((z) => (groups[z] = []));

    filteredBuggies.forEach((buggy) => {
      if (groups[buggy.zone]) groups[buggy.zone].push(buggy);
    });
    return groups;
  }, [filteredBuggies]);

  // --- SELECTION LOGIC ---
  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      const newSelection = prev.includes(id)
        ? prev.filter((i) => i !== id)
        : [...prev, id];

      setIsPanelOpen(newSelection.length > 0);
      return newSelection;
    });
  };

  const selectAllInZone = (zone: string) => {
    const idsInZone = groupedBuggies[zone].map((b) => b.id);
    const allSelected = idsInZone.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !idsInZone.includes(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...idsInZone])]);
      setIsPanelOpen(true);
    }
  };

  // --- COLORS HELPER ---
  const getStatusColor = (status: ExtendedStatus) => {
    switch (status) {
      case BuggyStatus.Active:
        return "#65d686"; // Green
      case BuggyStatus.Idle:
        return "#61b5ff"; // Blue
      case BuggyStatus.Charging:
        return "#ffdd63"; // Yellow
      case BuggyStatus.Maintenance:
        return "#ff5f56"; // Red
      case "Low Battery":
        return "#f97316"; // Orange
      case "Offline":
        return "#94a3b8"; // Grey
      default:
        return "#dfe6f2";
    }
  };

  const selectedBuggy =
    selectedIds.length === 1
      ? MOCK_BUGGIES.find((b) => b.id === selectedIds[0])
      : null;

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden relative">
      {/* MAIN CONTENT AREA */}
      <div
        className={`flex-1 flex flex-col gap-6 p-6 overflow-hidden transition-all duration-300 ${
          isPanelOpen || isAssignTaskOpen ? "mr-[400px]" : ""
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
            placeholder="Search buggy ID or driver name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#efc07b] shadow-sm transition-all"
          />
        </div>

        {/* 2. FILTERS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
          <Filter size={16} className="text-[#efc07b] min-w-[16px]" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">
            Filters:
          </span>
          {FILTERS.map((filter) => {
            const isActive = activeFilters.includes(filter);
            const colors = getFilterColor(filter);
            return (
              <button
                key={filter}
                onClick={() => toggleFilter(filter)}
                className="whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all border bg-white"
                style={{
                  backgroundColor: isActive ? colors.activeBg : "white",
                  color: isActive ? colors.activeText : "rgb(71, 85, 105)",
                  borderColor: isActive
                    ? colors.activeBorder
                    : colors.inactiveBorder,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.borderColor = colors.inactiveHover;
                    e.currentTarget.style.color = colors.activeText;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.borderColor = colors.inactiveBorder;
                    e.currentTarget.style.color = "rgb(71, 85, 105)";
                  }
                }}
              >
                {getFilterDisplayName(filter)}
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

          {(activeFilters.length > 0 || selectedZone !== "All Zones") && (
            <button
              onClick={() => {
                setActiveFilters([]);
                setSelectedZone("All Zones");
              }}
              className="ml-2 text-xs text-red-400 hover:text-red-500 font-semibold whitespace-nowrap px-2"
            >
              Clear All
            </button>
          )}
        </div>

        {/* 3. BUGGY CARDS (Supervisor) or TABLE (Operations Manager) */}
        <div className="flex-1 overflow-y-auto pr-2 pb-10 space-y-6">
          {activeRole === "zone_supervisor" ? (
            // Card Grid View for Supervisors
            <>
              {Object.entries(groupedByCategory).map(([category, buggies]) => {
                // Always show Unassigned category, even if empty
                if (buggies.length === 0 && category !== "Unassigned")
                  return null;

                return (
                  <div
                    key={category}
                    className="animate-in fade-in slide-in-from-bottom-4 duration-500"
                  >
                    {/* Category Header */}
                    <div className="flex items-center gap-3 mb-4 px-1">
                      <h3 className="text-lg font-manrope font-bold text-[#0f3460]">
                        {category}
                      </h3>
                      <div className="h-px flex-1 bg-slate-200"></div>
                      <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                        {buggies.length}{" "}
                        {buggies.length === 1 ? "Buggy" : "Buggies"}
                      </span>
                    </div>

                    {/* Card Grid */}
                    {buggies.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                        {buggies.map((buggy) => (
                          <BuggyCard key={buggy.id} buggy={buggy} />
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-24 text-slate-400 bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                        <p className="text-sm font-semibold font-manrope">
                          No unassigned buggies
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredBuggies.length === 0 && (
                <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                  <Search size={48} className="mb-4 opacity-50" />
                  <p className="text-lg font-semibold">No buggies found</p>
                  <p className="text-sm">
                    Try adjusting your filters or search query.
                  </p>
                </div>
              )}
            </>
          ) : (
            // Table View for Operations Manager
            <>
              {Object.keys(groupedBuggies).map((zone) => {
                const buggies = groupedBuggies[zone];
                if (buggies.length === 0) return null;

                return (
                  <div
                    key={zone}
                    className="animate-in fade-in slide-in-from-bottom-4 duration-500"
                  >
                    {/* Zone Header */}
                    <div className="flex items-center justify-between mb-3 px-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-manrope font-bold text-[#0f3460]">
                          Zone {zone}
                        </h3>
                        <div className="h-px flex-1 bg-slate-200 w-32"></div>
                        <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                          {buggies.length} Buggies
                        </span>
                      </div>
                      <button
                        onClick={() => selectAllInZone(zone)}
                        className="text-xs font-semibold text-[#0f3460] hover:text-[#efc07b] transition-colors"
                      >
                        Select Zone
                      </button>
                    </div>

                    {/* Buggy Rows */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                      {/* Table Header */}
                      <div
                        className="grid grid-cols-12 gap-4 px-4 py-3 text-xs font-semibold text-white uppercase tracking-wider font-inter"
                        style={{ backgroundColor: "#16213e" }}
                      >
                        <div className="col-span-1"></div>
                        <div className="col-span-2">Buggy</div>
                        <div className="col-span-1">Battery</div>
                        <div className="col-span-3">Location</div>
                        <div className="col-span-2">Driver</div>
                        <div className="col-span-1">Zone</div>
                        <div className="col-span-2">Last Updated</div>
                      </div>
                      {buggies.map((buggy) => {
                        const isSelected = selectedIds.includes(buggy.id);
                        const statusColor = getStatusColor(buggy.status);

                        return (
                          <div
                            key={buggy.id}
                            onClick={() => toggleSelection(buggy.id)}
                            className={`
                              grid grid-cols-12 gap-4 px-4 py-3 border-b border-slate-100 last:border-0 cursor-pointer transition-colors group
                              ${
                                isSelected ? "bg-slate-50" : "hover:bg-slate-50"
                              }
                            `}
                          >
                            {/* Checkbox */}
                            <div className="col-span-1 flex items-center">
                              {isSelected ? (
                                <CheckSquare
                                  className="text-[#efc07b]"
                                  size={20}
                                />
                              ) : (
                                <Square
                                  className="text-slate-300 group-hover:text-slate-400"
                                  size={20}
                                />
                              )}
                            </div>

                            {/* Buggy ID */}
                            <div className="col-span-2 flex items-center">
                              <div>
                                <div className="font-manrope font-bold text-slate-900">
                                  {buggy.id}
                                </div>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <div
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: statusColor }}
                                  />
                                  <span className="text-xs font-medium text-slate-500">
                                    {buggy.status}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Battery */}
                            <div className="col-span-1 flex items-center">
                              <div className="flex items-center gap-1">
                                <Battery
                                  size={14}
                                  className={
                                    buggy.battery < 20
                                      ? "text-orange-500"
                                      : "text-slate-400"
                                  }
                                />
                                <span
                                  className={`text-sm font-semibold ${
                                    buggy.battery < 20
                                      ? "text-orange-600"
                                      : "text-slate-700"
                                  }`}
                                >
                                  {buggy.battery}%
                                </span>
                              </div>
                            </div>

                            {/* Location */}
                            <div className="col-span-3 flex items-center">
                              <span className="text-sm font-medium text-slate-800 truncate">
                                {buggy.location}
                              </span>
                            </div>

                            {/* Driver */}
                            <div className="col-span-2 flex items-center">
                              <span
                                className={`text-sm font-medium ${
                                  buggy.driver
                                    ? "text-slate-800"
                                    : "text-slate-400"
                                }`}
                              >
                                {buggy.driver || "—"}
                              </span>
                            </div>

                            {/* Zone */}
                            <div className="col-span-1 flex items-center">
                              <span className="text-sm font-medium text-slate-600">
                                {buggy.zone}
                              </span>
                            </div>

                            {/* Last Updated */}
                            <div className="col-span-2 flex items-center">
                              <span className="text-xs text-slate-400">
                                {buggy.lastUpdated}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {filteredBuggies.length === 0 && (
                <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                  <Search size={48} className="mb-4 opacity-50" />
                  <p className="text-lg font-semibold">No buggies found</p>
                  <p className="text-sm">
                    Try adjusting your filters or search query.
                  </p>
                </div>
              )}
            </>
          )}

          {/* Tasks Assigned Table */}
          {tasksAssigned.length > 0 && (
            <div className="mt-8">
              <h3
                className="text-lg font-manrope font-bold mb-4"
                style={{ color: "#0f3460" }}
              >
                Tasks Assigned
              </h3>
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead
                    style={{ backgroundColor: "#16213e", color: "#ffffff" }}
                  >
                    <tr>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wider">
                        From → To
                      </th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wider">
                        Pickup Time
                      </th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wider">
                        Buggies
                      </th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wider">
                        Drivers
                      </th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-sm font-semibold uppercase tracking-wider">
                        Created
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasksAssigned.map((task) => (
                      <tr
                        key={task.id}
                        className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-slate-800">
                              {task.from}
                            </span>
                            <ArrowRight size={14} className="text-slate-400" />
                            <span className="text-sm font-medium text-slate-800">
                              {task.to}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Clock size={14} className="text-slate-400" />
                            <span className="text-sm text-slate-700">
                              {task.pickupTime}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {task.selectedBuggies.map((buggyId) => (
                              <span
                                key={buggyId}
                                className="px-2 py-1 rounded-md text-xs font-semibold"
                                style={{
                                  backgroundColor: "#0f3460",
                                  color: "#ffffff",
                                }}
                              >
                                {buggyId}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {task.assignedDrivers.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {task.assignedDrivers.map((driver) => (
                                <span
                                  key={driver}
                                  className="px-2 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700"
                                >
                                  {driver}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 italic">
                              No driver assigned
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="px-2 py-1 rounded-md text-xs font-semibold"
                            style={{
                              backgroundColor: "#ffdd6320",
                              color: "#ffdd63",
                            }}
                          >
                            {task.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-slate-500">
                            {task.createdAt}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. RIGHT SIDE PANEL (SLIDE-IN) */}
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
                {selectedIds.length > 1 ? "Bulk Actions" : selectedBuggy?.id}
              </h2>
              <p
                className="text-xs font-semibold uppercase tracking-wider mt-1"
                style={{ color: "rgba(223,230,242,0.6)" }}
              >
                {selectedIds.length > 1
                  ? `${selectedIds.length} Selected`
                  : "Buggy Details"}
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedIds([]);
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
          <div className="flex-1 overflow-y-auto p-6">
            {/* A. SINGLE SELECTED STATE */}
            {selectedIds.length === 1 && selectedBuggy && (
              <div className="space-y-8">
                {/* Status Card */}
                <div
                  className="rounded-2xl p-5 border"
                  style={{
                    backgroundColor: "#1a1a2e",
                    borderColor: "rgba(255,255,255,0.1)",
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className="text-sm font-semibold"
                      style={{ color: "#ffffff" }}
                    >
                      Current Status
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border`}
                      style={{
                        color: getStatusColor(selectedBuggy.status),
                        borderColor: getStatusColor(selectedBuggy.status),
                        backgroundColor: `${getStatusColor(
                          selectedBuggy.status
                        )}20`,
                      }}
                    >
                      {selectedBuggy.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div
                        className="text-xs mb-1 flex items-center gap-1"
                        style={{ color: "rgba(223,230,242,0.6)" }}
                      >
                        <Battery size={12} /> Battery
                      </div>
                      <div
                        className="text-xl font-bold"
                        style={{ color: "#ffffff" }}
                      >
                        {selectedBuggy.battery}%
                      </div>
                    </div>
                    <div>
                      <div
                        className="text-xs mb-1 flex items-center gap-1"
                        style={{ color: "rgba(223,230,242,0.6)" }}
                      >
                        <Zap size={12} /> Est. Range
                      </div>
                      <div
                        className="text-xl font-bold"
                        style={{ color: "#ffffff" }}
                      >
                        12 km
                      </div>
                    </div>
                  </div>
                </div>

                {/* Driver Info */}
                <div>
                  <h3
                    className="text-sm font-bold uppercase tracking-wider mb-3"
                    style={{ color: "#ffffff" }}
                  >
                    Assigned Driver
                  </h3>
                  <div
                    className="flex items-center gap-3 p-3 border rounded-xl transition-colors cursor-pointer"
                    style={{
                      backgroundColor: "#1a1a2e",
                      borderColor: "rgba(255,255,255,0.1)",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#1f2a44")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#1a1a2e")
                    }
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: "#0f3460" }}
                    >
                      <User size={20} style={{ color: "#ffffff" }} />
                    </div>
                    <div className="flex-1">
                      <p
                        className="text-sm font-bold"
                        style={{ color: "#ffffff" }}
                      >
                        {selectedBuggy.driver || "No Driver"}
                      </p>
                      <p
                        className="text-xs"
                        style={{ color: "rgba(223,230,242,0.6)" }}
                      >
                        {selectedBuggy.driver ? "On Duty" : "Assign a driver"}
                      </p>
                    </div>
                    <ChevronRight
                      size={16}
                      style={{ color: "rgba(223,230,242,0.6)" }}
                    />
                  </div>
                </div>

                {/* Quick Actions Grid */}
                <div>
                  <h3
                    className="text-sm font-bold uppercase tracking-wider mb-3"
                    style={{ color: "#ffffff" }}
                  >
                    Actions
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      className="flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2"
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
                      <MoveRight size={20} style={{ color: "#ffffff" }} />
                      <span className="text-xs font-bold">Reassign Zone</span>
                    </button>
                    <button
                      className="flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2"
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
                      <Zap size={20} style={{ color: "#ffffff" }} />
                      <span className="text-xs font-bold">Send to Charge</span>
                    </button>
                    <button
                      className="flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2"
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
                      <Wrench size={20} style={{ color: "#ffffff" }} />
                      <span className="text-xs font-bold">Maintenance</span>
                    </button>
                    <button
                      className="flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2"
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
                      <History size={20} style={{ color: "#ffffff" }} />
                      <span className="text-xs font-bold">View History</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* B. BULK ACTIONS STATE */}
            {selectedIds.length > 1 && (
              <div className="space-y-6">
                <div
                  className="p-4 rounded-xl text-sm font-medium flex items-center gap-3"
                  style={{
                    backgroundColor: "#1a1a2e",
                    borderColor: "rgba(61, 181, 255, 0.3)",
                    border: "1px solid rgba(61, 181, 255, 0.3)",
                    color: "#61b5ff",
                  }}
                >
                  <CheckCircle2 size={18} />
                  You have selected {selectedIds.length} buggies.
                </div>

                <div className="space-y-2">
                  <button
                    className="w-full flex items-center justify-between p-4 border rounded-xl transition-all group"
                    style={{
                      backgroundColor: "#1a1a2e",
                      borderColor: "rgba(255,255,255,0.1)",
                      color: "#ffffff",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#0f3460")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#1a1a2e")
                    }
                  >
                    <span className="flex items-center gap-3 font-semibold">
                      <MoveRight size={18} /> Move to Zone...
                    </span>
                    <ChevronRight
                      size={16}
                      style={{ color: "rgba(223,230,242,0.6)" }}
                    />
                  </button>
                  <button
                    className="w-full flex items-center justify-between p-4 border rounded-xl transition-all group"
                    style={{
                      backgroundColor: "#1a1a2e",
                      borderColor: "rgba(255,255,255,0.1)",
                      color: "#ffffff",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#0f3460")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#1a1a2e")
                    }
                  >
                    <span className="flex items-center gap-3 font-semibold">
                      <User size={18} /> Assign Driver...
                    </span>
                    <ChevronRight
                      size={16}
                      style={{ color: "rgba(223,230,242,0.6)" }}
                    />
                  </button>
                  <button
                    className="w-full flex items-center justify-between p-4 border rounded-xl transition-all group"
                    style={{
                      backgroundColor: "#1a1a2e",
                      borderColor: "rgba(255,255,255,0.1)",
                      color: "#ffffff",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#0f3460")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#1a1a2e")
                    }
                  >
                    <span className="flex items-center gap-3 font-semibold">
                      <Zap size={18} /> Send All to Charging
                    </span>
                    <ChevronRight
                      size={16}
                      style={{ color: "rgba(223,230,242,0.6)" }}
                    />
                  </button>
                  <button
                    className="w-full flex items-center justify-between p-4 border rounded-xl transition-all group"
                    style={{
                      backgroundColor: "#1a1a2e",
                      borderColor: "rgba(255,255,255,0.1)",
                      color: "#ffffff",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#0f3460")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#1a1a2e")
                    }
                  >
                    <span className="flex items-center gap-3 font-semibold">
                      <AlertTriangle size={18} /> Clear Alerts
                    </span>
                    <ChevronRight
                      size={16}
                      style={{ color: "rgba(223,230,242,0.6)" }}
                    />
                  </button>
                  <button
                    onClick={() => setIsAssignTaskOpen(true)}
                    className="w-full flex items-center justify-between p-4 border rounded-xl transition-all group"
                    style={{
                      backgroundColor: "#1a1a2e",
                      borderColor: "rgba(255,255,255,0.1)",
                      color: "#ffffff",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#0f3460")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#1a1a2e")
                    }
                  >
                    <span className="flex items-center gap-3 font-semibold">
                      <Plus size={18} /> Assign Task...
                    </span>
                    <ChevronRight
                      size={16}
                      style={{ color: "rgba(223,230,242,0.6)" }}
                    />
                  </button>
                </div>

                <div
                  className="pt-6 border-t"
                  style={{ borderColor: "rgba(255,255,255,0.1)" }}
                >
                  <button
                    className="w-full py-3 font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                    style={{ backgroundColor: "#0f3460", color: "#ffffff" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#0d2f57")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#0f3460")
                    }
                  >
                    <Trash2 size={18} /> Decommission Fleet
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Assign Task Drawer */}
      {isAssignTaskOpen && (
        <div
          className={`
            absolute top-0 right-0 h-full w-[400px] 
            shadow-2xl 
            transform transition-transform duration-300 ease-in-out z-30
            translate-x-0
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
                  Assign Task
                </h2>
                <p
                  className="text-xs font-semibold uppercase tracking-wider mt-1"
                  style={{ color: "rgba(223,230,242,0.6)" }}
                >
                  {selectedIds.length} Buggies Selected
                </p>
              </div>
              <button
                onClick={() => {
                  setIsAssignTaskOpen(false);
                  setAssignTaskForm({
                    from: "",
                    to: "",
                    pickupTime: "",
                    notes: "",
                  });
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

            {/* Form Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* From */}
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "rgba(223,230,242,0.6)" }}
                >
                  From
                </label>
                <div className="relative" ref={fromDropdownRef}>
                  <button
                    onClick={() => setFromDropdownOpen(!fromDropdownOpen)}
                    className="w-full p-3 rounded-xl border text-left flex items-center justify-between"
                    style={{
                      backgroundColor: "#1a1a2e",
                      borderColor: "rgba(255,255,255,0.1)",
                      color: assignTaskForm.from
                        ? "#ffffff"
                        : "rgba(223,230,242,0.6)",
                    }}
                  >
                    <span>{assignTaskForm.from || "Select Location"}</span>
                    <ChevronDown size={16} />
                  </button>
                  {fromDropdownOpen && (
                    <div
                      className="absolute z-10 w-full mt-2 rounded-xl border overflow-hidden shadow-lg"
                      style={{
                        backgroundColor: "#1a1a2e",
                        borderColor: "rgba(255,255,255,0.1)",
                        maxHeight: "200px",
                        overflowY: "auto",
                      }}
                    >
                      {allLocations.map((location) => (
                        <button
                          key={location.value}
                          onClick={() => {
                            setAssignTaskForm({
                              ...assignTaskForm,
                              from: location.label,
                            });
                            setFromDropdownOpen(false);
                          }}
                          className="w-full p-3 text-left hover:bg-[#0f3460] transition-colors"
                          style={{ color: "#ffffff" }}
                        >
                          {location.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* To */}
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "rgba(223,230,242,0.6)" }}
                >
                  To
                </label>
                <div className="relative" ref={toDropdownRef}>
                  <button
                    onClick={() => setToDropdownOpen(!toDropdownOpen)}
                    className="w-full p-3 rounded-xl border text-left flex items-center justify-between"
                    style={{
                      backgroundColor: "#1a1a2e",
                      borderColor: "rgba(255,255,255,0.1)",
                      color: assignTaskForm.to
                        ? "#ffffff"
                        : "rgba(223,230,242,0.6)",
                    }}
                  >
                    <span>{assignTaskForm.to || "Select Location"}</span>
                    <ChevronDown size={16} />
                  </button>
                  {toDropdownOpen && (
                    <div
                      className="absolute z-10 w-full mt-2 rounded-xl border overflow-hidden shadow-lg"
                      style={{
                        backgroundColor: "#1a1a2e",
                        borderColor: "rgba(255,255,255,0.1)",
                        maxHeight: "200px",
                        overflowY: "auto",
                      }}
                    >
                      {allLocations.map((location) => (
                        <button
                          key={location.value}
                          onClick={() => {
                            setAssignTaskForm({
                              ...assignTaskForm,
                              to: location.label,
                            });
                            setToDropdownOpen(false);
                          }}
                          className="w-full p-3 text-left hover:bg-[#0f3460] transition-colors"
                          style={{ color: "#ffffff" }}
                        >
                          {location.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Pickup Time */}
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "rgba(223,230,242,0.6)" }}
                >
                  Pickup Time
                </label>
                <input
                  type="time"
                  value={assignTaskForm.pickupTime}
                  onChange={(e) =>
                    setAssignTaskForm({
                      ...assignTaskForm,
                      pickupTime: e.target.value,
                    })
                  }
                  className="w-full p-3 rounded-xl border"
                  style={{
                    backgroundColor: "#1a1a2e",
                    borderColor: "rgba(255,255,255,0.1)",
                    color: "#ffffff",
                  }}
                />
              </div>

              {/* Notes */}
              <div>
                <label
                  className="block text-sm font-semibold mb-2"
                  style={{ color: "rgba(223,230,242,0.6)" }}
                >
                  Notes (Optional)
                </label>
                <textarea
                  value={assignTaskForm.notes}
                  onChange={(e) =>
                    setAssignTaskForm({
                      ...assignTaskForm,
                      notes: e.target.value,
                    })
                  }
                  rows={4}
                  className="w-full p-3 rounded-xl border resize-none"
                  style={{
                    backgroundColor: "#1a1a2e",
                    borderColor: "rgba(255,255,255,0.1)",
                    color: "#ffffff",
                  }}
                  placeholder="Add any additional notes..."
                />
              </div>

              {/* Create Request Button */}
              <button
                onClick={() => {
                  if (
                    !assignTaskForm.from ||
                    !assignTaskForm.to ||
                    !assignTaskForm.pickupTime
                  ) {
                    return;
                  }

                  // Create new task
                  const newTask = {
                    id: `TASK-${Date.now()}`,
                    from: assignTaskForm.from,
                    to: assignTaskForm.to,
                    pickupTime: assignTaskForm.pickupTime,
                    selectedBuggies: selectedIds,
                    assignedDrivers: [],
                    status: "Pending" as const,
                    notes: assignTaskForm.notes,
                    createdAt: new Date().toLocaleString(),
                  };

                  setTasksAssigned([...tasksAssigned, newTask]);

                  // Clear form
                  setAssignTaskForm({
                    from: "",
                    to: "",
                    pickupTime: "",
                    notes: "",
                  });

                  // Show toast
                  setToast({
                    message: "Tasks Assigned – your request has been sent.",
                    visible: true,
                  });
                  setTimeout(() => {
                    setToast({ message: "", visible: false });
                  }, 3000);

                  // Close drawer
                  setIsAssignTaskOpen(false);
                }}
                disabled={
                  !assignTaskForm.from ||
                  !assignTaskForm.to ||
                  !assignTaskForm.pickupTime
                }
                className="w-full py-3 font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                style={{
                  backgroundColor:
                    assignTaskForm.from &&
                    assignTaskForm.to &&
                    assignTaskForm.pickupTime
                      ? "#0f3460"
                      : "#1a1a2e",
                  color: "#ffffff",
                  cursor:
                    assignTaskForm.from &&
                    assignTaskForm.to &&
                    assignTaskForm.pickupTime
                      ? "pointer"
                      : "not-allowed",
                  opacity:
                    assignTaskForm.from &&
                    assignTaskForm.to &&
                    assignTaskForm.pickupTime
                      ? 1
                      : 0.5,
                }}
                onMouseEnter={(e) => {
                  if (
                    assignTaskForm.from &&
                    assignTaskForm.to &&
                    assignTaskForm.pickupTime
                  ) {
                    e.currentTarget.style.backgroundColor = "#0d2f57";
                  }
                }}
                onMouseLeave={(e) => {
                  if (
                    assignTaskForm.from &&
                    assignTaskForm.to &&
                    assignTaskForm.pickupTime
                  ) {
                    e.currentTarget.style.backgroundColor = "#0f3460";
                  }
                }}
              >
                <CheckCircle size={18} />
                Create Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast.visible && (
        <div
          className="fixed bottom-6 right-6 p-4 rounded-xl shadow-lg z-50 flex items-center gap-3 animate-in slide-in-from-bottom-4"
          style={{
            backgroundColor: "#1a1a2e",
            border: "1px solid rgba(101, 214, 134, 0.3)",
            color: "#65d686",
          }}
        >
          <CheckCircle size={20} />
          <span className="font-semibold">{toast.message}</span>
        </div>
      )}
    </div>
  );
};
