import React from "react";
import { Zap, AlertCircle, Wrench, Battery } from "lucide-react";

interface DriverBuggyQuickActionsProps {
  onBuggyStatusChange: (
    status: "Charging" | "Needs Assistance" | "Out of Service"
  ) => void;
  onReportBattery?: () => void;
  onRequestMaintenance?: () => void;
  onReportIssue?: () => void;
}

export const DriverBuggyQuickActions: React.FC<
  DriverBuggyQuickActionsProps
> = ({
  onBuggyStatusChange,
  onReportBattery,
  onRequestMaintenance,
  onReportIssue,
}) => {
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
                Buggy Controls
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Report Battery Issue */}
            {onReportBattery && (
              <div>
                <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                  Battery
                </h3>
                <button
                  onClick={onReportBattery}
                  className="w-full flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-red-500 hover:bg-red-50 transition-colors"
                >
                  <div className="p-2 bg-red-100 rounded-lg">
                    <Battery size={18} className="text-red-600" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    Report Battery Issue
                  </span>
                </button>
              </div>
            )}

            {/* Request Maintenance */}
            {onRequestMaintenance && (
              <div>
                <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                  Maintenance
                </h3>
                <button
                  onClick={onRequestMaintenance}
                  className="w-full flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Wrench size={18} className="text-blue-600" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    Request Maintenance
                  </span>
                </button>
              </div>
            )}

            {/* Report Issue */}
            {onReportIssue && (
              <div>
                <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                  Issues
                </h3>
                <button
                  onClick={onReportIssue}
                  className="w-full flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-orange-500 hover:bg-orange-50 transition-colors"
                >
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <AlertCircle size={18} className="text-orange-600" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    Report Issue
                  </span>
                </button>
              </div>
            )}

            {/* Mark Buggy Status */}
            <div>
              <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                Mark Buggy Status
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => onBuggyStatusChange("Charging")}
                  className="w-full flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Zap size={18} className="text-blue-600" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    Charging
                  </span>
                </button>
                <button
                  onClick={() => onBuggyStatusChange("Needs Assistance")}
                  className="w-full flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-yellow-500 hover:bg-yellow-50 transition-colors"
                >
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <AlertCircle size={18} className="text-yellow-600" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    Needs Assistance
                  </span>
                </button>
                <button
                  onClick={() => onBuggyStatusChange("Out of Service")}
                  className="w-full flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-red-500 hover:bg-red-50 transition-colors"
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

