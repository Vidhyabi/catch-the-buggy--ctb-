import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  Filter,
  MapPin,
  User,
  MoreVertical,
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
  UserCheck,
  Wrench,
  Shield,
  Edit,
  Trash2,
  ChevronDown,
  CheckSquare,
  Square,
} from "lucide-react";
import {
  ZoneId,
  RequestStatus,
  RequestPriority,
  RequestRaisedBy,
  Request,
} from "../types";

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
  "Zone G",
];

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

const getCardColor = (raisedBy: RequestRaisedBy): string => {
  switch (raisedBy) {
    case RequestRaisedBy.Supervisor:
      return "#0f3460"; // Navy Blue
    case RequestRaisedBy.Maintenance:
      return "#16213e"; // Dark Grey
    case RequestRaisedBy.Driver:
      return "#0B6B2E"; // Forest Green
    case RequestRaisedBy.Guest:
      return "#ffffff"; // White
    case RequestRaisedBy.VIP:
      return "#efc07b"; // Gold
    case RequestRaisedBy.Emergency:
      return "#AE2012"; // Red
    default:
      return "#ffffff";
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

const getStatusColor = (status: RequestStatus): string => {
  switch (status) {
    case RequestStatus.Pending:
      return "#ffdd63"; // Yellow
    case RequestStatus.Assigned:
      return "#61b5ff"; // Blue
    case RequestStatus.EnRoute:
      return "#65d686"; // Green
    case RequestStatus.Completed:
      return "#65d686"; // Green
    case RequestStatus.Cancelled:
      return "#94a3b8"; // Grey
    default:
      return "#dfe6f2";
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

// --- COMPONENT ---

export const Requests: React.FC = () => {
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>({
    status: [],
    priority: [],
  });
  const [selectedZone, setSelectedZone] = useState<string>("All Zones");
  const [isZoneDropdownOpen, setIsZoneDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const zoneDropdownRef = useRef<HTMLDivElement>(null);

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
    let filtered = MOCK_REQUESTS.filter((request) => {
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
  }, [activeFilters, searchQuery]);

  const handleRequestClick = (request: Request) => {
    setSelectedRequest(request);
    setIsPanelOpen(true);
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

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden relative bg-slate-50">
      {/* MAIN CONTENT AREA */}
      <div
        className={`flex-1 flex flex-col gap-6 p-6 overflow-y-auto transition-all duration-300 ${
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

              {/* Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupedRequests[RequestStatus.Pending].map((request) => {
                  const cardColor = getCardColor(request.raisedBy);
                  const RequestIcon = getRequestIcon(request.raisedBy);
                  const statusColor = getStatusColor(request.status);
                  const StatusIcon = getStatusIcon(request.status);
                  const isDarkCard = [
                    RequestRaisedBy.Supervisor,
                    RequestRaisedBy.Maintenance,
                    RequestRaisedBy.Driver,
                    RequestRaisedBy.Emergency,
                  ].includes(request.raisedBy);

                  return (
                    <div
                      key={request.id}
                      onClick={() => handleRequestClick(request)}
                      className="bg-white border-2 border-slate-200 rounded-2xl shadow-md hover:shadow-lg transition-all cursor-pointer overflow-hidden group"
                      style={{
                        backgroundColor: cardColor,
                        borderColor:
                          cardColor === "#ffffff" ? "#e2e8f0" : cardColor,
                      }}
                    >
                      <div className="p-5">
                        {/* Icon and Title Row */}
                        <div className="flex items-start gap-3 mb-3">
                          <div
                            className="p-2 rounded-2xl flex-shrink-0"
                            style={{
                              backgroundColor: isDarkCard
                                ? "rgba(255, 255, 255, 0.2)"
                                : "rgba(15, 52, 96, 0.1)",
                            }}
                          >
                            <RequestIcon
                              size={20}
                              style={{
                                color: isDarkCard ? "#ffffff" : "#0f3460",
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3
                              className="font-manrope font-bold text-sm mb-1 truncate"
                              style={{
                                color: isDarkCard ? "#ffffff" : "#0f3460",
                              }}
                            >
                              {request.pickupLocation} – {request.requestType}
                            </h3>
                            <div className="flex items-center gap-2">
                              <span
                                className="text-xs font-semibold px-2 py-0.5 rounded-xl font-inter"
                                style={{
                                  backgroundColor: isDarkCard
                                    ? "rgba(255, 255, 255, 0.2)"
                                    : "rgba(15, 52, 96, 0.1)",
                                  color: isDarkCard ? "#ffffff" : "#0f3460",
                                }}
                              >
                                Zone {request.pickupZone}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Meta Row */}
                        <div className="flex items-center gap-2 mb-3">
                          <Clock
                            size={12}
                            style={{
                              color: isDarkCard
                                ? "rgba(255, 255, 255, 0.7)"
                                : "#64748b",
                            }}
                          />
                          <span
                            className="text-xs font-inter"
                            style={{
                              color: isDarkCard
                                ? "rgba(255, 255, 255, 0.7)"
                                : "#64748b",
                            }}
                          >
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
                              color: statusColor,
                              borderColor: statusColor,
                              backgroundColor: `${statusColor}15`,
                            }}
                          >
                            {request.status}
                          </span>
                        </div>

                        {/* Assigned Buggy */}
                        <div className="flex items-center gap-2 mb-4">
                          <Car
                            size={14}
                            style={{
                              color: isDarkCard
                                ? "rgba(255, 255, 255, 0.7)"
                                : "#64748b",
                            }}
                          />
                          <span
                            className="text-xs font-medium font-inter"
                            style={{
                              color: isDarkCard
                                ? "rgba(255, 255, 255, 0.9)"
                                : "#1e293b",
                            }}
                          >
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
                                className="flex-1 px-3 py-1.5 rounded-full text-xs font-semibold font-inter transition-all"
                                style={{
                                  backgroundColor: isDarkCard
                                    ? "rgba(255, 255, 255, 0.2)"
                                    : "rgba(15, 52, 96, 0.1)",
                                  color: isDarkCard ? "#ffffff" : "#0f3460",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    isDarkCard
                                      ? "rgba(255, 255, 255, 0.3)"
                                      : "rgba(15, 52, 96, 0.2)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    isDarkCard
                                      ? "rgba(255, 255, 255, 0.2)"
                                      : "rgba(15, 52, 96, 0.1)";
                                }}
                              >
                                Assign Buggy
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Handle cancel
                                }}
                                className="px-3 py-1.5 rounded-full text-xs font-semibold font-inter transition-all"
                                style={{
                                  backgroundColor: isDarkCard
                                    ? "rgba(255, 255, 255, 0.2)"
                                    : "rgba(15, 52, 96, 0.1)",
                                  color: isDarkCard ? "#ffffff" : "#0f3460",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    isDarkCard
                                      ? "rgba(255, 255, 255, 0.3)"
                                      : "rgba(15, 52, 96, 0.2)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    isDarkCard
                                      ? "rgba(255, 255, 255, 0.2)"
                                      : "rgba(15, 52, 96, 0.1)";
                                }}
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
                                className="flex-1 px-3 py-1.5 rounded-full text-xs font-semibold font-inter transition-all"
                                style={{
                                  backgroundColor: isDarkCard
                                    ? "rgba(255, 255, 255, 0.2)"
                                    : "rgba(15, 52, 96, 0.1)",
                                  color: isDarkCard ? "#ffffff" : "#0f3460",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    isDarkCard
                                      ? "rgba(255, 255, 255, 0.3)"
                                      : "rgba(15, 52, 96, 0.2)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    isDarkCard
                                      ? "rgba(255, 255, 255, 0.2)"
                                      : "rgba(15, 52, 96, 0.1)";
                                }}
                              >
                                Reassign
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Handle mark complete
                                }}
                                className="flex-1 px-3 py-1.5 rounded-full text-xs font-semibold font-inter transition-all"
                                style={{
                                  backgroundColor: isDarkCard
                                    ? "rgba(255, 255, 255, 0.2)"
                                    : "rgba(15, 52, 96, 0.1)",
                                  color: isDarkCard ? "#ffffff" : "#0f3460",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    isDarkCard
                                      ? "rgba(255, 255, 255, 0.3)"
                                      : "rgba(15, 52, 96, 0.2)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor =
                                    isDarkCard
                                      ? "rgba(255, 255, 255, 0.2)"
                                      : "rgba(15, 52, 96, 0.1)";
                                }}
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
                              className="w-full px-3 py-1.5 rounded-full text-xs font-semibold font-inter transition-all"
                              style={{
                                backgroundColor: isDarkCard
                                  ? "rgba(255, 255, 255, 0.2)"
                                  : "rgba(15, 52, 96, 0.1)",
                                color: isDarkCard ? "#ffffff" : "#0f3460",
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor =
                                  isDarkCard
                                    ? "rgba(255, 255, 255, 0.3)"
                                    : "rgba(15, 52, 96, 0.2)";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor =
                                  isDarkCard
                                    ? "rgba(255, 255, 255, 0.2)"
                                    : "rgba(15, 52, 96, 0.1)";
                              }}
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
                  <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider font-inter">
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
                    const statusColor = getStatusColor(request.status);
                    const StatusIcon = getStatusIcon(request.status);

                    return (
                      <div
                        key={request.id}
                        onClick={() => handleRequestClick(request)}
                        className="grid grid-cols-12 gap-4 px-4 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors group"
                      >
                        {/* Request Number */}
                        <div className="col-span-2 flex items-center gap-2">
                          <RequestIcon size={16} className="text-slate-400" />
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

      {/* 4. RIGHT SIDE PANEL (SLIDE-IN) */}
      {selectedRequest && (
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
                  {selectedRequest.requestNumber}
                </h2>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1 font-inter">
                  Request Details
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedRequest(null);
                  setIsPanelOpen(false);
                }}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Request Info */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-manrope font-bold text-slate-900">
                      {selectedRequest.requestType}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 font-inter">
                      Requested {selectedRequest.requestedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-bold border font-inter"
                      style={{
                        color: getStatusColor(selectedRequest.status),
                        borderColor: getStatusColor(selectedRequest.status),
                        backgroundColor: `${getStatusColor(
                          selectedRequest.status
                        )}15`,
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
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3 font-manrope">
                    Guest Information
                  </h3>
                  <div className="space-y-2">
                    <div className="p-3 border border-slate-100 rounded-2xl">
                      <div className="text-xs text-slate-400 mb-1 flex items-center gap-1 font-inter">
                        <User size={12} /> Guest Name
                      </div>
                      <div className="text-sm font-bold text-slate-800 font-inter">
                        {selectedRequest.guestName}
                      </div>
                    </div>
                    {selectedRequest.guestRoom && (
                      <div className="p-3 border border-slate-100 rounded-2xl">
                        <div className="text-xs text-slate-400 mb-1 flex items-center gap-1 font-inter">
                          <MapPin size={12} /> Room
                        </div>
                        <div className="text-sm font-bold text-slate-800 font-inter">
                          {selectedRequest.guestRoom}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Route Information */}
              <div>
                <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3 font-manrope">
                  Route
                </h3>
                <div className="space-y-3">
                  <div className="p-3 border border-slate-100 rounded-2xl bg-blue-50">
                    <div className="text-xs text-blue-600 mb-1 flex items-center gap-1 font-inter">
                      <MapPin size={12} /> Pickup Location
                    </div>
                    <div className="text-sm font-bold text-blue-800 font-inter">
                      {selectedRequest.pickupLocation}
                    </div>
                    <div className="text-xs text-blue-600 mt-1 font-inter">
                      Zone {selectedRequest.pickupZone}
                    </div>
                  </div>
                  <div className="p-3 border border-slate-100 rounded-2xl bg-green-50">
                    <div className="text-xs text-green-600 mb-1 flex items-center gap-1 font-inter">
                      <MapPin size={12} /> Dropoff Location
                    </div>
                    <div className="text-sm font-bold text-green-800 font-inter">
                      {selectedRequest.dropoffLocation}
                    </div>
                    <div className="text-xs text-green-600 mt-1 font-inter">
                      Zone {selectedRequest.dropoffZone}
                    </div>
                  </div>
                </div>
              </div>

              {/* Assignment */}
              <div>
                <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3 font-manrope">
                  Assignment
                </h3>
                <div className="space-y-2">
                  {selectedRequest.assignedDriver ? (
                    <div className="p-3 border border-slate-100 rounded-2xl">
                      <div className="text-xs text-slate-400 mb-1 flex items-center gap-1 font-inter">
                        <User size={12} /> Assigned Driver
                      </div>
                      <div className="text-sm font-bold text-slate-800 font-inter">
                        {selectedRequest.assignedDriver}
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 border border-slate-100 rounded-2xl bg-yellow-50">
                      <div className="text-xs text-yellow-600 mb-1 font-inter">
                        No Driver Assigned
                      </div>
                      <div className="text-sm text-yellow-700 font-inter">
                        Assign a driver to this request
                      </div>
                    </div>
                  )}
                  {selectedRequest.assignedBuggy ? (
                    <div className="p-3 border border-slate-100 rounded-2xl">
                      <div className="text-xs text-slate-400 mb-1 flex items-center gap-1 font-inter">
                        <Car size={12} /> Assigned Buggy
                      </div>
                      <div className="text-sm font-bold text-slate-800 font-inter">
                        {selectedRequest.assignedBuggy}
                      </div>
                    </div>
                  ) : (
                    selectedRequest.assignedDriver && (
                      <div className="p-3 border border-slate-100 rounded-2xl bg-yellow-50">
                        <div className="text-xs text-yellow-600 mb-1 font-inter">
                          No Buggy Assigned
                        </div>
                        <div className="text-sm text-yellow-700 font-inter">
                          Assign a buggy to this request
                        </div>
                      </div>
                    )
                  )}
                  {selectedRequest.estimatedPickup && (
                    <div className="p-3 border border-blue-100 rounded-2xl bg-blue-50">
                      <div className="text-xs text-blue-600 mb-1 flex items-center gap-1 font-inter">
                        <Clock size={12} /> Estimated Pickup
                      </div>
                      <div className="text-sm font-bold text-blue-800 font-inter">
                        {selectedRequest.estimatedPickup}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3 font-manrope">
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
                            <span className="text-xs text-slate-400 font-inter">
                              {event.timestamp}
                            </span>
                          </div>
                          {event.note && (
                            <p className="text-xs text-slate-600 font-inter">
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
                <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3 font-manrope">
                  Change Assigned Buggy
                </h3>
                <select
                  className="w-full px-4 py-2 rounded-2xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#efc07b] font-inter"
                  value={selectedRequest.assignedBuggy || ""}
                  onChange={(e) => {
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
                <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3 font-manrope">
                  Add Note
                </h3>
                <textarea
                  placeholder="Add a note for supervisors..."
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#efc07b] resize-none font-inter"
                  rows={4}
                  defaultValue={selectedRequest.notes || ""}
                />
              </div>

              {/* Actions */}
              <div>
                <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3 font-manrope">
                  Actions
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {selectedRequest.status === RequestStatus.Pending && (
                    <>
                      <button className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                        <Car
                          size={20}
                          className="text-[#0f3460] group-hover:text-[#efc07b]"
                        />
                        <span className="text-xs font-bold font-inter">
                          Assign Buggy
                        </span>
                      </button>
                      <button className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                        <XCircle
                          size={20}
                          className="text-[#0f3460] group-hover:text-[#efc07b]"
                        />
                        <span className="text-xs font-bold font-inter">
                          Cancel
                        </span>
                      </button>
                    </>
                  )}
                  {selectedRequest.status === RequestStatus.Assigned && (
                    <>
                      <button className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                        <Edit
                          size={20}
                          className="text-[#0f3460] group-hover:text-[#efc07b]"
                        />
                        <span className="text-xs font-bold font-inter">
                          Reassign
                        </span>
                      </button>
                      <button className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                        <CheckCircle2
                          size={20}
                          className="text-[#0f3460] group-hover:text-[#efc07b]"
                        />
                        <span className="text-xs font-bold font-inter">
                          Mark Complete
                        </span>
                      </button>
                    </>
                  )}
                  {selectedRequest.status === RequestStatus.EnRoute && (
                    <button className="w-full flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <CheckCircle2
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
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
    </div>
  );
};
