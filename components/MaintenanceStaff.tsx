import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  User,
  Phone,
  Wrench,
  Car,
  Battery,
  AlertTriangle,
  Clock,
  X,
  CheckCircle,
  Zap,
  Settings,
  Calendar,
  Package,
  Eye,
  MapPin,
} from "lucide-react";
import { StaffStatus, StaffRole, ZoneId } from "../types";

// Enhanced maintenance staff interface
interface MaintenanceTask {
  buggyId: string;
  issueType: string;
  status: "Pending" | "In Progress" | "Waiting for Parts" | "Completed";
  eta: string;
  priority: "Critical" | "High" | "Normal" | "Low";
  maintenanceType:
    | "Breakdown"
    | "Battery"
    | "Tyre"
    | "Cleaning"
    | "Scheduled"
    | "Electrical"
    | "Mechanical";
  issueSummary: string;
  taskStartTime?: string;
}

interface MaintenanceStaffMember {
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
  taskHistory: Array<{
    id: string;
    date: string;
    task: string;
    status: string;
  }>;
  // Maintenance-specific fields
  currentTaskPriority?: "Critical" | "High" | "Normal" | "Low";
  taskStartTime?: string;
  taskList?: MaintenanceTask[];
  assignedBuggies?: string[];
}

// Mock data
const MOCK_MAINTENANCE_STAFF: MaintenanceStaffMember[] = [
  {
    id: "S201",
    name: "Daniel Allen",
    employeeId: "EMP-201",
    avatar: "https://i.pravatar.cc/150?img=27",
    role: StaffRole.Maintenance,
    status: StaffStatus.Active,
    assignedBuggy: "A3",
    currentTask: "Battery replacement required",
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0301",
    assignedZone: ZoneId.A,
    taskHistory: [],
    currentTaskPriority: "Critical",
    taskStartTime: "2 hours ago",
    taskList: [
      {
        buggyId: "A3",
        issueType: "Battery",
        status: "In Progress",
        eta: "2 hours",
        priority: "Critical",
        maintenanceType: "Battery",
        issueSummary: "Battery replacement required",
        taskStartTime: "2 hours ago",
      },
    ],
  },
  {
    id: "S202",
    name: "Nancy Young",
    employeeId: "EMP-202",
    avatar: "https://i.pravatar.cc/150?img=28",
    role: StaffRole.Maintenance,
    status: StaffStatus.Break,
    assignedBuggy: "B2",
    currentTask: "Brake fix",
    lastUpdated: "Just now",
    contactNumber: "+1-555-0302",
    assignedZone: ZoneId.B,
    taskHistory: [],
    currentTaskPriority: "High",
    taskStartTime: "1 hour ago",
    taskList: [
      {
        buggyId: "B2",
        issueType: "Mechanical",
        status: "In Progress",
        eta: "3 hours",
        priority: "High",
        maintenanceType: "Mechanical",
        issueSummary: "Brake system repair",
        taskStartTime: "1 hour ago",
      },
    ],
  },
  {
    id: "S203",
    name: "Matthew King",
    employeeId: "EMP-203",
    avatar: "https://i.pravatar.cc/150?img=29",
    role: StaffRole.Maintenance,
    status: StaffStatus.Active,
    assignedBuggy: "C5",
    currentTask: "Charging port issue",
    lastUpdated: "2 mins ago",
    contactNumber: "+1-555-0303",
    assignedZone: ZoneId.C,
    taskHistory: [],
    currentTaskPriority: "Normal",
    taskStartTime: "30 mins ago",
    taskList: [
      {
        buggyId: "C5",
        issueType: "Electrical",
        status: "In Progress",
        eta: "1 hour",
        priority: "Normal",
        maintenanceType: "Electrical",
        issueSummary: "Charging port repair",
        taskStartTime: "30 mins ago",
      },
      {
        buggyId: "C7",
        issueType: "Tyre",
        status: "Pending",
        eta: "2 hours",
        priority: "Normal",
        maintenanceType: "Tyre",
        issueSummary: "Tyre replacement",
      },
    ],
  },
  {
    id: "S204",
    name: "Betty Wright",
    employeeId: "EMP-204",
    avatar: "https://i.pravatar.cc/150?img=30",
    role: StaffRole.Maintenance,
    status: StaffStatus.Active,
    assignedBuggy: null,
    currentTask: null,
    lastUpdated: "22 mins ago",
    contactNumber: "+1-555-0304",
    assignedZone: ZoneId.D,
    taskHistory: [],
    taskList: [],
  },
  {
    id: "S205",
    name: "Anthony Lopez",
    employeeId: "EMP-205",
    avatar: "https://i.pravatar.cc/150?img=31",
    role: StaffRole.Maintenance,
    status: StaffStatus.Break,
    assignedBuggy: "D1",
    currentTask: "Tyre replacement",
    lastUpdated: "Just now",
    contactNumber: "+1-555-0305",
    assignedZone: ZoneId.D,
    taskHistory: [],
    currentTaskPriority: "Normal",
    taskStartTime: "45 mins ago",
    taskList: [
      {
        buggyId: "D1",
        issueType: "Tyre",
        status: "In Progress",
        eta: "1 hour",
        priority: "Normal",
        maintenanceType: "Tyre",
        issueSummary: "Tyre replacement - rear left",
        taskStartTime: "45 mins ago",
      },
    ],
  },
  {
    id: "S206",
    name: "Helen Hill",
    employeeId: "EMP-206",
    avatar: "https://i.pravatar.cc/150?img=32",
    role: StaffRole.Maintenance,
    status: StaffStatus.Active,
    assignedBuggy: "E4",
    currentTask: "Software reset",
    lastUpdated: "3 mins ago",
    contactNumber: "+1-555-0306",
    assignedZone: ZoneId.E,
    taskHistory: [],
    currentTaskPriority: "High",
    taskStartTime: "1 hour ago",
    taskList: [
      {
        buggyId: "E4",
        issueType: "Electrical",
        status: "In Progress",
        eta: "2 hours",
        priority: "High",
        maintenanceType: "Electrical",
        issueSummary: "Control system software reset",
        taskStartTime: "1 hour ago",
      },
      {
        buggyId: "E6",
        issueType: "Cleaning",
        status: "Pending",
        eta: "30 mins",
        priority: "Low",
        maintenanceType: "Cleaning",
        issueSummary: "Deep cleaning required",
      },
      {
        buggyId: "E8",
        issueType: "Battery",
        status: "Waiting for Parts",
        eta: "Pending",
        priority: "Normal",
        maintenanceType: "Battery",
        issueSummary: "Battery diagnostics",
      },
    ],
  },
  {
    id: "S207",
    name: "Mark Scott",
    employeeId: "EMP-207",
    avatar: "https://i.pravatar.cc/150?img=33",
    role: StaffRole.Maintenance,
    status: StaffStatus.Active,
    assignedBuggy: null,
    currentTask: null,
    lastUpdated: "15 mins ago",
    contactNumber: "+1-555-0307",
    assignedZone: ZoneId.F,
    taskHistory: [],
    taskList: [],
  },
  {
    id: "S208",
    name: "Sandra Green",
    employeeId: "EMP-208",
    avatar: "https://i.pravatar.cc/150?img=34",
    role: StaffRole.Maintenance,
    status: StaffStatus.Active,
    assignedBuggy: "F2",
    currentTask: "Battery diagnostics",
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0308",
    assignedZone: ZoneId.F,
    taskHistory: [],
    currentTaskPriority: "Critical",
    taskStartTime: "15 mins ago",
    taskList: [
      {
        buggyId: "F2",
        issueType: "Battery",
        status: "In Progress",
        eta: "3 hours",
        priority: "Critical",
        maintenanceType: "Battery",
        issueSummary: "Battery diagnostics and replacement",
        taskStartTime: "15 mins ago",
      },
    ],
  },
  {
    id: "S209",
    name: "Donald Adams",
    employeeId: "EMP-209",
    avatar: "https://i.pravatar.cc/150?img=35",
    role: StaffRole.Maintenance,
    status: StaffStatus.Active,
    assignedBuggy: null,
    currentTask: null,
    lastUpdated: "8 mins ago",
    contactNumber: "+1-555-0309",
    assignedZone: ZoneId.A,
    taskHistory: [],
    taskList: [],
  },
  {
    id: "S210",
    name: "Donna Baker",
    employeeId: "EMP-210",
    avatar: "https://i.pravatar.cc/150?img=36",
    role: StaffRole.Maintenance,
    status: StaffStatus.OffDuty,
    assignedBuggy: null,
    currentTask: null,
    lastUpdated: "1 hour ago",
    contactNumber: "+1-555-0310",
    assignedZone: null,
    taskHistory: [],
    taskList: [],
  },
];

// Get priority color
const getPriorityColor = (priority?: string): string => {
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
    case "Active":
      return "#65d686"; // Green
    case "In Progress":
      return "#61b5ff"; // Blue
    case "On Break":
      return "#ffdd63"; // Yellow
    case "Offline":
      return "#94a3b8"; // Gray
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
    case "Electrical":
      return Settings;
    case "Mechanical":
      return Wrench;
    case "Scheduled":
      return Calendar;
    default:
      return Wrench;
  }
};

// Derive display status
const getDisplayStatus = (staff: MaintenanceStaffMember): string => {
  if (staff.status === StaffStatus.Break) return "On Break";
  if (staff.status === StaffStatus.OffDuty) return "Offline";
  if (staff.status === StaffStatus.Active && staff.assignedBuggy)
    return "In Progress";
  if (staff.status === StaffStatus.Active && !staff.assignedBuggy)
    return "Active";
  return "Active";
};

// Staff Row Component (Horizontal Mini-Card)
const MaintenanceStaffRow: React.FC<{
  staff: MaintenanceStaffMember;
  onRowClick: (staff: MaintenanceStaffMember) => void;
}> = ({ staff, onRowClick }) => {
  const displayStatus = getDisplayStatus(staff);
  const statusColor = getStatusColor(displayStatus);
  const primaryTask = staff.taskList?.[0];
  const priorityColor = primaryTask
    ? getPriorityColor(primaryTask.priority)
    : null;
  const TypeIcon = primaryTask
    ? getMaintenanceTypeIcon(primaryTask.maintenanceType)
    : null;

  return (
    <div
      className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer border-2 flex items-center gap-4 group"
      style={{
        borderColor: priorityColor || "rgb(226, 232, 240)",
        boxShadow: priorityColor
          ? `0 0 0 1px ${priorityColor}40, 0 2px 4px -1px rgba(0, 0, 0, 0.1)`
          : undefined,
      }}
      onClick={() => onRowClick(staff)}
    >
      {/* Left: Profile Photo */}
      <img
        src={staff.avatar}
        alt={staff.name}
        className="w-14 h-14 rounded-full object-cover border-2 border-slate-200 flex-shrink-0"
      />

      {/* Center: Staff Info and Task Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2">
          <div>
            <h3 className="text-base font-manrope font-bold text-[#0f3460]">
              {staff.name}
            </h3>
            <p className="text-xs text-slate-500 font-inter">
              Maintenance Technician
            </p>
          </div>
          <div
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: statusColor }}
          />
          <span
            className="px-2 py-0.5 rounded-md text-xs font-semibold border flex-shrink-0"
            style={{
              backgroundColor: `${statusColor}20`,
              color: statusColor,
              borderColor: statusColor,
            }}
          >
            {displayStatus}
          </span>
          {staff.assignedZone && (
            <div className="flex items-center gap-1 text-xs text-slate-500 flex-shrink-0">
              <MapPin size={12} />
              <span>Zone {staff.assignedZone}</span>
            </div>
          )}
        </div>

        {/* Task Information */}
        {primaryTask ? (
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Car size={14} className="text-slate-600" />
              <span className="text-sm font-semibold text-slate-900">
                Buggy {primaryTask.buggyId}
              </span>
            </div>
            {TypeIcon && (
              <div className="flex items-center gap-1.5">
                <TypeIcon
                  size={14}
                  style={{ color: priorityColor || "#94a3b8" }}
                />
                <span className="text-xs text-slate-600">
                  {primaryTask.maintenanceType}
                </span>
              </div>
            )}
            <span className="text-xs text-slate-600 truncate max-w-[200px]">
              {primaryTask.issueSummary}
            </span>
            <span
              className="px-2 py-0.5 rounded-md text-xs font-semibold border"
              style={{
                backgroundColor: `${getStatusColor(primaryTask.status)}20`,
                color: getStatusColor(primaryTask.status),
                borderColor: getStatusColor(primaryTask.status),
              }}
            >
              {primaryTask.status}
            </span>
            {primaryTask.taskStartTime && (
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Clock size={12} />
                <span>{primaryTask.taskStartTime}</span>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">No assigned tasks</p>
        )}
      </div>

      {/* Right: Priority Glow + Actions */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {priorityColor && (
          <div
            className="w-1 h-16 rounded-full"
            style={{
              backgroundColor: priorityColor,
              boxShadow: `0 0 8px ${priorityColor}80`,
            }}
          />
        )}
        <div className="flex flex-col gap-2">
          {primaryTask && (
            <button
              className="px-3 py-1.5 bg-[#0f3460] text-white text-xs font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors whitespace-nowrap"
              onClick={(e) => {
                e.stopPropagation();
                // Handle view buggy details
              }}
            >
              View Buggy
            </button>
          )}
          <button
            className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
            onClick={(e) => {
              e.stopPropagation();
              // Handle update status
            }}
          >
            Update Status
          </button>
        </div>
      </div>
    </div>
  );
};

// Staff Detail Panel Component
const StaffDetailPanel: React.FC<{
  staff: MaintenanceStaffMember | null;
  onClose: () => void;
}> = ({ staff, onClose }) => {
  if (!staff) return null;

  const displayStatus = getDisplayStatus(staff);
  const statusColor = getStatusColor(displayStatus);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <img
            src={staff.avatar}
            alt={staff.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-slate-200"
          />
          <div>
            <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
              {staff.name}
            </h2>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
              {staff.employeeId} • Maintenance Technician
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
        {/* Profile Info */}
        <div>
          <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
            Profile Information
          </h3>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
            <div className="flex items-center gap-2">
              <Phone size={16} className="text-slate-600" />
              <span className="text-sm text-slate-700">
                {staff.contactNumber}
              </span>
            </div>
            {staff.assignedZone && (
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-slate-600" />
                <span className="text-sm text-slate-700">
                  Zone {staff.assignedZone}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span
                className="px-3 py-1 rounded-full text-xs font-semibold border"
                style={{
                  backgroundColor: `${statusColor}20`,
                  color: statusColor,
                  borderColor: statusColor,
                }}
              >
                {displayStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Active Tasks */}
        {staff.taskList && staff.taskList.length > 0 && (
          <div>
            <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
              Active Tasks ({staff.taskList.length})
            </h3>
            <div className="space-y-3">
              {staff.taskList.map((task, idx) => {
                const TypeIcon = getMaintenanceTypeIcon(task.maintenanceType);
                const priorityColor = getPriorityColor(task.priority);
                return (
                  <div
                    key={idx}
                    className="p-4 bg-slate-50 rounded-xl border-2"
                    style={{
                      borderColor: priorityColor,
                      boxShadow: `0 0 0 1px ${priorityColor}40`,
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <TypeIcon size={18} style={{ color: priorityColor }} />
                        <span className="text-sm font-semibold text-slate-900">
                          Buggy {task.buggyId}
                        </span>
                      </div>
                      <span
                        className="px-2 py-1 rounded-md text-xs font-semibold"
                        style={{
                          backgroundColor: `${priorityColor}20`,
                          color: priorityColor,
                        }}
                      >
                        {task.priority}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 mb-2">
                      {task.issueSummary}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>Type: {task.maintenanceType}</span>
                      <span>Status: {task.status}</span>
                      <span>ETA: {task.eta}</span>
                    </div>
                    {task.taskStartTime && (
                      <div className="mt-2 text-xs text-slate-500">
                        Started: {task.taskStartTime}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Timeline */}
        <div>
          <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
            Recent Activity
          </h3>
          <div className="space-y-3">
            {staff.taskList && staff.taskList.length > 0 ? (
              staff.taskList.map((task, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div
                    className="w-2 h-2 rounded-full mt-1.5"
                    style={{ backgroundColor: getPriorityColor(task.priority) }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Started work on Buggy {task.buggyId}
                    </p>
                    <p className="text-xs text-slate-500">
                      {task.taskStartTime || "Recently"}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No recent activity</p>
            )}
          </div>
        </div>

        {/* Notes */}
        {staff.taskList && staff.taskList.length > 0 && (
          <div>
            <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
              Notes
            </h3>
            <div className="space-y-2">
              {staff.taskList.map((task, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-50 rounded-lg border border-slate-200"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Car size={14} className="text-slate-600" />
                    <span className="text-sm font-semibold text-slate-900">
                      Buggy {task.buggyId}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{task.issueSummary}</p>
                  {task.taskStartTime && (
                    <p className="text-xs text-slate-500 mt-1">
                      Started: {task.taskStartTime}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Photos (Placeholder) */}
        {staff.taskList && staff.taskList.length > 0 && (
          <div>
            <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
              Photos
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="aspect-video bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center">
                <div className="text-center">
                  <Eye size={24} className="text-slate-400 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">Before</p>
                </div>
              </div>
              <div className="aspect-video bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center">
                <div className="text-center">
                  <Eye size={24} className="text-slate-400 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">After</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Maintenance History Summary (Last 30 Days) */}
        <div>
          <h3 className="text-lg font-manrope font-bold text-[#0f3460] mb-3">
            Maintenance History (Last 30 Days)
          </h3>
          {staff.taskHistory && staff.taskHistory.length > 0 ? (
            <div className="space-y-3">
              {staff.taskHistory.map((entry, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-slate-50 rounded-lg border border-slate-200"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {entry.task}
                    </span>
                    <span className="text-xs text-slate-500">{entry.date}</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Status: {entry.status}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-center">
              <p className="text-sm text-slate-500">
                No maintenance history recorded in the last 30 days
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const MaintenanceStaff: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStaff, setSelectedStaff] =
    useState<MaintenanceStaffMember | null>(null);

  // Stats calculation
  const stats = useMemo(() => {
    const total = MOCK_MAINTENANCE_STAFF.length;
    const active = MOCK_MAINTENANCE_STAFF.filter(
      (s) => s.status === StaffStatus.Active && !s.assignedBuggy
    ).length;
    const emergencies = MOCK_MAINTENANCE_STAFF.filter(
      (s) => s.currentTaskPriority === "Critical"
    ).length;
    const idle = MOCK_MAINTENANCE_STAFF.filter(
      (s) => s.status === StaffStatus.Active && !s.assignedBuggy
    ).length;
    const onBreak = MOCK_MAINTENANCE_STAFF.filter(
      (s) => s.status === StaffStatus.Break
    ).length;

    return { total, active, emergencies, idle, onBreak };
  }, []);

  // Filter staff by search
  const filteredStaff = useMemo(() => {
    return MOCK_MAINTENANCE_STAFF.filter((staff) => {
      // Search filter
      const matchesSearch =
        staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        staff.assignedBuggy
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        staff.taskList?.some((task) =>
          task.issueType.toLowerCase().includes(searchQuery.toLowerCase())
        ) ||
        staff.taskList?.some((task) =>
          task.buggyId.toLowerCase().includes(searchQuery.toLowerCase())
        );

      return matchesSearch;
    });
  }, [searchQuery]);

  // Group staff by status
  const groupedStaff = useMemo(() => {
    const groups: Record<string, MaintenanceStaffMember[]> = {
      "In Progress": [],
      Active: [],
      "On Break": [],
      Offline: [],
    };

    filteredStaff.forEach((staff) => {
      const displayStatus = getDisplayStatus(staff);
      if (groups[displayStatus]) {
        groups[displayStatus].push(staff);
      }
    });

    return groups;
  }, [filteredStaff]);

  // Prevent body scroll when panel is open
  useEffect(() => {
    if (selectedStaff) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedStaff]);

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden relative bg-white">
      {/* MAIN CONTENT AREA */}
      <div
        className={`flex-1 flex flex-col overflow-y-auto transition-all duration-300 ${
          selectedStaff ? "mr-[400px]" : ""
        }`}
      >
        {/* Top Section - Stats, Search (scrolls with content) */}
        <div className="flex flex-col gap-6 p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-slate-100 rounded-lg">
                  <User size={16} className="text-slate-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 uppercase">
                    Total Technicians
                  </p>
                  <p className="text-xl font-manrope font-bold text-slate-900">
                    {stats.total}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle size={16} className="text-green-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 uppercase">
                    Active Technicians
                  </p>
                  <p className="text-xl font-manrope font-bold text-slate-900">
                    {stats.active}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle size={16} className="text-red-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 uppercase">
                    Working on Emergencies
                  </p>
                  <p className="text-xl font-manrope font-bold text-slate-900">
                    {stats.emergencies}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Clock size={16} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 uppercase">
                    Idle Technicians
                  </p>
                  <p className="text-xl font-manrope font-bold text-slate-900">
                    {stats.idle}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Zap size={16} className="text-yellow-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-600 uppercase">
                    On Break
                  </p>
                  <p className="text-xl font-manrope font-bold text-slate-900">
                    {stats.onBreak}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative w-full">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search by name, buggy ID, or issue type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#efc07b] shadow-sm transition-all"
            />
          </div>
        </div>

        {/* Staff List - Grouped by Status (scrolls with parent) */}
        <div className="px-6 pb-6 space-y-6">
          {Object.entries(groupedStaff).map(([status, staffList]) => {
            if (staffList.length === 0) return null;

            const statusColor = getStatusColor(status);

            return (
              <div
                key={status}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500"
              >
                {/* Status Group Header */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: statusColor }}
                    />
                    <h3 className="text-lg font-manrope font-bold text-[#0f3460]">
                      {status}
                    </h3>
                    <div className="h-px flex-1 bg-slate-200"></div>
                    <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                      {staffList.length}{" "}
                      {staffList.length === 1 ? "Technician" : "Technicians"}
                    </span>
                  </div>
                </div>

                {/* Staff Rows Container */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="divide-y divide-slate-100">
                    {staffList.map((staff) => (
                      <div key={staff.id} className="p-4">
                        <MaintenanceStaffRow
                          staff={staff}
                          onRowClick={setSelectedStaff}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Empty State */}
          {filteredStaff.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400 bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <User size={48} className="mb-4 opacity-50" />
              <p className="text-lg font-semibold font-manrope">
                No staff found
              </p>
              <p className="text-sm">Try adjusting your filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Side Panel - Staff Details */}
      {selectedStaff && (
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
          <StaffDetailPanel
            staff={selectedStaff}
            onClose={() => setSelectedStaff(null)}
          />
        </div>
      )}
    </div>
  );
};
