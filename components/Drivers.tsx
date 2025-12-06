import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  Filter,
  User,
  CheckSquare,
  Square,
  X,
  ChevronRight,
  MapPin,
  Car,
  Clock,
  TrendingUp,
  AlertTriangle,
  Phone,
  Briefcase,
  MoveRight,
  History,
  Trash2,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";
import { ZoneId, DriverStatus, Driver } from "../types";
import { useRole } from "../contexts/RoleContext";
import { filterDriversByZone } from "../utils/zoneFilters";

// --- MOCK DATA ---

const MOCK_DRIVERS: Driver[] = [
  // Zone A
  {
    id: "D001",
    name: "John Davis",
    employeeId: "EMP-001",
    avatar: "https://i.pravatar.cc/150?img=1",
    status: DriverStatus.Available,
    assignedBuggy: "A2",
    assignedZone: ZoneId.A,
    tripsToday: 12,
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0101",
    yearsExperience: 5,
    currentPickupPoint: "Grand Lobby",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.2 min",
    historicalTrips: [],
  },
  {
    id: "D002",
    name: "Sarah Martinez",
    employeeId: "EMP-002",
    avatar: "https://i.pravatar.cc/150?img=2",
    status: DriverStatus.OnRide,
    assignedBuggy: "A1",
    assignedZone: ZoneId.A,
    tripsToday: 15,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0102",
    yearsExperience: 3,
    currentPickupPoint: "Arrival Porch",
    activeRequest: "R-1234",
    hasAlerts: false,
    avgTripTime: "3.8 min",
    historicalTrips: [],
  },
  {
    id: "D003",
    name: "Mike Thompson",
    employeeId: "EMP-003",
    avatar: "https://i.pravatar.cc/150?img=3",
    status: DriverStatus.Break,
    assignedBuggy: null,
    assignedZone: ZoneId.A,
    tripsToday: 8,
    lastUpdated: "5 mins ago",
    contactNumber: "+1-555-0103",
    yearsExperience: 7,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: true,
    avgTripTime: "4.5 min",
    historicalTrips: [],
  },
  {
    id: "D004",
    name: "Emily Wilson",
    employeeId: "EMP-004",
    avatar: "https://i.pravatar.cc/150?img=4",
    status: DriverStatus.Available,
    assignedBuggy: "A4",
    assignedZone: ZoneId.A,
    tripsToday: 10,
    lastUpdated: "2 mins ago",
    contactNumber: "+1-555-0104",
    yearsExperience: 2,
    currentPickupPoint: "Concierge",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "5.1 min",
    historicalTrips: [],
  },
  {
    id: "D005",
    name: "David Brown",
    employeeId: "EMP-005",
    avatar: "https://i.pravatar.cc/150?img=5",
    status: DriverStatus.Idle,
    assignedBuggy: "A3",
    assignedZone: ZoneId.A,
    tripsToday: 6,
    lastUpdated: "10 mins ago",
    contactNumber: "+1-555-0105",
    yearsExperience: 4,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.0 min",
    historicalTrips: [],
  },
  {
    id: "D006",
    name: "Lisa Anderson",
    employeeId: "EMP-006",
    avatar: "https://i.pravatar.cc/150?img=6",
    status: DriverStatus.OnRide,
    assignedBuggy: "A5",
    assignedZone: ZoneId.A,
    tripsToday: 18,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0106",
    yearsExperience: 6,
    currentPickupPoint: "Lobby Drop-off",
    activeRequest: "R-1235",
    hasAlerts: false,
    avgTripTime: "3.5 min",
    historicalTrips: [],
  },
  {
    id: "D007",
    name: "Chris Parker",
    employeeId: "EMP-007",
    avatar: "https://i.pravatar.cc/150?img=7",
    status: DriverStatus.Available,
    assignedBuggy: null,
    assignedZone: ZoneId.A,
    tripsToday: 9,
    lastUpdated: "3 mins ago",
    contactNumber: "+1-555-0107",
    yearsExperience: 1,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: true,
    avgTripTime: "5.3 min",
    historicalTrips: [],
  },
  {
    id: "D008",
    name: "Tom Harris",
    employeeId: "EMP-008",
    avatar: "https://i.pravatar.cc/150?img=8",
    status: DriverStatus.OffShift,
    assignedBuggy: null,
    assignedZone: ZoneId.A,
    tripsToday: 0,
    lastUpdated: "2 hours ago",
    contactNumber: "+1-555-0108",
    yearsExperience: 8,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.2 min",
    historicalTrips: [],
  },
  {
    id: "D009",
    name: "Alex Rodriguez",
    employeeId: "EMP-009",
    avatar: "https://i.pravatar.cc/150?img=9",
    status: DriverStatus.Available,
    assignedBuggy: "A6",
    assignedZone: ZoneId.A,
    tripsToday: 11,
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0109",
    yearsExperience: 3,
    currentPickupPoint: "Grand Lobby",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.8 min",
    historicalTrips: [],
  },
  {
    id: "D010",
    name: "Jessica Lee",
    employeeId: "EMP-010",
    avatar: "https://i.pravatar.cc/150?img=10",
    status: DriverStatus.OnRide,
    assignedBuggy: "A7",
    assignedZone: ZoneId.A,
    tripsToday: 14,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0110",
    yearsExperience: 5,
    currentPickupPoint: "Arrival Porch",
    activeRequest: "R-1236",
    hasAlerts: false,
    avgTripTime: "3.9 min",
    historicalTrips: [],
  },
  {
    id: "D011",
    name: "Robert Taylor",
    employeeId: "EMP-011",
    avatar: "https://i.pravatar.cc/150?img=11",
    status: DriverStatus.Break,
    assignedBuggy: null,
    assignedZone: ZoneId.A,
    tripsToday: 7,
    lastUpdated: "8 mins ago",
    contactNumber: "+1-555-0111",
    yearsExperience: 4,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.3 min",
    historicalTrips: [],
  },
  {
    id: "D012",
    name: "Maria Garcia",
    employeeId: "EMP-012",
    avatar: "https://i.pravatar.cc/150?img=12",
    status: DriverStatus.Idle,
    assignedBuggy: "A8",
    assignedZone: ZoneId.A,
    tripsToday: 5,
    lastUpdated: "15 mins ago",
    contactNumber: "+1-555-0112",
    yearsExperience: 6,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.1 min",
    historicalTrips: [],
  },

  // Zone B
  {
    id: "D013",
    name: "James White",
    employeeId: "EMP-013",
    avatar: "https://i.pravatar.cc/150?img=13",
    status: DriverStatus.Available,
    assignedBuggy: "B1",
    assignedZone: ZoneId.B,
    tripsToday: 13,
    lastUpdated: "2 mins ago",
    contactNumber: "+1-555-0113",
    yearsExperience: 5,
    currentPickupPoint: "Villa 102",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.0 min",
    historicalTrips: [],
  },
  {
    id: "D014",
    name: "Patricia Moore",
    employeeId: "EMP-014",
    avatar: "https://i.pravatar.cc/150?img=14",
    status: DriverStatus.OnRide,
    assignedBuggy: "B2",
    assignedZone: ZoneId.B,
    tripsToday: 16,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0114",
    yearsExperience: 7,
    currentPickupPoint: "Villa 105",
    activeRequest: "R-1237",
    hasAlerts: false,
    avgTripTime: "3.7 min",
    historicalTrips: [],
  },
  {
    id: "D015",
    name: "Michael Jackson",
    employeeId: "EMP-015",
    avatar: "https://i.pravatar.cc/150?img=15",
    status: DriverStatus.Available,
    assignedBuggy: null,
    assignedZone: ZoneId.B,
    tripsToday: 9,
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0115",
    yearsExperience: 2,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: true,
    avgTripTime: "5.0 min",
    historicalTrips: [],
  },
  {
    id: "D016",
    name: "Linda Martin",
    employeeId: "EMP-016",
    avatar: "https://i.pravatar.cc/150?img=16",
    status: DriverStatus.Idle,
    assignedBuggy: "B3",
    assignedZone: ZoneId.B,
    tripsToday: 4,
    lastUpdated: "20 mins ago",
    contactNumber: "+1-555-0116",
    yearsExperience: 3,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.4 min",
    historicalTrips: [],
  },
  {
    id: "D017",
    name: "William Thompson",
    employeeId: "EMP-017",
    avatar: "https://i.pravatar.cc/150?img=17",
    status: DriverStatus.Break,
    assignedBuggy: null,
    assignedZone: ZoneId.B,
    tripsToday: 8,
    lastUpdated: "12 mins ago",
    contactNumber: "+1-555-0117",
    yearsExperience: 5,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.2 min",
    historicalTrips: [],
  },
  {
    id: "D018",
    name: "Barbara Garcia",
    employeeId: "EMP-018",
    avatar: "https://i.pravatar.cc/150?img=18",
    status: DriverStatus.Available,
    assignedBuggy: "B4",
    assignedZone: ZoneId.B,
    tripsToday: 11,
    lastUpdated: "3 mins ago",
    contactNumber: "+1-555-0118",
    yearsExperience: 4,
    currentPickupPoint: "Villa 110",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.6 min",
    historicalTrips: [],
  },
  {
    id: "D019",
    name: "Richard Martinez",
    employeeId: "EMP-019",
    avatar: "https://i.pravatar.cc/150?img=19",
    status: DriverStatus.OnRide,
    assignedBuggy: "B5",
    assignedZone: ZoneId.B,
    tripsToday: 17,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0119",
    yearsExperience: 6,
    currentPickupPoint: "Villa 115",
    activeRequest: "R-1238",
    hasAlerts: false,
    avgTripTime: "3.6 min",
    historicalTrips: [],
  },
  {
    id: "D020",
    name: "Elizabeth Robinson",
    employeeId: "EMP-020",
    avatar: "https://i.pravatar.cc/150?img=20",
    status: DriverStatus.Available,
    assignedBuggy: null,
    assignedZone: ZoneId.B,
    tripsToday: 10,
    lastUpdated: "2 mins ago",
    contactNumber: "+1-555-0120",
    yearsExperience: 3,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.5 min",
    historicalTrips: [],
  },

  // Zone C
  {
    id: "D021",
    name: "Joseph Clark",
    employeeId: "EMP-021",
    avatar: "https://i.pravatar.cc/150?img=21",
    status: DriverStatus.Available,
    assignedBuggy: "C1",
    assignedZone: ZoneId.C,
    tripsToday: 12,
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0121",
    yearsExperience: 4,
    currentPickupPoint: "Lagoon View",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.3 min",
    historicalTrips: [],
  },
  {
    id: "D022",
    name: "Jennifer Rodriguez",
    employeeId: "EMP-022",
    avatar: "https://i.pravatar.cc/150?img=22",
    status: DriverStatus.OnRide,
    assignedBuggy: "C2",
    assignedZone: ZoneId.C,
    tripsToday: 15,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0122",
    yearsExperience: 5,
    currentPickupPoint: "Villa 201",
    activeRequest: "R-1239",
    hasAlerts: false,
    avgTripTime: "3.8 min",
    historicalTrips: [],
  },
  {
    id: "D023",
    name: "Thomas Lewis",
    employeeId: "EMP-023",
    avatar: "https://i.pravatar.cc/150?img=23",
    status: DriverStatus.Idle,
    assignedBuggy: "C3",
    assignedZone: ZoneId.C,
    tripsToday: 6,
    lastUpdated: "18 mins ago",
    contactNumber: "+1-555-0123",
    yearsExperience: 2,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: true,
    avgTripTime: "5.2 min",
    historicalTrips: [],
  },
  {
    id: "D024",
    name: "Susan Lee",
    employeeId: "EMP-024",
    avatar: "https://i.pravatar.cc/150?img=24",
    status: DriverStatus.Available,
    assignedBuggy: null,
    assignedZone: ZoneId.C,
    tripsToday: 9,
    lastUpdated: "4 mins ago",
    contactNumber: "+1-555-0124",
    yearsExperience: 7,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.1 min",
    historicalTrips: [],
  },
  {
    id: "D025",
    name: "Christopher Walker",
    employeeId: "EMP-025",
    avatar: "https://i.pravatar.cc/150?img=25",
    status: DriverStatus.Break,
    assignedBuggy: null,
    assignedZone: ZoneId.C,
    tripsToday: 7,
    lastUpdated: "9 mins ago",
    contactNumber: "+1-555-0125",
    yearsExperience: 3,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.7 min",
    historicalTrips: [],
  },
  {
    id: "D026",
    name: "Karen Hall",
    employeeId: "EMP-026",
    avatar: "https://i.pravatar.cc/150?img=26",
    status: DriverStatus.Available,
    assignedBuggy: "C4",
    assignedZone: ZoneId.C,
    tripsToday: 11,
    lastUpdated: "2 mins ago",
    contactNumber: "+1-555-0126",
    yearsExperience: 4,
    currentPickupPoint: "Villa 205",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.4 min",
    historicalTrips: [],
  },

  // Zone D
  {
    id: "D027",
    name: "Daniel Allen",
    employeeId: "EMP-027",
    avatar: "https://i.pravatar.cc/150?img=27",
    status: DriverStatus.Available,
    assignedBuggy: "D1",
    assignedZone: ZoneId.D,
    tripsToday: 14,
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0127",
    yearsExperience: 6,
    currentPickupPoint: "Pool Bar",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "3.9 min",
    historicalTrips: [],
  },
  {
    id: "D028",
    name: "Nancy Young",
    employeeId: "EMP-028",
    avatar: "https://i.pravatar.cc/150?img=28",
    status: DriverStatus.OnRide,
    assignedBuggy: "D2",
    assignedZone: ZoneId.D,
    tripsToday: 19,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0128",
    yearsExperience: 5,
    currentPickupPoint: "Dining Hall",
    activeRequest: "R-1240",
    hasAlerts: false,
    avgTripTime: "3.4 min",
    historicalTrips: [],
  },
  {
    id: "D029",
    name: "Matthew King",
    employeeId: "EMP-029",
    avatar: "https://i.pravatar.cc/150?img=29",
    status: DriverStatus.Available,
    assignedBuggy: "D3",
    assignedZone: ZoneId.D,
    tripsToday: 13,
    lastUpdated: "2 mins ago",
    contactNumber: "+1-555-0129",
    yearsExperience: 3,
    currentPickupPoint: "Pool Bar",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.2 min",
    historicalTrips: [],
  },
  {
    id: "D030",
    name: "Betty Wright",
    employeeId: "EMP-030",
    avatar: "https://i.pravatar.cc/150?img=30",
    status: DriverStatus.Idle,
    assignedBuggy: null,
    assignedZone: ZoneId.D,
    tripsToday: 5,
    lastUpdated: "22 mins ago",
    contactNumber: "+1-555-0130",
    yearsExperience: 4,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: true,
    avgTripTime: "4.8 min",
    historicalTrips: [],
  },
  {
    id: "D031",
    name: "Anthony Lopez",
    employeeId: "EMP-031",
    avatar: "https://i.pravatar.cc/150?img=31",
    status: DriverStatus.Break,
    assignedBuggy: null,
    assignedZone: ZoneId.D,
    tripsToday: 8,
    lastUpdated: "11 mins ago",
    contactNumber: "+1-555-0131",
    yearsExperience: 2,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "5.1 min",
    historicalTrips: [],
  },
  {
    id: "D032",
    name: "Helen Hill",
    employeeId: "EMP-032",
    avatar: "https://i.pravatar.cc/150?img=32",
    status: DriverStatus.Available,
    assignedBuggy: "D4",
    assignedZone: ZoneId.D,
    tripsToday: 12,
    lastUpdated: "3 mins ago",
    contactNumber: "+1-555-0132",
    yearsExperience: 5,
    currentPickupPoint: "Dining Hall",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.0 min",
    historicalTrips: [],
  },
  {
    id: "D033",
    name: "Mark Scott",
    employeeId: "EMP-033",
    avatar: "https://i.pravatar.cc/150?img=33",
    status: DriverStatus.OnRide,
    assignedBuggy: "D5",
    assignedZone: ZoneId.D,
    tripsToday: 16,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0133",
    yearsExperience: 7,
    currentPickupPoint: "Pool Bar",
    activeRequest: "R-1241",
    hasAlerts: false,
    avgTripTime: "3.5 min",
    historicalTrips: [],
  },
  {
    id: "D034",
    name: "Sandra Green",
    employeeId: "EMP-034",
    avatar: "https://i.pravatar.cc/150?img=34",
    status: DriverStatus.Available,
    assignedBuggy: null,
    assignedZone: ZoneId.D,
    tripsToday: 10,
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0134",
    yearsExperience: 3,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.6 min",
    historicalTrips: [],
  },

  // Zone E
  {
    id: "D035",
    name: "Donald Adams",
    employeeId: "EMP-035",
    avatar: "https://i.pravatar.cc/150?img=35",
    status: DriverStatus.Available,
    assignedBuggy: "E1",
    assignedZone: ZoneId.E,
    tripsToday: 11,
    lastUpdated: "2 mins ago",
    contactNumber: "+1-555-0135",
    yearsExperience: 4,
    currentPickupPoint: "Beach Shack",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.3 min",
    historicalTrips: [],
  },
  {
    id: "D036",
    name: "Donna Baker",
    employeeId: "EMP-036",
    avatar: "https://i.pravatar.cc/150?img=36",
    status: DriverStatus.OnRide,
    assignedBuggy: "E2",
    assignedZone: ZoneId.E,
    tripsToday: 14,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0136",
    yearsExperience: 6,
    currentPickupPoint: "Sunset Deck",
    activeRequest: "R-1242",
    hasAlerts: false,
    avgTripTime: "3.7 min",
    historicalTrips: [],
  },
  {
    id: "D037",
    name: "Paul Nelson",
    employeeId: "EMP-037",
    avatar: "https://i.pravatar.cc/150?img=37",
    status: DriverStatus.Idle,
    assignedBuggy: null,
    assignedZone: ZoneId.E,
    tripsToday: 4,
    lastUpdated: "25 mins ago",
    contactNumber: "+1-555-0137",
    yearsExperience: 2,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "5.0 min",
    historicalTrips: [],
  },
  {
    id: "D038",
    name: "Carol Carter",
    employeeId: "EMP-038",
    avatar: "https://i.pravatar.cc/150?img=38",
    status: DriverStatus.Break,
    assignedBuggy: null,
    assignedZone: ZoneId.E,
    tripsToday: 7,
    lastUpdated: "14 mins ago",
    contactNumber: "+1-555-0138",
    yearsExperience: 5,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.2 min",
    historicalTrips: [],
  },
  {
    id: "D039",
    name: "Steven Mitchell",
    employeeId: "EMP-039",
    avatar: "https://i.pravatar.cc/150?img=39",
    status: DriverStatus.Available,
    assignedBuggy: "E3",
    assignedZone: ZoneId.E,
    tripsToday: 9,
    lastUpdated: "3 mins ago",
    contactNumber: "+1-555-0139",
    yearsExperience: 3,
    currentPickupPoint: "Beach Shack",
    activeRequest: null,
    hasAlerts: true,
    avgTripTime: "4.9 min",
    historicalTrips: [],
  },
  {
    id: "D040",
    name: "Michelle Perez",
    employeeId: "EMP-040",
    avatar: "https://i.pravatar.cc/150?img=40",
    status: DriverStatus.Available,
    assignedBuggy: null,
    assignedZone: ZoneId.E,
    tripsToday: 8,
    lastUpdated: "4 mins ago",
    contactNumber: "+1-555-0140",
    yearsExperience: 4,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.5 min",
    historicalTrips: [],
  },

  // Zone F
  {
    id: "D041",
    name: "Andrew Roberts",
    employeeId: "EMP-041",
    avatar: "https://i.pravatar.cc/150?img=41",
    status: DriverStatus.Available,
    assignedBuggy: "F1",
    assignedZone: ZoneId.F,
    tripsToday: 10,
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0141",
    yearsExperience: 5,
    currentPickupPoint: "Banquet Hall",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.1 min",
    historicalTrips: [],
  },
  {
    id: "D042",
    name: "Laura Turner",
    employeeId: "EMP-042",
    avatar: "https://i.pravatar.cc/150?img=42",
    status: DriverStatus.OnRide,
    assignedBuggy: "F2",
    assignedZone: ZoneId.F,
    tripsToday: 13,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0142",
    yearsExperience: 6,
    currentPickupPoint: "Events Center",
    activeRequest: "R-1243",
    hasAlerts: false,
    avgTripTime: "3.6 min",
    historicalTrips: [],
  },
  {
    id: "D043",
    name: "Joshua Phillips",
    employeeId: "EMP-043",
    avatar: "https://i.pravatar.cc/150?img=43",
    status: DriverStatus.Idle,
    assignedBuggy: null,
    assignedZone: ZoneId.F,
    tripsToday: 3,
    lastUpdated: "30 mins ago",
    contactNumber: "+1-555-0143",
    yearsExperience: 2,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "5.3 min",
    historicalTrips: [],
  },
  {
    id: "D044",
    name: "Kimberly Campbell",
    employeeId: "EMP-044",
    avatar: "https://i.pravatar.cc/150?img=44",
    status: DriverStatus.Available,
    assignedBuggy: "F3",
    assignedZone: ZoneId.F,
    tripsToday: 7,
    lastUpdated: "2 mins ago",
    contactNumber: "+1-555-0144",
    yearsExperience: 3,
    currentPickupPoint: "Banquet Hall",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.7 min",
    historicalTrips: [],
  },

  // Unassigned
  {
    id: "D045",
    name: "Kevin Parker",
    employeeId: "EMP-045",
    avatar: "https://i.pravatar.cc/150?img=45",
    status: DriverStatus.OffShift,
    assignedBuggy: null,
    assignedZone: null,
    tripsToday: 0,
    lastUpdated: "1 hour ago",
    contactNumber: "+1-555-0145",
    yearsExperience: 4,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "4.4 min",
    historicalTrips: [],
  },
  {
    id: "D046",
    name: "Deborah Evans",
    employeeId: "EMP-046",
    avatar: "https://i.pravatar.cc/150?img=46",
    status: DriverStatus.Available,
    assignedBuggy: null,
    assignedZone: null,
    tripsToday: 2,
    lastUpdated: "15 mins ago",
    contactNumber: "+1-555-0146",
    yearsExperience: 1,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: true,
    avgTripTime: "6.0 min",
    historicalTrips: [],
  },
];

const FILTERS = [
  "Available",
  "On Ride",
  "Idle",
  "Break",
  "Off Shift",
  "Buggy Assigned",
  "No Buggy",
  "Alerts Only",
];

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

export const Drivers: React.FC = () => {
  const { activeRole, supervisorAssignedZone } = useRole();
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [selectedZone, setSelectedZone] = useState<string>("All Zones");
  const [isZoneDropdownOpen, setIsZoneDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [collapsedZones, setCollapsedZones] = useState<Set<string>>(new Set());
  const zoneDropdownRef = useRef<HTMLDivElement>(null);

  // Apply zone filtering for supervisors
  const baseDrivers = useMemo(() => {
    if (activeRole === "zone_supervisor" && supervisorAssignedZone) {
      return filterDriversByZone(MOCK_DRIVERS, supervisorAssignedZone);
    }
    return MOCK_DRIVERS;
  }, [activeRole, supervisorAssignedZone]);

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

  // --- FILTERS LOGIC ---
  const toggleFilter = (filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((f) => f !== filter)
        : [...prev, filter]
    );
  };

  const filteredDrivers = useMemo(() => {
    return baseDrivers.filter((driver) => {
      // 1. Search Filter
      const matchesSearch =
        driver.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        driver.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (driver.assignedBuggy &&
          driver.assignedBuggy
            .toLowerCase()
            .includes(searchQuery.toLowerCase())) ||
        (driver.assignedZone &&
          `zone ${driver.assignedZone.toLowerCase()}`.includes(
            searchQuery.toLowerCase()
          ));

      if (!matchesSearch) return false;

      // 2. Chip Filters
      if (activeFilters.length === 0) return true;

      const statusMatch = activeFilters.some((f) => {
        if (f === "Available") return driver.status === DriverStatus.Available;
        if (f === "On Ride") return driver.status === DriverStatus.OnRide;
        if (f === "Idle") return driver.status === DriverStatus.Idle;
        if (f === "Break") return driver.status === DriverStatus.Break;
        if (f === "Off Shift") return driver.status === DriverStatus.OffShift;
        return false;
      });

      const assignmentMatch = activeFilters.some((f) => {
        if (f === "Buggy Assigned") return driver.assignedBuggy !== null;
        if (f === "No Buggy") return driver.assignedBuggy === null;
        return false;
      });

      // Zone filter from dropdown
      const zoneMatch =
        selectedZone === "All Zones"
          ? true
          : driver.assignedZone === selectedZone.split(" ")[1];

      const alertsMatch = activeFilters.includes("Alerts Only")
        ? driver.hasAlerts
        : true;

      const hasStatusFilters = activeFilters.some((f) =>
        ["Available", "On Ride", "Idle", "Break", "Off Shift"].includes(f)
      );
      const hasAssignmentFilters = activeFilters.some((f) =>
        ["Buggy Assigned", "No Buggy"].includes(f)
      );
      const hasAlertsFilter = activeFilters.includes("Alerts Only");

      let matches = true;
      if (hasStatusFilters) matches = matches && statusMatch;
      if (hasAssignmentFilters) matches = matches && assignmentMatch;
      if (selectedZone !== "All Zones") matches = matches && zoneMatch;
      if (hasAlertsFilter) matches = matches && alertsMatch;

      return matches;
    });
  }, [baseDrivers, activeFilters, searchQuery, selectedZone]);

  // Group by Zone
  const groupedDrivers = useMemo(() => {
    const groups: Record<string, Driver[]> = {};
    Object.values(ZoneId).forEach((z) => (groups[z] = []));
    groups["Unassigned"] = [];

    filteredDrivers.forEach((driver) => {
      if (driver.assignedZone) {
        if (groups[driver.assignedZone])
          groups[driver.assignedZone].push(driver);
      } else {
        groups["Unassigned"].push(driver);
      }
    });
    return groups;
  }, [filteredDrivers]);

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
    const idsInZone = groupedDrivers[zone].map((d) => d.id);
    const allSelected = idsInZone.every((id) => selectedIds.includes(id));

    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !idsInZone.includes(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...idsInZone])]);
      setIsPanelOpen(true);
    }
  };

  const toggleZoneCollapse = (zone: string) => {
    setCollapsedZones((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(zone)) {
        newSet.delete(zone);
      } else {
        newSet.add(zone);
      }
      return newSet;
    });
  };

  // --- COLORS HELPER ---
  const getStatusColor = (status: DriverStatus) => {
    switch (status) {
      case DriverStatus.Available:
        return "#65d686"; // Green
      case DriverStatus.OnRide:
        return "#61b5ff"; // Blue
      case DriverStatus.Idle:
        return "#61b5ff"; // Blue
      case DriverStatus.Break:
        return "#f97316"; // Orange
      case DriverStatus.OffShift:
        return "#94a3b8"; // Grey
      default:
        return "#dfe6f2";
    }
  };

  const selectedDriver =
    selectedIds.length === 1
      ? MOCK_DRIVERS.find((d) => d.id === selectedIds[0])
      : null;

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden relative">
      {/* MAIN CONTENT AREA */}
      <div
        className={`flex-1 flex flex-col gap-6 p-6 overflow-hidden transition-all duration-300 ${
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
            placeholder="Search drivers by name, ID, buggy, or zone"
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
          {FILTERS.map((filter) => (
            <button
              key={filter}
              onClick={() => toggleFilter(filter)}
              className={`
                whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all border
                ${
                  activeFilters.includes(filter)
                    ? "bg-[#efc07b] text-[#0f3460] border-[#efc07b]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-[#efc07b]/50 hover:text-[#0f3460]"
                }
              `}
            >
              {filter}
            </button>
          ))}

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

        {/* 3. GROUPED TABLE */}
        <div className="flex-1 overflow-y-auto pr-2 pb-10 space-y-6">
          {Object.keys(groupedDrivers).map((zone) => {
            const drivers = groupedDrivers[zone];
            if (drivers.length === 0) return null;

            const isCollapsed = collapsedZones.has(zone);

            return (
              <div
                key={zone}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500"
              >
                {/* Zone Header */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleZoneCollapse(zone)}
                      className="flex items-center gap-2 hover:opacity-70 transition-opacity"
                    >
                      {isCollapsed ? (
                        <ChevronRight size={16} className="text-slate-400" />
                      ) : (
                        <ChevronDown size={16} className="text-slate-400" />
                      )}
                      <h3 className="text-lg font-manrope font-bold text-[#0f3460]">
                        {zone === "Unassigned" ? "Unassigned" : `Zone ${zone}`}
                      </h3>
                    </button>
                    <div className="h-px flex-1 bg-slate-200 w-32"></div>
                    <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                      {drivers.length} Drivers
                    </span>
                  </div>
                  <button
                    onClick={() => selectAllInZone(zone)}
                    className="text-xs font-semibold text-[#0f3460] hover:text-[#efc07b] transition-colors"
                  >
                    Select Zone
                  </button>
                </div>

                {/* Driver Rows */}
                {!isCollapsed && (
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider font-inter">
                      <div className="col-span-1"></div>
                      <div className="col-span-3">Driver</div>
                      <div className="col-span-2">Status</div>
                      <div className="col-span-1">Buggy</div>
                      <div className="col-span-1">Zone</div>
                      <div className="col-span-2">Trips Today</div>
                      <div className="col-span-2">Last Active</div>
                    </div>
                    {drivers.map((driver) => {
                      const isSelected = selectedIds.includes(driver.id);
                      const statusColor = getStatusColor(driver.status);

                      return (
                        <div
                          key={driver.id}
                          onClick={() => toggleSelection(driver.id)}
                          className={`
                            grid grid-cols-12 gap-4 px-4 py-3 border-b border-slate-100 last:border-0 cursor-pointer transition-colors group
                            ${isSelected ? "bg-slate-50" : "hover:bg-slate-50"}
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

                          {/* Driver (Avatar, Name, ID) */}
                          <div className="col-span-3 flex items-center gap-3">
                            <img
                              src={driver.avatar}
                              alt={driver.name}
                              className="w-10 h-10 rounded-full object-cover border-2 border-slate-200"
                            />
                            <div>
                              <div className="font-manrope font-bold text-slate-900">
                                {driver.name}
                              </div>
                              <div className="text-xs text-slate-500">
                                {driver.employeeId}
                              </div>
                            </div>
                          </div>

                          {/* Status */}
                          <div className="col-span-2 flex items-center">
                            <div className="flex items-center gap-1.5">
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: statusColor }}
                              />
                              <span className="text-xs font-medium text-slate-600">
                                {driver.status}
                              </span>
                            </div>
                          </div>

                          {/* Buggy */}
                          <div className="col-span-1 flex items-center">
                            <span className="text-sm font-semibold text-slate-700">
                              {driver.assignedBuggy || "—"}
                            </span>
                          </div>

                          {/* Zone */}
                          <div className="col-span-1 flex items-center">
                            <span className="text-sm font-medium text-slate-600">
                              {driver.assignedZone || "—"}
                            </span>
                          </div>

                          {/* Trips Today */}
                          <div className="col-span-2 flex items-center">
                            <span className="text-sm font-semibold text-slate-800">
                              {driver.tripsToday}
                            </span>
                          </div>

                          {/* Last Active */}
                          <div className="col-span-2 flex items-center">
                            <span className="text-xs text-slate-400">
                              {driver.lastUpdated}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {filteredDrivers.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <Search size={48} className="mb-4 opacity-50" />
              <p className="text-lg font-semibold">No drivers found</p>
              <p className="text-sm">
                Try adjusting your filters or search query.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 4. RIGHT SIDE PANEL (SLIDE-IN) */}
      <div
        className={`
          absolute top-0 right-0 h-full w-[400px] 
          bg-white shadow-2xl border-l border-slate-200 
          transform transition-transform duration-300 ease-in-out z-20
          ${isPanelOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
                {selectedIds.length > 1
                  ? "Bulk Actions"
                  : selectedDriver?.name || "Driver Details"}
              </h2>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                {selectedIds.length > 1
                  ? `${selectedIds.length} Selected`
                  : "Driver Details"}
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedIds([]);
                setIsPanelOpen(false);
              }}
              className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* A. SINGLE DRIVER SELECTED STATE */}
            {selectedIds.length === 1 && selectedDriver && (
              <div className="space-y-8">
                {/* Driver Profile Section */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-4">
                    Driver Profile
                  </h3>
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                    <div className="flex items-center gap-4 mb-4">
                      <img
                        src={selectedDriver.avatar}
                        alt={selectedDriver.name}
                        className="w-20 h-20 rounded-full object-cover border-2 border-slate-200"
                      />
                      <div>
                        <h4 className="text-lg font-manrope font-bold text-slate-900">
                          {selectedDriver.name}
                        </h4>
                        <p className="text-sm text-slate-500">
                          {selectedDriver.employeeId}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Phone size={14} className="text-slate-400" />
                        <span className="text-slate-600">
                          {selectedDriver.contactNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Briefcase size={14} className="text-slate-400" />
                        <span className="text-slate-600">
                          {selectedDriver.yearsExperience} years experience
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Assignment Section */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-4">
                    Assignment
                  </h3>
                  <div className="space-y-3">
                    <div className="p-3 border border-slate-100 rounded-xl">
                      <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                        <Car size={12} /> Current Buggy
                      </div>
                      <div className="text-sm font-bold text-slate-800">
                        {selectedDriver.assignedBuggy || "None"}
                      </div>
                    </div>
                    <div className="p-3 border border-slate-100 rounded-xl">
                      <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                        <MapPin size={12} /> Current Zone
                      </div>
                      <div className="text-sm font-bold text-slate-800">
                        {selectedDriver.assignedZone
                          ? `Zone ${selectedDriver.assignedZone}`
                          : "Unassigned"}
                      </div>
                    </div>
                    {selectedDriver.currentPickupPoint && (
                      <div className="p-3 border border-slate-100 rounded-xl">
                        <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                          <MapPin size={12} /> Current Pickup Point
                        </div>
                        <div className="text-sm font-bold text-slate-800">
                          {selectedDriver.currentPickupPoint}
                        </div>
                      </div>
                    )}
                    {selectedDriver.activeRequest && (
                      <div className="p-3 border border-blue-100 rounded-xl bg-blue-50">
                        <div className="text-xs text-blue-600 mb-1 flex items-center gap-1">
                          <Clock size={12} /> Active Request
                        </div>
                        <div className="text-sm font-bold text-blue-800">
                          {selectedDriver.activeRequest}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Performance Metrics */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-4">
                    Performance Metrics
                  </h3>
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                          <TrendingUp size={12} /> Trips Today
                        </div>
                        <div className="text-xl font-bold text-slate-800">
                          {selectedDriver.tripsToday}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                          <Clock size={12} /> Avg Trip Time
                        </div>
                        <div className="text-xl font-bold text-slate-800">
                          {selectedDriver.avgTripTime}
                        </div>
                      </div>
                    </div>
                    {selectedDriver.historicalTrips.length > 0 && (
                      <div>
                        <div className="text-xs text-slate-400 mb-2 uppercase font-semibold">
                          Recent Trips
                        </div>
                        <div className="space-y-2">
                          {selectedDriver.historicalTrips
                            .slice(0, 3)
                            .map((trip, idx) => (
                              <div
                                key={idx}
                                className="text-xs text-slate-600 p-2 bg-white rounded border border-slate-100"
                              >
                                {trip.from} → {trip.to} ({trip.duration})
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions Section */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-4">
                    Actions
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <Car
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">Assign Buggy</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <MoveRight
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">Reassign Zone</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <Clock
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">Mark Break</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <X
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">Mark Shift End</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <Trash2
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">
                        Remove Assignment
                      </span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <History
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">
                        View Full History
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* B. BULK ACTIONS STATE */}
            {selectedIds.length > 1 && (
              <div className="space-y-6">
                <div className="p-4 bg-blue-50 text-blue-900 rounded-xl text-sm font-medium flex items-center gap-3">
                  <CheckCircle2 size={18} />
                  You have selected {selectedIds.length} drivers.
                </div>

                <div className="space-y-2">
                  <button className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-[#0f3460] hover:shadow-md transition-all group">
                    <span className="flex items-center gap-3 font-semibold text-slate-700 group-hover:text-[#0f3460]">
                      <MoveRight size={18} /> Move to Zone...
                    </span>
                    <ChevronRight size={16} className="text-slate-300" />
                  </button>
                  <button className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-[#0f3460] hover:shadow-md transition-all group">
                    <span className="flex items-center gap-3 font-semibold text-slate-700 group-hover:text-[#0f3460]">
                      <User size={18} /> Assign Driver...
                    </span>
                    <ChevronRight size={16} className="text-slate-300" />
                  </button>
                  <button className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-[#0f3460] hover:shadow-md transition-all group">
                    <span className="flex items-center gap-3 font-semibold text-slate-700 group-hover:text-[#0f3460]">
                      <Car size={18} /> Assign Buggy...
                    </span>
                    <ChevronRight size={16} className="text-slate-300" />
                  </button>
                  <button className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-[#0f3460] hover:shadow-md transition-all group">
                    <span className="flex items-center gap-3 font-semibold text-slate-700 group-hover:text-[#0f3460]">
                      <AlertTriangle size={18} /> Clear Alerts
                    </span>
                    <ChevronRight size={16} className="text-slate-300" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          {selectedIds.length === 1 && (
            <div className="p-6 border-t border-slate-100 bg-slate-50">
              <button className="w-full py-3 bg-[#0f3460] text-white font-bold rounded-xl hover:bg-[#1a1a2e] transition-colors shadow-lg shadow-blue-900/20">
                Open Full Profile
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
