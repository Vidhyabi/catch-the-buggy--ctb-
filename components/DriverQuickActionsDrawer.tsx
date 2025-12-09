import React, { useState } from "react";
import {
  MapPin,
  ChevronDown,
  Users,
  Plus,
  Minus,
  Zap,
  AlertCircle,
  Wrench,
  Route,
  UserPlus,
} from "lucide-react";

interface DriverQuickActionsDrawerProps {
  isOpen: boolean;
  currentStop?: string;
  nextStop?: string;
  nextStops?: string[];
  onNextStopChange?: (stop: string) => void;
  passengerCount: number;
  onPassengerCountChange: (count: number) => void;
  onBuggyStatusChange: (
    status: "Charging" | "Needs Assistance" | "Out of Service"
  ) => void;
  isLocked?: boolean;
}

export const DriverQuickActionsDrawer: React.FC<
  DriverQuickActionsDrawerProps
> = ({
  isOpen,
  currentStop = "Grand Lobby",
  nextStop = "",
  nextStops = ["Villa 102", "Beach Shack", "Dining Hall"],
  onNextStopChange,
  passengerCount,
  onPassengerCountChange,
  onBuggyStatusChange,
  isLocked = false,
}) => {
  const [selectedNextStop, setSelectedNextStop] = useState(
    nextStop || nextStops[0] || ""
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [guestName, setGuestName] = useState("");

  // Update selectedNextStop when nextStop prop changes
  React.useEffect(() => {
    if (nextStop) {
      setSelectedNextStop(nextStop);
    }
  }, [nextStop]);

  const handleNextStopSelect = (stop: string) => {
    if (isLocked) return;
    setSelectedNextStop(stop);
    setIsDropdownOpen(false);
    onNextStopChange?.(stop);
  };

  const handleCreateTask = () => {
    if (!guestName.trim()) {
      alert("Please enter a guest name");
      return;
    }
    // Handle task creation - you can add logic here or pass to parent component
    console.log("Creating task for guest:", guestName);
    // Clear the form after creating task
    setGuestName("");
    // You can add a callback prop here if needed: onCreateTask?.(guestName);
  };

  return (
    <>
      {/* Persistent Fixed Drawer - Always Open */}
      <div
        className={`
          fixed top-16 right-0 h-[calc(100vh-4rem)] w-[380px] 
          bg-white shadow-2xl border-l border-slate-200 
          z-40
        `}
      >
        <div className="flex flex-col h-full">
          {/* Header - No Close Button */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
                Quick Actions
              </h2>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                Driver Controls
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Current Stop */}
            <div>
              <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                Current Stop
              </h3>
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MapPin size={20} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {currentStop}
                  </p>
                  <p className="text-xs text-slate-500">Current location</p>
                </div>
              </div>
            </div>

            {/* Next Stop Selector */}
            <div>
              <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                Select Next Stop
              </h3>
              <div className="relative">
                <button
                  onClick={() =>
                    !isLocked && setIsDropdownOpen(!isDropdownOpen)
                  }
                  disabled={isLocked}
                  className={`w-full flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 transition-colors ${
                    isLocked
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:border-[#0f3460] cursor-pointer"
                  }`}
                >
                  <span className="text-sm font-medium text-slate-900">
                    {selectedNextStop || "Select next stop"}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`text-slate-400 transition-transform ${
                      isDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isDropdownOpen && !isLocked && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-10 max-h-60 overflow-y-auto">
                    {nextStops.map((stop) => (
                      <button
                        key={stop}
                        onClick={() => handleNextStopSelect(stop)}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                      >
                        <p className="text-sm font-medium text-slate-900">
                          {stop}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Passenger Count */}
            <div>
              <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                Onboard Passengers
              </h3>
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <button
                  onClick={() =>
                    !isLocked &&
                    onPassengerCountChange(Math.max(0, passengerCount - 1))
                  }
                  disabled={isLocked}
                  className={`p-2 bg-white rounded-lg border border-slate-200 transition-colors ${
                    isLocked
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:bg-slate-100 cursor-pointer"
                  }`}
                >
                  <Minus size={16} className="text-slate-600" />
                </button>
                <div className="flex-1 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Users size={20} className="text-slate-400" />
                    <span className="text-2xl font-bold text-slate-900">
                      {passengerCount}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Passengers</p>
                </div>
                <button
                  onClick={() =>
                    !isLocked && onPassengerCountChange(passengerCount + 1)
                  }
                  disabled={isLocked}
                  className={`p-2 bg-white rounded-lg border border-slate-200 transition-colors ${
                    isLocked
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:bg-slate-100 cursor-pointer"
                  }`}
                >
                  <Plus size={16} className="text-slate-600" />
                </button>
              </div>
            </div>

            {/* Create Task Form */}
            <div>
              <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                Create Task
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Guest Name
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2">
                      <UserPlus size={16} className="text-slate-400" />
                    </div>
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Enter guest name"
                      disabled={isLocked}
                      className={`w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-slate-200 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0f3460] transition-colors ${
                        isLocked
                          ? "opacity-60 cursor-not-allowed"
                          : "hover:border-slate-300"
                      }`}
                    />
                  </div>
                </div>
                <button
                  onClick={handleCreateTask}
                  disabled={isLocked || !guestName.trim()}
                  className={`w-full flex items-center justify-center gap-2 p-4 rounded-xl transition-colors shadow-sm ${
                    isLocked || !guestName.trim()
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-[#0f3460] text-white hover:bg-[#1a1a2e] cursor-pointer"
                  }`}
                >
                  <UserPlus size={18} />
                  <span className="text-sm font-semibold">Create Task</span>
                </button>
              </div>
            </div>

            {/* Get Directions */}
            <div>
              <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                Navigation
              </h3>
              <button
                onClick={() => {
                  // Get the values
                  const fromValue = currentStop || "Grand Lobby";
                  const toValue =
                    nextStop ||
                    selectedNextStop ||
                    (nextStops && nextStops.length > 0 ? nextStops[0] : "") ||
                    "Villa 105";

                  console.log("Get Directions clicked", {
                    fromValue,
                    toValue,
                    currentStop,
                    nextStop,
                    selectedNextStop,
                    nextStops,
                  });

                  if (!fromValue || !toValue) {
                    console.error("Missing from or to value", {
                      fromValue,
                      toValue,
                    });
                    alert("Please set your current stop and next stop first");
                    return;
                  }

                  // Store in window object FIRST so Map component can pick it up when it mounts
                  (window as any).__pendingDriverDirections = {
                    from: fromValue,
                    to: toValue,
                  };

                  console.log(
                    "Stored pending directions",
                    (window as any).__pendingDriverDirections
                  );

                  // Then switch to Map tab
                  const switchEvent = new CustomEvent("switchToMapTab", {
                    detail: { source: "DriverQuickActions" },
                  });
                  window.dispatchEvent(switchEvent);

                  // Also dispatch event after a delay in case Map is already mounted
                  setTimeout(() => {
                    console.log("Dispatching driverGetDirections event");
                    const event = new CustomEvent("driverGetDirections", {
                      detail: {
                        from: fromValue,
                        to: toValue,
                      },
                    });
                    window.dispatchEvent(event);
                  }, 300);
                }}
                className="w-full flex items-center gap-3 p-4 bg-slate-50 text-slate-700 rounded-xl border border-slate-200 hover:bg-slate-100 hover:border-slate-300 transition-colors"
              >
                <Route size={18} className="text-slate-600" />
                <span className="text-sm font-semibold">Get Directions</span>
              </button>
            </div>

            {/* Mark Buggy Status */}
            <div>
              <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                Mark Buggy Status
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => !isLocked && onBuggyStatusChange("Charging")}
                  disabled={isLocked}
                  className={`w-full flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 transition-colors ${
                    isLocked
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:border-blue-500 hover:bg-blue-50 cursor-pointer"
                  }`}
                >
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Zap size={18} className="text-blue-600" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    Charging
                  </span>
                </button>
                <button
                  onClick={() =>
                    !isLocked && onBuggyStatusChange("Needs Assistance")
                  }
                  disabled={isLocked}
                  className={`w-full flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 transition-colors ${
                    isLocked
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:border-yellow-500 hover:bg-yellow-50 cursor-pointer"
                  }`}
                >
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <AlertCircle size={18} className="text-yellow-600" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    Needs Assistance
                  </span>
                </button>
                <button
                  onClick={() =>
                    !isLocked && onBuggyStatusChange("Out of Service")
                  }
                  disabled={isLocked}
                  className={`w-full flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 transition-colors ${
                    isLocked
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:border-red-500 hover:bg-red-50 cursor-pointer"
                  }`}
                >
                  <div className="p-2 bg-red-100 rounded-lg">
                    <Wrench size={18} className="text-red-600" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    Out of Service
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
