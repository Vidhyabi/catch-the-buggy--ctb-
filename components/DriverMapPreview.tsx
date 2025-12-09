import React from "react";
import { MapPin,  ExternalLink } from "lucide-react";

interface DriverMapPreviewProps {
  driverPosition: { x: number; y: number };
  nextDestination: { x: number; y: number; name: string };
  onOpenFullMap: () => void;
}


const PREVIEW_SCALE = 0.15; // Scale down for preview

export const DriverMapPreview: React.FC<DriverMapPreviewProps> = ({
  driverPosition,
  nextDestination,
  onOpenFullMap,
}) => {
  // Scale positions for preview
  const driverX = driverPosition.x * PREVIEW_SCALE;
  const driverY = driverPosition.y * PREVIEW_SCALE;
  const destX = nextDestination.x * PREVIEW_SCALE;
  const destY = nextDestination.y * PREVIEW_SCALE;

  return (
    <div className="relative bg-slate-100 rounded-xl overflow-hidden border border-slate-200" style={{ padding: '32px 28px' }}>
      {/* Map Container */}
      <div
        className="relative w-full h-[300px] bg-[#F5F5F0] overflow-hidden rounded-lg"
        style={{
          backgroundImage: "url('/resort-map.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Route Line (simplified) */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 10 }}
        >
          <line
            x1={driverX}
            y1={driverY}
            x2={destX}
            y2={destY}
            stroke="#0f3460"
            strokeWidth="2"
            strokeDasharray="5,5"
            opacity={0.6}
          />
        </svg>

        {/* Driver Position Marker */}
        <div
          className="absolute z-20 transform -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${driverX}px`, top: `${driverY}px` }}
        >
          <div className="w-6 h-6 rounded-full bg-blue-600 border-2 border-white shadow-lg flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-white"></div>
          </div>
          <div className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-blue-600 text-white text-xs px-2 py-1 rounded shadow-lg">
            You
          </div>
        </div>

        {/* Next Destination Marker */}
        <div
          className="absolute z-20 transform -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${destX}px`, top: `${destY}px` }}
        >
          <div className="w-6 h-6 rounded-full bg-green-600 border-2 border-white shadow-lg flex items-center justify-center">
            <MapPin size={14} className="text-white" />
          </div>
          <div className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-green-600 text-white text-xs px-2 py-1 rounded shadow-lg">
            {nextDestination.name}
          </div>
        </div>
      </div>

      {/* Open Full Map Button */}
      <div className="pt-6 border-t border-slate-200 bg-transparent mt-6">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenFullMap();
          }}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#0f3460] text-white font-bold rounded-xl hover:bg-[#0d2a4d] transition-colors shadow-sm"
          style={{ backgroundColor: '#0f3460' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d2a4d'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0f3460'}
        >
          <span>Open Full Map</span>
          <ExternalLink size={16} />
        </button>
      </div>
    </div>
  );
};

