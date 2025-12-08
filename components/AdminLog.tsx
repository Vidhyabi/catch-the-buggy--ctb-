import React, { useState, useMemo } from "react";
import {
  Search,
  Download,
  Filter,
  User,
  Clock,
  Activity,
  ChevronDown,
} from "lucide-react";

interface LogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  type: "create" | "update" | "delete" | "login" | "logout" | "system";
  details: string;
  ipAddress?: string;
}

// Mock log data
const MOCK_LOGS: LogEntry[] = [
  {
    id: "L001",
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    user: "John Smith",
    action: "Created request",
    type: "create",
    details: "Request #R001 created for VIP guest",
    ipAddress: "192.168.1.100",
  },
  {
    id: "L002",
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    user: "Sarah Johnson",
    action: "Updated user",
    type: "update",
    details: "Updated user profile for Mike Williams",
    ipAddress: "192.168.1.101",
  },
  {
    id: "L003",
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
    user: "System",
    action: "System alert",
    type: "system",
    details: "Maintenance task completed for Buggy A3",
  },
  {
    id: "L004",
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    user: "David Brown",
    action: "Logged in",
    type: "login",
    details: "User logged in from Zone C",
    ipAddress: "192.168.1.102",
  },
  {
    id: "L005",
    timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
    user: "Emily Davis",
    action: "Deleted request",
    type: "delete",
    details: "Request #R005 deleted",
    ipAddress: "192.168.1.103",
  },
  {
    id: "L006",
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    user: "Mike Williams",
    action: "Updated buggy status",
    type: "update",
    details: "Buggy B12 status changed to In Service",
    ipAddress: "192.168.1.104",
  },
  {
    id: "L007",
    timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
    user: "System",
    action: "System backup",
    type: "system",
    details: "Daily backup completed successfully",
  },
  {
    id: "L008",
    timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
    user: "Richard Martinez",
    action: "Logged out",
    type: "logout",
    details: "User logged out",
    ipAddress: "192.168.1.105",
  },
];

const ACTION_TYPES = [
  "All",
  "create",
  "update",
  "delete",
  "login",
  "logout",
  "system",
];

export const AdminLog: React.FC = () => {
  const [logs] = useState<LogEntry[]>(MOCK_LOGS);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [userFilter, setUserFilter] = useState<string>("All");
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  // Get unique users
  const uniqueUsers = useMemo(() => {
    return Array.from(new Set(logs.map((log) => log.user))).sort();
  }, [logs]);

  // Filter logs
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.details.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === "All" || log.type === typeFilter;
      const matchesUser = userFilter === "All" || log.user === userFilter;
      return matchesSearch && matchesType && matchesUser;
    });
  }, [logs, searchQuery, typeFilter, userFilter]);

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getActionTypeColor = (type: string) => {
    switch (type) {
      case "create":
        return "bg-green-100 text-green-700 border-green-200";
      case "update":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "delete":
        return "bg-red-100 text-red-700 border-red-200";
      case "login":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "logout":
        return "bg-slate-100 text-slate-700 border-slate-200";
      case "system":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const handleExport = () => {
    // In a real app, this would export to CSV/JSON
    const csv = [
      ["Timestamp", "User", "Action", "Type", "Details", "IP Address"],
      ...filteredLogs.map((log) => [
        new Date(log.timestamp).toISOString(),
        log.user,
        log.action,
        log.type,
        log.details,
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
    <div className="w-full px-6 py-6">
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
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search logs by user, action, or details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#efc07b] shadow-sm"
            />
          </div>
          <div className="relative">
            <button
              onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors min-w-[150px]"
            >
              <Filter size={16} />
              <span>{typeFilter}</span>
              <ChevronDown size={16} />
            </button>
            {isTypeDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsTypeDropdownOpen(false)}
                />
                <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20">
                  {ACTION_TYPES.map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        setTypeFilter(type);
                        setIsTypeDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl capitalize"
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="relative">
            <button
              onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors min-w-[150px]"
            >
              <User size={16} />
              <span>{userFilter}</span>
              <ChevronDown size={16} />
            </button>
            {isUserDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsUserDropdownOpen(false)}
                />
                <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20 max-h-60 overflow-y-auto">
                  {["All", ...uniqueUsers].map((user) => (
                    <button
                      key={user}
                      onClick={() => {
                        setUserFilter(user);
                        setIsUserDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl"
                    >
                      {user}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Logs List */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    IP Address
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Clock size={14} />
                        {formatTimestamp(log.timestamp)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-slate-400" />
                        <span className="font-semibold text-slate-900">
                          {log.user}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-md text-xs font-semibold border capitalize ${getActionTypeColor(
                          log.type
                        )}`}
                      >
                        {log.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">
                        {log.details}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-500">
                        {log.ipAddress || "—"}
                      </span>
                    </td>
                  </tr>
                ))}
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
    </div>
  );
};
