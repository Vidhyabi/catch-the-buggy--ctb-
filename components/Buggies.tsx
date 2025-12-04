import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  Filter,
  Battery,
  MapPin,
  User,
  MoreVertical,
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
} from "lucide-react";
import { ZoneId, BuggyStatus } from "../types";

// --- TYPES & MOCK DATA ---

type ExtendedStatus = BuggyStatus | "Low Battery" | "Offline";

interface Buggy {
  id: string;
  zone: ZoneId;
  status: ExtendedStatus;
  battery: number;
  location: string;
  driver: string | null;
  lastUpdated: string;
}

const MOCK_BUGGIES: Buggy[] = [
  // Zone A
  {
    id: "A1",
    zone: ZoneId.A,
    status: BuggyStatus.Active,
    battery: 85,
    location: "Grand Lobby",
    driver: "John D.",
    lastUpdated: "1 min ago",
  },
  {
    id: "A2",
    zone: ZoneId.A,
    status: BuggyStatus.Active,
    battery: 72,
    location: "Arrival Porch",
    driver: "Sarah M.",
    lastUpdated: "3 mins ago",
  },
  {
    id: "A3",
    zone: ZoneId.A,
    status: "Low Battery",
    battery: 15,
    location: "Lobby Drop-off",
    driver: "Mike T.",
    lastUpdated: "10 mins ago",
  },
  {
    id: "A4",
    zone: ZoneId.A,
    status: BuggyStatus.Idle,
    battery: 90,
    location: "Concierge",
    driver: null,
    lastUpdated: "30 mins ago",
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
  },
  {
    id: "B2",
    zone: ZoneId.B,
    status: BuggyStatus.Charging,
    battery: 45,
    location: "North Station",
    driver: null,
    lastUpdated: "1 hour ago",
  },
  {
    id: "B3",
    zone: ZoneId.B,
    status: BuggyStatus.Maintenance,
    battery: 0,
    location: "Workshop",
    driver: null,
    lastUpdated: "2 days ago",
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
  },
  {
    id: "C2",
    zone: ZoneId.C,
    status: "Offline",
    battery: 0,
    location: "Unknown",
    driver: null,
    lastUpdated: "5 hours ago",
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
  },
  {
    id: "D2",
    zone: ZoneId.D,
    status: BuggyStatus.Idle,
    battery: 92,
    location: "Dining Hall",
    driver: null,
    lastUpdated: "15 mins ago",
  },
  // Zone E
  {
    id: "E1",
    zone: ZoneId.E,
    status: BuggyStatus.Active,
    battery: 78,
    location: "Beach Shack",
    driver: "Lisa K.",
    lastUpdated: "8 mins ago",
  },
  {
    id: "E2",
    zone: ZoneId.E,
    status: BuggyStatus.Active,
    battery: 40,
    location: "Sunset Deck",
    driver: "Tom H.",
    lastUpdated: "12 mins ago",
  },
  // Zone F
  {
    id: "F1",
    zone: ZoneId.F,
    status: BuggyStatus.Active,
    battery: 60,
    location: "Banquet Hall",
    driver: "David B.",
    lastUpdated: "4 mins ago",
  },
];

const FILTERS = [
  "Active",
  "Idle",
  "Charging",
  "Maintenance",
  "Low Battery",
  "Offline",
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

export const Buggies: React.FC = () => {
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [selectedZone, setSelectedZone] = useState<string>("All Zones");
  const [isZoneDropdownOpen, setIsZoneDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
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

  // --- FILTERS LOGIC ---
  const toggleFilter = (filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((f) => f !== filter)
        : [...prev, filter]
    );
  };

  const filteredBuggies = useMemo(() => {
    return MOCK_BUGGIES.filter((buggy) => {
      // 1. Search Filter
      const matchesSearch =
        buggy.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (buggy.driver &&
          buggy.driver.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // 2. Zone Filter from dropdown
      const zoneMatch =
        selectedZone === "All Zones"
          ? true
          : `Zone ${buggy.zone}` === selectedZone;

      // 3. Status Filters
      if (activeFilters.length === 0) {
        return zoneMatch;
      }

      const statusMatch = activeFilters.some((f) => f === buggy.status);

      return zoneMatch && statusMatch;
    });
  }, [activeFilters, searchQuery, selectedZone]);

  // Group by Zone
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
                  <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider font-inter">
                    <div className="col-span-1"></div>
                    <div className="col-span-2">Buggy</div>
                    <div className="col-span-1">Battery</div>
                    <div className="col-span-3">Location</div>
                    <div className="col-span-2">Driver</div>
                    <div className="col-span-1">Zone</div>
                    <div className="col-span-2">Last Updated</div>
                  </div>
                  {buggies.map((buggy, idx) => {
                    const isSelected = selectedIds.includes(buggy.id);
                    const statusColor = getStatusColor(buggy.status);

                    return (
                      <div
                        key={buggy.id}
                        onClick={() => toggleSelection(buggy.id)}
                        className={`
                          grid grid-cols-12 gap-4 px-4 py-3 border-b border-slate-100 last:border-0 cursor-pointer transition-colors group
                          ${isSelected ? "bg-slate-50" : "hover:bg-slate-50"}
                        `}
                      >
                        {/* Checkbox */}
                        <div className="col-span-1 flex items-center">
                          {isSelected ? (
                            <CheckSquare className="text-[#efc07b]" size={20} />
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
                              buggy.driver ? "text-slate-800" : "text-slate-400"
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
                {selectedIds.length > 1 ? "Bulk Actions" : selectedBuggy?.id}
              </h2>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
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
              className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700"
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
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-semibold text-slate-500">
                      Current Status
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold bg-white border shadow-sm`}
                      style={{
                        color: getStatusColor(selectedBuggy.status),
                        borderColor: getStatusColor(selectedBuggy.status),
                      }}
                    >
                      {selectedBuggy.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                        <Battery size={12} /> Battery
                      </div>
                      <div className="text-xl font-bold text-slate-800">
                        {selectedBuggy.battery}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                        <Zap size={12} /> Est. Range
                      </div>
                      <div className="text-xl font-bold text-slate-800">
                        12 km
                      </div>
                    </div>
                  </div>
                </div>

                {/* Driver Info */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                    Assigned Driver
                  </h3>
                  <div className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                      <User size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800">
                        {selectedBuggy.driver || "No Driver"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {selectedBuggy.driver ? "On Duty" : "Assign a driver"}
                      </p>
                    </div>
                    <ChevronRight size={16} className="text-slate-300" />
                  </div>
                </div>

                {/* Quick Actions Grid */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                    Actions
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <MoveRight
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">Reassign Zone</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <Zap
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">Send to Charge</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <Wrench
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">Maintenance</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <History
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">View History</span>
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
                  You have selected {selectedIds.length} buggies.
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
                      <Zap size={18} /> Send All to Charging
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

                <div className="pt-6 border-t border-slate-100">
                  <button className="w-full py-3 bg-red-50 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2">
                    <Trash2 size={18} /> Decommission Fleet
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
