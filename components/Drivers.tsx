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
import { ALL_DRIVERS } from "../data/users";
import { getZoneDisplayName } from "../utils/zoneConstants";

// --- MOCK DATA ---

const MOCK_DRIVERS: Driver[] = ALL_DRIVERS as Driver[];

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
                        {zone === "Unassigned"
                          ? "Unassigned"
                          : getZoneDisplayName(zone as ZoneId)}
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
                    <div className="grid grid-cols-12 gap-4 px-4 py-3 text-xs font-semibold text-white uppercase tracking-wider font-inter" style={{ backgroundColor: '#16213e' }}>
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
          shadow-2xl 
          transform transition-transform duration-300 ease-in-out z-20
          ${isPanelOpen ? "translate-x-0" : "translate-x-full"}
        `}
        style={{ backgroundColor: '#16213e' }}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
            <div>
              <h2 className="text-xl font-manrope font-bold" style={{ color: '#ffffff' }}>
                {selectedIds.length > 1
                  ? "Bulk Actions"
                  : selectedDriver?.name || "Driver Details"}
              </h2>
              <p className="text-xs font-semibold uppercase tracking-wider mt-1" style={{ color: 'rgba(223,230,242,0.6)' }}>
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
              className="p-2 rounded-full transition-colors" style={{ color: 'rgba(223,230,242,0.6)' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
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
                  <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: '#ffffff' }}>
                    Driver Profile
                  </h3>
                  <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#1a1a2e', borderColor: 'rgba(255,255,255,0.1)' }}>
                    <div className="flex items-center gap-4 mb-4">
                      <img
                        src={selectedDriver.avatar}
                        alt={selectedDriver.name}
                        className="w-20 h-20 rounded-full object-cover border-2"
                        style={{ borderColor: 'rgba(255,255,255,0.2)' }}
                      />
                      <div>
                        <h4 className="text-lg font-manrope font-bold" style={{ color: '#ffffff' }}>
                          {selectedDriver.name}
                        </h4>
                        <p className="text-sm" style={{ color: 'rgba(223,230,242,0.6)' }}>
                          {selectedDriver.employeeId}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Phone size={14} style={{ color: 'rgba(223,230,242,0.6)' }} />
                        <span style={{ color: '#ffffff' }}>
                          {selectedDriver.contactNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Briefcase size={14} style={{ color: 'rgba(223,230,242,0.6)' }} />
                        <span style={{ color: '#ffffff' }}>
                          {selectedDriver.yearsExperience} years experience
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Assignment Section */}
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: '#ffffff' }}>
                    Assignment
                  </h3>
                  <div className="space-y-3">
                    <div className="p-3 border rounded-xl" style={{ backgroundColor: '#1a1a2e', borderColor: 'rgba(255,255,255,0.1)' }}>
                      <div className="text-xs mb-1 flex items-center gap-1" style={{ color: 'rgba(223,230,242,0.6)' }}>
                        <Car size={12} /> Current Buggy
                      </div>
                      <div className="text-sm font-bold" style={{ color: '#ffffff' }}>
                        {selectedDriver.assignedBuggy || "None"}
                      </div>
                    </div>
                    <div className="p-3 border rounded-xl" style={{ backgroundColor: '#1a1a2e', borderColor: 'rgba(255,255,255,0.1)' }}>
                      <div className="text-xs mb-1 flex items-center gap-1" style={{ color: 'rgba(223,230,242,0.6)' }}>
                        <MapPin size={12} /> Current Zone
                      </div>
                      <div className="text-sm font-bold" style={{ color: '#ffffff' }}>
                        {selectedDriver.assignedZone
                          ? getZoneDisplayName(selectedDriver.assignedZone)
                          : "Unassigned"}
                      </div>
                    </div>
                    {selectedDriver.currentPickupPoint && (
                      <div className="p-3 border rounded-xl" style={{ backgroundColor: '#1a1a2e', borderColor: 'rgba(255,255,255,0.1)' }}>
                        <div className="text-xs mb-1 flex items-center gap-1" style={{ color: 'rgba(223,230,242,0.6)' }}>
                          <MapPin size={12} /> Current Pickup Point
                        </div>
                        <div className="text-sm font-bold" style={{ color: '#ffffff' }}>
                          {selectedDriver.currentPickupPoint}
                        </div>
                      </div>
                    )}
                    {selectedDriver.activeRequest && (
                      <div className="p-3 border rounded-xl" style={{ backgroundColor: '#1a1a2e', borderColor: 'rgba(61, 181, 255, 0.3)' }}>
                        <div className="text-xs mb-1 flex items-center gap-1" style={{ color: '#61b5ff' }}>
                          <Clock size={12} /> Active Request
                        </div>
                        <div className="text-sm font-bold" style={{ color: '#ffffff' }}>
                          {selectedDriver.activeRequest}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Performance Metrics */}
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: '#ffffff' }}>
                    Performance Metrics
                  </h3>
                  <div className="rounded-2xl p-5 border" style={{ backgroundColor: '#1a1a2e', borderColor: 'rgba(255,255,255,0.1)' }}>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-xs mb-1 flex items-center gap-1" style={{ color: 'rgba(223,230,242,0.6)' }}>
                          <TrendingUp size={12} /> Trips Today
                        </div>
                        <div className="text-xl font-bold" style={{ color: '#ffffff' }}>
                          {selectedDriver.tripsToday}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs mb-1 flex items-center gap-1" style={{ color: 'rgba(223,230,242,0.6)' }}>
                          <Clock size={12} /> Avg Trip Time
                        </div>
                        <div className="text-xl font-bold" style={{ color: '#ffffff' }}>
                          {selectedDriver.avgTripTime}
                        </div>
                      </div>
                    </div>
                    {selectedDriver.historicalTrips.length > 0 && (
                      <div>
                        <div className="text-xs mb-2 uppercase font-semibold" style={{ color: 'rgba(223,230,242,0.6)' }}>
                          Recent Trips
                        </div>
                        <div className="space-y-2">
                          {selectedDriver.historicalTrips
                            .slice(0, 3)
                            .map((trip, idx) => (
                              <div
                                key={idx}
                                className="text-xs p-2 rounded border" style={{ color: '#ffffff', backgroundColor: '#0f3460', borderColor: 'rgba(255,255,255,0.1)' }}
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
                  <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: '#ffffff' }}>
                    Actions
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2" style={{ backgroundColor: '#0f3460', borderColor: 'rgba(255,255,255,0.1)', color: '#ffffff' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2f57'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
                    >
                      <Car size={20} style={{ color: '#ffffff' }} />
                      <span className="text-xs font-bold">Assign Buggy</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2" style={{ backgroundColor: '#0f3460', borderColor: 'rgba(255,255,255,0.1)', color: '#ffffff' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2f57'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
                    >
                      <MoveRight size={20} style={{ color: '#ffffff' }} />
                      <span className="text-xs font-bold">Reassign Zone</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2" style={{ backgroundColor: '#0f3460', borderColor: 'rgba(255,255,255,0.1)', color: '#ffffff' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2f57'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
                    >
                      <Clock size={20} style={{ color: '#ffffff' }} />
                      <span className="text-xs font-bold">Mark Break</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2" style={{ backgroundColor: '#0f3460', borderColor: 'rgba(255,255,255,0.1)', color: '#ffffff' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2f57'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
                    >
                      <X size={20} style={{ color: '#ffffff' }} />
                      <span className="text-xs font-bold">Mark Shift End</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2" style={{ backgroundColor: '#0f3460', borderColor: 'rgba(255,255,255,0.1)', color: '#ffffff' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2f57'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
                    >
                      <Trash2 size={20} style={{ color: '#ffffff' }} />
                      <span className="text-xs font-bold">
                        Remove Assignment
                      </span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2" style={{ backgroundColor: '#0f3460', borderColor: 'rgba(255,255,255,0.1)', color: '#ffffff' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2f57'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
                    >
                      <History size={20} style={{ color: '#ffffff' }} />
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

        </div>
      </div>
    </div>
  );
};
