import React from "react";
import { Car, Battery, Wrench, Calendar, AlertCircle } from "lucide-react";
import { BuggyStatus } from "../types";
import { DriverBuggyQuickActions } from "./DriverBuggyQuickActions";
import {
  GLASS_CARD_STYLES,
  BOTTOM_GRADIENT_OVERLAY,
  HERO_IMAGE_STANDARDS,
} from "./driverHeroStyles";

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
    <>
      {/* Responsive styles for glass card */}
      <style>{`
        @media (max-width: 768px) {
          .glass-card-buggy {
            max-width: 90% !important;
            padding: 16px 20px !important;
          }
        }
        @media (max-width: 640px) {
          .glass-card-buggy {
            max-width: 95% !important;
            padding: 12px 16px !important;
          }
        }
      `}</style>
      <div
        className="w-full h-screen flex items-start overflow-hidden"
        style={{ height: "100vh", overflow: "hidden" }}
      >
        {/* LEFT: Buggy Hero Image Section */}
        <div
          className="relative flex-1 overflow-hidden"
          style={{
            height: "calc(100vh - 4rem)",
            marginTop: "4rem",
            padding: "12px 24px 24px 24px",
          }}
        >
          {/* Hero Image */}
          <img
            src={HERO_IMAGE_STANDARDS.IMAGE_PATH}
            alt="Electric Buggy 6-Seater"
            className="w-full h-full object-cover object-center rounded-2xl"
            style={{
              display: "block",
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
            }}
            onError={(e) => {
              // Try the preferred path
              const target = e.target as HTMLImageElement;
              if (
                target.src.includes(HERO_IMAGE_STANDARDS.IMAGE_PATH) &&
                !target.src.includes("/images/")
              ) {
                target.src = HERO_IMAGE_STANDARDS.FALLBACK_IMAGE_PATH;
              } else {
                console.error(
                  "Image not found. Please place the image at: public/electric-buggy-6-seater.png or public/images/buggies/electric-buggy-6-seater.png"
                );
                target.style.display = "none";
                const parent = target.parentElement;
                if (parent) {
                  parent.innerHTML = `
                  <div class="w-full h-full flex items-center justify-center bg-slate-100">
                    <div class="text-center p-8">
                      <p class="text-slate-500 text-sm mb-2">Image not found</p>
                      <p class="text-slate-400 text-xs">Please place the image at:</p>
                      <p class="text-slate-600 text-xs font-mono mt-1">public/electric-buggy-6-seater.png</p>
                    </div>
                  </div>
                `;
                }
              }
            }}
          />

          {/* Bottom Gradient Overlay */}
          <div
            className="absolute rounded-2xl"
            style={{
              ...BOTTOM_GRADIENT_OVERLAY,
              pointerEvents: "none",
              bottom: "24px",
              left: "24px",
              right: "24px",
            }}
          />

          {/* Translucent Glass-Effect Details Bar - Centered, Reduced Height */}
          <div
            className="absolute glass-card-buggy"
            style={{
              bottom: "56px", // 24px padding + 32px offset
              left: "50%",
              transform: "translateX(-50%)",
              maxWidth: "70%",
              width: "calc(100% - 112px)", // Account for padding on both sides
              padding: "20px 28px",
              ...GLASS_CARD_STYLES,
            }}
          >
            <div
              className="space-y-3"
              style={{ maxHeight: "80%", overflow: "hidden" }}
            >
              {/* Buggy Name and Status */}
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-manrope font-bold text-white mb-1 drop-shadow-lg">
                    Buggy {MOCK_BUGGY.id}
                  </h2>
                  <p className="text-xs text-white/90 drop-shadow-md">
                    {MOCK_BUGGY.model} • {MOCK_BUGGY.year}
                  </p>
                </div>
                <span
                  className={`inline-flex px-4 py-1.5 rounded-full text-xs font-bold border backdrop-blur-sm ${getBuggyStatusColor(
                    MOCK_BUGGY.status
                  )}`}
                  style={{
                    background: "rgba(255, 255, 255, 0.2)",
                  }}
                >
                  {MOCK_BUGGY.status}
                </span>
              </div>

              {/* Battery Level */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <Battery size={16} className="text-white drop-shadow-md" />
                    <span className="text-xs font-semibold text-white drop-shadow-md">
                      Battery Level
                    </span>
                  </div>
                  <span className="text-xs font-bold text-white drop-shadow-lg">
                    {MOCK_BUGGY.battery}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-white/30 rounded-full overflow-hidden backdrop-blur-sm">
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

              {/* Info Grid - Two Columns (Responsive) */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                <div className="flex items-center gap-2">
                  <Calendar
                    size={16}
                    className="text-white/90 drop-shadow-md"
                  />
                  <div>
                    <p className="text-[9px] font-semibold text-white/80 uppercase drop-shadow-sm">
                      Last Serviced
                    </p>
                    <p className="text-xs font-semibold text-white drop-shadow-md">
                      {MOCK_BUGGY.lastServiced}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Car size={16} className="text-white/90 drop-shadow-md" />
                  <div>
                    <p className="text-[9px] font-semibold text-white/80 uppercase drop-shadow-sm">
                      Mileage
                    </p>
                    <p className="text-xs font-semibold text-white drop-shadow-md">
                      {MOCK_BUGGY.mileage} km
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Wrench size={16} className="text-white/90 drop-shadow-md" />
                  <div>
                    <p className="text-[9px] font-semibold text-white/80 uppercase drop-shadow-sm">
                      Next Service
                    </p>
                    <p className="text-xs font-semibold text-white drop-shadow-md">
                      {MOCK_BUGGY.nextService}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle
                    size={16}
                    className="text-white/90 drop-shadow-md"
                  />
                  <div>
                    <p className="text-[9px] font-semibold text-white/80 uppercase drop-shadow-sm">
                      Status
                    </p>
                    <p className="text-xs font-semibold text-white drop-shadow-md">
                      Operational
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Quick Actions Sidebar */}
        <div
          className="flex-shrink-0 overflow-hidden"
          style={{
            width: "380px",
            height: "calc(100vh - 4rem)",
            marginTop: "4rem",
            padding: "0",
            marginLeft: "0",
            marginRight: "0",
            marginBottom: "0",
            overflow: "hidden",
          }}
        >
          <DriverBuggyQuickActions
            onBuggyStatusChange={handleBuggyStatusChange}
            onReportBattery={handleReportBattery}
            onRequestMaintenance={handleRequestMaintenance}
            onReportIssue={handleReportIssue}
          />
        </div>
      </div>
    </>
  );
};
