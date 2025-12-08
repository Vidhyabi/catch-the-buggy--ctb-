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
  X,
  User,
  ChevronRight,
  MoveRight,
  History,
} from "lucide-react";
import { GlassCard } from "./GlassCard";
import { ZoneId, BuggyStatus } from "../types";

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
  active: 38, // Active buggies in service
  idle: 22, // Idle/standby buggies (including reinforcement A11-A15)
  charging: 8, // Buggies charging (including night shift A16-A20)
  maintenance: 2, // Buggies in maintenance
  reserve: 10, // Reserve/backup buggies (night shift A16-A20 when not charging)
};

const TOTAL_FLEET = 80; // Total fleet: Zone A (20) + B (8) + C (9) + D (14) + E (6) + F (4)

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

// Buggy data interface
interface BuggyData {
  id: string;
  x: number;
  y: number;
  status: BuggyStatus | "Low Battery" | "En Route";
  battery: number;
  driver: string | null;
  location: string;
  zone: ZoneId;
  lastUpdated: string;
  assignedRequest?: string | null;
}

export const Dashboard: React.FC = () => {
  const [selectedZone, setSelectedZone] = useState("Full Map");
  const [selectedBuggy, setSelectedBuggy] = useState<BuggyData | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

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
        const scale = Math.min(scaleX, scaleY) * 0.55; // 0.55 for 10% increased zoom

        // Compute pan offset BEFORE zoom
        const offsetX = -(cx * scale - containerWidth / 2);
        const offsetY = -(cy * scale - containerHeight / 2);

        setTransform({ scale, x: offsetX, y: offsetY });
      }
    });
  };

  // Buggy coordinates and data
  const BUGGIES: BuggyData[] = [
    // Zone A: 20 buggies total
    // A1-A10: Active Daytime Buggies (Primary guest movement - always online during peak hours)
    {
      id: "A1",
      x: 0.45 * MAP_WIDTH,
      y: 0.8 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 85,
      driver: "John D.",
      location: "Grand Lobby",
      zone: ZoneId.A,
      lastUpdated: "1 min ago",
    },
    {
      id: "A2",
      x: 0.5 * MAP_WIDTH,
      y: 0.85 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 78,
      driver: "Sarah M.",
      location: "Arrival Porch",
      zone: ZoneId.A,
      lastUpdated: "Just now",
      assignedRequest: "REQ-001",
    },
    {
      id: "A3",
      x: 0.48 * MAP_WIDTH,
      y: 0.82 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 72,
      driver: "Mike T.",
      location: "Lobby Drop-off",
      zone: ZoneId.A,
      lastUpdated: "2 mins ago",
    },
    {
      id: "A4",
      x: 0.52 * MAP_WIDTH,
      y: 0.83 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 88,
      driver: "Jane S.",
      location: "Main Entrance",
      zone: ZoneId.A,
      lastUpdated: "Just now",
      assignedRequest: "REQ-002",
    },
    {
      id: "A5",
      x: 0.46 * MAP_WIDTH,
      y: 0.78 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 75,
      driver: "Bob K.",
      location: "Reception",
      zone: ZoneId.A,
      lastUpdated: "3 mins ago",
    },
    {
      id: "A6",
      x: 0.54 * MAP_WIDTH,
      y: 0.81 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 80,
      driver: "Lisa A.",
      location: "Concierge",
      zone: ZoneId.A,
      lastUpdated: "1 min ago",
    },
    {
      id: "A7",
      x: 0.5 * MAP_WIDTH,
      y: 0.79 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 82,
      driver: "Tom B.",
      location: "Parking Area",
      zone: ZoneId.A,
      lastUpdated: "Just now",
      assignedRequest: "REQ-003",
    },
    {
      id: "A8",
      x: 0.47 * MAP_WIDTH,
      y: 0.84 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 70,
      driver: "Emma C.",
      location: "Grand Lobby",
      zone: ZoneId.A,
      lastUpdated: "2 mins ago",
    },
    {
      id: "A9",
      x: 0.51 * MAP_WIDTH,
      y: 0.81 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 68,
      driver: "David E.",
      location: "Arrival Porch",
      zone: ZoneId.A,
      lastUpdated: "1 min ago",
    },
    {
      id: "A10",
      x: 0.49 * MAP_WIDTH,
      y: 0.83 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 76,
      driver: "Anna F.",
      location: "Lobby Drop-off",
      zone: ZoneId.A,
      lastUpdated: "Just now",
      assignedRequest: "REQ-004",
    },
    // A11-A15: Reinforcement Buggies (Used only when needed - lobby queue > 10, rush, etc.)
    {
      id: "A11",
      x: 0.53 * MAP_WIDTH,
      y: 0.82 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 95,
      driver: null,
      location: "Standby Area",
      zone: ZoneId.A,
      lastUpdated: "5 mins ago",
    },
    {
      id: "A12",
      x: 0.44 * MAP_WIDTH,
      y: 0.81 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 92,
      driver: null,
      location: "Standby Area",
      zone: ZoneId.A,
      lastUpdated: "8 mins ago",
    },
    {
      id: "A13",
      x: 0.55 * MAP_WIDTH,
      y: 0.84 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 88,
      driver: "Mark G.",
      location: "Grand Lobby",
      zone: ZoneId.A,
      lastUpdated: "2 mins ago",
    },
    {
      id: "A14",
      x: 0.43 * MAP_WIDTH,
      y: 0.83 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 90,
      driver: null,
      location: "Standby Area",
      zone: ZoneId.A,
      lastUpdated: "10 mins ago",
    },
    {
      id: "A15",
      x: 0.56 * MAP_WIDTH,
      y: 0.82 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 94,
      driver: null,
      location: "Standby Area",
      zone: ZoneId.A,
      lastUpdated: "12 mins ago",
    },
    // A16-A20: Night Shift + Emergency + Backup (Not normally shown in daytime unless activated)
    {
      id: "A16",
      x: 0.91 * MAP_WIDTH,
      y: 0.45 * MAP_HEIGHT,
      status: BuggyStatus.Charging,
      battery: 45,
      driver: null,
      location: "Buggy Depot",
      zone: ZoneId.A,
      lastUpdated: "2 hours ago",
    },
    {
      id: "A17",
      x: 0.92 * MAP_WIDTH,
      y: 0.43 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 98,
      driver: null,
      location: "Buggy Depot",
      zone: ZoneId.A,
      lastUpdated: "1 hour ago",
    },
    {
      id: "A18",
      x: 0.93 * MAP_WIDTH,
      y: 0.44 * MAP_HEIGHT,
      status: BuggyStatus.Charging,
      battery: 50,
      driver: null,
      location: "Buggy Depot",
      zone: ZoneId.A,
      lastUpdated: "3 hours ago",
    },
    {
      id: "A19",
      x: 0.9 * MAP_WIDTH,
      y: 0.46 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 96,
      driver: null,
      location: "Buggy Depot",
      zone: ZoneId.A,
      lastUpdated: "45 mins ago",
    },
    {
      id: "A20",
      x: 0.94 * MAP_WIDTH,
      y: 0.42 * MAP_HEIGHT,
      status: BuggyStatus.Maintenance,
      battery: 0,
      driver: null,
      location: "Buggy Depot",
      zone: ZoneId.A,
      lastUpdated: "1 day ago",
    },

    // Zone B: 8 buggies
    {
      id: "B1",
      x: 0.15 * MAP_WIDTH,
      y: 0.15 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 75,
      driver: "Alex R.",
      location: "Villa 102",
      zone: ZoneId.B,
      lastUpdated: "2 mins ago",
    },
    {
      id: "B2",
      x: 0.25 * MAP_WIDTH,
      y: 0.18 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 68,
      driver: "Pat M.",
      location: "Villa 105",
      zone: ZoneId.B,
      lastUpdated: "Just now",
      assignedRequest: "REQ-005",
    },
    {
      id: "B3",
      x: 0.22 * MAP_WIDTH,
      y: 0.3 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 72,
      driver: "Sam L.",
      location: "Villa 108",
      zone: ZoneId.B,
      lastUpdated: "3 mins ago",
    },
    {
      id: "B4",
      x: 0.28 * MAP_WIDTH,
      y: 0.22 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 65,
      driver: "Rachel K.",
      location: "Villa 110",
      zone: ZoneId.B,
      lastUpdated: "1 min ago",
    },
    {
      id: "B5",
      x: 0.18 * MAP_WIDTH,
      y: 0.2 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 88,
      driver: null,
      location: "Villa Junction",
      zone: ZoneId.B,
      lastUpdated: "15 mins ago",
    },
    {
      id: "B6",
      x: 0.2 * MAP_WIDTH,
      y: 0.25 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 70,
      driver: "James W.",
      location: "Villa 115",
      zone: ZoneId.B,
      lastUpdated: "Just now",
      assignedRequest: "REQ-006",
    },
    {
      id: "B7",
      x: 0.26 * MAP_WIDTH,
      y: 0.16 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 78,
      driver: "Maria G.",
      location: "Villa 120",
      zone: ZoneId.B,
      lastUpdated: "2 mins ago",
    },
    {
      id: "B8",
      x: 0.24 * MAP_WIDTH,
      y: 0.28 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 92,
      driver: null,
      location: "Villa 125",
      zone: ZoneId.B,
      lastUpdated: "20 mins ago",
    },

    // Zone C: 9 buggies
    {
      id: "C1",
      x: 0.12 * MAP_WIDTH,
      y: 0.6 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 72,
      driver: "Emily W.",
      location: "Lagoon View",
      zone: ZoneId.C,
      lastUpdated: "2 mins ago",
    },
    {
      id: "C2",
      x: 0.15 * MAP_WIDTH,
      y: 0.65 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 68,
      driver: "Chris T.",
      location: "Villa 201",
      zone: ZoneId.C,
      lastUpdated: "3 mins ago",
    },
    {
      id: "C3",
      x: 0.18 * MAP_WIDTH,
      y: 0.58 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 75,
      driver: "Lisa P.",
      location: "Villa 203",
      zone: ZoneId.C,
      lastUpdated: "Just now",
      assignedRequest: "REQ-007",
    },
    {
      id: "C4",
      x: 0.14 * MAP_WIDTH,
      y: 0.7 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 70,
      driver: "Robert H.",
      location: "Villa 205",
      zone: ZoneId.C,
      lastUpdated: "1 min ago",
    },
    {
      id: "C5",
      x: 0.2 * MAP_WIDTH,
      y: 0.62 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 85,
      driver: null,
      location: "Villa 207",
      zone: ZoneId.C,
      lastUpdated: "18 mins ago",
    },
    {
      id: "C6",
      x: 0.16 * MAP_WIDTH,
      y: 0.63 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 66,
      driver: "Nancy L.",
      location: "Villa 209",
      zone: ZoneId.C,
      lastUpdated: "Just now",
      assignedRequest: "REQ-008",
    },
    {
      id: "C7",
      x: 0.22 * MAP_WIDTH,
      y: 0.64 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 73,
      driver: "Kevin M.",
      location: "Villa 211",
      zone: ZoneId.C,
      lastUpdated: "2 mins ago",
    },
    {
      id: "C8",
      x: 0.19 * MAP_WIDTH,
      y: 0.67 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 90,
      driver: null,
      location: "Villa 215",
      zone: ZoneId.C,
      lastUpdated: "22 mins ago",
    },
    {
      id: "C9",
      x: 0.17 * MAP_WIDTH,
      y: 0.59 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 77,
      driver: "Susan D.",
      location: "Villa 220",
      zone: ZoneId.C,
      lastUpdated: "1 min ago",
    },

    // Zone D: 14 buggies
    {
      id: "D1",
      x: 0.42 * MAP_WIDTH,
      y: 0.42 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 85,
      driver: "Chris P.",
      location: "Pool Bar",
      zone: ZoneId.D,
      lastUpdated: "1 min ago",
    },
    {
      id: "D2",
      x: 0.48 * MAP_WIDTH,
      y: 0.45 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 78,
      driver: "Anna K.",
      location: "Dining Hall",
      zone: ZoneId.D,
      lastUpdated: "Just now",
      assignedRequest: "REQ-009",
    },
    {
      id: "D3",
      x: 0.45 * MAP_WIDTH,
      y: 0.4 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 80,
      driver: "Mark R.",
      location: "Restaurant",
      zone: ZoneId.D,
      lastUpdated: "2 mins ago",
    },
    {
      id: "D4",
      x: 0.5 * MAP_WIDTH,
      y: 0.43 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 75,
      driver: "Tom H.",
      location: "Cafe",
      zone: ZoneId.D,
      lastUpdated: "3 mins ago",
    },
    {
      id: "D5",
      x: 0.47 * MAP_WIDTH,
      y: 0.38 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 72,
      driver: "Linda S.",
      location: "Lounge",
      zone: ZoneId.D,
      lastUpdated: "Just now",
      assignedRequest: "REQ-010",
    },
    {
      id: "D6",
      x: 0.52 * MAP_WIDTH,
      y: 0.41 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 68,
      driver: "Paul W.",
      location: "Bar Area",
      zone: ZoneId.D,
      lastUpdated: "1 min ago",
    },
    {
      id: "D7",
      x: 0.44 * MAP_WIDTH,
      y: 0.44 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 88,
      driver: null,
      location: "Pool Area",
      zone: ZoneId.D,
      lastUpdated: "12 mins ago",
    },
    {
      id: "D8",
      x: 0.49 * MAP_WIDTH,
      y: 0.39 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 82,
      driver: "Carol B.",
      location: "Terrace",
      zone: ZoneId.D,
      lastUpdated: "2 mins ago",
    },
    {
      id: "D9",
      x: 0.46 * MAP_WIDTH,
      y: 0.43 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 70,
      driver: "Frank J.",
      location: "Garden View",
      zone: ZoneId.D,
      lastUpdated: "Just now",
      assignedRequest: "REQ-011",
    },
    {
      id: "D10",
      x: 0.51 * MAP_WIDTH,
      y: 0.42 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 76,
      driver: "Grace L.",
      location: "Main Dining",
      zone: ZoneId.D,
      lastUpdated: "1 min ago",
    },
    {
      id: "D11",
      x: 0.43 * MAP_WIDTH,
      y: 0.41 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 90,
      driver: null,
      location: "Outdoor Seating",
      zone: ZoneId.D,
      lastUpdated: "18 mins ago",
    },
    {
      id: "D12",
      x: 0.48 * MAP_WIDTH,
      y: 0.37 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 74,
      driver: "Henry M.",
      location: "Private Dining",
      zone: ZoneId.D,
      lastUpdated: "2 mins ago",
    },
    {
      id: "D13",
      x: 0.45 * MAP_WIDTH,
      y: 0.46 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 86,
      driver: null,
      location: "Wine Bar",
      zone: ZoneId.D,
      lastUpdated: "15 mins ago",
    },
    {
      id: "D14",
      x: 0.5 * MAP_WIDTH,
      y: 0.4 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 69,
      driver: "Irene N.",
      location: "Buffet Area",
      zone: ZoneId.D,
      lastUpdated: "Just now",
      assignedRequest: "REQ-012",
    },

    // Zone E: 6 buggies
    {
      id: "E1",
      x: 0.75 * MAP_WIDTH,
      y: 0.55 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 78,
      driver: "Lisa K.",
      location: "Beach Shack",
      zone: ZoneId.E,
      lastUpdated: "2 mins ago",
    },
    {
      id: "E2",
      x: 0.8 * MAP_WIDTH,
      y: 0.6 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 72,
      driver: "Paul S.",
      location: "Sunset Deck",
      zone: ZoneId.E,
      lastUpdated: "Just now",
      assignedRequest: "REQ-013",
    },
    {
      id: "E3",
      x: 0.78 * MAP_WIDTH,
      y: 0.52 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 75,
      driver: "Karen M.",
      location: "Beach Area",
      zone: ZoneId.E,
      lastUpdated: "1 min ago",
    },
    {
      id: "E4",
      x: 0.82 * MAP_WIDTH,
      y: 0.58 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 68,
      driver: "Oliver T.",
      location: "Water Sports",
      zone: ZoneId.E,
      lastUpdated: "3 mins ago",
    },
    {
      id: "E5",
      x: 0.84 * MAP_WIDTH,
      y: 0.55 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 88,
      driver: null,
      location: "Pool Area",
      zone: ZoneId.E,
      lastUpdated: "20 mins ago",
    },
    {
      id: "E6",
      x: 0.79 * MAP_WIDTH,
      y: 0.62 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 70,
      driver: "Patricia V.",
      location: "Recreation Zone",
      zone: ZoneId.E,
      lastUpdated: "Just now",
      assignedRequest: "REQ-014",
    },

    // Zone F: 4 buggies
    {
      id: "F1",
      x: 0.7 * MAP_WIDTH,
      y: 0.15 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 76,
      driver: "David B.",
      location: "Banquet Hall",
      zone: ZoneId.F,
      lastUpdated: "2 mins ago",
    },
    {
      id: "F2",
      x: 0.75 * MAP_WIDTH,
      y: 0.18 * MAP_HEIGHT,
      status: "En Route" as const,
      battery: 73,
      driver: "Steve W.",
      location: "Conference Room",
      zone: ZoneId.F,
      lastUpdated: "Just now",
      assignedRequest: "REQ-015",
    },
    {
      id: "F3",
      x: 0.72 * MAP_WIDTH,
      y: 0.2 * MAP_HEIGHT,
      status: BuggyStatus.Active,
      battery: 68,
      driver: "Rachel T.",
      location: "Event Space",
      zone: ZoneId.F,
      lastUpdated: "1 min ago",
    },
    {
      id: "F4",
      x: 0.78 * MAP_WIDTH,
      y: 0.16 * MAP_HEIGHT,
      status: BuggyStatus.Idle,
      battery: 85,
      driver: null,
      location: "Ballroom",
      zone: ZoneId.F,
      lastUpdated: "25 mins ago",
    },
  ];

  // Get buggy status color - fully saturated bright colors
  const getBuggyStatusColor = (
    status: BuggyStatus | "Low Battery" | "En Route"
  ): string => {
    switch (status) {
      case BuggyStatus.Active:
        return "#00D26A"; // Bright Green
      case "En Route":
        return "#007BFF"; // Blue
      case BuggyStatus.Idle:
        return "#FFB800"; // Bright Yellow/Orange
      case "Low Battery":
        return "#FF3B30"; // Red
      case BuggyStatus.Charging:
        return "#0094FF"; // Bright Blue
      case BuggyStatus.Maintenance:
        return "#C300FF"; // Bright Purple/Magenta
      default:
        return "#dfe6f2";
    }
  };

  // Handle buggy marker click
  const handleBuggyClick = (buggy: BuggyData) => {
    setSelectedBuggy(buggy);
    setIsDrawerOpen(true);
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
    <div className="w-full px-6 py-6 flex flex-col gap-6">
      {/* Main Content Grid */}
      <div className="grid grid-cols-12 gap-6 items-start">
        {/* Left Column: Map & Tabs */}
        <div className="col-span-12 lg:col-span-9 flex flex-col gap-2">
          {/* Zone Tabs - Centered above map */}
          <div className="flex justify-center">
            <ZoneTabs selected={selectedZone} onSelect={handleZoneSelect} />
          </div>

          <GlassCard className="h-[800px] flex flex-col relative overflow-hidden group">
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
                  onError={() => {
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
              </div>

              {/* Buggy Markers Overlay - Outside transform container to maintain fixed size */}
              {BUGGIES.map((buggy) => {
                // Check for unassigned buggies first (driver == null)
                const statusColor = !buggy.driver
                  ? "#F6A723" // Orange for unassigned
                  : getBuggyStatusColor(buggy.status);
                const isActive = buggy.status === BuggyStatus.Active;

                // Calculate screen position based on transform state
                // This ensures markers stay in the correct position but don't scale
                const screenX = buggy.x * transform.scale + transform.x;
                const screenY = buggy.y * transform.scale + transform.y;

                return (
                  <div
                    key={buggy.id}
                    className="absolute z-30 cursor-pointer pointer-events-auto"
                    style={{
                      position: "absolute",
                      left: `${screenX}px`,
                      top: `${screenY}px`,
                      transform: "translate(-50%, -50%)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBuggyClick(buggy);
                    }}
                  >
                    <div
                      className={`relative ${
                        isActive ? "animate-bounce duration-[3000ms]" : ""
                      }`}
                    >
                      <div
                        className="w-12 h-12 rounded-full border-4 border-white flex items-center justify-center text-white text-base font-bold transition-transform hover:scale-[1.12]"
                        style={{
                          backgroundColor: statusColor,
                          boxShadow: "0 0 8px 4px rgba(255, 255, 255, 0.9)",
                        }}
                      >
                        {buggy.id}
                      </div>
                      {/* Pin Shadow for active buggies */}
                      {isActive && (
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-4 h-1.5 bg-black/30 rounded-full blur-[2px]"></div>
                      )}
                    </div>
                  </div>
                );
              })}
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

          {/* Map Legend - Buggy Status */}
          <GlassCard className="w-full p-[40px] mt-5">
            <div className="flex flex-col items-center gap-3">
              <h3
                className="text-sm font-manrope font-semibold uppercase tracking-wider"
                style={{ color: THEME.accent }}
              >
                Map Legend – Buggy Status
              </h3>
              <div className="flex flex-wrap items-center justify-center gap-4">
                {/* Available / Idle */}
                <div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10"
                  style={{ backgroundColor: `${THEME.success}20` }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: THEME.success }}
                  ></div>
                  <span
                    className="text-xs font-semibold font-inter"
                    style={{ color: THEME.textMain }}
                  >
                    Available / Idle
                  </span>
                </div>

                {/* On Trip / En Route */}
                <div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10"
                  style={{ backgroundColor: `${THEME.info}20` }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: THEME.info }}
                  ></div>
                  <span
                    className="text-xs font-semibold font-inter"
                    style={{ color: THEME.textMain }}
                  >
                    On Trip / En Route
                  </span>
                </div>

                {/* Charging */}
                <div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10"
                  style={{ backgroundColor: `${THEME.warning}20` }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: THEME.warning }}
                  ></div>
                  <span
                    className="text-xs font-semibold font-inter"
                    style={{ color: THEME.textMain }}
                  >
                    Charging
                  </span>
                </div>

                {/* Unassigned (Driver Required) */}
                <div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10"
                  style={{ backgroundColor: `#F6A72320` }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: "#F6A723" }}
                  ></div>
                  <span
                    className="text-xs font-semibold font-inter"
                    style={{ color: THEME.textMain }}
                  >
                    Unassigned (Driver Required)
                  </span>
                </div>

                {/* Needs Maintenance / Breakdown */}
                <div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10"
                  style={{ backgroundColor: `${THEME.error}20` }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: THEME.error }}
                  ></div>
                  <span
                    className="text-xs font-semibold font-inter"
                    style={{ color: THEME.textMain }}
                  >
                    Needs Maintenance / Breakdown
                  </span>
                </div>

                {/* Offline / Not Reporting */}
                <div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10"
                  style={{ backgroundColor: `${THEME.textMuted}20` }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: THEME.textMuted }}
                  ></div>
                  <span
                    className="text-xs font-semibold font-inter"
                    style={{ color: THEME.textMain }}
                  >
                    Offline / Not Reporting
                  </span>
                </div>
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

      {/* Buggy Details Side Drawer */}
      {isDrawerOpen && selectedBuggy && (
        <div
          className={`
            fixed top-0 right-0 h-full w-[400px] 
            bg-white shadow-2xl border-l border-slate-200 
            transform transition-transform duration-300 ease-in-out z-50
            ${isDrawerOpen ? "translate-x-0" : "translate-x-full"}
          `}
        >
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
                  {selectedBuggy.id}
                </h2>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                  Buggy Details
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedBuggy(null);
                  setIsDrawerOpen(false);
                }}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-8">
                {/* Status Card */}
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-semibold text-slate-500">
                      Current Status
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold bg-white border shadow-sm`}
                      style={{
                        color: getBuggyStatusColor(selectedBuggy.status),
                        borderColor: getBuggyStatusColor(selectedBuggy.status),
                      }}
                    >
                      {selectedBuggy.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                        <Battery size={12} /> Battery
                      </div>
                      <div className="text-xl font-bold text-slate-800">
                        {selectedBuggy.battery}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                        <Zap size={12} /> Est. Range
                      </div>
                      <div className="text-xl font-bold text-slate-800">
                        {Math.round((selectedBuggy.battery / 100) * 15)} km
                      </div>
                    </div>
                  </div>
                </div>

                {/* Location & Zone */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                    Location
                  </h3>
                  <div className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                      <MapPin size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800">
                        {selectedBuggy.location}
                      </p>
                      <p className="text-xs text-slate-500">
                        Zone {selectedBuggy.zone}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Driver Info */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                    Assigned Driver
                  </h3>
                  <div className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                      <User size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800">
                        {selectedBuggy.driver || "No Driver"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {selectedBuggy.driver ? "On Duty" : "Assign a driver"}
                      </p>
                    </div>
                    <ChevronRight size={16} className="text-slate-300" />
                  </div>
                </div>

                {/* Assigned Request */}
                {selectedBuggy.assignedRequest && (
                  <div>
                    <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                      Assigned Request
                    </h3>
                    <div className="p-3 border border-slate-100 rounded-xl bg-blue-50">
                      <div className="flex items-center gap-2">
                        <Info size={16} className="text-blue-600" />
                        <p className="text-sm font-bold text-blue-900">
                          {selectedBuggy.assignedRequest}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Last Updated */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                    Last Updated
                  </h3>
                  <div className="flex items-center gap-2 p-3 border border-slate-100 rounded-xl">
                    <Clock size={16} className="text-slate-400" />
                    <p className="text-sm font-medium text-slate-700">
                      {selectedBuggy.lastUpdated}
                    </p>
                  </div>
                </div>

                {/* Quick Actions Grid */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">
                    Actions
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <MoveRight
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">Reassign Zone</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <Zap
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">Send to Charge</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <Wrench
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">Maintenance</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                      <History
                        size={20}
                        className="text-[#0f3460] group-hover:text-[#efc07b]"
                      />
                      <span className="text-xs font-bold">View History</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-slate-100 bg-slate-50">
              <button className="w-full py-3 bg-[#0f3460] text-white font-bold rounded-xl hover:bg-[#1a1a2e] transition-colors shadow-lg shadow-blue-900/20">
                Open Full Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
