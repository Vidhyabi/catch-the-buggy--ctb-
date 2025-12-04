import React, { useState, useRef, useEffect } from "react";
import {
  Zap,
  AlertTriangle,
  Info,
  MapPin,
  Clock,
  Battery,
  Wrench,
  PauseCircle,
  PlayCircle,
  Users,
  RefreshCw,
  Plus,
  Minus,
  Move,
} from "lucide-react";
import { GlassCard } from "./GlassCard";
import { ZoneId } from "../types";

// --- PALETTE CONSTANTS ---
const THEME = {
  textMain: "#dfe6f2", // Light Grey for body
  textDim: "#dfe6f2b3", // ~70% opacity for secondary
  textMuted: "#dfe6f280", // ~50% opacity for tertiary
  heading: "#ffffff",
  accent: "#efc07b", // Gold
  success: "#65d686", // Green
  warning: "#ffdd63", // Yellow
  error: "#ff5f56", // Red
  info: "#61b5ff", // Blue
  cardBg: "#1a1a2e",
};

// --- MOCK DATA ---
const FLEET_STATS = {
  active: 42,
  idle: 12,
  charging: 8,
  maintenance: 3,
  reserve: 5,
};

const TOTAL_FLEET = Object.values(FLEET_STATS).reduce((a, b) => a + b, 0);

const ALERTS = [
  {
    id: "1",
    type: "critical",
    message: "Zone A Queue > 15 mins",
    location: "Lobby",
    time: "2m ago",
  },
  {
    id: "2",
    type: "warning",
    message: "Buggy #42 Battery Low",
    location: "Zone E",
    time: "12m ago",
  },
  {
    id: "3",
    type: "info",
    message: "Staff Shift Change",
    location: "Ops Center",
    time: "30m ago",
  },
  {
    id: "4",
    type: "info",
    message: "Maintenance Scheduled #12",
    location: "Workshop",
    time: "1h ago",
  },
];

const ZONE_HEALTH = [
  {
    id: ZoneId.A,
    name: "Lobby & Arrival",
    count: 12,
    status: "Shortage",
    color: "#0f3460",
  }, // Navy Blue Identity
  {
    id: ZoneId.B,
    name: "Villas North",
    count: 8,
    status: "OK",
    color: "#0B6B2E",
  }, // Forest Green Identity
  {
    id: ZoneId.C,
    name: "Villas South",
    count: 9,
    status: "OK",
    color: "#8F7FD3",
  }, // Soft Purple Identity
  {
    id: ZoneId.D,
    name: "Dining & Leisure",
    count: 14,
    status: "Excess",
    color: "#E67E22",
  }, // Orange Identity
  {
    id: ZoneId.E,
    name: "Recreation",
    count: 6,
    status: "OK",
    color: "#49AEEF",
  }, // Light Blue Identity
  { id: ZoneId.F, name: "Events", count: 4, status: "OK", color: "#8B1E3F" }, // Maroon Identity
];

const PICKUP_POINTS = [
  { name: "Grand Lobby", queue: 12, buggies: 2, status: "High" },
  { name: "Beach Shack", queue: 4, buggies: 1, status: "Normal" },
  { name: "Pool Bar", queue: 8, buggies: 3, status: "Busy" },
  { name: "Sunset Deck", queue: 2, buggies: 1, status: "Normal" },
  { name: "Villas B Junction", queue: 1, buggies: 0, status: "Normal" },
];

// --- SUB-COMPONENTS ---

const ZoneTabs = ({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) => {
  const tabs = ["Full Map", ...Object.values(ZoneId)];

  return (
    <div className="flex items-center gap-1 bg-[#16213e] p-1 rounded-xl border border-white/10 shadow-sm">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onSelect(tab)}
          className={`
            px-4 py-1.5 rounded-lg text-xs font-semibold font-inter transition-all duration-300
            ${
              selected === tab
                ? "bg-[#efc07b] text-[#0f3460] shadow-sm"
                : "text-[#dfe6f2] hover:bg-white/5 opacity-70 hover:opacity-100"
            }
          `}
        >
          {tab === "Full Map" ? "Full Map" : `Zone ${tab}`}
        </button>
      ))}
    </div>
  );
};

const StatRow = ({
  label,
  value,
  color,
  icon: Icon,
}: {
  label: string;
  value: number;
  color: string;
  icon: any;
}) => (
  <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0 group hover:bg-white/5 px-2 rounded-lg transition-colors cursor-default">
    <div className="flex items-center gap-3">
      <div
        className={`p-1.5 rounded-lg bg-opacity-20`}
        style={{ backgroundColor: `${color}20` }}
      >
        <Icon size={14} style={{ color }} />
      </div>
      <span
        className="text-sm font-medium font-inter transition-colors"
        style={{ color: THEME.textMain }}
      >
        {label}
      </span>
    </div>
    <div className="flex items-center gap-3">
      {/* Mini bar graph visual */}
      <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${(value / TOTAL_FLEET) * 100}%`,
            backgroundColor: color,
          }}
        />
      </div>
      <span
        className="text-sm font-bold font-inter w-6 text-right"
        style={{ color: THEME.heading }}
      >
        {value}
      </span>
    </div>
  </div>
);

const KPICard = ({
  title,
  value,
  unit,
}: {
  title: string;
  value: string;
  unit: string;
}) => (
  <div className="bg-[#16213e] rounded-xl p-4 border border-white/10 flex flex-col justify-between shadow-sm hover:border-white/20 transition-colors">
    <p
      className="text-[10px] uppercase tracking-wider font-bold mb-1 font-inter"
      style={{ color: THEME.textDim }}
    >
      {title}
    </p>
    <div className="flex items-end gap-1">
      <span
        className="text-2xl font-manrope font-bold"
        style={{ color: THEME.accent }}
      >
        {value}
      </span>
      <span
        className="text-xs mb-1 font-inter"
        style={{ color: THEME.textMuted }}
      >
        {unit}
      </span>
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const [selectedZone, setSelectedZone] = useState("Full Map");

  // Map image dimensions - UPDATE THESE WITH ACTUAL IMAGE DIMENSIONS
  const MAP_WIDTH = 3240; // Replace with actual image width in pixels
  const MAP_HEIGHT = 2070; // Replace with actual image height in pixels

  // Interactive Map State
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const mapRef = useRef<HTMLDivElement>(null);

  // Zoom Handler
  const handleZoom = (direction: "in" | "out") => {
    setTransform((prev) => {
      const newScale =
        direction === "in"
          ? Math.min(prev.scale + 0.5, 4)
          : Math.max(prev.scale - 0.5, 1);
      return { ...prev, scale: newScale };
    });
  };

  // Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    // Simple zoom dampening
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setTransform((prev) => ({
      ...prev,
      scale: Math.min(Math.max(prev.scale + delta, 1), 5),
    }));
  };

  // Pan Handlers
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

  // Initialize Full Map view on mount (only once)
  useEffect(() => {
    const initializeFullMap = () => {
      if (!mapRef.current) {
        // Retry if ref not ready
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

    // Initialize on mount only
    initializeFullMap();
  }, []);

  // Handle Zone Selection (Zoom to area)
  const handleZoneSelect = (zone: string) => {
    // Normalize the zone string
    const normalizedZone = zone.trim();
    setSelectedZone(normalizedZone);

    // Use requestAnimationFrame to ensure DOM is ready
    requestAnimationFrame(() => {
      if (!mapRef.current) {
        // Retry once if ref not ready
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
        // Retry once if dimensions not ready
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

        // Calculate scale to fit zone (with some padding - reduced zoom)
        const scaleX = containerWidth / width;
        const scaleY = containerHeight / height;
        const scale = Math.min(scaleX, scaleY) * 0.5; // 0.5 for reduced zoom (shows more area)

        // Compute pan offset BEFORE zoom
        const offsetX = -(cx * scale - containerWidth / 2);
        const offsetY = -(cy * scale - containerHeight / 2);

        setTransform({ scale, x: offsetX, y: offsetY });
      }
    });
  };

  // Zone Hotspots (Approximate % positioning based on map image)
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
  ];

  return (
    <div className="w-full px-6 pb-6 flex flex-col gap-6">
      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-6 items-start">
        {/* Left Column: Map & Tabs */}
        <div className="col-span-12 lg:col-span-9 flex flex-col gap-4">
          {/* Zone Tabs - Centered above map */}
          <div className="flex justify-center">
            <ZoneTabs selected={selectedZone} onSelect={handleZoneSelect} />
          </div>

          <GlassCard className="h-[600px] flex flex-col relative overflow-hidden group">
            {/* Map Header Overlay */}
            <div className="absolute top-0 left-0 right-0 p-4 z-20 flex justify-between items-start pointer-events-none">
              <div className="pointer-events-auto bg-[#16213e]/90 backdrop-blur-md p-3 rounded-xl border border-white/10 shadow-lg">
                <h2
                  className="text-base font-manrope font-semibold"
                  style={{ color: THEME.heading }}
                >
                  Resort Map
                </h2>
                <p
                  className="text-xs font-medium mt-0.5 font-inter"
                  style={{ color: THEME.textDim }}
                >
                  Updated 3 seconds ago
                </p>
              </div>

              <div className="pointer-events-auto flex flex-col gap-2">
                <div className="bg-[#16213e]/90 backdrop-blur-md rounded-lg border border-white/10 overflow-hidden shadow-lg">
                  <button
                    onClick={() => handleZoom("in")}
                    className="p-2 hover:bg-white/10 transition-colors border-b border-white/10 flex items-center justify-center text-white"
                  >
                    <Plus size={18} />
                  </button>
                  <button
                    onClick={() => handleZoom("out")}
                    className="p-2 hover:bg-white/10 transition-colors flex items-center justify-center text-white"
                  >
                    <Minus size={18} />
                  </button>
                </div>
                <button
                  onClick={() => setTransform({ scale: 1, x: 0, y: 0 })}
                  className="p-2 bg-[#16213e]/90 backdrop-blur-md rounded-lg border border-white/10 hover:bg-white/10 text-white shadow-lg"
                  title="Reset View"
                >
                  <RefreshCw size={18} />
                </button>
              </div>
            </div>

            {/* Interactive Map Area */}
            <div
              className={`relative w-full overflow-hidden bg-[#F5F5F0] select-none ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
              style={{ height: "100%" }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onWheel={handleWheel}
              ref={mapRef}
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
                {/* Base Map Layer */}
                <img
                  src="/resort-map.png"
                  alt="Resort Map"
                  className="absolute top-0 left-0"
                  style={{
                    width: `${MAP_WIDTH}px`,
                    height: `${MAP_HEIGHT}px`,
                  }}
                  draggable={false}
                  onError={(e) => {
                    // Fallback if image not found
                    console.warn(
                      "Resort map image not found. Please add resort-map.png to the public folder."
                    );
                  }}
                />

                {/* Interactive Zones Overlay */}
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
                      className={`absolute z-10 transition-all duration-300 border-2 border-transparent hover:bg-[#efc07b]/20 hover:border-[#efc07b]/50 rounded-2xl cursor-pointer flex items-center justify-center group/zone
                                  ${
                                    selectedZone === zone.id
                                      ? "bg-[#efc07b]/10 border-[#efc07b]"
                                      : ""
                                  }
                              `}
                      style={{
                        left: `${leftPercent * MAP_WIDTH}px`,
                        top: `${topPercent * MAP_HEIGHT}px`,
                        width: `${widthPercent * MAP_WIDTH}px`,
                        height: `${heightPercent * MAP_HEIGHT}px`,
                      }}
                    >
                      <span
                        className={`px-2 py-1 bg-[#16213e]/90 text-white text-[10px] rounded-md opacity-0 group-hover/zone:opacity-100 transition-opacity pointer-events-none border border-white/10 shadow-xl font-bold tracking-wide transform scale-90 group-hover/zone:scale-100`}
                      >
                        {zone.label}
                      </span>
                    </div>
                  );
                })}

                {/* Live Buggy Markers - Pinned to map */}
                {/* Marker 1: Zone A/B Border */}
                <div
                  className="absolute z-20 pointer-events-none"
                  style={{
                    top: `${0.35 * MAP_HEIGHT}px`,
                    left: `${0.28 * MAP_WIDTH}px`,
                  }}
                >
                  <div className="relative animate-bounce duration-[3000ms]">
                    <div
                      className="w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-[10px] font-bold transform -translate-x-1/2 -translate-y-1/2"
                      style={{ backgroundColor: "#0B6B2E" }}
                    >
                      A2
                    </div>
                    {/* Pin Shadow */}
                    <div className="absolute top-4 left-0 -translate-x-1/2 w-4 h-1.5 bg-black/30 rounded-full blur-[1px]"></div>
                  </div>
                </div>

                {/* Marker 2: Zone D/Pool */}
                <div
                  className="absolute z-20 pointer-events-none"
                  style={{
                    top: `${0.48 * MAP_HEIGHT}px`,
                    left: `${(1 - 0.42) * MAP_WIDTH}px`,
                  }}
                >
                  <div className="relative group">
                    <div
                      className="w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white text-[10px] font-bold transition-transform group-hover:scale-110 transform -translate-x-1/2 -translate-y-1/2"
                      style={{ backgroundColor: "#0f3460" }}
                    >
                      D5
                    </div>
                  </div>
                </div>

                {/* Marker 3: Idle near Zone C */}
                <div
                  className="absolute z-20 pointer-events-none"
                  style={{
                    top: `${(1 - 0.28) * MAP_HEIGHT}px`,
                    left: `${0.35 * MAP_WIDTH}px`,
                  }}
                >
                  <div className="relative">
                    <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-500 shadow-md flex items-center justify-center text-white text-[8px] font-bold transform -translate-x-1/2 -translate-y-1/2">
                      IDL
                    </div>
                  </div>
                </div>

                {/* Alert Marker: Top Right */}
                <div
                  className="absolute z-20 pointer-events-none"
                  style={{
                    top: `${0.2 * MAP_HEIGHT}px`,
                    left: `${(1 - 0.2) * MAP_WIDTH}px`,
                  }}
                >
                  <div className="relative flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2">
                    <div
                      className="w-10 h-10 rounded-full animate-ping absolute opacity-50"
                      style={{ backgroundColor: `${THEME.error}40` }}
                    ></div>
                    <div
                      className="w-4 h-4 rounded-full border-2 border-white shadow-sm z-10"
                      style={{ backgroundColor: THEME.error }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Guide Text */}
            <div className="absolute bottom-4 left-4 z-20 pointer-events-none opacity-60 hover:opacity-100 transition-opacity">
              <div className="bg-[#16213e]/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2">
                <Move size={12} className="text-white" />
                <span className="text-[10px] text-white font-semibold font-inter">
                  Scroll to Zoom • Drag to Pan
                </span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right Column: Stats - Stack vertically */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
          {/* Fleet Status */}
          <GlassCard className="p-5">
            <div className="mb-6">
              <h3
                className="font-manrope font-semibold text-lg"
                style={{ color: THEME.heading }}
              >
                Fleet Status
              </h3>
              <p
                className="text-xs mt-1 font-inter"
                style={{ color: THEME.textDim }}
              >
                Updated 3 seconds ago
              </p>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div
                className="w-16 h-16 rounded-full border-4 border-[#1a1a2e] outline outline-1 outline-white/20 flex items-center justify-center shadow-lg shadow-blue-900/20"
                style={{ backgroundColor: "#0f3460" }}
              >
                <span className="text-xl font-bold font-manrope text-white">
                  {TOTAL_FLEET}
                </span>
              </div>
              <div>
                <p
                  className="text-xs font-inter"
                  style={{ color: THEME.textDim }}
                >
                  Total Fleet
                </p>
                <p
                  className="text-sm font-bold font-inter"
                  style={{ color: THEME.accent }}
                >
                  92% Operational
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <StatRow
                label="Active"
                value={FLEET_STATS.active}
                color={THEME.success}
                icon={PlayCircle}
              />
              <StatRow
                label="Idle"
                value={FLEET_STATS.idle}
                color={THEME.info}
                icon={PauseCircle}
              />
              <StatRow
                label="Charging"
                value={FLEET_STATS.charging}
                color={THEME.warning}
                icon={Zap}
              />
              <StatRow
                label="Service"
                value={FLEET_STATS.maintenance}
                color={THEME.error}
                icon={Wrench}
              />
            </div>
          </GlassCard>

          {/* Current Alerts */}
          <GlassCard className="flex-1 flex flex-col p-5 min-h-[300px]">
            <div className="flex items-center justify-between mb-4">
              <h3
                className="font-manrope font-semibold text-lg"
                style={{ color: THEME.heading }}
              >
                Alerts
              </h3>
              <span
                className="text-xs font-bold px-2 py-1 rounded-full border font-inter"
                style={{
                  color: THEME.error,
                  backgroundColor: `${THEME.error}15`,
                  borderColor: `${THEME.error}30`,
                }}
              >
                3 New
              </span>
            </div>

            <div className="flex-1 space-y-3">
              {ALERTS.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3 rounded-xl border border-white/5 hover:border-white/20 transition-colors group"
                  style={{ backgroundColor: THEME.cardBg }}
                >
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                      {alert.type === "critical" && (
                        <AlertTriangle
                          size={14}
                          style={{ color: THEME.error }}
                        />
                      )}
                      {alert.type === "warning" && (
                        <Info size={14} style={{ color: THEME.warning }} />
                      )}
                      {alert.type === "info" && (
                        <Info size={14} style={{ color: THEME.info }} />
                      )}
                      <span
                        className="text-xs font-bold uppercase font-inter"
                        style={{
                          color:
                            alert.type === "critical"
                              ? THEME.error
                              : alert.type === "warning"
                              ? THEME.warning
                              : THEME.info,
                        }}
                      >
                        {alert.type}
                      </span>
                    </div>
                    <span
                      className="text-[10px] font-mono group-hover:text-white transition-colors"
                      style={{ color: THEME.textMuted }}
                    >
                      {alert.time}
                    </span>
                  </div>
                  <p
                    className="text-sm font-medium mb-1 leading-snug font-inter"
                    style={{ color: THEME.textMain }}
                  >
                    {alert.message}
                  </p>
                  <p
                    className="text-[11px] flex items-center gap-1 font-inter"
                    style={{ color: THEME.textMuted }}
                  >
                    <MapPin size={10} /> {alert.location}
                  </p>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Mini KPI */}
          <div className="flex-none grid grid-cols-2 gap-3">
            <KPICard title="Avg Wait" value="4.2" unit="min" />
            <KPICard title="Requests" value="128" unit="today" />
          </div>
        </div>
      </div>

      {/* Bottom Row: Zone Health & Pickup */}
      <div className="grid grid-cols-12 gap-6 pb-6">
        {/* Zone Health Overview */}
        <GlassCard className="col-span-12 lg:col-span-7 p-5">
          <h3
            className="font-manrope font-semibold text-sm mb-4 uppercase tracking-wider"
            style={{ color: THEME.accent }}
          >
            Zone Health Overview
          </h3>
          <div className="grid grid-cols-6 gap-3 h-32">
            {ZONE_HEALTH.map((zone) => {
              const heightPercent = Math.min((zone.count / 20) * 100, 100);
              const statusColor =
                zone.status === "Shortage"
                  ? THEME.error
                  : zone.status === "Excess"
                  ? THEME.warning
                  : THEME.success;

              return (
                <div
                  key={zone.id}
                  className="flex flex-col items-center justify-end h-full rounded-xl p-2 border border-white/5 relative group hover:bg-white/5 transition-colors"
                  style={{ backgroundColor: THEME.cardBg }}
                >
                  {/* Count Pill */}
                  <div className="absolute top-2 left-0 right-0 text-center">
                    <span
                      className="text-lg font-bold font-manrope"
                      style={{ color: THEME.heading }}
                    >
                      {zone.count}
                    </span>
                  </div>

                  {/* Bar */}
                  <div
                    className="w-full bg-slate-800/50 rounded-t-lg relative flex items-end justify-center overflow-hidden"
                    style={{ height: "50%" }}
                  >
                    <div
                      className="w-full opacity-80 transition-all duration-700 group-hover:opacity-100"
                      style={{
                        height: `${heightPercent}%`,
                        backgroundColor: zone.color,
                      }}
                    />
                  </div>

                  {/* Label & Status Dot */}
                  <div className="w-full pt-2 flex items-center justify-center gap-1.5 border-t border-white/5">
                    <span
                      className="w-2 h-2 rounded-full shadow-sm"
                      style={{ backgroundColor: zone.color }}
                    />
                    <span
                      className="text-xs font-bold font-inter"
                      style={{ color: THEME.textDim }}
                    >
                      Zone {zone.id}
                    </span>
                  </div>

                  {/* Status Indicator */}
                  <div
                    className="absolute -top-1 right-1 w-2 h-2 rounded-full ring-2 ring-[#16213e]"
                    style={{ backgroundColor: statusColor }}
                  />
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Pickup Point Load */}
        <GlassCard className="col-span-12 lg:col-span-5 p-0 overflow-hidden flex flex-col">
          <div
            className="p-4 border-b border-white/5 flex justify-between items-center"
            style={{ backgroundColor: `${THEME.cardBg}80` }}
          >
            <h3
              className="font-manrope font-semibold text-sm uppercase tracking-wider"
              style={{ color: THEME.accent }}
            >
              Pickup Point Load
            </h3>
            <button
              className="text-[10px] font-semibold hover:text-white transition font-inter"
              style={{ color: THEME.accent }}
            >
              View All
            </button>
          </div>

          <div className="flex-1">
            <table className="w-full text-left border-collapse">
              <thead
                className="text-[10px] uppercase font-semibold"
                style={{
                  backgroundColor: THEME.cardBg,
                  color: THEME.textMuted,
                }}
              >
                <tr>
                  <th className="px-4 py-2 border-b border-white/5 font-inter">
                    Location
                  </th>
                  <th className="px-4 py-2 border-b border-white/5 font-inter">
                    Queue
                  </th>
                  <th className="px-4 py-2 border-b border-white/5 font-inter">
                    En Route
                  </th>
                  <th className="px-4 py-2 text-right border-b border-white/5 font-inter">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {PICKUP_POINTS.map((point, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors last:border-0"
                  >
                    <td
                      className="px-4 py-3 font-medium font-inter"
                      style={{ color: THEME.textMain }}
                    >
                      {point.name}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Users size={12} style={{ color: THEME.textMuted }} />
                        <span
                          className="font-bold"
                          style={{ color: THEME.heading }}
                        >
                          {point.queue}
                        </span>
                      </div>
                    </td>
                    <td
                      className="px-4 py-3 font-inter"
                      style={{ color: THEME.textDim }}
                    >
                      {point.buggies} Buggies
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className="text-[10px] font-bold px-2 py-1 rounded-full border font-inter"
                        style={{
                          color:
                            point.status === "High" ||
                            point.status === "Busy" ||
                            point.status === "Critical"
                              ? THEME.error
                              : THEME.success,
                          backgroundColor:
                            point.status === "High" ||
                            point.status === "Busy" ||
                            point.status === "Critical"
                              ? `${THEME.error}15`
                              : `${THEME.success}15`,
                          borderColor:
                            point.status === "High" ||
                            point.status === "Busy" ||
                            point.status === "Critical"
                              ? `${THEME.error}30`
                              : `${THEME.success}30`,
                        }}
                      >
                        {point.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
