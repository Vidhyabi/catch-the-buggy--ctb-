import React, { useState, useMemo } from "react";
import {
  Search,
  Filter,
  CheckSquare,
  Square,
  X,
  ChevronRight,
  Car,
  Clock,
  History,
  Briefcase,
  CheckCircle2,
  Wrench,
} from "lucide-react";
import { StaffStatus, StaffRole, StaffMember, ZoneId } from "../types";
import { useRole } from "../contexts/RoleContext";
import { filterStaffByZone } from "../utils/zoneFilters";
import { ALL_SUPERVISORS, ALL_MAINTENANCE_STAFF } from "../data/users";
import { getZoneDisplayName } from "../utils/zoneConstants";

// --- MOCK DATA ---

const MOCK_STAFF: StaffMember[] = [
  ...(ALL_SUPERVISORS as StaffMember[]),
  ...(ALL_MAINTENANCE_STAFF as StaffMember[]),
];

const FILTERS = ["Active", "Break", "Off Duty"];

// Status priority for sorting
const STATUS_PRIORITY: Record<StaffStatus, number> = {
  [StaffStatus.Active]: 1,
  [StaffStatus.Break]: 2,
  [StaffStatus.OffDuty]: 3,
};

// --- COMPONENTS ---

export const Staff: React.FC = () => {
  const { activeRole, supervisorAssignedZone } = useRole();
  const [activeTab, setActiveTab] = useState<StaffRole>(StaffRole.Supervisor);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // Apply zone filtering for supervisors
  const baseStaff = useMemo(() => {
    if (activeRole === "zone_supervisor" && supervisorAssignedZone) {
      return filterStaffByZone(MOCK_STAFF, supervisorAssignedZone);
    }
    return MOCK_STAFF;
  }, [activeRole, supervisorAssignedZone]);

  // --- FILTERS LOGIC ---
  const toggleFilter = (filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((f) => f !== filter)
        : [...prev, filter]
    );
  };

  // Get staff by role
  const staffByRole = useMemo(() => {
    return baseStaff.filter((staff) => staff.role === activeTab);
  }, [baseStaff, activeTab]);

  // Filter staff
  const filteredStaff = useMemo(() => {
    return staffByRole.filter((staff) => {
      // 1. Search Filter
      const matchesSearch =
        staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        staff.employeeId.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      // 2. Status Filters
      if (activeFilters.length === 0) return true;

      const statusMatch = activeFilters.some((f) => {
        if (f === "Active") return staff.status === StaffStatus.Active;
        if (f === "Break") return staff.status === StaffStatus.Break;
        if (f === "Off Duty") return staff.status === StaffStatus.OffDuty;
        return false;
      });

      return statusMatch;
    });
  }, [staffByRole, activeFilters, searchQuery]);

  // Group supervisors by zone
  const groupedSupervisors = useMemo(() => {
    if (activeTab !== StaffRole.Supervisor) return null;

    const groups: Record<string, StaffMember[]> = {};
    Object.values(ZoneId).forEach((z) => {
      groups[z] = [];
    });

    filteredStaff.forEach((staff) => {
      if (staff.assignedZone && groups[staff.assignedZone]) {
        groups[staff.assignedZone].push(staff);
      }
    });

    // Sort each group: Supervisor first, then Assistant Supervisor, then by status
    Object.keys(groups).forEach((zone) => {
      groups[zone].sort((a, b) => {
        // Supervisor comes before Assistant Supervisor
        if (
          a.supervisorType === "Supervisor" &&
          b.supervisorType === "Assistant Supervisor"
        )
          return -1;
        if (
          a.supervisorType === "Assistant Supervisor" &&
          b.supervisorType === "Supervisor"
        )
          return 1;
        // Then by status priority
        const statusDiff =
          STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
        if (statusDiff !== 0) return statusDiff;
        // Then by name
        return a.name.localeCompare(b.name);
      });
    });

    return groups;
  }, [filteredStaff, activeTab]);

  // Sort staff: Status → Name (for Maintenance)
  const sortedStaff = useMemo(() => {
    if (activeTab === StaffRole.Supervisor) return [];

    return [...filteredStaff].sort((a, b) => {
      // First by status priority
      const statusDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
      if (statusDiff !== 0) return statusDiff;
      // Then by name
      return a.name.localeCompare(b.name);
    });
  }, [filteredStaff, activeTab]);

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

  // --- COLORS HELPER ---
  const getStatusColor = (status: StaffStatus) => {
    switch (status) {
      case StaffStatus.Active:
        return "#65d686"; // Green
      case StaffStatus.Break:
        return "#ffdd63"; // Yellow
      case StaffStatus.OffDuty:
        return "#94a3b8"; // Grey
      default:
        return "#dfe6f2";
    }
  };

  const getRoleLabel = (staff: StaffMember) => {
    if (staff.role === StaffRole.Supervisor && staff.supervisorType) {
      return staff.supervisorType;
    }
    switch (staff.role) {
      case StaffRole.Driver:
        return "Driver";
      case StaffRole.Supervisor:
        return "Supervisor";
      case StaffRole.Maintenance:
        return "Maintenance Technician";
    }
  };

  const selectedStaff =
    selectedIds.length === 1
      ? MOCK_STAFF.find((s) => s.id === selectedIds[0])
      : null;

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden relative bg-white">
      {/* MAIN CONTENT AREA */}
      <div
        className={`flex-1 flex flex-col gap-6 p-6 overflow-hidden transition-all duration-300 ${
          isPanelOpen ? "mr-[400px]" : ""
        }`}
      >
        {/* 1. TABS */}
        <div className="flex justify-center">
          <div className="flex items-center gap-1 bg-[#16213e] p-1 rounded-full border border-white/10 shadow-sm">
            {[StaffRole.Supervisor, StaffRole.Maintenance].map((role) => {
              const isActive = activeTab === role;
              return (
                <button
                  key={role}
                  onClick={() => setActiveTab(role)}
                  className={`
                    px-3 py-1 rounded-full text-xs font-semibold font-inter transition-all duration-300
                    ${
                      isActive
                        ? "bg-[#efc07b] text-[#0f3460] shadow-sm"
                        : "text-white/70 hover:text-white hover:bg-white/5"
                    }
                  `}
                >
                  {role === StaffRole.Maintenance ? "Maintenance" : role}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. SEARCH BAR */}
        <div className="relative w-full">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search staff by name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#efc07b] shadow-sm transition-all"
          />
        </div>

        {/* 3. FILTERS */}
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
          {activeFilters.length > 0 && (
            <button
              onClick={() => setActiveFilters([])}
              className="ml-auto text-xs text-red-400 hover:text-red-500 font-semibold whitespace-nowrap px-2"
            >
              Clear All
            </button>
          )}
        </div>

        {/* 4. STAFF LIST */}
        <div className="flex-1 overflow-y-auto pr-2 pb-10 space-y-6">
          {activeTab === StaffRole.Supervisor && groupedSupervisors ? (
            // Supervisors grouped by zone
            Object.keys(groupedSupervisors).map((zone) => {
              const supervisors = groupedSupervisors[zone];
              if (supervisors.length === 0) return null;

              return (
                <div
                  key={zone}
                  className="animate-in fade-in slide-in-from-bottom-4 duration-500"
                >
                  {/* Zone Header */}
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-manrope font-bold text-[#0f3460]">
                        {getZoneDisplayName(zone as ZoneId)}
                      </h3>
                      <div className="h-px flex-1 bg-slate-200 w-32"></div>
                      <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                        2 Supervisors
                      </span>
                    </div>
                  </div>

                  {/* Supervisor Rows */}
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 gap-4 px-4 py-3 text-xs font-semibold text-white uppercase tracking-wider font-inter" style={{ backgroundColor: '#16213e' }}>
                      <div className="col-span-1"></div>
                      <div className="col-span-5">Staff</div>
                      <div className="col-span-3">Role</div>
                      <div className="col-span-3">Status</div>
                    </div>
                    {supervisors.map((staff) => {
                      const isSelected = selectedIds.includes(staff.id);
                      const statusColor = getStatusColor(staff.status);

                      return (
                        <div
                          key={staff.id}
                          onClick={() => toggleSelection(staff.id)}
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

                          {/* Staff (Avatar + Name) */}
                          <div className="col-span-5 flex items-center gap-3">
                            <img
                              src={staff.avatar}
                              alt={staff.name}
                              className="w-10 h-10 rounded-full object-cover border-2 border-slate-200"
                            />
                            <div className="font-manrope font-bold text-slate-900">
                              {staff.name}
                            </div>
                          </div>

                          {/* Role */}
                          <div className="col-span-3 flex items-center">
                            <span className="text-xs font-semibold px-2 py-1 rounded-md bg-slate-100 text-slate-700">
                              {getRoleLabel(staff)}
                            </span>
                          </div>

                          {/* Status */}
                          <div className="col-span-3 flex items-center">
                            <div className="flex items-center gap-1.5">
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: statusColor }}
                              />
                              <span className="text-xs font-medium text-slate-600">
                                {staff.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          ) : (
            // Maintenance flat list
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 px-4 py-3 text-xs font-semibold text-white uppercase tracking-wider font-inter" style={{ backgroundColor: '#16213e' }}>
                <div className="col-span-1"></div>
                <div className="col-span-3">Staff</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2">Assigned Buggy</div>
                <div className="col-span-2">Work Task</div>
                <div className="col-span-2">Last Active</div>
              </div>
              {sortedStaff.map((staff) => {
                const isSelected = selectedIds.includes(staff.id);
                const statusColor = getStatusColor(staff.status);

                return (
                  <div
                    key={staff.id}
                    onClick={() => toggleSelection(staff.id)}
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

                    {/* Staff (Avatar + Name) */}
                    <div className="col-span-3 flex items-center gap-3">
                      <img
                        src={staff.avatar}
                        alt={staff.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-slate-200"
                      />
                      <div className="font-manrope font-bold text-slate-900">
                        {staff.name}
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
                          {staff.status}
                        </span>
                      </div>
                    </div>

                    {/* Assigned Buggy */}
                    <div className="col-span-2 flex items-center">
                      <div className="flex items-center gap-1.5">
                        <Wrench size={14} className="text-slate-400" />
                        <span className="text-xs font-medium text-slate-700">
                          {staff.assignedBuggy
                            ? `Buggy ${staff.assignedBuggy}`
                            : "—"}
                        </span>
                      </div>
                    </div>

                    {/* Work Task */}
                    <div className="col-span-2 flex items-center">
                      <span
                        className={`text-xs font-medium ${
                          (staff as any).taskList && (staff as any).taskList.length > 0
                            ? "text-slate-700"
                            : "text-slate-400 italic"
                        }`}
                      >
                        {(staff as any).taskList && (staff as any).taskList.length > 0
                          ? (staff as any).taskList.length === 1
                            ? "1 active task"
                            : `${(staff as any).taskList.length} active tasks`
                          : "No assigned tasks"}
                      </span>
                    </div>

                    {/* Last Active */}
                    <div className="col-span-2 flex items-center">
                      <span className="text-xs text-slate-400">
                        {staff.lastUpdated}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {((activeTab === StaffRole.Supervisor &&
            groupedSupervisors &&
            Object.values(groupedSupervisors).every(
              (g: StaffMember[]) => g.length === 0
            )) ||
            (activeTab === StaffRole.Maintenance &&
              sortedStaff.length === 0)) && (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <Search size={48} className="mb-4 opacity-50" />
              <p className="text-lg font-semibold">No staff found</p>
              <p className="text-sm">
                Try adjusting your filters or search query.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 5. RIGHT SIDE PANEL (SLIDE-IN) */}
      <div
        className={`
          absolute top-0 right-0 h-full w-[400px] 
          bg-[#16213e] shadow-2xl border-l border-slate-200 
          transform transition-transform duration-300 ease-in-out z-20
          ${isPanelOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            <div>
              <h2 className="text-xl font-manrope font-bold text-white">
                {selectedIds.length > 1
                  ? "Bulk Actions"
                  : selectedStaff?.name || "Staff Details"}
              </h2>
              <p className="text-xs font-semibold text-white/60 uppercase tracking-wider mt-1">
                {selectedIds.length > 1
                  ? `${selectedIds.length} Selected`
                  : "Staff Details"}
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedIds([]);
                setIsPanelOpen(false);
              }}
              className="p-2 hover:bg-white/10 rounded-full text-white/70 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* A. SINGLE STAFF SELECTED STATE */}
            {selectedIds.length === 1 && selectedStaff && (
              <div className="space-y-6">
                {/* Photo + Name + Role */}
                <div className="flex items-center gap-4 pb-4 border-b border-white/10">
                  <img
                    src={selectedStaff.avatar}
                    alt={selectedStaff.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-white/20"
                  />
                  <div>
                    <h3 className="text-lg font-manrope font-bold text-white">
                      {selectedStaff.name}
                    </h3>
                    <p className="text-sm text-white/70">
                      {getRoleLabel(selectedStaff)}
                    </p>
                    {selectedStaff.assignedZone && (
                      <p className="text-xs text-white/50 mt-1">
                        {selectedStaff.assignedZone
                          ? getZoneDisplayName(selectedStaff.assignedZone)
                          : "Unassigned"}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status Dropdown */}
                <div>
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider mb-2 block">
                    Status
                  </label>
                  <select
                    value={selectedStaff.status}
                    onChange={(e) => {
                      // In a real app, this would update the staff member
                      console.log("Status changed to:", e.target.value);
                    }}
                    className="w-full px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-[#efc07b]"
                  >
                    {Object.values(StaffStatus).map((status) => (
                      <option
                        key={status}
                        value={status}
                        className="bg-[#16213e] text-white"
                      >
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Assigned Buggy */}
                {selectedStaff.assignedBuggy && (
                  <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                    <div className="text-xs text-white/70 mb-1 flex items-center gap-1">
                      <Car size={12} /> Assigned Buggy
                    </div>
                    <div className="text-sm font-bold text-white">
                      {selectedStaff.assignedBuggy}
                    </div>
                  </div>
                )}

                {/* Active Tasks */}
                {(selectedStaff as any).taskList && (selectedStaff as any).taskList.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Briefcase size={14} /> Active Tasks ({(selectedStaff as any).taskList.length})
                    </h4>
                    <div className="space-y-2">
                      {(selectedStaff as any).taskList.map((task: any, idx: number) => (
                        <div
                          key={idx}
                          className="p-3 bg-white/5 rounded-lg border border-white/10"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <div className="text-sm font-bold text-white mb-1">
                                {task.issueSummary}
                              </div>
                              <div className="text-xs text-white/60">
                                Buggy {task.buggyId}
                              </div>
                            </div>
                            <span
                              className="px-2 py-0.5 rounded-md text-xs font-semibold border flex-shrink-0"
                              style={{
                                backgroundColor: task.status === "In Progress" ? "#65d68620" : task.status === "Waiting for Parts" ? "#ffdd6320" : "#61b5ff20",
                                color: task.status === "In Progress" ? "#65d686" : task.status === "Waiting for Parts" ? "#ffdd63" : "#61b5ff",
                                borderColor: task.status === "In Progress" ? "#65d686" : task.status === "Waiting for Parts" ? "#ffdd63" : "#61b5ff",
                              }}
                            >
                              {task.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-white/60 mt-2">
                            {task.taskStartTime && (
                              <span>Raised: {task.taskStartTime}</span>
                            )}
                            <span>ETA: {task.eta}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Current Task (fallback if no taskList) */}
                {(!(selectedStaff as any).taskList || (selectedStaff as any).taskList.length === 0) && selectedStaff.currentTask && selectedStaff.currentTask !== "No assigned tasks" && (
                  <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                    <div className="text-xs text-white/70 mb-1 flex items-center gap-1">
                      <Briefcase size={12} /> Current Task
                    </div>
                    <div className="text-sm font-bold text-white">
                      {selectedStaff.currentTask}
                    </div>
                  </div>
                )}

                {/* Task History */}
                <div>
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                    <History size={14} /> Task History
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {selectedStaff.taskHistory.length > 0 ? (
                      selectedStaff.taskHistory.map((task, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-white/5 rounded-lg border border-white/10 text-xs text-white/80"
                        >
                          <div className="font-semibold">{task.task}</div>
                          <div className="text-white/60 mt-1">
                            {task.date} • {task.status}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 bg-white/5 rounded-lg border border-white/10 text-xs text-white/60 text-center">
                        No task history available
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div>
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                    Actions
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-white/20 hover:border-[#efc07b] hover:bg-[#efc07b]/10 transition-all group gap-2">
                      <Briefcase
                        size={20}
                        className="text-white/70 group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold text-white/70 group-hover:text-white">
                        Assign Task
                      </span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-white/20 hover:border-[#efc07b] hover:bg-[#efc07b]/10 transition-all group gap-2">
                      <CheckCircle2
                        size={20}
                        className="text-white/70 group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold text-white/70 group-hover:text-white">
                        Mark Active
                      </span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-white/20 hover:border-[#efc07b] hover:bg-[#efc07b]/10 transition-all group gap-2">
                      <Clock
                        size={20}
                        className="text-white/70 group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold text-white/70 group-hover:text-white">
                        Mark Break
                      </span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-white/20 hover:border-[#efc07b] hover:bg-[#efc07b]/10 transition-all group gap-2">
                      <X
                        size={20}
                        className="text-white/70 group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold text-white/70 group-hover:text-white">
                        Mark Off Duty
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* B. BULK ACTIONS STATE */}
            {selectedIds.length > 1 && (
              <div className="space-y-6">
                <div className="p-4 bg-[#efc07b]/20 text-[#efc07b] rounded-xl text-sm font-medium flex items-center gap-3 border border-[#efc07b]/30">
                  <CheckCircle2 size={18} />
                  You have selected {selectedIds.length} staff members.
                </div>

                <div className="space-y-2">
                  <button className="w-full flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:border-[#efc07b] hover:bg-[#efc07b]/10 transition-all group">
                    <span className="flex items-center gap-3 font-semibold text-white group-hover:text-[#efc07b]">
                      <CheckCircle2 size={18} /> Mark Active
                    </span>
                    <ChevronRight size={16} className="text-white/30" />
                  </button>
                  <button className="w-full flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:border-[#efc07b] hover:bg-[#efc07b]/10 transition-all group">
                    <span className="flex items-center gap-3 font-semibold text-white group-hover:text-[#efc07b]">
                      <Clock size={18} /> Mark Standby
                    </span>
                    <ChevronRight size={16} className="text-white/30" />
                  </button>
                  <button className="w-full flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:border-[#efc07b] hover:bg-[#efc07b]/10 transition-all group">
                    <span className="flex items-center gap-3 font-semibold text-white group-hover:text-[#efc07b]">
                      <X size={18} /> Mark Off Duty
                    </span>
                    <ChevronRight size={16} className="text-white/30" />
                  </button>
                  <button className="w-full flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:border-[#efc07b] hover:bg-[#efc07b]/10 transition-all group">
                    <span className="flex items-center gap-3 font-semibold text-white group-hover:text-[#efc07b]">
                      <Briefcase size={18} /> Assign All to Task
                    </span>
                    <ChevronRight size={16} className="text-white/30" />
                  </button>
                  <button className="w-full flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:border-[#efc07b] hover:bg-[#efc07b]/10 transition-all group">
                    <span className="flex items-center gap-3 font-semibold text-white group-hover:text-[#efc07b]">
                      <X size={18} /> Clear Assignments
                    </span>
                    <ChevronRight size={16} className="text-white/30" />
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
