import React, { useState, useRef, useEffect } from "react";
import {
  MapPin,
  Navigation,
  Plus,
  Minus,
  RefreshCw,
  ChevronDown,
  ArrowLeft,
  Search,
  Route,
  CheckCircle,
} from "lucide-react";
import { ZoneId, BuggyStatus } from "../types";
import { getZoneDisplayName } from "../utils/zoneConstants";

const MAP_WIDTH = 3240;
const MAP_HEIGHT = 2070;

// Mock driver assigned buggy
const DRIVER_ASSIGNED_BUGGY = "B8";

// Zone and Stop Data
const ZONE_STOPS: Record<ZoneId | "Full Map", string[]> = {
  "Full Map": [],
  A: ["Grand Lobby", "Arrival Porch", "Main Entrance", "Reception Desk"],
  B: [
    "Villa 101",
    "Villa 102",
    "Villa 103",
    "Villa 105",
    "Villa 110",
    "Villas B Junction",
  ],
  C: ["Villa 201", "Villa 202", "Villa 205", "Villas C Junction"],
  D: ["Dining Hall", "Restaurant", "Cafe", "Bar"],
  E: ["Beach Shack", "Pool Bar", "Sunset Deck", "Beach Access"],
  F: ["Event Hall", "Conference Center", "Ballroom"],
  G: ["Spa", "Gym", "Wellness Center"],
};

// Mock buggy data (same structure as Dashboard)
interface BuggyData {
  id: string;
  x: number;
  y: number;
  status: BuggyStatus | "Low Battery" | "En Route";
  battery: number;
  driver: string | null;
  location: string;
  zone: ZoneId;
}

const BUGGIES: BuggyData[] = [
  {
    id: "B8",
    x: 0.5 * MAP_WIDTH,
    y: 0.8 * MAP_HEIGHT,
    status: BuggyStatus.Active,
    battery: 78,
    driver: "John Martinez",
    location: "Grand Lobby",
    zone: ZoneId.B,
  },
  {
    id: "A1",
    x: 0.45 * MAP_WIDTH,
    y: 0.82 * MAP_HEIGHT,
    status: BuggyStatus.Active,
    battery: 85,
    driver: "Sarah M.",
    location: "Arrival Porch",
    zone: ZoneId.A,
  },
  {
    id: "B5",
    x: 0.15 * MAP_WIDTH,
    y: 0.2 * MAP_HEIGHT,
    status: BuggyStatus.Idle,
    battery: 60,
    driver: null,
    location: "Villa 102",
    zone: ZoneId.B,
  },
  {
    id: "C3",
    x: 0.12 * MAP_WIDTH,
    y: 0.6 * MAP_HEIGHT,
    status: BuggyStatus.Charging,
    battery: 45,
    driver: null,
    location: "Villa 201",
    zone: ZoneId.C,
  },
  {
    id: "E2",
    x: 0.75 * MAP_WIDTH,
    y: 0.5 * MAP_HEIGHT,
    status: BuggyStatus.Active,
    battery: 90,
    driver: "Mike T.",
    location: "Beach Shack",
    zone: ZoneId.E,
  },
];

// Zone hotspots (same as Dashboard)
const ZONES = [
  {
    id: "A",
    top: "75%",
    left: "40%",
    width: "20%",
    height: "20%",
    label: "Zone A: Lobby",
  },
  {
    id: "B",
    top: "5%",
    left: "5%",
    width: "35%",
    height: "40%",
    label: "Zone B: Villas North",
  },
  {
    id: "C",
    top: "50%",
    left: "5%",
    width: "25%",
    height: "45%",
    label: "Zone C: Villas South",
  },
  {
    id: "D",
    top: "35%",
    left: "35%",
    width: "25%",
    height: "20%",
    label: "Zone D: Dining",
  },
  {
    id: "E",
    top: "40%",
    left: "65%",
    width: "30%",
    height: "45%",
    label: "Zone E: Beach",
  },
  {
    id: "F",
    top: "5%",
    left: "55%",
    width: "40%",
    height: "25%",
    label: "Zone F: Events",
  },
  {
    id: "G",
    top: "70%",
    left: "70%",
    width: "25%",
    height: "25%",
    label: "Zone G: Wellness",
  },
];

// Generate directions steps (mock LLM-generated)
const generateDirections = (from: string, to: string): string[] => {
  return [
    `Start at ${from}`,
    `Head north on Main Drive for approximately 200 meters`,
    `Turn right at the first intersection`,
    `Continue straight past the Dining Hall`,
    `Take the left fork toward Villas North`,
    `Follow the path for 150 meters`,
    `Arrive at ${to} on your right`,
  ];
};

interface DirectionsPanelProps {
  fromZone: ZoneId | "";
  fromStop: string;
  toZone: ZoneId | "";
  toStop: string;
  onFromZoneChange: (zone: ZoneId | "") => void;
  onFromStopChange: (stop: string) => void;
  onToZoneChange: (zone: ZoneId | "") => void;
  onToStopChange: (stop: string) => void;
  onGetDirections: () => void;
  isDirectionsMode: boolean;
  directions: string[];
  onBack: () => void;
  highlightedStep: number | null;
  onStepHover: (step: number | null) => void;
}

const DirectionsPanel: React.FC<DirectionsPanelProps> = ({
  fromZone,
  fromStop,
  toZone,
  toStop,
  onFromZoneChange,
  onFromStopChange,
  onToZoneChange,
  onToStopChange,
  onGetDirections,
  isDirectionsMode,
  directions,
  onBack,
  highlightedStep,
  onStepHover,
}) => {
  const [fromZoneDropdownOpen, setFromZoneDropdownOpen] = useState(false);
  const [fromStopDropdownOpen, setFromStopDropdownOpen] = useState(false);
  const [toZoneDropdownOpen, setToZoneDropdownOpen] = useState(false);
  const [toStopDropdownOpen, setToStopDropdownOpen] = useState(false);
  const [fromStopSearch, setFromStopSearch] = useState("");
  const [toStopSearch, setToStopSearch] = useState("");

  // Sync search fields with props when they change (from Quick Actions)
  React.useEffect(() => {
    if (fromStop) {
      setFromStopSearch(fromStop);
    }
  }, [fromStop]);

  React.useEffect(() => {
    if (toStop) {
      setToStopSearch(toStop);
    }
  }, [toStop]);

  const availableFromStops = fromZone
    ? ZONE_STOPS[fromZone].filter((stop) =>
        stop.toLowerCase().includes(fromStopSearch.toLowerCase())
      )
    : [];
  const availableToStops = toZone
    ? ZONE_STOPS[toZone].filter((stop) =>
        stop.toLowerCase().includes(toStopSearch.toLowerCase())
      )
    : [];

  if (isDirectionsMode) {
    return (
      <div className="h-full flex flex-col bg-white border-l border-slate-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={onBack}
              className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <ArrowLeft size={18} className="text-slate-600" />
            </button>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-slate-900">
                {fromStop} → {toStop}
              </h3>
              <p className="text-xs text-slate-500">Route Directions</p>
            </div>
          </div>
        </div>

        {/* Steps List */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
            {directions.map((step, index) => (
              <div
                key={index}
                onMouseEnter={() => onStepHover(index)}
                onMouseLeave={() => onStepHover(null)}
                onClick={() => onStepHover(index)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  highlightedStep === index
                    ? "bg-blue-50 border-blue-300 shadow-sm"
                    : "bg-slate-50 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm ${
                      highlightedStep === index
                        ? "bg-blue-600 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <p
                    className={`text-sm flex-1 ${
                      highlightedStep === index
                        ? "text-slate-900 font-semibold"
                        : "text-slate-700"
                    }`}
                  >
                    {step}
                  </p>
                  {highlightedStep === index && (
                    <CheckCircle
                      size={18}
                      className="text-blue-600 flex-shrink-0"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white border-l border-slate-200">
      {/* Header */}
      <div className="p-6 border-b border-slate-200">
        <h2 className="text-xl font-manrope font-bold text-[#0f3460] mb-1">
          Get Directions
        </h2>
        <p className="text-xs text-slate-500">Enter your route details</p>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* From Section */}
        <div>
          <label className="text-sm font-semibold text-slate-700 mb-2 block">
            From
          </label>
          <div className="space-y-3">
            {/* Zone Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setFromZoneDropdownOpen(!fromZoneDropdownOpen);
                  setToZoneDropdownOpen(false);
                  setFromStopDropdownOpen(false);
                  setToStopDropdownOpen(false);
                }}
                className="w-full flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 hover:border-[#0f3460] transition-colors"
              >
                <span className="text-sm font-medium text-slate-900">
                  {fromZone ? getZoneDisplayName(fromZone) : "Select Zone"}
                </span>
                <ChevronDown
                  size={16}
                  className={`text-slate-400 transition-transform ${
                    fromZoneDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {fromZoneDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-10 max-h-60 overflow-y-auto">
                  {Object.values(ZoneId).map((zone) => (
                    <button
                      key={zone}
                      onClick={() => {
                        onFromZoneChange(zone);
                        setFromZoneDropdownOpen(false);
                        setFromStopSearch("");
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                    >
                      <p className="text-sm font-medium text-slate-900">
                        {getZoneDisplayName(zone)}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Stop Dropdown */}
            {fromZone && (
              <div className="relative">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search stops..."
                    value={fromStopSearch}
                    onChange={(e) => setFromStopSearch(e.target.value)}
                    onFocus={() => {
                      setFromStopDropdownOpen(true);
                      setToZoneDropdownOpen(false);
                      setToStopDropdownOpen(false);
                    }}
                    className="w-full p-3 pr-10 bg-white rounded-xl border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
                  />
                  <Search
                    size={16}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
                {fromStopDropdownOpen && availableFromStops.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-10 max-h-60 overflow-y-auto">
                    {availableFromStops.map((stop) => (
                      <button
                        key={stop}
                        onClick={() => {
                          onFromStopChange(stop);
                          setFromStopDropdownOpen(false);
                          setFromStopSearch(stop);
                        }}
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
            )}
          </div>
        </div>

        {/* To Section */}
        <div>
          <label className="text-sm font-semibold text-slate-700 mb-2 block">
            To
          </label>
          <div className="space-y-3">
            {/* Zone Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setToZoneDropdownOpen(!toZoneDropdownOpen);
                  setFromZoneDropdownOpen(false);
                  setFromStopDropdownOpen(false);
                  setToStopDropdownOpen(false);
                }}
                className="w-full flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 hover:border-[#0f3460] transition-colors"
              >
                <span className="text-sm font-medium text-slate-900">
                  {toZone ? getZoneDisplayName(toZone) : "Select Zone"}
                </span>
                <ChevronDown
                  size={16}
                  className={`text-slate-400 transition-transform ${
                    toZoneDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {toZoneDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-10 max-h-60 overflow-y-auto">
                  {Object.values(ZoneId).map((zone) => (
                    <button
                      key={zone}
                      onClick={() => {
                        onToZoneChange(zone);
                        setToZoneDropdownOpen(false);
                        setToStopSearch("");
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                    >
                      <p className="text-sm font-medium text-slate-900">
                        {getZoneDisplayName(zone)}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Stop Dropdown */}
            {toZone && (
              <div className="relative">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search stops..."
                    value={toStopSearch}
                    onChange={(e) => setToStopSearch(e.target.value)}
                    onFocus={() => {
                      setToStopDropdownOpen(true);
                      setFromZoneDropdownOpen(false);
                      setFromStopDropdownOpen(false);
                    }}
                    className="w-full p-3 pr-10 bg-white rounded-xl border border-slate-200 focus:border-[#0f3460] focus:outline-none text-sm"
                  />
                  <Search
                    size={16}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
                {toStopDropdownOpen && availableToStops.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-10 max-h-60 overflow-y-auto">
                    {availableToStops.map((stop) => (
                      <button
                        key={stop}
                        onClick={() => {
                          onToStopChange(stop);
                          setToStopDropdownOpen(false);
                          setToStopSearch(stop);
                        }}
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
            )}
          </div>
        </div>

        {/* CTA */}
        <button
          onClick={onGetDirections}
          disabled={!fromZone || !fromStop || !toZone || !toStop}
          className="w-full py-3 px-6 bg-[#0f3460] text-white font-bold rounded-xl hover:bg-[#1a1a2e] transition-colors shadow-sm font-manrope disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Route size={18} />
          Get Directions
        </button>
      </div>
    </div>
  );
};

// Zone Tabs Component
const ZoneTabs = ({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) => {
  const tabs = ["Full Map", ...Object.values(ZoneId)];

  return (
    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-sm">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onSelect(tab)}
          className={`
            px-4 py-1.5 rounded-lg text-xs font-semibold font-inter transition-all duration-300
            ${
              selected === tab
                ? "bg-white text-[#0f3460] shadow-sm"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
            }
          `}
        >
          {tab === "Full Map" ? "Full Map" : `Zone ${tab}`}
        </button>
      ))}
    </div>
  );
};

export const DriverMap: React.FC = () => {
  const [selectedZone, setSelectedZone] = useState<string>("Full Map");
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const mapRef = useRef<HTMLDivElement>(null);

  // Directions Panel State
  const [fromZone, setFromZone] = useState<ZoneId | "">("");
  const [fromStop, setFromStop] = useState("");
  const [toZone, setToZone] = useState<ZoneId | "">("");
  const [toStop, setToStop] = useState("");
  const [isDirectionsMode, setIsDirectionsMode] = useState(false);
  const [directions, setDirections] = useState<string[]>([]);
  const [highlightedStep, setHighlightedStep] = useState<number | null>(null);

  // Check for pending directions on mount and periodically
  useEffect(() => {
    const checkPendingDirections = () => {
      const pendingDirections = (window as any).__pendingDriverDirections;
      if (pendingDirections && pendingDirections.from && pendingDirections.to) {
        console.log("Found pending directions request", pendingDirections);
        delete (window as any).__pendingDriverDirections;
        processDirectionsRequest(pendingDirections.from, pendingDirections.to);
        return true;
      }
      return false;
    };

    // Check immediately on mount
    if (checkPendingDirections()) {
      return;
    }

    // Also set up event listener
    const handleGetDirections = (e: Event) => {
      const customEvent = e as CustomEvent;
      console.log(
        "DriverMap received driverGetDirections event",
        customEvent.detail
      );

      if (customEvent.detail?.from && customEvent.detail?.to) {
        processDirectionsRequest(
          customEvent.detail.from,
          customEvent.detail.to
        );
      } else {
        console.warn(
          "driverGetDirections event missing from/to data",
          customEvent.detail
        );
      }
    };

    console.log("DriverMap: Setting up driverGetDirections event listener");
    window.addEventListener("driverGetDirections", handleGetDirections);

    // Poll for pending directions every 200ms for 2 seconds (in case component mounts after event)
    const pollInterval = setInterval(() => {
      if (checkPendingDirections()) {
        clearInterval(pollInterval);
      }
    }, 200);

    const timeout = setTimeout(() => {
      clearInterval(pollInterval);
    }, 2000);

    return () => {
      console.log("DriverMap: Removing driverGetDirections event listener");
      window.removeEventListener("driverGetDirections", handleGetDirections);
      clearInterval(pollInterval);
      clearTimeout(timeout);
    };
  }, []);

  // Helper function to process directions request
  const processDirectionsRequest = (from: string, to: string) => {
    console.log("Processing directions request", { from, to });

    // Find zones for the stops
    const findZoneForStop = (stop: string): ZoneId | "" => {
      for (const [zone, stops] of Object.entries(ZONE_STOPS)) {
        if (zone !== "Full Map" && stops.includes(stop)) {
          return zone as ZoneId;
        }
      }
      return "";
    };

    const fromZoneFound = findZoneForStop(from);
    const toZoneFound = findZoneForStop(to);

    console.log("Found zones", {
      fromZone: fromZoneFound,
      toZone: toZoneFound,
    });

    setFromZone(fromZoneFound);
    setFromStop(from);
    setToZone(toZoneFound);
    setToStop(to);

    // Auto-generate directions
    const generatedDirections = generateDirections(from, to);
    setDirections(generatedDirections);
    setIsDirectionsMode(true);

    console.log("Directions mode activated");
  };

  // Initialize Full Map view on mount (same as Dashboard)
  useEffect(() => {
    const initializeFullMap = () => {
      if (!mapRef.current) {
        setTimeout(initializeFullMap, 100);
        return;
      }

      const containerWidth = mapRef.current.clientWidth;
      const containerHeight = mapRef.current.clientHeight;

      if (containerWidth > 0 && containerHeight > 0) {
        // Calculate scale to fit entire map in container
        const scaleX = containerWidth / MAP_WIDTH;
        const scaleY = containerHeight / MAP_HEIGHT;
        const scale = Math.min(scaleX, scaleY);

        // Center the map
        const mapScaledWidth = MAP_WIDTH * scale;
        const mapScaledHeight = MAP_HEIGHT * scale;
        const offsetX = (containerWidth - mapScaledWidth) / 2;
        const offsetY = (containerHeight - mapScaledHeight) / 2;

        setTransform({ scale, x: offsetX, y: offsetY });
      }
    };

    initializeFullMap();
  }, []);

  // Handle Zone Selection (Zoom to area) - same as Dashboard
  const handleZoneSelect = (zone: string) => {
    // Normalize the zone string
    const normalizedZone = zone.trim();
    setSelectedZone(normalizedZone);

    // Use requestAnimationFrame to ensure DOM is ready
    requestAnimationFrame(() => {
      if (!mapRef.current) {
        setTimeout(() => {
          if (mapRef.current) {
            handleZoneSelect(normalizedZone);
          }
        }, 100);
        return;
      }

      const containerWidth = mapRef.current.clientWidth;
      const containerHeight = mapRef.current.clientHeight;

      if (containerWidth === 0 || containerHeight === 0) {
        setTimeout(() => {
          if (
            mapRef.current &&
            mapRef.current.clientWidth > 0 &&
            mapRef.current.clientHeight > 0
          ) {
            handleZoneSelect(normalizedZone);
          }
        }, 100);
        return;
      }

      // Explicit check for Full Map
      if (normalizedZone === "Full Map" || normalizedZone === "FullMap") {
        // Calculate scale to fit entire map in container
        const scaleX = containerWidth / MAP_WIDTH;
        const scaleY = containerHeight / MAP_HEIGHT;
        const scale = Math.min(scaleX, scaleY);

        // Center the map
        const mapScaledWidth = MAP_WIDTH * scale;
        const mapScaledHeight = MAP_HEIGHT * scale;
        const offsetX = (containerWidth - mapScaledWidth) / 2;
        const offsetY = (containerHeight - mapScaledHeight) / 2;

        setTransform({ scale, x: offsetX, y: offsetY });
      } else {
        const zoneData = ZONES.find((z) => z.id === zone);
        if (!zoneData) return;

        // Convert percentage-based zone to pixel coordinates
        const leftPercent = parseFloat(zoneData.left) / 100;
        const topPercent = parseFloat(zoneData.top) / 100;
        const widthPercent = parseFloat(zoneData.width) / 100;
        const heightPercent = parseFloat(zoneData.height) / 100;

        // Calculate bounding box in pixels
        const x = leftPercent * MAP_WIDTH;
        const y = topPercent * MAP_HEIGHT;
        const width = widthPercent * MAP_WIDTH;
        const height = heightPercent * MAP_HEIGHT;

        // Calculate centroid
        const cx = x + width / 2;
        const cy = y + height / 2;

        // Calculate scale to fit zone (with some padding)
        const scaleX = containerWidth / width;
        const scaleY = containerHeight / height;
        const scale = Math.min(scaleX, scaleY) * 0.55;

        // Compute pan offset BEFORE zoom
        const offsetX = -(cx * scale - containerWidth / 2);
        const offsetY = -(cy * scale - containerHeight / 2);

        setTransform({ scale, x: offsetX, y: offsetY });
      }
    });
  };

  // Map Controls
  const handleZoom = (direction: "in" | "out") => {
    setTransform((prev) => {
      const newScale =
        direction === "in"
          ? Math.min(prev.scale + 0.5, 4)
          : Math.max(prev.scale - 0.5, 1);
      return { ...prev, scale: newScale };
    });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setTransform((prev) => ({
      ...prev,
      scale: Math.min(Math.max(prev.scale + delta, 1), 5),
    }));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    setTransform((prev) => ({
      ...prev,
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleGetDirections = () => {
    if (!fromZone || !fromStop || !toZone || !toStop) return;
    const generatedDirections = generateDirections(fromStop, toStop);
    setDirections(generatedDirections);
    setIsDirectionsMode(true);
  };

  const handleBack = () => {
    setIsDirectionsMode(false);
    setHighlightedStep(null);
  };

  // Get buggy status color
  const getBuggyStatusColor = (
    status: BuggyStatus | "Low Battery" | "En Route"
  ): string => {
    switch (status) {
      case BuggyStatus.Active:
        return "#00D26A";
      case "En Route":
        return "#007BFF";
      case BuggyStatus.Idle:
        return "#FFB800";
      case "Low Battery":
        return "#FF3B30";
      case BuggyStatus.Charging:
        return "#0094FF";
      case BuggyStatus.Maintenance:
        return "#C300FF";
      default:
        return "#dfe6f2";
    }
  };

  return (
    <div className="w-full h-[calc(100vh-4rem)] flex relative">
      {/* Map Area */}
      <div className="flex-1 relative bg-slate-50 overflow-hidden">
        {/* Zone Tabs */}
        <div className="absolute top-4 left-4 z-30">
          <ZoneTabs selected={selectedZone} onSelect={handleZoneSelect} />
        </div>

        {/* Map Container */}
        <div
          ref={mapRef}
          className={`relative w-full h-full bg-[#F5F5F0] select-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        >
          <div
            className="origin-top-left relative transition-transform duration-75 ease-out will-change-transform"
            style={{
              width: `${MAP_WIDTH}px`,
              height: `${MAP_HEIGHT}px`,
              transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
              transformOrigin: "0 0",
            }}
          >
            {/* Base Map Image */}
            <img
              src="/resort-map.png"
              alt="Resort Map"
              className="absolute top-0 left-0"
              style={{
                width: `${MAP_WIDTH}px`,
                height: `${MAP_HEIGHT}px`,
              }}
              draggable={false}
            />

            {/* Zone Overlays */}
            {ZONES.map((zone) => {
              const leftPercent = parseFloat(zone.left) / 100;
              const topPercent = parseFloat(zone.top) / 100;
              const widthPercent = parseFloat(zone.width) / 100;
              const heightPercent = parseFloat(zone.height) / 100;

              return (
                <div
                  key={zone.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleZoneSelect(zone.id);
                  }}
                  className={`absolute z-10 transition-all duration-300 border-2 border-transparent hover:bg-[#0f3460]/10 hover:border-[#0f3460]/30 rounded-2xl cursor-pointer ${
                    selectedZone === zone.id
                      ? "bg-[#0f3460]/10 border-[#0f3460]/50"
                      : ""
                  }`}
                  style={{
                    left: `${leftPercent * MAP_WIDTH}px`,
                    top: `${topPercent * MAP_HEIGHT}px`,
                    width: `${widthPercent * MAP_WIDTH}px`,
                    height: `${heightPercent * MAP_HEIGHT}px`,
                  }}
                />
              );
            })}
          </div>

          {/* Buggy Markers - Only show driver's assigned buggy (B8) */}
          {BUGGIES.filter((buggy) => buggy.id === DRIVER_ASSIGNED_BUGGY).map(
            (buggy) => {
              // Check for unassigned buggies first (driver == null)
              const statusColor = !buggy.driver
                ? "#F6A723" // Orange for unassigned
                : getBuggyStatusColor(buggy.status);
              const isDriverBuggy = buggy.id === DRIVER_ASSIGNED_BUGGY;
              const screenX = buggy.x * transform.scale + transform.x;
              const screenY = buggy.y * transform.scale + transform.y;

              return (
                <div
                  key={buggy.id}
                  className="absolute z-30"
                  style={{
                    left: `${screenX}px`,
                    top: `${screenY}px`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <div
                    className={`relative ${
                      isDriverBuggy ? "animate-pulse" : ""
                    }`}
                  >
                    <div
                      className={`rounded-full flex items-center justify-center text-white text-base font-bold transition-transform hover:scale-110 ${
                        isDriverBuggy
                          ? "w-16 h-16 border-6 border-yellow-400"
                          : "w-12 h-12 border-4 border-white"
                      }`}
                      style={{
                        backgroundColor: isDriverBuggy
                          ? "#0f3460"
                          : statusColor,
                        boxShadow: isDriverBuggy
                          ? "0 0 16px 8px rgba(255, 215, 0, 0.6)"
                          : "0 0 8px 4px rgba(255, 255, 255, 0.9)",
                      }}
                    >
                      {buggy.id}
                    </div>
                    {isDriverBuggy && (
                      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-yellow-400 text-[#0f3460] text-xs px-2 py-1 rounded font-bold shadow-lg">
                        Your Buggy
                      </div>
                    )}
                  </div>
                </div>
              );
            }
          )}
        </div>

        {/* Map Controls */}
        <div className="absolute top-20 right-4 z-30 flex flex-col gap-2">
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
            <button
              onClick={() => handleZoom("in")}
              className="p-2 hover:bg-slate-50 transition-colors border-b border-slate-200 flex items-center justify-center"
            >
              <Plus size={18} className="text-slate-700" />
            </button>
            <button
              onClick={() => handleZoom("out")}
              className="p-2 hover:bg-slate-50 transition-colors flex items-center justify-center"
            >
              <Minus size={18} className="text-slate-700" />
            </button>
          </div>
          <button
            onClick={() => setTransform({ scale: 1, x: 0, y: 0 })}
            className="p-2 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm"
            title="Reset View"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {/* Guide Text */}
        <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
          <div className="bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-2 shadow-sm">
            <Navigation size={12} className="text-slate-600" />
            <span className="text-[10px] text-slate-600 font-semibold font-inter">
              Scroll to Zoom • Drag to Pan
            </span>
          </div>
        </div>
      </div>

      {/* Directions Panel */}
      <div className="w-[380px] h-full flex-shrink-0">
        <DirectionsPanel
          fromZone={fromZone}
          fromStop={fromStop}
          toZone={toZone}
          toStop={toStop}
          onFromZoneChange={setFromZone}
          onFromStopChange={setFromStop}
          onToZoneChange={setToZone}
          onToStopChange={setToStop}
          onGetDirections={handleGetDirections}
          isDirectionsMode={isDirectionsMode}
          directions={directions}
          onBack={handleBack}
          highlightedStep={highlightedStep}
          onStepHover={setHighlightedStep}
        />
      </div>
    </div>
  );
};
