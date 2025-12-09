import React, { useState } from "react";
import {
  User,
  Phone,
  Clock,
  Car,
  Battery,
  Wrench,
  Calendar,
  MapPin,
  Users,
  FileText,
  AlertCircle,
  Crown,
  Shield,
  ArrowRight,
  CheckCircle,
  XCircle,
  PlayCircle,
  Navigation,
  Check,
} from "lucide-react";
import { DriverQuickActionsDrawer } from "./DriverQuickActionsDrawer";
import { DriverMapPreview } from "./DriverMapPreview";
import { ZoneId, BuggyStatus } from "../types";

// Task State Type
type TaskState =
  | "new"
  | "accepted"
  | "started"
  | "arrived"
  | "en_route"
  | "completed";

// Task Type
type TaskType = "Pickup" | "Drop" | "Reinforcement" | "VIP" | "Emergency";

// Task Priority
type TaskPriority = "Emergency" | "VIP" | "Supervisor" | "Normal";

interface Task {
  id: string;
  type: TaskType;
  from: string;
  to: string;
  passengerCount: number;
  notes?: string;
  assignedBy: string;
  timeAssigned: string;
  priority: TaskPriority;
  state: TaskState;
}

// Mock Data
const MOCK_DRIVER = {
  name: "John Martinez",
  avatar: "https://picsum.photos/80/80?random=1",
  status: "Active" as "Active" | "Break" | "Off Duty",
  contactNumber: "+1 (555) 123-4567",
  supervisorName: "Sarah Chen",
  shiftStarted: "09:15 AM",
};

const MOCK_BUGGY = {
  id: "B8",
  battery: 78,
  status: BuggyStatus.Active,
  lastServiced: "2024-01-15",
};

const MOCK_CURRENT_TASK: Task = {
  id: "T001",
  type: "VIP",
  from: "Grand Lobby",
  to: "Villa 105",
  passengerCount: 2,
  notes: "VIP guest - priority handling required",
  assignedBy: "Sarah Chen",
  timeAssigned: "10:30 AM",
  priority: "VIP",
  state: "new",
};

const MOCK_UPCOMING_TASKS: Task[] = [
  {
    id: "T002",
    type: "Emergency",
    from: "Villa 105",
    to: "Medical Center",
    passengerCount: 1,
    assignedBy: "Sarah Chen",
    timeAssigned: "11:00 AM",
    priority: "Emergency",
    state: "new",
  },
  {
    id: "T003",
    type: "Pickup",
    from: "Beach Shack",
    to: "Dining Hall",
    passengerCount: 4,
    assignedBy: "Mike Thompson",
    timeAssigned: "11:30 AM",
    priority: "Normal",
    state: "new",
  },
  {
    id: "T004",
    type: "Reinforcement",
    from: "Zone A",
    to: "Zone B",
    passengerCount: 0,
    notes: "Support Zone B operations",
    assignedBy: "Sarah Chen",
    timeAssigned: "12:00 PM",
    priority: "Supervisor",
    state: "new",
  },
  {
    id: "T005",
    type: "Drop",
    from: "Dining Hall",
    to: "Villa 102",
    passengerCount: 2,
    assignedBy: "Mike Thompson",
    timeAssigned: "12:30 PM",
    priority: "Normal",
    state: "new",
  },
];

const MOCK_DRIVER_POSITION = { x: 1620, y: 1035 }; // Center of map
const MOCK_NEXT_DESTINATION = {
  x: 2000,
  y: 1200,
  name: "Villa 105",
};

// Helper Functions
const getTaskTypeIcon = (type: TaskType) => {
  switch (type) {
    case "Emergency":
      return AlertCircle;
    case "VIP":
      return Crown;
    case "Reinforcement":
      return Shield;
    default:
      return MapPin;
  }
};

const getTaskTypeColor = (type: TaskType) => {
  switch (type) {
    case "Emergency":
      return "text-red-600 bg-red-100";
    case "VIP":
      return "text-purple-600 bg-purple-100";
    case "Reinforcement":
      return "text-blue-600 bg-blue-100";
    default:
      return "text-slate-600 bg-slate-100";
  }
};

const getPriorityBorderClass = (priority: TaskPriority) => {
  switch (priority) {
    case "Emergency":
      return "border-red-500 shadow-red-500/20";
    case "VIP":
      return "border-purple-500 shadow-purple-500/20";
    case "Supervisor":
      return "border-blue-500";
    default:
      return "border-slate-200";
  }
};

const getStatusPillColor = (status: string) => {
  switch (status) {
    case "Active":
      return "bg-green-100 text-green-700 border-green-300";
    case "Break":
      return "bg-yellow-100 text-yellow-700 border-yellow-300";
    case "Off Duty":
      return "bg-slate-100 text-slate-700 border-slate-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-300";
  }
};

const getBuggyStatusColor = (status: BuggyStatus) => {
  switch (status) {
    case BuggyStatus.Active:
      return "bg-green-100 text-green-700 border-green-300";
    case BuggyStatus.Idle:
      return "bg-yellow-100 text-yellow-700 border-yellow-300";
    case BuggyStatus.Charging:
      return "bg-blue-100 text-blue-700 border-blue-300";
    case BuggyStatus.Maintenance:
      return "bg-red-100 text-red-700 border-red-300";
    default:
      return "bg-slate-100 text-slate-700 border-slate-300";
  }
};

export const DriverDashboard: React.FC = () => {
  const [currentTask, setCurrentTask] = useState<Task>(MOCK_CURRENT_TASK);
  const [passengerCount, setPassengerCount] = useState(0);
  const [nextStop, setNextStop] = useState<string>("");
  const [isQuickActionsLocked, setIsQuickActionsLocked] = useState(false);

  // Set up the open full map handler - only dispatch when button is actually clicked
  const handleOpenFullMap = React.useCallback(() => {
    console.log(
      "Open Full Map button clicked - dispatching switchToMapTab event"
    );
    const event = new CustomEvent("switchToMapTab", {
      detail: { source: "DriverMapPreview" },
    });
    window.dispatchEvent(event);
  }, []);

  // Auto-fill Quick Actions when task is accepted
  React.useEffect(() => {
    if (
      currentTask.state === "accepted" ||
      currentTask.state === "arrived" ||
      currentTask.state === "en_route"
    ) {
      setNextStop(currentTask.to);
      setPassengerCount(currentTask.passengerCount);
      setIsQuickActionsLocked(true);
    } else if (
      currentTask.state === "completed" ||
      currentTask.state === "new"
    ) {
      setIsQuickActionsLocked(false);
    }
  }, [currentTask.state, currentTask.to, currentTask.passengerCount]);

  const handleTaskAction = (action: string) => {
    const stateTransitions: Record<string, TaskState> = {
      accept: "accepted",
      decline: "new",
      arrived: "arrived",
      onboard: "en_route",
      complete: "completed",
    };

    if (action === "decline") {
      // Remove current task, move to next
      const nextTask = MOCK_UPCOMING_TASKS[0];
      if (nextTask) {
        setCurrentTask({ ...nextTask, state: "new" });
      }
      return;
    }

    if (action === "complete") {
      // Move completed task to upcoming tasks and get next task
      const nextTask = MOCK_UPCOMING_TASKS[0];
      if (nextTask) {
        setCurrentTask({ ...nextTask, state: "new" });
      } else {
        // No more tasks, keep current but mark as completed (will be hidden)
        setCurrentTask({ ...currentTask, state: "completed" });
      }
      setIsQuickActionsLocked(false);
      return;
    }

    const newState = stateTransitions[action];
    if (newState) {
      setCurrentTask({ ...currentTask, state: newState });
    }
  };

  const getCurrentTaskCTAs = () => {
    switch (currentTask.state) {
      case "new":
        return (
          <div className="flex gap-3">
            <button
              onClick={() => handleTaskAction("accept")}
              className="flex-1 py-3 px-6 bg-[#0f3460] text-white font-bold rounded-xl hover:bg-[#1a1a2e] transition-colors shadow-sm font-manrope"
            >
              Accept
            </button>
            <button
              onClick={() => handleTaskAction("decline")}
              className="flex-1 py-3 px-6 bg-white text-slate-700 font-bold rounded-xl border-2 border-slate-300 hover:bg-slate-50 transition-colors font-manrope"
            >
              Decline
            </button>
          </div>
        );
      case "accepted":
        return (
          <button
            onClick={() => handleTaskAction("arrived")}
            className="w-full py-3 px-6 bg-[#0f3460] text-white font-bold rounded-xl hover:bg-[#1a1a2e] transition-colors shadow-sm font-manrope"
          >
            Mark Arrived
          </button>
        );
      case "arrived":
        return (
          <button
            onClick={() => handleTaskAction("onboard")}
            className="w-full py-3 px-6 bg-[#0f3460] text-white font-bold rounded-xl hover:bg-[#1a1a2e] transition-colors shadow-sm font-manrope"
          >
            Passenger Onboard
          </button>
        );
      case "en_route":
        return (
          <button
            onClick={() => handleTaskAction("complete")}
            className="w-full py-3 px-6 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-sm font-manrope"
          >
            Complete Trip
          </button>
        );
      case "completed":
        return null; // Hide CTA when completed
      default:
        return null;
    }
  };

  const TaskTypeIcon = getTaskTypeIcon(currentTask.type);

  // Sort upcoming tasks by priority then time
  const sortedUpcomingTasks = [...MOCK_UPCOMING_TASKS].sort((a, b) => {
    const priorityOrder: Record<TaskPriority, number> = {
      Emergency: 0,
      VIP: 1,
      Supervisor: 2,
      Normal: 3,
    };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return a.timeAssigned.localeCompare(b.timeAssigned);
  });

  return (
    <div className="w-full px-6 py-6 relative pr-[400px]">
      <div className="max-w-7xl mx-auto">
        {/* 1. Driver Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Card A: Driver Details */}
          <div className="rounded-xl shadow-sm" style={{ backgroundColor: '#16213e', border: '1px solid rgba(255,255,255,0.1)', padding: '32px 28px' }}>
            <div className="flex items-start gap-3">
              <img
                src={MOCK_DRIVER.avatar}
                alt={MOCK_DRIVER.name}
                className="w-12 h-12 rounded-full object-cover border-2"
                style={{ borderColor: 'rgba(255,255,255,0.2)' }}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <h2 className="text-lg font-manrope font-bold" style={{ color: '#ffffff' }}>
                    {MOCK_DRIVER.name}
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold border ${getStatusPillColor(
                      MOCK_DRIVER.status
                    )}`}
                  >
                    {MOCK_DRIVER.status}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm" style={{ color: 'rgba(223,230,242,0.6)' }}>
                    <Phone size={16} />
                    <span>{MOCK_DRIVER.contactNumber}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm" style={{ color: 'rgba(223,230,242,0.6)' }}>
                    <User size={16} />
                    <span>Supervisor: {MOCK_DRIVER.supervisorName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm" style={{ color: 'rgba(223,230,242,0.6)' }}>
                    <Clock size={16} />
                    <span>Shift Started at: {MOCK_DRIVER.shiftStarted}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card B: Assigned Buggy */}
          <div className="rounded-xl shadow-sm" style={{ backgroundColor: '#16213e', border: '1px solid rgba(255,255,255,0.1)', padding: '32px 28px' }}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'rgba(223,230,242,0.6)' }}>
                  Assigned Buggy
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-manrope font-bold" style={{ color: '#ffffff' }}>
                    {MOCK_BUGGY.id}
                  </span>
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold border ${getBuggyStatusColor(
                      MOCK_BUGGY.status
                    )}`}
                  >
                    {MOCK_BUGGY.status}
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {/* Battery Level */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium" style={{ color: '#ffffff' }}>
                    Battery
                  </span>
                  <span className="text-sm font-bold" style={{ color: '#ffffff' }}>
                    {MOCK_BUGGY.battery}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ 
                      width: `${MOCK_BUGGY.battery}%`,
                      backgroundColor: MOCK_BUGGY.battery > 60 ? '#10b981' : MOCK_BUGGY.battery > 30 ? '#f59e0b' : '#ef4444'
                    }}
                  />
                </div>
              </div>
              {/* Last Serviced */}
              <div>
                <div className="flex items-center gap-2 text-sm" style={{ color: '#ffffff' }}>
                  <Calendar size={16} />
                  <span>Last serviced: {MOCK_BUGGY.lastServiced}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Current Task Block */}
        {currentTask.state !== "completed" && (
          <div
            className={`bg-white rounded-xl border shadow-lg mb-8 ${getPriorityBorderClass(currentTask.priority)}`}
            style={{ 
              padding: '32px 28px'
            }}
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-lg ${getTaskTypeColor(
                    currentTask.type
                  )}`}
                >
                  <TaskTypeIcon size={16} />
                </div>
                <div>
                  <h3 className="text-lg font-manrope font-bold text-slate-900">
                    Current Task
                  </h3>
                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-xs font-bold border mt-1 ${getTaskTypeColor(
                      currentTask.type
                    )}`}
                  >
                    {currentTask.type}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4 mb-6 pt-2">
              {/* Location From → To */}
              <div className="flex items-center gap-3">
                <div className="flex-1 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
                    From
                  </p>
                  <p className="text-base font-semibold text-slate-900">
                    {currentTask.from}
                  </p>
                </div>
                <ArrowRight size={16} className="text-slate-400" />
                <div className="flex-1 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
                    To
                  </p>
                  <p className="text-base font-semibold text-slate-900">
                    {currentTask.to}
                  </p>
                </div>
              </div>

              {/* Passenger Count & Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <Users size={16} className="text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">
                      Passengers
                    </p>
                    <p className="text-base font-semibold text-slate-900">
                      {currentTask.passengerCount}
                    </p>
                  </div>
                </div>
                {currentTask.notes && (
                  <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <FileText size={16} className="text-slate-400" />
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">
                        Notes
                      </p>
                      <p className="text-sm text-slate-700">
                        {currentTask.notes}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Assigned By & Time */}
              <div className="flex items-center justify-between text-sm text-slate-600 pt-2 border-t border-slate-200">
                <div className="flex items-center gap-2">
                  <User size={16} />
                  <span>Assigned by: {currentTask.assignedBy}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  <span>{currentTask.timeAssigned}</span>
                </div>
              </div>
            </div>

            {/* CTA Row */}
            <div className="pt-6 border-t border-slate-200 mt-6">
              {getCurrentTaskCTAs()}
            </div>
          </div>
        )}

        {/* 3. Upcoming Tasks List */}
        <div className="rounded-xl shadow-sm mb-8" style={{ backgroundColor: '#16213e', border: '1px solid rgba(255,255,255,0.1)', padding: '32px 28px' }}>
          <h3 className="text-lg font-manrope font-bold mb-5" style={{ color: '#ffffff' }}>
            Upcoming Tasks
          </h3>
          <div className="space-y-3">
            {sortedUpcomingTasks.map((task) => {
              const TaskIcon = getTaskTypeIcon(task.type);
              return (
                <div
                  key={task.id}
                  className="flex items-center gap-4 p-4 rounded-xl transition-colors"
                  style={{ backgroundColor: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)' }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                >
                  <div
                    className={`p-2 rounded-lg ${getTaskTypeColor(task.type)}`}
                  >
                    <TaskIcon size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold" style={{ color: '#ffffff' }}>
                      {task.to}
                    </p>
                    <p className="text-xs" style={{ color: 'rgba(223,230,242,0.6)' }}>
                      {task.timeAssigned}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-bold ${
                      task.priority === "Emergency"
                        ? "bg-red-100 text-red-700"
                        : task.priority === "VIP"
                        ? "bg-purple-100 text-purple-700"
                        : task.priority === "Supervisor"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Preview Map Section */}
        <div className="mb-6">
          <DriverMapPreview
            driverPosition={MOCK_DRIVER_POSITION}
            nextDestination={MOCK_NEXT_DESTINATION}
            onOpenFullMap={handleOpenFullMap}
          />
        </div>
      </div>

      {/* 5. Persistent Side Drawer - Always Open */}
      <DriverQuickActionsDrawer
        isOpen={true}
        currentStop={
          currentTask.state === "arrived" || currentTask.state === "en_route"
            ? currentTask.to
            : currentTask.from
        }
        nextStop={nextStop}
        nextStops={sortedUpcomingTasks.map((t) => t.to)}
        onNextStopChange={setNextStop}
        passengerCount={passengerCount}
        onPassengerCountChange={setPassengerCount}
        onBuggyStatusChange={(status) => {
          console.log("Buggy status changed to:", status);
          // Handle buggy status change
        }}
        isLocked={isQuickActionsLocked}
      />
    </div>
  );
};
