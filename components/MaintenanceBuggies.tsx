import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  Filter,
  Car,
  Battery,
  Wrench,
  AlertTriangle,
  Clock,
  User,
  CheckCircle,
  Play,
  Pause,
  Eye,
  Calendar,
  Package,
  Zap,
  Settings,
  ChevronDown,
  X,
  Image as ImageIcon,
  FileText,
  TrendingUp,
} from "lucide-react";
import { ZoneId, BuggyStatus } from "../types";

// Maintenance-specific buggy interface
interface MaintenanceBuggy {
  id: string;
  zone: ZoneId;
  status:
    | "Pending"
    | "Assigned"
    | "In Progress"
    | "Waiting for Parts"
    | "Completed";
  priority: "Critical" | "High" | "Normal" | "Low";
  maintenanceType: "Breakdown" | "Battery" | "Tyre" | "Cleaning" | "Scheduled";
  issueSummary: string;
  fullDescription?: string;
  assignedTechnician?: string;
  technicianAvatar?: string;
  timeRaised: string;
  expectedCompletion?: string;
  battery?: number;
  mileage?: number;
  lastServiced?: string;
  year?: number;
  partsRequired?: string[];
  photos?: { before?: string; after?: string };
  notes?: string[];
  maintenanceHistory?: Array<{
    date: string;
    type: string;
    technician: string;
    notes: string;
  }>;
}

// Mock data
const MOCK_MAINTENANCE_BUGGIES: MaintenanceBuggy[] = [
  {
    id: "A3",
    zone: ZoneId.A,
    status: "In Progress",
    priority: "Critical",
    maintenanceType: "Battery",
    issueSummary: "Battery replacement required",
    fullDescription:
      "Battery completely drained. Requires immediate replacement with new 48V battery pack.",
    assignedTechnician: "John Smith",
    technicianAvatar: "https://i.pravatar.cc/150?img=1",
    timeRaised: "2 hours ago",
    expectedCompletion: "4 hours",
    battery: 0,
    mileage: 4500,
    lastServiced: "2023-12-20",
    year: 2022,
    partsRequired: ["48V Battery Pack", "Battery Connector"],
    notes: ["Driver reported sudden power loss", "Battery tested - no charge"],
  },
  {
    id: "B3",
    zone: ZoneId.B,
    status: "Assigned",
    priority: "High",
    maintenanceType: "Breakdown",
    issueSummary: "Motor inspection needed",
    fullDescription:
      "Motor making unusual noise. Requires inspection and possible replacement.",
    assignedTechnician: "Mike Johnson",
    technicianAvatar: "https://i.pravatar.cc/150?img=3",
    timeRaised: "3 hours ago",
    expectedCompletion: "6 hours",
    mileage: 5200,
    lastServiced: "2023-11-15",
    year: 2022,
    partsRequired: ["Motor Assembly", "Bearing Set"],
  },
  {
    id: "C5",
    zone: ZoneId.C,
    status: "Pending",
    priority: "Normal",
    maintenanceType: "Tyre",
    issueSummary: "Tyre puncture - rear left",
    fullDescription: "Flat tyre on rear left wheel. Requires replacement.",
    timeRaised: "1 hour ago",
    battery: 85,
    mileage: 2300,
    partsRequired: ["Tyre - 10 inch", "Inner Tube"],
  },
  {
    id: "D2",
    zone: ZoneId.D,
    status: "Waiting for Parts",
    priority: "High",
    maintenanceType: "Breakdown",
    issueSummary: "Electrical fault in control panel",
    fullDescription: "Control panel not responding. Suspected wiring issue.",
    assignedTechnician: "Sarah Williams",
    technicianAvatar: "https://i.pravatar.cc/150?img=2",
    timeRaised: "5 hours ago",
    expectedCompletion: "Pending parts",
    partsRequired: ["Control Panel", "Wiring Harness"],
  },
  {
    id: "E1",
    zone: ZoneId.E,
    status: "Pending",
    priority: "Low",
    maintenanceType: "Cleaning",
    issueSummary: "Deep cleaning required",
    fullDescription: "Interior and exterior deep clean after beach service.",
    timeRaised: "30 mins ago",
    battery: 78,
    mileage: 1800,
  },
  {
    id: "F4",
    zone: ZoneId.F,
    status: "Pending",
    priority: "Normal",
    maintenanceType: "Scheduled",
    issueSummary: "Routine service due",
    fullDescription:
      "Scheduled maintenance - oil change, brake check, tire rotation.",
    timeRaised: "1 day ago",
    battery: 92,
    mileage: 1500,
    lastServiced: "2024-01-10",
    partsRequired: ["Engine Oil", "Brake Pads"],
  },
];

// Filter category type
type FilterCategory =
  | "All"
  | "In Maintenance"
  | "Breakdowns"
  | "Battery Issues"
  | "Tyre Issues"
  | "Cleaning";

// Get priority color
const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case "Critical":
      return "#ff5f56"; // Red
    case "High":
      return "#F6A723"; // Orange
    case "Normal":
      return "#61b5ff"; // Blue
    case "Low":
      return "#65d686"; // Green
    default:
      return "#dfe6f2";
  }
};

// Get status color
const getStatusColor = (status: string): string => {
  switch (status) {
    case "Pending":
      return "#ffdd63"; // Yellow
    case "Assigned":
      return "#61b5ff"; // Blue
    case "In Progress":
      return "#F6A723"; // Orange
    case "Waiting for Parts":
      return "#8F7FD3"; // Purple
    case "Completed":
      return "#65d686"; // Green
    default:
      return "#dfe6f2";
  }
};

// Get maintenance type icon
const getMaintenanceTypeIcon = (type: string) => {
  switch (type) {
    case "Battery":
      return Battery;
    case "Tyre":
      return Car;
    case "Breakdown":
      return AlertTriangle;
    case "Cleaning":
      return Zap;
    case "Scheduled":
      return Calendar;
    default:
      return Wrench;
  }
};

// Maintenance Buggy Card Component
const MaintenanceBuggyCard: React.FC<{
  buggy: MaintenanceBuggy;
  onCardClick: (buggy: MaintenanceBuggy) => void;
}> = ({ buggy, onCardClick }) => {
  const priorityColor = getPriorityColor(buggy.priority);
  const statusColor = getStatusColor(buggy.status);
  const TypeIcon = getMaintenanceTypeIcon(buggy.maintenanceType);

  return (
    <div
      className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer border-2"
      style={{
        borderColor: priorityColor,
        boxShadow: `0 0 0 1px ${priorityColor}40, 0 4px 6px -1px rgba(0, 0, 0, 0.1)`,
      }}
      onClick={() => onCardClick(buggy)}
    >
      {/* Header: Buggy ID with Priority Glow */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-slate-100 border-2 border-slate-200 flex items-center justify-center">
            <Car size={20} className="text-slate-600" />
          </div>
          <div>
            <h3 className="text-lg font-manrope font-bold text-[#0f3460]">
              {buggy.id}
            </h3>
            <p className="text-xs text-slate-500 font-inter">
              Zone {buggy.zone}
            </p>
          </div>
        </div>
        <div
          className="w-3 h-3 rounded-full"
          style={{
            backgroundColor: priorityColor,
            boxShadow: `0 0 8px ${priorityColor}80`,
          }}
        />
      </div>

      {/* Maintenance Type Badge */}
      <div className="flex items-center gap-2 mb-3">
        <div
          className="p-1.5 rounded-lg"
          style={{ backgroundColor: `${priorityColor}15` }}
        >
          <TypeIcon size={14} style={{ color: priorityColor }} />
        </div>
        <span
          className="px-2 py-1 rounded-md text-xs font-semibold"
          style={{
            backgroundColor: `${priorityColor}20`,
            color: priorityColor,
          }}
        >
          {buggy.maintenanceType}
        </span>
        <span
          className="px-2 py-1 rounded-md text-xs font-semibold border"
          style={{
            backgroundColor: `${statusColor}20`,
            color: statusColor,
            borderColor: statusColor,
          }}
        >
          {buggy.status}
        </span>
      </div>

      {/* Issue Summary */}
      <p className="text-sm font-semibold text-slate-900 mb-2">
        {buggy.issueSummary}
      </p>

      {/* Assigned Technician */}
      {buggy.assignedTechnician && (
        <div className="flex items-center gap-2 mb-3 p-2 bg-slate-50 rounded-lg">
          <img
            src={buggy.technicianAvatar}
            alt={buggy.assignedTechnician}
            className="w-8 h-8 rounded-full object-cover border border-slate-200"
          />
          <div className="flex-1">
            <p className="text-xs font-semibold text-slate-900">
              {buggy.assignedTechnician}
            </p>
            <p className="text-xs text-slate-500">Assigned Technician</p>
          </div>
        </div>
      )}

      {/* Time Info */}
      <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
        <div className="flex items-center gap-1">
          <Clock size={12} />
          <span>Raised: {buggy.timeRaised}</span>
        </div>
        {buggy.expectedCompletion && (
          <div className="flex items-center gap-1">
            <Calendar size={12} />
            <span>ETA: {buggy.expectedCompletion}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 mt-4">
        {buggy.status === "Pending" && (
          <button
            className="flex-1 py-2 bg-[#0f3460] text-white text-xs font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors flex items-center justify-center gap-1"
            onClick={(e) => {
              e.stopPropagation();
              // Handle accept job
            }}
          >
            <CheckCircle size={14} />
            Accept Job
          </button>
        )}
        {buggy.status === "Assigned" && (
          <button
            className="flex-1 py-2 bg-[#0f3460] text-white text-xs font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors flex items-center justify-center gap-1"
            onClick={(e) => {
              e.stopPropagation();
              // Handle start
            }}
          >
            <Play size={14} />
            Start
          </button>
        )}
        {buggy.status === "In Progress" && (
          <>
            <button
              className="flex-1 py-2 bg-slate-400 text-white text-xs font-semibold rounded-lg hover:bg-slate-500 transition-colors flex items-center justify-center gap-1"
              onClick={(e) => {
                e.stopPropagation();
                // Handle pause
              }}
            >
              <Pause size={14} />
              Pause
            </button>
            <button
              className="flex-1 py-2 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-1"
              onClick={(e) => {
                e.stopPropagation();
                // Handle complete
              }}
            >
              <CheckCircle size={14} />
              Complete
            </button>
          </>
        )}
        <button
          className="px-3 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-200 transition-colors flex items-center justify-center"
          onClick={(e) => {
            e.stopPropagation();
            // Handle view details
          }}
        >
          <Eye size={14} />
        </button>
      </div>
    </div>
  );
};

// Buggy Details Panel Component
const BuggyDetailsPanel: React.FC<{
  buggy: MaintenanceBuggy | null;
  onClose: () => void;
}> = ({ buggy, onClose }) => {
  if (!buggy) return null;

  const priorityColor = getPriorityColor(buggy.priority);
  const statusColor = getStatusColor(buggy.status);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-slate-100 border-2 border-slate-200 flex items-center justify-center">
            <Car size={24} className="text-slate-600" />
          </div>
          <div>
            <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
              Buggy {buggy.id}
            </h2>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
              Zone {buggy.zone} • Maintenance Details
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Current Issue */}
        <div>
          <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
            Current Issue
          </h3>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <span
                className="px-3 py-1 rounded-full text-xs font-bold"
                style={{
                  backgroundColor: `${priorityColor}20`,
                  color: priorityColor,
                }}
              >
                {buggy.priority} Priority
              </span>
              <span
                className="px-3 py-1 rounded-full text-xs font-bold border"
                style={{
                  backgroundColor: `${statusColor}20`,
                  color: statusColor,
                  borderColor: statusColor,
                }}
              >
                {buggy.status}
              </span>
            </div>
            <p className="text-sm text-slate-700 mb-2">
              <strong>Type:</strong> {buggy.maintenanceType}
            </p>
            <p className="text-sm text-slate-700 mb-2">
              <strong>Summary:</strong> {buggy.issueSummary}
            </p>
            {buggy.fullDescription && (
              <p className="text-sm text-slate-600 mt-2">
                {buggy.fullDescription}
              </p>
            )}
          </div>
        </div>

        {/* Assigned Technician */}
        {buggy.assignedTechnician && (
          <div>
            <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
              Assigned Technician
            </h3>
            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <img
                src={buggy.technicianAvatar}
                alt={buggy.assignedTechnician}
                className="w-12 h-12 rounded-full object-cover border-2 border-slate-200"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {buggy.assignedTechnician}
                </p>
                <p className="text-xs text-slate-500">Technician</p>
              </div>
            </div>
          </div>
        )}

        {/* Parts Required */}
        {buggy.partsRequired && buggy.partsRequired.length > 0 && (
          <div>
            <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
              Parts Required
            </h3>
            <div className="space-y-2">
              {buggy.partsRequired.map((part, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200"
                >
                  <Package size={16} className="text-slate-600" />
                  <span className="text-sm text-slate-700">{part}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {buggy.notes && buggy.notes.length > 0 && (
          <div>
            <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
              Notes
            </h3>
            <div className="space-y-2">
              {buggy.notes.map((note, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-50 rounded-lg border border-slate-200"
                >
                  <p className="text-sm text-slate-700">{note}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Maintenance History */}
        {buggy.maintenanceHistory && buggy.maintenanceHistory.length > 0 && (
          <div>
            <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
              Maintenance History
            </h3>
            <div className="space-y-3">
              {buggy.maintenanceHistory.map((entry, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-slate-50 rounded-lg border border-slate-200"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {entry.type}
                    </span>
                    <span className="text-xs text-slate-500">{entry.date}</span>
                  </div>
                  <p className="text-xs text-slate-600 mb-1">
                    Technician: {entry.technician}
                  </p>
                  <p className="text-sm text-slate-700">{entry.notes}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timeline */}
        <div>
          <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
            Timeline
          </h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Issue Reported
                </p>
                <p className="text-xs text-slate-500">{buggy.timeRaised}</p>
              </div>
            </div>
            {buggy.assignedTechnician && (
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Assigned to {buggy.assignedTechnician}
                  </p>
                  <p className="text-xs text-slate-500">Assigned</p>
                </div>
              </div>
            )}
            {buggy.expectedCompletion && (
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Expected Completion
                  </p>
                  <p className="text-xs text-slate-500">
                    {buggy.expectedCompletion}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-6 border-t border-slate-200 flex gap-3">
        {buggy.status === "Pending" && (
          <button className="flex-1 py-3 bg-[#0f3460] text-white font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors">
            Accept Job
          </button>
        )}
        {buggy.status === "Assigned" && (
          <button className="flex-1 py-3 bg-[#0f3460] text-white font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors">
            Start Work
          </button>
        )}
        {buggy.status === "In Progress" && (
          <>
            <button className="flex-1 py-3 bg-slate-400 text-white font-semibold rounded-lg hover:bg-slate-500 transition-colors">
              Pause
            </button>
            <button className="flex-1 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors">
              Mark Completed
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export const MaintenanceBuggies: React.FC = () => {
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBuggy, setSelectedBuggy] = useState<MaintenanceBuggy | null>(
    null
  );
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<{
    priority?: string;
    status?: string;
    zone?: string;
    technician?: string;
  }>({});
  const filterRef = useRef<HTMLDivElement>(null);

  // Prevent body scroll when panel is open
  useEffect(() => {
    if (selectedBuggy) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedBuggy]);

  // Filter buggies by category
  const filteredByCategory = useMemo(() => {
    if (selectedCategory === "All") return MOCK_MAINTENANCE_BUGGIES;
    if (selectedCategory === "In Maintenance") return MOCK_MAINTENANCE_BUGGIES;

    const categoryMap: Record<FilterCategory, string> = {
      All: "",
      "In Maintenance": "",
      Breakdowns: "Breakdown",
      "Battery Issues": "Battery",
      "Tyre Issues": "Tyre",
      Cleaning: "Cleaning",
    };

    return MOCK_MAINTENANCE_BUGGIES.filter(
      (buggy) => buggy.maintenanceType === categoryMap[selectedCategory]
    );
  }, [selectedCategory]);

  // Apply search and filters
  const filteredBuggies = useMemo(() => {
    return filteredByCategory.filter((buggy) => {
      // Search filter
      const matchesSearch =
        buggy.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        buggy.issueSummary.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      // Priority filter
      if (activeFilters.priority && buggy.priority !== activeFilters.priority) {
        return false;
      }

      // Status filter
      if (activeFilters.status && buggy.status !== activeFilters.status) {
        return false;
      }

      // Zone filter
      if (activeFilters.zone && buggy.zone !== activeFilters.zone) {
        return false;
      }

      // Technician filter
      if (
        activeFilters.technician &&
        buggy.assignedTechnician !== activeFilters.technician
      ) {
        return false;
      }

      return true;
    });
  }, [filteredByCategory, searchQuery, activeFilters]);

  // Group by maintenance type
  const groupedBuggies = useMemo(() => {
    const groups: Record<string, MaintenanceBuggy[]> = {
      Breakdown: [],
      Battery: [],
      Tyre: [],
      Cleaning: [],
      Scheduled: [],
    };

    filteredBuggies.forEach((buggy) => {
      groups[buggy.maintenanceType].push(buggy);
    });

    return groups;
  }, [filteredBuggies]);

  // Stats
  const stats = useMemo(() => {
    const total = MOCK_MAINTENANCE_BUGGIES.length;
    const breakdowns = MOCK_MAINTENANCE_BUGGIES.filter(
      (b) => b.maintenanceType === "Breakdown"
    ).length;
    const battery = MOCK_MAINTENANCE_BUGGIES.filter(
      (b) => b.maintenanceType === "Battery"
    ).length;
    const tyre = MOCK_MAINTENANCE_BUGGIES.filter(
      (b) => b.maintenanceType === "Tyre"
    ).length;
    const cleaning = MOCK_MAINTENANCE_BUGGIES.filter(
      (b) => b.maintenanceType === "Cleaning"
    ).length;

    return { total, breakdowns, battery, tyre, cleaning };
  }, []);

  // Close filter dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full h-full">
      <div
        className={`w-full px-6 py-6 space-y-6 ${
          selectedBuggy ? "pr-[416px]" : ""
        } transition-all duration-300`}
      >
        {/* Filter Cards - Clickable Stats Cards */}
        <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {/* All Card */}
          <button
            onClick={() => setSelectedCategory("All")}
            className={`
            flex-shrink-0 bg-white rounded-xl p-4 border-2 transition-all cursor-pointer min-w-[160px]
            ${
              selectedCategory === "All"
                ? "border-[#0A2640] shadow-md"
                : "border-slate-200 hover:border-slate-300 hover:shadow-md"
            }
          `}
            aria-pressed={selectedCategory === "All"}
            aria-label="Filter: All maintenance items"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-100 rounded-lg">
                <Wrench size={16} className="text-slate-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-600 uppercase">
                  All
                </p>
                <p className="text-xl font-manrope font-bold text-slate-900">
                  {stats.total}
                </p>
              </div>
            </div>
          </button>

          {/* In Maintenance Card */}
          <button
            onClick={() =>
              setSelectedCategory(
                selectedCategory === "In Maintenance" ? "All" : "In Maintenance"
              )
            }
            className={`
            flex-shrink-0 bg-white rounded-xl p-4 border-2 transition-all cursor-pointer min-w-[160px]
            ${
              selectedCategory === "In Maintenance"
                ? "border-[#0A2640] shadow-md"
                : "border-slate-200 hover:border-slate-300 hover:shadow-md"
            }
          `}
            aria-pressed={selectedCategory === "In Maintenance"}
            aria-label="Filter: In Maintenance"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <Wrench size={16} className="text-red-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-600 uppercase">
                  In Maintenance
                </p>
                <p className="text-xl font-manrope font-bold text-slate-900">
                  {stats.total}
                </p>
              </div>
            </div>
          </button>

          {/* Breakdowns Card */}
          <button
            onClick={() =>
              setSelectedCategory(
                selectedCategory === "Breakdowns" ? "All" : "Breakdowns"
              )
            }
            className={`
            flex-shrink-0 bg-white rounded-xl p-4 border-2 transition-all cursor-pointer min-w-[160px]
            ${
              selectedCategory === "Breakdowns"
                ? "border-[#0A2640] shadow-md"
                : "border-slate-200 hover:border-slate-300 hover:shadow-md"
            }
          `}
            aria-pressed={selectedCategory === "Breakdowns"}
            aria-label="Filter: Breakdowns"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <AlertTriangle size={16} className="text-orange-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-600 uppercase">
                  Breakdowns
                </p>
                <p className="text-xl font-manrope font-bold text-slate-900">
                  {stats.breakdowns}
                </p>
              </div>
            </div>
          </button>

          {/* Battery Issues Card */}
          <button
            onClick={() =>
              setSelectedCategory(
                selectedCategory === "Battery Issues" ? "All" : "Battery Issues"
              )
            }
            className={`
            flex-shrink-0 bg-white rounded-xl p-4 border-2 transition-all cursor-pointer min-w-[160px]
            ${
              selectedCategory === "Battery Issues"
                ? "border-[#0A2640] shadow-md"
                : "border-slate-200 hover:border-slate-300 hover:shadow-md"
            }
          `}
            aria-pressed={selectedCategory === "Battery Issues"}
            aria-label="Filter: Battery Issues"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Battery size={16} className="text-yellow-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-600 uppercase">
                  Battery Issues
                </p>
                <p className="text-xl font-manrope font-bold text-slate-900">
                  {stats.battery}
                </p>
              </div>
            </div>
          </button>

          {/* Tyre Issues Card */}
          <button
            onClick={() =>
              setSelectedCategory(
                selectedCategory === "Tyre Issues" ? "All" : "Tyre Issues"
              )
            }
            className={`
            flex-shrink-0 bg-white rounded-xl p-4 border-2 transition-all cursor-pointer min-w-[160px]
            ${
              selectedCategory === "Tyre Issues"
                ? "border-[#0A2640] shadow-md"
                : "border-slate-200 hover:border-slate-300 hover:shadow-md"
            }
          `}
            aria-pressed={selectedCategory === "Tyre Issues"}
            aria-label="Filter: Tyre Issues"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Car size={16} className="text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-600 uppercase">
                  Tyre Issues
                </p>
                <p className="text-xl font-manrope font-bold text-slate-900">
                  {stats.tyre}
                </p>
              </div>
            </div>
          </button>

          {/* Cleaning Card */}
          <button
            onClick={() =>
              setSelectedCategory(
                selectedCategory === "Cleaning" ? "All" : "Cleaning"
              )
            }
            className={`
            flex-shrink-0 bg-white rounded-xl p-4 border-2 transition-all cursor-pointer min-w-[160px]
            ${
              selectedCategory === "Cleaning"
                ? "border-[#0A2640] shadow-md"
                : "border-slate-200 hover:border-slate-300 hover:shadow-md"
            }
          `}
            aria-pressed={selectedCategory === "Cleaning"}
            aria-label="Filter: Cleaning"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Zap size={16} className="text-green-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-600 uppercase">
                  Cleaning
                </p>
                <p className="text-xl font-manrope font-bold text-slate-900">
                  {stats.cleaning}
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search buggy ID or issue..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#efc07b] shadow-sm transition-all"
            />
          </div>
          <div className="relative" ref={filterRef}>
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`
              flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all
              ${
                Object.keys(activeFilters).length > 0
                  ? "bg-[#efc07b] text-[#0f3460] border-[#efc07b]"
                  : "bg-white text-slate-600 border-slate-200 hover:border-[#efc07b]/50"
              }
            `}
            >
              <Filter size={16} />
              Filters
              {Object.keys(activeFilters).length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#0f3460] text-white text-xs">
                  {Object.keys(activeFilters).length}
                </span>
              )}
            </button>
            {isFilterOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-4 space-y-4">
                {/* Priority Filter */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">
                    Priority
                  </label>
                  <select
                    value={activeFilters.priority || ""}
                    onChange={(e) =>
                      setActiveFilters((prev) => ({
                        ...prev,
                        priority: e.target.value || undefined,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  >
                    <option value="">All Priorities</option>
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Normal">Normal</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                {/* Status Filter */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">
                    Status
                  </label>
                  <select
                    value={activeFilters.status || ""}
                    onChange={(e) =>
                      setActiveFilters((prev) => ({
                        ...prev,
                        status: e.target.value || undefined,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  >
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Waiting for Parts">Waiting for Parts</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                {/* Zone Filter */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">
                    Zone
                  </label>
                  <select
                    value={activeFilters.zone || ""}
                    onChange={(e) =>
                      setActiveFilters((prev) => ({
                        ...prev,
                        zone: e.target.value || undefined,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  >
                    <option value="">All Zones</option>
                    {Object.values(ZoneId).map((zone) => (
                      <option key={zone} value={zone}>
                        Zone {zone}
                      </option>
                    ))}
                  </select>
                </div>
                {/* Technician Filter */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">
                    Technician
                  </label>
                  <select
                    value={activeFilters.technician || ""}
                    onChange={(e) =>
                      setActiveFilters((prev) => ({
                        ...prev,
                        technician: e.target.value || undefined,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  >
                    <option value="">All Technicians</option>
                    <option value="John Smith">John Smith</option>
                    <option value="Mike Johnson">Mike Johnson</option>
                    <option value="Sarah Williams">Sarah Williams</option>
                  </select>
                </div>
                {/* Clear Filters */}
                {Object.keys(activeFilters).length > 0 && (
                  <button
                    onClick={() => setActiveFilters({})}
                    className="w-full py-2 text-xs text-red-500 hover:text-red-600 font-semibold"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Buggy Cards - Grouped by Maintenance Type */}
        <div className="space-y-6">
          {selectedCategory === "All" ? (
            // Show grouped by type
            Object.entries(groupedBuggies).map(([type, buggies]) => {
              if (buggies.length === 0) return null;
              return (
                <div key={type}>
                  <div className="flex items-center gap-3 mb-4">
                    <h3 className="text-lg font-manrope font-bold text-[#0f3460]">
                      {type === "Breakdown"
                        ? "Breakdowns"
                        : type === "Battery"
                        ? "Battery Issues"
                        : type === "Tyre"
                        ? "Tyre Issues"
                        : type === "Cleaning"
                        ? "Cleaning"
                        : "Scheduled Maintenance"}
                    </h3>
                    <div className="h-px flex-1 bg-slate-200"></div>
                    <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                      {buggies.length}{" "}
                      {buggies.length === 1 ? "Buggy" : "Buggies"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {buggies.map((buggy) => (
                      <MaintenanceBuggyCard
                        key={buggy.id}
                        buggy={buggy}
                        onCardClick={setSelectedBuggy}
                      />
                    ))}
                  </div>
                </div>
              );
            })
          ) : // Show filtered by category (no grouping when filtered)
          filteredBuggies.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBuggies.map((buggy) => (
                <MaintenanceBuggyCard
                  key={buggy.id}
                  buggy={buggy}
                  onCardClick={setSelectedBuggy}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400 bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <Wrench size={48} className="mb-4 opacity-50" />
              <p className="text-lg font-semibold font-manrope">
                No buggies found
              </p>
              <p className="text-sm">Try adjusting your filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Side Panel - Buggy Details */}
      {selectedBuggy && (
        <div
          className={`
            fixed top-16 right-0 h-[calc(100vh-4rem)] w-[400px] 
            bg-white shadow-2xl border-l border-slate-200 
            transform transition-transform duration-300 ease-in-out z-40
            translate-x-0 overflow-hidden
          `}
          onWheel={(e) => {
            // Prevent page scroll when scrolling in panel
            e.stopPropagation();
          }}
        >
          <BuggyDetailsPanel
            buggy={selectedBuggy}
            onClose={() => setSelectedBuggy(null)}
          />
        </div>
      )}
    </div>
  );
};
