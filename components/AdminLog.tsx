import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Download,
  Filter,
  User,
  Clock,
  Activity,
  ChevronDown,
  X,
  UserPlus,
  UserMinus,
  UserCheck,
  Shield,
  MapPin,
  Car,
  Wrench,
  Settings,
  AlertTriangle,
  Lock,
  Unlock,
  ArrowRight,
  Calendar,
  Eye,
} from "lucide-react";
import { ZoneId } from "../types";
import { getZoneDisplayName } from "../utils/zoneConstants";

interface LogEntry {
  id: string;
  timestamp: string;
  actor: string; // Who performed the action
  action: string; // Action title
  actionType:
    | "user_created"
    | "user_deleted"
    | "role_changed"
    | "zone_assigned"
    | "user_suspended"
    | "user_activated"
    | "buggy_assigned"
    | "buggy_unassigned"
    | "maintenance_staff_changed"
    | "system_setting_updated"
    | "shift_preset_changed"
    | "system_alert"
    | "security_warning"
    | "login"
    | "logout";
  description: string; // Description of what changed
  target?: string; // Target user/entity
  zone?: ZoneId; // Zone (if applicable)
  oldValue?: string; // Old value for changes
  newValue?: string; // New value for changes
  ipAddress?: string;
  roleType?: string; // Role type if applicable
}

// Helper function to format timestamps
const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Mock log data with comprehensive entries
const MOCK_LOGS: LogEntry[] = [
  {
    id: "L001",
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    actor: "System Admin",
    action: "User Created",
    actionType: "user_created",
    description: "Created new user account",
    target: "Rajesh P.",
    roleType: "Assistant Supervisor",
    zone: ZoneId.A,
    newValue: "Assistant Supervisor",
    ipAddress: "192.168.1.100",
  },
  {
    id: "L002",
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    actor: "System Admin",
    action: "Role Changed",
    actionType: "role_changed",
    description: "Changed user role",
    target: "Olivia H.",
    oldValue: "Zone Supervisor",
    newValue: "Assistant Supervisor",
    zone: ZoneId.B,
    roleType: "Supervisor",
    ipAddress: "192.168.1.101",
  },
  {
    id: "L003",
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
    actor: "System Admin",
    action: "Zone Assigned",
    actionType: "zone_assigned",
    description: "Assigned user to zone",
    target: "Alex Rodriguez",
    oldValue: "Zone A",
    newValue: "Zone B",
    zone: ZoneId.B,
    roleType: "Driver",
    ipAddress: "192.168.1.102",
  },
  {
    id: "L004",
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    actor: "System Admin",
    action: "User Suspended",
    actionType: "user_suspended",
    description: "Suspended user account",
    target: "Mike Thompson",
    oldValue: "Active",
    newValue: "Suspended",
    roleType: "Driver",
    zone: ZoneId.C,
    ipAddress: "192.168.1.103",
  },
  {
    id: "L005",
    timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
    actor: "System Admin",
    action: "User Activated",
    actionType: "user_activated",
    description: "Activated user account",
    target: "Sarah Williams",
    oldValue: "Inactive",
    newValue: "Active",
    roleType: "Driver",
    zone: ZoneId.D,
    ipAddress: "192.168.1.104",
  },
  {
    id: "L006",
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    actor: "System Admin",
    action: "Buggy Assigned",
    actionType: "buggy_assigned",
    description: "Assigned buggy to driver",
    target: "Jessica Lee",
    oldValue: "Unassigned",
    newValue: "Buggy A5",
    zone: ZoneId.A,
    roleType: "Driver",
    ipAddress: "192.168.1.105",
  },
  {
    id: "L007",
    timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
    actor: "System Admin",
    action: "Buggy Unassigned",
    actionType: "buggy_unassigned",
    description: "Unassigned buggy from driver",
    target: "David Chen",
    oldValue: "Buggy B3",
    newValue: "Unassigned",
    zone: ZoneId.B,
    roleType: "Driver",
    ipAddress: "192.168.1.106",
  },
  {
    id: "L008",
    timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
    actor: "System Admin",
    action: "User Deleted",
    actionType: "user_deleted",
    description: "Deleted user account",
    target: "John Doe",
    roleType: "Driver",
    zone: ZoneId.E,
    ipAddress: "192.168.1.107",
  },
  {
    id: "L009",
    timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
    actor: "System Admin",
    action: "System Setting Updated",
    actionType: "system_setting_updated",
    description: "Updated priority rules",
    target: "Priority Rules",
    oldValue: "Emergency: 10 min",
    newValue: "Emergency: 5 min",
    ipAddress: "192.168.1.108",
  },
  {
    id: "L010",
    timestamp: new Date(Date.now() - 6 * 3600000).toISOString(),
    actor: "System Admin",
    action: "Shift Preset Changed",
    actionType: "shift_preset_changed",
    description: "Updated shift preset",
    target: "Morning Shift",
    oldValue: "06:00 - 14:00",
    newValue: "06:00 - 15:00",
    ipAddress: "192.168.1.109",
  },
  {
    id: "L011",
    timestamp: new Date(Date.now() - 7 * 3600000).toISOString(),
    actor: "System",
    action: "System Alert",
    actionType: "system_alert",
    description: "Maintenance task completed for Buggy A3",
    target: "Buggy A3",
    zone: ZoneId.A,
    ipAddress: undefined,
  },
  {
    id: "L012",
    timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
    actor: "System",
    action: "Security Warning",
    actionType: "security_warning",
    description: "Multiple failed login attempts detected",
    target: "User Account",
    ipAddress: "192.168.1.200",
  },
  {
    id: "L013",
    timestamp: new Date(Date.now() - 9 * 3600000).toISOString(),
    actor: "Jonathan Reed",
    action: "Logged In",
    actionType: "login",
    description: "User logged in",
    target: "Operations Manager",
    ipAddress: "192.168.1.110",
  },
  {
    id: "L014",
    timestamp: new Date(Date.now() - 10 * 3600000).toISOString(),
    actor: "Ramesh K.",
    action: "Logged Out",
    actionType: "logout",
    description: "User logged out",
    target: "Zone Supervisor",
    zone: ZoneId.A,
    ipAddress: "192.168.1.111",
  },
  {
    id: "L015",
    timestamp: new Date(Date.now() - 11 * 3600000).toISOString(),
    actor: "System Admin",
    action: "Maintenance Staff Changed",
    actionType: "maintenance_staff_changed",
    description: "Updated maintenance staff assignment",
    target: "Suresh P.",
    oldValue: "Zone A",
    newValue: "Zone B",
    zone: ZoneId.B,
    roleType: "Maintenance",
    ipAddress: "192.168.1.112",
  },
];

const ACTION_TYPES = [
  "All",
  "user_created",
  "user_deleted",
  "role_changed",
  "zone_assigned",
  "user_suspended",
  "user_activated",
  "buggy_assigned",
  "buggy_unassigned",
  "maintenance_staff_changed",
  "system_setting_updated",
  "shift_preset_changed",
  "system_alert",
  "security_warning",
  "login",
  "logout",
];

const ROLE_TYPES = [
  "All",
  "Driver",
  "Zone Supervisor",
  "Assistant Supervisor",
  "Maintenance Staff",
  "Operations Manager",
  "Admin",
];

const ZONES = ["All", ...Object.values(ZoneId)];

// Get action icon
const getActionIcon = (actionType: string) => {
  switch (actionType) {
    case "user_created":
      return UserPlus;
    case "user_deleted":
      return UserMinus;
    case "role_changed":
      return Shield;
    case "zone_assigned":
      return MapPin;
    case "user_suspended":
      return Lock;
    case "user_activated":
      return Unlock;
    case "buggy_assigned":
    case "buggy_unassigned":
      return Car;
    case "maintenance_staff_changed":
      return Wrench;
    case "system_setting_updated":
    case "shift_preset_changed":
      return Settings;
    case "system_alert":
      return AlertTriangle;
    case "security_warning":
      return AlertTriangle;
    case "login":
    case "logout":
      return UserCheck;
    default:
      return Activity;
  }
};

// Get action type color
const getActionTypeColor = (actionType: string) => {
  switch (actionType) {
    case "user_created":
      return "bg-green-100 text-green-700 border-green-200";
    case "user_deleted":
      return "bg-red-100 text-red-700 border-red-200";
    case "role_changed":
    case "zone_assigned":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "user_suspended":
      return "bg-orange-100 text-orange-700 border-orange-200";
    case "user_activated":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "buggy_assigned":
    case "buggy_unassigned":
      return "bg-purple-100 text-purple-700 border-purple-200";
    case "maintenance_staff_changed":
      return "bg-cyan-100 text-cyan-700 border-cyan-200";
    case "system_setting_updated":
    case "shift_preset_changed":
      return "bg-indigo-100 text-indigo-700 border-indigo-200";
    case "system_alert":
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    case "security_warning":
      return "bg-red-100 text-red-700 border-red-200";
    case "login":
      return "bg-teal-100 text-teal-700 border-teal-200";
    case "logout":
      return "bg-slate-100 text-slate-700 border-slate-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
};

// Format action type for display
const formatActionType = (actionType: string): string => {
  return actionType
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export const AdminLog: React.FC = () => {
  const [logs] = useState<LogEntry[]>(MOCK_LOGS);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionTypeFilter, setActionTypeFilter] = useState<string>("All");
  const [actorFilter, setActorFilter] = useState<string>("All");
  const [roleTypeFilter, setRoleTypeFilter] = useState<string>("All");
  const [zoneFilter, setZoneFilter] = useState<string>("All");
  const [dateFilter, setDateFilter] = useState<string>("All");
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [isActionTypeDropdownOpen, setIsActionTypeDropdownOpen] =
    useState(false);
  const [isActorDropdownOpen, setIsActorDropdownOpen] = useState(false);
  const [isRoleTypeDropdownOpen, setIsRoleTypeDropdownOpen] = useState(false);
  const [isZoneDropdownOpen, setIsZoneDropdownOpen] = useState(false);
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);

  // Get unique actors
  const uniqueActors = useMemo(() => {
    return Array.from(new Set(logs.map((log) => log.actor))).sort();
  }, [logs]);

  // Filter logs
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        log.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.target?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesActionType =
        actionTypeFilter === "All" || log.actionType === actionTypeFilter;
      const matchesActor = actorFilter === "All" || log.actor === actorFilter;
      const matchesRoleType =
        roleTypeFilter === "All" || log.roleType === roleTypeFilter;
      const matchesZone =
        zoneFilter === "All" || log.zone === zoneFilter || !log.zone;
      const matchesDate = dateFilter === "All"; // Date filtering can be enhanced later

      return (
        matchesSearch &&
        matchesActionType &&
        matchesActor &&
        matchesRoleType &&
        matchesZone &&
        matchesDate
      );
    });
  }, [
    logs,
    searchQuery,
    actionTypeFilter,
    actorFilter,
    roleTypeFilter,
    zoneFilter,
    dateFilter,
  ]);

  // Prevent body scroll when panel is open
  useEffect(() => {
    if (selectedLog) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedLog]);

  const handleExport = () => {
    const csv = [
      [
        "Timestamp",
        "Actor",
        "Action",
        "Action Type",
        "Description",
        "Target",
        "Zone",
        "Role Type",
        "Old Value",
        "New Value",
        "IP Address",
      ],
      ...filteredLogs.map((log) => [
        new Date(log.timestamp).toISOString(),
        log.actor,
        log.action,
        formatActionType(log.actionType),
        log.description,
        log.target || "",
        log.zone ? getZoneDisplayName(log.zone) : "",
        log.roleType || "",
        log.oldValue || "",
        log.newValue || "",
        log.ipAddress || "",
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `activity-log-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full px-6 py-6 relative">
      <div className="max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-manrope font-bold text-[#0f3460] mb-1">
              Activity Log
            </h1>
            <p className="text-sm text-slate-500">
              View system activity, user actions, and audit trail
            </p>
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-[#0f3460] text-white rounded-lg hover:bg-[#1a1a2e] transition-colors font-semibold"
          >
            <Download size={18} />
            Export Logs
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-4 mb-6">
          {/* Search Bar */}
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search logs by actor, action, description, or target..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#efc07b] shadow-sm"
            />
          </div>

          {/* Filter Row */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Action Type Filter */}
            <div className="relative">
              <button
                onClick={() =>
                  setIsActionTypeDropdownOpen(!isActionTypeDropdownOpen)
                }
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors min-w-[160px] text-sm"
              >
                <Filter size={16} />
                <span className="truncate">
                  {actionTypeFilter === "All"
                    ? "Action Type"
                    : formatActionType(actionTypeFilter)}
                </span>
                <ChevronDown size={16} />
              </button>
              {isActionTypeDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsActionTypeDropdownOpen(false)}
                  />
                  <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20 max-h-60 overflow-y-auto">
                    {ACTION_TYPES.map((type) => (
                      <button
                        key={type}
                        onClick={() => {
                          setActionTypeFilter(type);
                          setIsActionTypeDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl text-sm"
                      >
                        {type === "All" ? "All" : formatActionType(type)}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Actor Filter */}
            <div className="relative">
              <button
                onClick={() => setIsActorDropdownOpen(!isActorDropdownOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors min-w-[140px] text-sm"
              >
                <User size={16} />
                <span className="truncate">{actorFilter}</span>
                <ChevronDown size={16} />
              </button>
              {isActorDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsActorDropdownOpen(false)}
                  />
                  <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20 max-h-60 overflow-y-auto">
                    {["All", ...uniqueActors].map((actor) => (
                      <button
                        key={actor}
                        onClick={() => {
                          setActorFilter(actor);
                          setIsActorDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl text-sm"
                      >
                        {actor}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Role Type Filter */}
            <div className="relative">
              <button
                onClick={() =>
                  setIsRoleTypeDropdownOpen(!isRoleTypeDropdownOpen)
                }
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors min-w-[140px] text-sm"
              >
                <Shield size={16} />
                <span className="truncate">{roleTypeFilter}</span>
                <ChevronDown size={16} />
              </button>
              {isRoleTypeDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsRoleTypeDropdownOpen(false)}
                  />
                  <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20 max-h-60 overflow-y-auto">
                    {ROLE_TYPES.map((role) => (
                      <button
                        key={role}
                        onClick={() => {
                          setRoleTypeFilter(role);
                          setIsRoleTypeDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl text-sm"
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Zone Filter */}
            <div className="relative">
              <button
                onClick={() => setIsZoneDropdownOpen(!isZoneDropdownOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors min-w-[140px] text-sm"
              >
                <MapPin size={16} />
                <span className="truncate">
                  {zoneFilter === "All"
                    ? "All zones"
                    : getZoneDisplayName(zoneFilter as ZoneId)}
                </span>
                <ChevronDown size={16} />
              </button>
              {isZoneDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsZoneDropdownOpen(false)}
                  />
                  <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20 max-h-60 overflow-y-auto">
                    {ZONES.map((zone) => (
                      <button
                        key={zone}
                        onClick={() => {
                          setZoneFilter(zone);
                          setIsZoneDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl text-sm"
                      >
                        {zone === "All"
                          ? "All zones"
                          : getZoneDisplayName(zone as ZoneId)}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Date Filter */}
            <div className="relative">
              <button
                onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors min-w-[140px] text-sm"
              >
                <Calendar size={16} />
                <span>{dateFilter}</span>
                <ChevronDown size={16} />
              </button>
              {isDateDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsDateDropdownOpen(false)}
                  />
                  <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20">
                    {[
                      "All",
                      "Today",
                      "Yesterday",
                      "Last 7 days",
                      "Last 30 days",
                    ].map((date) => (
                      <button
                        key={date}
                        onClick={() => {
                          setDateFilter(date);
                          setIsDateDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl text-sm"
                      >
                        {date}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Logs List */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Actor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Target
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Changes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Zone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredLogs.map((log) => {
                  const ActionIcon = getActionIcon(log.actionType);
                  return (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`p-2 rounded-lg ${
                              getActionTypeColor(log.actionType).split(" ")[0]
                            } bg-opacity-10`}
                          >
                            <ActionIcon
                              size={18}
                              className={
                                getActionTypeColor(log.actionType).split(" ")[1]
                              }
                            />
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 text-sm">
                              {log.action}
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-md text-xs font-semibold border ${getActionTypeColor(
                                log.actionType
                              )}`}
                            >
                              {formatActionType(log.actionType)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <User size={14} className="text-slate-400" />
                          <span className="text-sm font-medium text-slate-900">
                            {log.actor}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-700">
                          {log.target || "—"}
                        </span>
                        {log.roleType && (
                          <div className="text-xs text-slate-500 mt-1">
                            {log.roleType}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {log.oldValue && log.newValue ? (
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-slate-500 line-through">
                              {log.oldValue}
                            </span>
                            <ArrowRight size={14} className="text-slate-400" />
                            <span className="font-semibold text-slate-900">
                              {log.newValue}
                            </span>
                          </div>
                        ) : log.newValue ? (
                          <span className="text-sm font-semibold text-slate-900">
                            {log.newValue}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {log.zone ? (
                          <span className="text-sm text-slate-700">
                            {getZoneDisplayName(log.zone)}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Clock size={14} />
                          {formatTimestamp(log.timestamp)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLog(log);
                          }}
                          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Eye size={16} className="text-slate-600" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredLogs.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <Activity size={48} className="mx-auto mb-4 opacity-50" />
                <p>No log entries found matching your criteria</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detail Panel */}
      {selectedLog && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setSelectedLog(null)}
          />
          <div className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
                Log Entry Details
              </h2>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-slate-600" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Action Header */}
              <div className="flex items-start gap-4">
                <div
                  className={`p-3 rounded-xl ${
                    getActionTypeColor(selectedLog.actionType).split(" ")[0]
                  } bg-opacity-10`}
                >
                  {React.createElement(getActionIcon(selectedLog.actionType), {
                    size: 24,
                    className: getActionTypeColor(selectedLog.actionType).split(
                      " "
                    )[1],
                  })}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-manrope font-bold text-slate-900 mb-1">
                    {selectedLog.action}
                  </h3>
                  <p className="text-sm text-slate-600 mb-2">
                    {selectedLog.description}
                  </p>
                  <span
                    className={`inline-block px-3 py-1 rounded-md text-xs font-semibold border ${getActionTypeColor(
                      selectedLog.actionType
                    )}`}
                  >
                    {formatActionType(selectedLog.actionType)}
                  </span>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Actor
                  </div>
                  <div className="flex items-center gap-2">
                    <User size={16} className="text-slate-400" />
                    <span className="font-semibold text-slate-900">
                      {selectedLog.actor}
                    </span>
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Target
                  </div>
                  <span className="font-semibold text-slate-900">
                    {selectedLog.target || "—"}
                  </span>
                </div>
                {selectedLog.roleType && (
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Role Type
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield size={16} className="text-slate-400" />
                      <span className="font-semibold text-slate-900">
                        {selectedLog.roleType}
                      </span>
                    </div>
                  </div>
                )}
                {selectedLog.zone && (
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Zone
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-slate-400" />
                      <span className="font-semibold text-slate-900">
                        {getZoneDisplayName(selectedLog.zone)}
                      </span>
                    </div>
                  </div>
                )}
                <div className="p-4 bg-slate-50 rounded-xl">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Timestamp
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-slate-400" />
                    <span className="font-semibold text-slate-900">
                      {new Date(selectedLog.timestamp).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
                {selectedLog.ipAddress && (
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      IP Address
                    </div>
                    <span className="font-semibold text-slate-900">
                      {selectedLog.ipAddress}
                    </span>
                  </div>
                )}
              </div>

              {/* Value Changes */}
              {(selectedLog.oldValue || selectedLog.newValue) && (
                <div className="p-4 bg-slate-50 rounded-xl">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    Value Changes
                  </div>
                  <div className="flex items-center gap-3">
                    {selectedLog.oldValue && (
                      <div className="flex-1 p-3 bg-white rounded-lg border border-slate-200">
                        <div className="text-xs text-slate-500 mb-1">
                          Old Value
                        </div>
                        <div className="font-semibold text-slate-700 line-through">
                          {selectedLog.oldValue}
                        </div>
                      </div>
                    )}
                    {selectedLog.oldValue && selectedLog.newValue && (
                      <ArrowRight size={20} className="text-slate-400" />
                    )}
                    {selectedLog.newValue && (
                      <div className="flex-1 p-3 bg-white rounded-lg border border-[#0f3460]">
                        <div className="text-xs text-slate-500 mb-1">
                          New Value
                        </div>
                        <div className="font-semibold text-[#0f3460]">
                          {selectedLog.newValue}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Full Description */}
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Full Description
                </div>
                <p className="text-sm text-slate-700">
                  {selectedLog.description}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
