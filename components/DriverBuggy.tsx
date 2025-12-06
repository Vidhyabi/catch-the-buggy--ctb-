import React from "react";
import { Car, Battery, Wrench, Calendar, AlertCircle } from "lucide-react";
import { BuggyStatus } from "../types";
import { DriverBuggyQuickActions } from "./DriverBuggyQuickActions";

// Mock Buggy Data
const MOCK_BUGGY = {
  id: "A12",
  battery: 78,
  status: BuggyStatus.Active,
  lastServiced: "2024-01-15",
  model: "Electric Buggy Pro",
  year: 2023,
  mileage: 1250,
  nextService: "2024-02-15",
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

export const DriverBuggy: React.FC = () => {
  const handleBuggyStatusChange = (
    status: "Charging" | "Needs Assistance" | "Out of Service"
  ) => {
    console.log("Buggy status changed to:", status);
    // TODO: Implement buggy status change logic
  };

  const handleReportBattery = () => {
    console.log("Report Battery Issue");
    // TODO: Implement report battery logic
  };

  const handleRequestMaintenance = () => {
    console.log("Request Maintenance");
    // TODO: Implement maintenance request logic
  };

  const handleReportIssue = () => {
    console.log("Report Issue");
    // TODO: Implement report issue logic
  };

  return (
    <div className="w-full px-6 py-6 relative pr-[400px]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-manrope font-bold text-slate-900 mb-2">
            My Buggy
          </h1>
          <p className="text-sm text-slate-600">
            View and manage your assigned buggy information
          </p>
        </div>

        {/* Full Width Layout - Quick Actions is fixed on right */}
          {/* Buggy Image + Details */}
          <div className="w-full">
            {/* Buggy Image */}
            <div className="mb-6">
              <div
                className="w-full rounded-2xl bg-slate-100 flex items-center justify-center"
                style={{
                  width: "100%",
                  borderRadius: "16px",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                  marginBottom: "24px",
                  minHeight: "300px",
                }}
              >
                <img
                  src="/electric-buggy-6-seater.png"
                  alt="Electric Buggy 6-Seater"
                  className="w-full h-full rounded-2xl object-cover"
                  style={{
                    display: "block",
                  }}
                  onError={(e) => {
                    // Try the preferred path
                    const target = e.target as HTMLImageElement;
                    if (
                      target.src.includes("/electric-buggy-6-seater.png") &&
                      !target.src.includes("/images/")
                    ) {
                      target.src =
                        "/images/buggies/electric-buggy-6-seater.png";
                    } else {
                      console.error(
                        "Image not found. Please place the image at: public/electric-buggy-6-seater.png or public/images/buggies/electric-buggy-6-seater.png"
                      );
                      target.style.display = "none";
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `
                          <div class="text-center p-8">
                            <p class="text-slate-500 text-sm mb-2">Image not found</p>
                            <p class="text-slate-400 text-xs">Please place the image at:</p>
                            <p class="text-slate-600 text-xs font-mono mt-1">public/electric-buggy-6-seater.png</p>
                            <p class="text-slate-400 text-xs mt-2">or</p>
                            <p class="text-slate-600 text-xs font-mono">public/images/buggies/electric-buggy-6-seater.png</p>
                          </div>
                        `;
                      }
                    }
                  }}
                />
              </div>
            </div>

            {/* Buggy Card */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#0f3460] to-[#1a1a2e] flex items-center justify-center">
                    <Car size={32} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-manrope font-bold text-[#0f3460] mb-1">
                      Buggy {MOCK_BUGGY.id}
                    </h2>
                    <p className="text-sm text-slate-600">{MOCK_BUGGY.model}</p>
                    <p className="text-xs text-slate-500">
                      Year: {MOCK_BUGGY.year}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex px-4 py-2 rounded-full text-sm font-bold border ${getBuggyStatusColor(
                    MOCK_BUGGY.status
                  )}`}
                >
                  {MOCK_BUGGY.status}
                </span>
              </div>

              {/* Battery Level */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Battery size={18} className="text-slate-600" />
                    <span className="text-sm font-semibold text-slate-700">
                      Battery Level
                    </span>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {MOCK_BUGGY.battery}%
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      MOCK_BUGGY.battery > 50
                        ? "bg-green-500"
                        : MOCK_BUGGY.battery > 20
                        ? "bg-yellow-500"
                        : "bg-red-500"
                    }`}
                    style={{ width: `${MOCK_BUGGY.battery}%` }}
                  />
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <Calendar size={20} className="text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">
                      Last Serviced
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {MOCK_BUGGY.lastServiced}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <Car size={20} className="text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">
                      Mileage
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {MOCK_BUGGY.mileage} km
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <Wrench size={20} className="text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">
                      Next Service
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {MOCK_BUGGY.nextService}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <AlertCircle size={20} className="text-slate-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">
                      Status
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      Operational
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
      </div>

      {/* Buggy Quick Actions Panel */}
      <DriverBuggyQuickActions
        onBuggyStatusChange={handleBuggyStatusChange}
        onReportBattery={handleReportBattery}
        onRequestMaintenance={handleRequestMaintenance}
        onReportIssue={handleReportIssue}
      />
    </div>
  );
};
