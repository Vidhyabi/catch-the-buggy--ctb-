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
      {/* Quick Actions Panel - Within Page Layout */}
      <div
        className={`
          w-full h-full
          bg-white shadow-2xl border-l border-slate-200 
          z-40 overflow-hidden
        `}
        style={{ paddingTop: 0 }}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header - No Close Button */}
          <div
            className="flex items-center justify-between px-4 pt-1 pb-0 border-b border-slate-100"
            style={{ marginBottom: 0, paddingBottom: 0 }}
          >
            <div>
              <h2 className="text-lg font-manrope font-bold text-[#0f3460]">
                Quick Actions
              </h2>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-0.5">
                Buggy Controls
              </p>
            </div>
          </div>

          {/* Content - No Scrolling */}
          <div
            className="flex-1 overflow-hidden px-4 pt-0 pb-4 space-y-2"
            style={{ marginTop: 0, paddingTop: 0 }}
          >
            {/* Report Battery Issue */}
            {onReportBattery && (
              <div>
                <h3 className="text-xs font-bold text-[#0f3460] uppercase tracking-wider mb-1">
                  Battery
                </h3>
                <button
                  onClick={onReportBattery}
                  className="w-full flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 hover:border-red-500 hover:bg-red-50 transition-colors"
                >
                  <div className="p-1.5 bg-red-100 rounded-lg">
                    <Battery size={16} className="text-red-600" />
                  </div>
                  <span className="text-xs font-semibold text-slate-900">
                    Report Battery Issue
                  </span>
                </button>
              </div>
            )}

            {/* Request Maintenance */}
            {onRequestMaintenance && (
              <div>
                <h3 className="text-xs font-bold text-[#0f3460] uppercase tracking-wider mb-1">
                  Maintenance
                </h3>
                <button
                  onClick={onRequestMaintenance}
                  className="w-full flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <div className="p-1.5 bg-blue-100 rounded-lg">
                    <Wrench size={16} className="text-blue-600" />
                  </div>
                  <span className="text-xs font-semibold text-slate-900">
                    Request Maintenance
                  </span>
                </button>
              </div>
            )}

            {/* Report Issue */}
            {onReportIssue && (
              <div>
                <h3 className="text-xs font-bold text-[#0f3460] uppercase tracking-wider mb-1">
                  Issues
                </h3>
                <button
                  onClick={onReportIssue}
                  className="w-full flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 hover:border-orange-500 hover:bg-orange-50 transition-colors"
                >
                  <div className="p-1.5 bg-orange-100 rounded-lg">
                    <AlertCircle size={16} className="text-orange-600" />
                  </div>
                  <span className="text-xs font-semibold text-slate-900">
                    Report Issue
                  </span>
                </button>
              </div>
            )}

            {/* Mark Buggy Status */}
            <div>
              <h3 className="text-xs font-bold text-[#0f3460] uppercase tracking-wider mb-1.5">
                Mark Buggy Status
              </h3>
              <div className="space-y-1">
                <button
                  onClick={() => onBuggyStatusChange("Charging")}
                  className="w-full flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <div className="p-1.5 bg-blue-100 rounded-lg">
                    <Zap size={16} className="text-blue-600" />
                  </div>
                  <span className="text-xs font-semibold text-slate-900">
                    Charging
                  </span>
                </button>
                <button
                  onClick={() => onBuggyStatusChange("Needs Assistance")}
                  className="w-full flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 hover:border-yellow-500 hover:bg-yellow-50 transition-colors"
                >
                  <div className="p-1.5 bg-yellow-100 rounded-lg">
                    <AlertCircle size={16} className="text-yellow-600" />
                  </div>
                  <span className="text-xs font-semibold text-slate-900">
                    Needs Assistance
                  </span>
                </button>
                <button
                  onClick={() => onBuggyStatusChange("Out of Service")}
                  className="w-full flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200 hover:border-red-500 hover:bg-red-50 transition-colors"
                >
                  <div className="p-1.5 bg-red-100 rounded-lg">
                    <Wrench size={16} className="text-red-600" />
                  </div>
                  <span className="text-xs font-semibold text-slate-900">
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
