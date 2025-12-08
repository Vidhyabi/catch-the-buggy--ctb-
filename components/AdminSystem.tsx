import React, { useState } from "react";
import {
  Settings,
  MapPin,
  AlertTriangle,
  Wrench,
  Clock,
  Save,
  Plus,
  X,
  Navigation,
  Edit,
} from "lucide-react";
import { ZoneId } from "../types";
import { ZONE_STOPS, getZoneDisplayName } from "../utils/zoneConstants";

export const AdminSystem: React.FC = () => {
  const [activeSection, setActiveSection] = useState<
    "zones" | "buggy-stops" | "priorities" | "maintenance" | "shifts" | "config"
  >("zones");
  const [isEditMode, setIsEditMode] = useState(false);

  // Zones state
  const [zones] = useState<ZoneId[]>([
    ZoneId.A,
    ZoneId.B,
    ZoneId.C,
    ZoneId.D,
    ZoneId.E,
    ZoneId.F,
  ]);

  // Priority rules state
  const [priorityRules, setPriorityRules] = useState({
    emergency: { responseTime: 5, autoAssign: true },
    vip: { responseTime: 10, autoAssign: true },
    normal: { responseTime: 30, autoAssign: false },
    low: { responseTime: 60, autoAssign: false },
  });

  // Maintenance categories state
  const [maintenanceCategories, setMaintenanceCategories] = useState([
    "Breakdown",
    "Battery",
    "Tyre",
    "Cleaning",
    "Scheduled",
  ]);

  // Shift presets state
  const [shiftPresets, setShiftPresets] = useState([
    { name: "Morning", start: "06:00", end: "14:00" },
    { name: "Afternoon", start: "14:00", end: "22:00" },
    { name: "Night", start: "22:00", end: "06:00" },
  ]);

  // System config state
  const [systemConfig, setSystemConfig] = useState({
    maxConcurrentRequests: 50,
    notificationRetentionDays: 30,
    autoLogoutMinutes: 60,
    enableMaintenanceAlerts: true,
    enableEmergencyMode: true,
  });

  const [newCategory, setNewCategory] = useState("");
  const [newShiftName, setNewShiftName] = useState("");
  const [newShiftStart, setNewShiftStart] = useState("");
  const [newShiftEnd, setNewShiftEnd] = useState("");

  const handleSave = () => {
    // In a real app, this would save to backend
    alert("Settings saved successfully!");
    setIsEditMode(false);
  };

  const handleEdit = () => {
    setIsEditMode(true);
  };

  const handleAddCategory = () => {
    if (newCategory.trim()) {
      setMaintenanceCategories([...maintenanceCategories, newCategory.trim()]);
      setNewCategory("");
    }
  };

  const handleRemoveCategory = (category: string) => {
    setMaintenanceCategories(
      maintenanceCategories.filter((c) => c !== category)
    );
  };

  const handleAddShift = () => {
    if (newShiftName.trim() && newShiftStart && newShiftEnd) {
      setShiftPresets([
        ...shiftPresets,
        {
          name: newShiftName.trim(),
          start: newShiftStart,
          end: newShiftEnd,
        },
      ]);
      setNewShiftName("");
      setNewShiftStart("");
      setNewShiftEnd("");
    }
  };

  const handleRemoveShift = (name: string) => {
    setShiftPresets(shiftPresets.filter((s) => s.name !== name));
  };

  const sections = [
    { id: "zones", label: "Zones", icon: MapPin },
    { id: "buggy-stops", label: "Buggy Stops", icon: Navigation },
    { id: "priorities", label: "Priority Rules", icon: AlertTriangle },
    { id: "maintenance", label: "Maintenance Categories", icon: Wrench },
    { id: "shifts", label: "Shift Presets", icon: Clock },
    { id: "config", label: "System Config", icon: Settings },
  ];

  return (
    <div className="w-full px-6 py-6">
      <div className="max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-manrope font-bold text-[#0f3460] mb-1">
              System Settings
            </h1>
            <p className="text-sm text-slate-500">
              Configure zones, priorities, maintenance categories, and system
              parameters
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleEdit}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-semibold"
            >
              <Edit size={18} />
              Edit
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-[#0f3460] text-white rounded-lg hover:bg-[#1a1a2e] transition-colors font-semibold"
            >
              <Save size={18} />
              Save Changes
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-2">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => {
                      const sectionId = section.id as typeof activeSection;
                      setActiveSection(sectionId);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      activeSection === section.id
                        ? "bg-[#0f3460] text-white"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Icon size={18} />
                    <span className="font-semibold">{section.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              {/* Zones Section */}
              {activeSection === "zones" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-manrope font-bold text-[#0f3460] mb-4">
                      Zone Configuration
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {zones.map((zone) => (
                        <div
                          key={zone}
                          className="p-4 border border-slate-200 rounded-xl hover:border-[#efc07b] transition-colors"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <MapPin size={18} className="text-[#0f3460]" />
                            <span className="font-semibold text-slate-900">
                              {getZoneDisplayName(zone)}
                            </span>
                          </div>
                          <p className="text-sm text-slate-500">
                            Active zone with assigned staff
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Buggy Stops Section */}
              {activeSection === "buggy-stops" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-manrope font-bold text-[#0f3460] mb-4">
                      Buggy Stops Configuration
                    </h2>
                    <p className="text-sm text-slate-500 mb-6">
                      Manage pickup and drop-off locations for each zone. Each
                      stop is a named location where buggy pickup/drop happens.
                    </p>
                    <div className="space-y-6">
                      {zones.map((zone) => (
                        <div
                          key={zone}
                          className="border border-slate-200 rounded-xl p-5"
                        >
                          <div className="flex items-center gap-2 mb-4">
                            <Navigation size={18} className="text-[#0f3460]" />
                            <h3 className="text-base font-manrope font-bold text-[#0f3460]">
                              {getZoneDisplayName(zone)}
                            </h3>
                            <span className="ml-auto text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                              {ZONE_STOPS[zone].length} stops
                            </span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                            {ZONE_STOPS[zone].map((stop, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200"
                              >
                                <div className="w-1.5 h-1.5 rounded-full bg-[#0f3460] flex-shrink-0" />
                                <span className="text-sm text-slate-700 font-medium">
                                  {stop}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Priority Rules Section */}
              {activeSection === "priorities" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-manrope font-bold text-[#0f3460] mb-4">
                      Priority Rules
                    </h2>
                    <div className="space-y-4">
                      {Object.entries(priorityRules).map(
                        ([priority, rules]) => (
                          <div
                            key={priority}
                            className="p-4 border border-slate-200 rounded-xl"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="font-semibold text-slate-900 capitalize">
                                {priority} Priority
                              </span>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-slate-600">
                                  Response Time (minutes)
                                </span>
                                <input
                                  type="number"
                                  value={rules.responseTime}
                                  onChange={(e) =>
                                    setPriorityRules({
                                      ...priorityRules,
                                      [priority]: {
                                        ...rules,
                                        responseTime:
                                          parseInt(e.target.value) || 0,
                                      },
                                    })
                                  }
                                  className="w-20 px-3 py-1 rounded-lg border border-slate-200 text-center"
                                />
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-slate-600">
                                  Auto-assign buggy
                                </span>
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={rules.autoAssign}
                                    onChange={(e) =>
                                      setPriorityRules({
                                        ...priorityRules,
                                        [priority]: {
                                          ...rules,
                                          autoAssign: e.target.checked,
                                        },
                                      })
                                    }
                                    className="sr-only peer"
                                  />
                                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#efc07b] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0f3460]"></div>
                                </label>
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Maintenance Categories Section */}
              {activeSection === "maintenance" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-manrope font-bold text-[#0f3460] mb-4">
                      Maintenance Categories
                    </h2>
                    <div className="flex gap-2 mb-4">
                      <input
                        type="text"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" && handleAddCategory()
                        }
                        placeholder="Add new category..."
                        className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b]"
                      />
                      <button
                        onClick={handleAddCategory}
                        className="px-4 py-2 bg-[#0f3460] text-white rounded-lg hover:bg-[#1a1a2e] transition-colors"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {maintenanceCategories.map((category) => (
                        <div
                          key={category}
                          className="flex items-center justify-between p-3 border border-slate-200 rounded-lg"
                        >
                          <span className="font-semibold text-slate-900">
                            {category}
                          </span>
                          <button
                            onClick={() => handleRemoveCategory(category)}
                            className="p-1 hover:bg-red-50 rounded text-slate-400 hover:text-red-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Shift Presets Section */}
              {activeSection === "shifts" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-manrope font-bold text-[#0f3460] mb-4">
                      Shift Presets
                    </h2>
                    <div className="border border-slate-200 rounded-lg p-4 mb-4">
                      <div className="grid grid-cols-3 gap-3 mb-3">
                        <input
                          type="text"
                          value={newShiftName}
                          onChange={(e) => setNewShiftName(e.target.value)}
                          placeholder="Shift name"
                          className="px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b]"
                        />
                        <input
                          type="time"
                          value={newShiftStart}
                          onChange={(e) => setNewShiftStart(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b]"
                        />
                        <input
                          type="time"
                          value={newShiftEnd}
                          onChange={(e) => setNewShiftEnd(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b]"
                        />
                      </div>
                      <button
                        onClick={handleAddShift}
                        className="w-full px-4 py-2 bg-[#0f3460] text-white rounded-lg hover:bg-[#1a1a2e] transition-colors font-semibold"
                      >
                        Add Shift
                      </button>
                    </div>
                    <div className="space-y-2">
                      {shiftPresets.map((shift) => (
                        <div
                          key={shift.name}
                          className="flex items-center justify-between p-4 border border-slate-200 rounded-lg"
                        >
                          <div>
                            <span className="font-semibold text-slate-900">
                              {shift.name}
                            </span>
                            <span className="ml-4 text-sm text-slate-500">
                              {shift.start} - {shift.end}
                            </span>
                          </div>
                          <button
                            onClick={() => handleRemoveShift(shift.name)}
                            className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* System Config Section */}
              {activeSection === "config" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-manrope font-bold text-[#0f3460] mb-4">
                      System Configuration
                    </h2>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                        <div>
                          <span className="font-semibold text-slate-900">
                            Max Concurrent Requests
                          </span>
                          <p className="text-sm text-slate-500">
                            Maximum number of active requests at once
                          </p>
                        </div>
                        <input
                          type="number"
                          value={systemConfig.maxConcurrentRequests}
                          onChange={(e) =>
                            setSystemConfig({
                              ...systemConfig,
                              maxConcurrentRequests:
                                parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-24 px-3 py-2 rounded-lg border border-slate-200 text-center"
                        />
                      </div>
                      <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                        <div>
                          <span className="font-semibold text-slate-900">
                            Notification Retention (days)
                          </span>
                          <p className="text-sm text-slate-500">
                            How long to keep notifications
                          </p>
                        </div>
                        <input
                          type="number"
                          value={systemConfig.notificationRetentionDays}
                          onChange={(e) =>
                            setSystemConfig({
                              ...systemConfig,
                              notificationRetentionDays:
                                parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-24 px-3 py-2 rounded-lg border border-slate-200 text-center"
                        />
                      </div>
                      <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                        <div>
                          <span className="font-semibold text-slate-900">
                            Auto Logout (minutes)
                          </span>
                          <p className="text-sm text-slate-500">
                            Inactivity timeout before logout
                          </p>
                        </div>
                        <input
                          type="number"
                          value={systemConfig.autoLogoutMinutes}
                          onChange={(e) =>
                            setSystemConfig({
                              ...systemConfig,
                              autoLogoutMinutes: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-24 px-3 py-2 rounded-lg border border-slate-200 text-center"
                        />
                      </div>
                      <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                        <div>
                          <span className="font-semibold text-slate-900">
                            Enable Maintenance Alerts
                          </span>
                          <p className="text-sm text-slate-500">
                            Send alerts for maintenance issues
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={systemConfig.enableMaintenanceAlerts}
                            onChange={(e) =>
                              setSystemConfig({
                                ...systemConfig,
                                enableMaintenanceAlerts: e.target.checked,
                              })
                            }
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#efc07b] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0f3460]"></div>
                        </label>
                      </div>
                      <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                        <div>
                          <span className="font-semibold text-slate-900">
                            Enable Emergency Mode
                          </span>
                          <p className="text-sm text-slate-500">
                            Allow emergency request creation
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={systemConfig.enableEmergencyMode}
                            onChange={(e) =>
                              setSystemConfig({
                                ...systemConfig,
                                enableEmergencyMode: e.target.checked,
                              })
                            }
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#efc07b] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0f3460]"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
