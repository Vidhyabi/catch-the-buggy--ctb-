import React, { useState, useRef, useEffect } from "react";
import {
  Users,
  Car,
  FileText,
  AlertCircle,
  MapPin,
  Navigation,
  Circle,
  Coffee,
  AlertTriangle,
  Crown,
  Shield,
  Wrench,
  Plus,
  Minus,
  RefreshCw,
  Move,
  X,
  User,
  ChevronRight,
  Zap,
  Info,
  Battery,
  Clock,
  History,
  MoveRight,
  PhoneCall,
} from "lucide-react";
import { useRole } from "../contexts/RoleContext";
import { GlassCard } from "./GlassCard";
import {
  filterDriversByZone,
  filterRequestsByZone,
  filterNotificationsByZone,
  getZoneFleetStats,
  getZoneName,
  getZoneColor,
} from "../utils/zoneFilters";
import {
  Driver,
  Request,
  Notification,
  DriverStatus,
  RequestStatus,
  RequestPriority,
  RequestRaisedBy,
  NotificationType,
  NotificationPriority,
  ZoneId,
  BuggyStatus,
} from "../types";

// Theme constants matching Operations Manager
const THEME = {
  textMain: "#dfe6f2",
  textDim: "#dfe6f2b3",
  textMuted: "#dfe6f280",
  heading: "#ffffff",
  accent: "#efc07b",
  success: "#65d686",
  warning: "#ffdd63",
  error: "#ff5f56",
  info: "#61b5ff",
  cardBg: "#1a1a2e",
};

// Mock data - would come from props/context in production
const MOCK_DRIVERS: Driver[] = [
  // Zone B Drivers (Villas North)
  {
    id: "D007",
    name: "Alex Rodriguez",
    employeeId: "EMP-007",
    avatar: "https://i.pravatar.cc/150?img=7",
    status: DriverStatus.OnRide,
    assignedBuggy: "B1",
    assignedZone: ZoneId.B,
    tripsToday: 12,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0107",
    yearsExperience: 4,
    currentPickupPoint: "Villa 102",
    activeRequest: "REQ-B001",
    hasAlerts: false,
    avgTripTime: "8 mins",
    historicalTrips: [],
  },
  {
    id: "D008",
    name: "Patricia Martinez",
    employeeId: "EMP-008",
    avatar: "https://i.pravatar.cc/150?img=8",
    status: DriverStatus.Available,
    assignedBuggy: "B4",
    assignedZone: ZoneId.B,
    tripsToday: 9,
    lastUpdated: "2 mins ago",
    contactNumber: "+1-555-0108",
    yearsExperience: 3,
    currentPickupPoint: "Villa Junction",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "7 mins",
    historicalTrips: [],
  },
  {
    id: "D009",
    name: "Samuel Lee",
    employeeId: "EMP-009",
    avatar: "https://i.pravatar.cc/150?img=9",
    status: DriverStatus.OnRide,
    assignedBuggy: "B6",
    assignedZone: ZoneId.B,
    tripsToday: 14,
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0109",
    yearsExperience: 5,
    currentPickupPoint: "Villa 110",
    activeRequest: "REQ-B002",
    hasAlerts: false,
    avgTripTime: "6 mins",
    historicalTrips: [],
  },
  {
    id: "D010",
    name: "Rachel Kim",
    employeeId: "EMP-010",
    avatar: "https://i.pravatar.cc/150?img=10",
    status: DriverStatus.Break,
    assignedBuggy: null,
    assignedZone: ZoneId.B,
    tripsToday: 8,
    lastUpdated: "15 mins ago",
    contactNumber: "+1-555-0110",
    yearsExperience: 2,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "9 mins",
    historicalTrips: [],
  },
];

const MOCK_REQUESTS: Request[] = [
  {
    id: "REQ-B001",
    requestNumber: "REQ-B001",
    status: RequestStatus.EnRoute,
    priority: RequestPriority.VIP,
    raisedBy: RequestRaisedBy.VIP,
    requestType: "VIP Transfer",
    pickupLocation: "Villa 102",
    dropoffLocation: "Grand Lobby",
    pickupZone: ZoneId.B,
    dropoffZone: ZoneId.A,
    guestName: "Mr. Anderson",
    guestRoom: "Villa 102",
    assignedDriver: "D007",
    assignedBuggy: "B1",
    requestedAt: "2 mins ago",
    estimatedPickup: "5 mins",
    completedAt: null,
    notes: "VIP guest - priority service",
    timeline: [
      { status: RequestStatus.Pending, timestamp: new Date().toISOString() },
      { status: RequestStatus.Assigned, timestamp: new Date().toISOString() },
      { status: RequestStatus.EnRoute, timestamp: new Date().toISOString() },
    ],
  },
  {
    id: "REQ-B002",
    requestNumber: "REQ-B002",
    status: RequestStatus.EnRoute,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Guest,
    requestType: "Standard Pickup",
    pickupLocation: "Villa 110",
    dropoffLocation: "Beach Area",
    pickupZone: ZoneId.B,
    dropoffZone: ZoneId.E,
    guestName: "Smith Family",
    guestRoom: "Villa 110",
    assignedDriver: "D009",
    assignedBuggy: "B6",
    requestedAt: "1 min ago",
    estimatedPickup: "3 mins",
    completedAt: null,
    notes: "Family of 4 with beach equipment",
    timeline: [
      { status: RequestStatus.Pending, timestamp: new Date().toISOString() },
      { status: RequestStatus.Assigned, timestamp: new Date().toISOString() },
      { status: RequestStatus.EnRoute, timestamp: new Date().toISOString() },
    ],
  },
  {
    id: "REQ-B003",
    requestNumber: "REQ-B003",
    status: RequestStatus.Pending,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Guest,
    requestType: "Standard Pickup",
    pickupLocation: "Villa 105",
    dropoffLocation: "Dining Hall",
    pickupZone: ZoneId.B,
    dropoffZone: ZoneId.D,
    guestName: "Jennifer Wong",
    guestRoom: "Villa 105",
    assignedDriver: null,
    assignedBuggy: null,
    requestedAt: "Just now",
    estimatedPickup: null,
    completedAt: null,
    notes: "Dinner reservation at 7:00 PM",
    timeline: [
      { status: RequestStatus.Pending, timestamp: new Date().toISOString() },
    ],
  },
  {
    id: "REQ-B004",
    requestNumber: "REQ-B004",
    status: RequestStatus.Pending,
    priority: RequestPriority.Normal,
    raisedBy: RequestRaisedBy.Guest,
    requestType: "Standard Pickup",
    pickupLocation: "Villa 108",
    dropoffLocation: "Spa",
    pickupZone: ZoneId.B,
    dropoffZone: ZoneId.F,
    guestName: "David Chen",
    guestRoom: "Villa 108",
    assignedDriver: null,
    assignedBuggy: null,
    requestedAt: "3 mins ago",
    estimatedPickup: null,
    completedAt: null,
    notes: "Spa appointment at 3:00 PM",
    timeline: [
      { status: RequestStatus.Pending, timestamp: new Date().toISOString() },
    ],
  },
];

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "N001",
    type: NotificationType.Supervisor,
    priority: NotificationPriority.High,
    title: "High Demand Alert",
    message:
      "Multiple pending requests in Villas North area. Consider dispatching available drivers.",
    zone: ZoneId.B,
    raisedBy: RequestRaisedBy.Supervisor,
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    displayTime: "5 min ago",
    isRead: false,
  },
  {
    id: "N002",
    type: NotificationType.VIP,
    priority: NotificationPriority.Critical,
    title: "VIP Guest Request",
    message:
      "Mr. Anderson (Villa 102) requires immediate pickup to Grand Lobby. Driver assigned: Alex Rodriguez.",
    zone: ZoneId.B,
    raisedBy: RequestRaisedBy.VIP,
    timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
    displayTime: "2 min ago",
    isRead: false,
    relatedRequestId: "REQ-B001",
  },
  {
    id: "N003",
    type: NotificationType.Driver,
    priority: NotificationPriority.Normal,
    title: "Driver on Break",
    message:
      "Rachel Kim started break at 2:45 PM. Expected to return at 3:00 PM.",
    zone: ZoneId.B,
    raisedBy: RequestRaisedBy.Driver,
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    displayTime: "15 min ago",
    isRead: true,
    driverId: "D010",
  },
];

// Get buggy count by zone
const getZoneBuggyCount = (zone: ZoneId | null): number => {
  const zoneBuggyCounts: Record<ZoneId, number> = {
    [ZoneId.A]: 20,
    [ZoneId.B]: 8,
    [ZoneId.C]: 9,
    [ZoneId.D]: 14,
    [ZoneId.E]: 6,
    [ZoneId.F]: 4,
  };
  return zone ? zoneBuggyCounts[zone] : 0;
};

// Get buggy fleet stats for a zone
const getZoneBuggyFleetStats = (zone: ZoneId | null) => {
  const total = getZoneBuggyCount(zone);

  // Calculate approximate stats based on typical distribution
  // These would ideally come from actual buggy data
  const active = Math.floor(total * 0.5); // ~50% active
  const idle = Math.floor(total * 0.3); // ~30% idle
  const charging = Math.floor(total * 0.15); // ~15% charging
  const maintenance = 1; // Always show 1 in maintenance

  return {
    total,
    active,
    idle,
    onBreak: charging, // Using onBreak field for charging count
    maintenance,
    available: active + idle, // Available = active + idle
  };
};

// Mock Supervisor Data
const MOCK_SUPERVISOR = {
  name: "Sarah Martinez",
  avatar: "https://i.pravatar.cc/150?img=2",
  phoneNumber: "+1-555-0102",
  shiftStartTime: "08:00 AM",
  status: "Active",
};

// Supervisor Details Card Component
const SupervisorDetailsCard: React.FC<{
  zone: ZoneId | null;
}> = ({ zone }) => {
  if (!zone) return null;

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm h-full">
      <div className="flex items-start gap-3">
        <img
          src={MOCK_SUPERVISOR.avatar}
          alt={MOCK_SUPERVISOR.name}
          className="w-12 h-12 rounded-full object-cover border-2 border-slate-200"
        />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <h2 className="text-lg font-manrope font-bold text-slate-900">
              {MOCK_SUPERVISOR.name}
            </h2>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold border bg-green-100 text-green-700 border-green-300">
              {MOCK_SUPERVISOR.status}
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <PhoneCall size={12} />
              <span>{MOCK_SUPERVISOR.phoneNumber}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <MapPin size={12} />
              <span>
                Zone {zone} - {getZoneName(zone)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock size={12} />
              <span>Shift Started at: {MOCK_SUPERVISOR.shiftStartTime}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Zone Summary Grid Card Component (2x2 grid)
const ZoneSummaryGridCard: React.FC<{
  stats: ReturnType<typeof getZoneFleetStats>;
  buggyStats: ReturnType<typeof getZoneBuggyFleetStats>;
  pendingRequests: number;
  unreadAlerts: number;
}> = ({ stats, buggyStats, pendingRequests, unreadAlerts }) => {
  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm h-full">
      <div className="grid grid-cols-2 gap-3 h-full">
        <StatPill
          icon={Users}
          label="Active Drivers"
          value={stats.active.toString()}
        />
        <StatPill
          icon={Car}
          label="Total Fleet"
          value={buggyStats.total.toString()}
        />
        <StatPill
          icon={FileText}
          label="Pending Requests"
          value={pendingRequests.toString()}
        />
        <StatPill
          icon={AlertCircle}
          label="Alerts"
          value={unreadAlerts.toString()}
        />
      </div>
    </div>
  );
};

// Stat Pill Component
const StatPill: React.FC<{
  icon: React.ElementType;
  label: string;
  value: string;
}> = ({ icon: Icon, label, value }) => (
  <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
    <div className="flex items-center gap-2 mb-2">
      <Icon size={16} className="text-slate-600" />
      <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider font-inter">
        {label}
      </span>
    </div>
    <p className="text-2xl font-manrope font-bold text-[#0f3460]">{value}</p>
  </div>
);

// Zone Fleet Status Card
const ZoneFleetStatusCard: React.FC<{
  buggyStats: ReturnType<typeof getZoneBuggyFleetStats>;
  zone: ZoneId | null;
}> = ({ buggyStats, zone }) => {
  const percentage =
    buggyStats.total > 0
      ? Math.round((buggyStats.active / buggyStats.total) * 100)
      : 0;

  return (
    <GlassCard className="p-5">
      <h3
        className="font-manrope font-semibold text-lg mb-4"
        style={{ color: THEME.heading }}
      >
        Zone Fleet Status
      </h3>

      {/* Total Circle */}
      <div className="flex items-center gap-4 mb-6">
        <div
          className="w-16 h-16 rounded-full border-4 border-[#1a1a2e] flex items-center justify-center shadow-lg"
          style={{ backgroundColor: getZoneColor(zone) }}
        >
          <span className="text-xl font-bold font-manrope text-white">
            {buggyStats.total}
          </span>
        </div>
        <div>
          <p className="text-xs font-inter" style={{ color: THEME.textDim }}>
            Total in Zone
          </p>
          <p
            className="text-sm font-bold font-inter"
            style={{ color: THEME.accent }}
          >
            {percentage}% Active
          </p>
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="space-y-1">
        <StatRow
          label="Active"
          value={buggyStats.active}
          total={buggyStats.total}
          color={THEME.success}
          icon={Navigation}
        />
        <StatRow
          label="Idle"
          value={buggyStats.idle}
          total={buggyStats.total}
          color={THEME.info}
          icon={Circle}
        />
        <StatRow
          label="Charging"
          value={buggyStats.onBreak}
          total={buggyStats.total}
          color={THEME.warning}
          icon={Coffee}
        />
        <StatRow
          label="Maintenance"
          value={buggyStats.maintenance}
          total={buggyStats.total}
          color={THEME.error}
          icon={Wrench}
        />
      </div>
    </GlassCard>
  );
};

// Stat Row Component
const StatRow: React.FC<{
  label: string;
  value: number;
  total: number;
  color: string;
  icon: React.ElementType;
}> = ({ label, value, total, color, icon: Icon }) => (
  <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded-lg transition-colors">
    <div className="flex items-center gap-3">
      <div
        className="p-1.5 rounded-lg"
        style={{ backgroundColor: `${color}20` }}
      >
        <Icon size={14} style={{ color }} />
      </div>
      <span
        className="text-sm font-medium font-inter"
        style={{ color: THEME.textMain }}
      >
        {label}
      </span>
    </div>
    <div className="flex items-center gap-3">
      <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: total > 0 ? `${(value / total) * 100}%` : "0%",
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

// Zone Alerts Card
const ZoneAlertsCard: React.FC<{ alerts: Notification[] }> = ({ alerts }) => {
  const unreadCount = alerts.filter((a) => !a.isRead).length;

  return (
    <GlassCard className="p-5 min-h-[300px] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3
          className="font-manrope font-semibold text-lg"
          style={{ color: THEME.heading }}
        >
          Zone Alerts
        </h3>
        <span
          className="text-xs font-bold px-2 py-1 rounded-full border font-inter"
          style={{
            color: THEME.error,
            backgroundColor: `${THEME.error}15`,
            borderColor: `${THEME.error}30`,
          }}
        >
          {unreadCount} New
        </span>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto">
        {alerts.length > 0 ? (
          alerts
            .slice(0, 5)
            .map((alert) => <AlertItem key={alert.id} alert={alert} />)
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm font-inter" style={{ color: THEME.textDim }}>
              No alerts at this time
            </p>
          </div>
        )}
      </div>
    </GlassCard>
  );
};

// Alert Item Component
const AlertItem: React.FC<{ alert: Notification }> = ({ alert }) => {
  const getAlertIcon = () => {
    switch (alert.type) {
      case NotificationType.Emergency:
        return AlertTriangle;
      case NotificationType.VIP:
        return Crown;
      case NotificationType.Supervisor:
        return Shield;
      case NotificationType.Maintenance:
        return Wrench;
      default:
        return AlertCircle;
    }
  };

  const getAlertColor = () => {
    switch (alert.priority) {
      case NotificationPriority.Critical:
        return THEME.error;
      case NotificationPriority.High:
        return THEME.warning;
      default:
        return THEME.info;
    }
  };

  const Icon = getAlertIcon();
  const color = getAlertColor();

  return (
    <div
      className="p-3 rounded-xl border border-white/5 hover:border-white/20 transition-colors"
      style={{ backgroundColor: THEME.cardBg }}
    >
      <div className="flex justify-between items-start mb-1">
        <div className="flex items-center gap-2">
          <Icon size={14} style={{ color }} />
          <span
            className="text-xs font-bold uppercase font-inter"
            style={{ color }}
          >
            {alert.type}
          </span>
        </div>
        <span
          className="text-[10px] font-mono"
          style={{ color: THEME.textMuted }}
        >
          {alert.displayTime}
        </span>
      </div>
      <p
        className="text-sm font-medium mb-1 leading-snug font-inter"
        style={{ color: THEME.textMain }}
      >
        {alert.title}
      </p>
      <p
        className="text-[11px] flex items-center gap-1 font-inter"
        style={{ color: THEME.textMuted }}
      >
        <MapPin size={10} /> Zone {alert.zone}
      </p>
    </div>
  );
};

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

// Full Interactive Map Component (from Operations Manager)
const FullInteractiveMap: React.FC<{ assignedZone: ZoneId | null }> = ({
  assignedZone,
}) => {
  const [selectedZone, setSelectedZone] = useState<string>(
    assignedZone || "Full Map"
  );
  const [selectedBuggy, setSelectedBuggy] = useState<BuggyData | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Map dimensions
  const MAP_WIDTH = 3240;
  const MAP_HEIGHT = 2070;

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

  // Initialize map view on mount - zoom to assigned zone if available
  useEffect(() => {
    const initializeMap = () => {
      if (!mapRef.current) {
        setTimeout(initializeMap, 100);
        return;
      }

      if (assignedZone) {
        handleZoneSelect(assignedZone);
      } else {
        // Initialize to full map view
        const containerWidth = mapRef.current.clientWidth;
        const containerHeight = mapRef.current.clientHeight;

        if (containerWidth > 0 && containerHeight > 0) {
          const scaleX = containerWidth / MAP_WIDTH;
          const scaleY = containerHeight / MAP_HEIGHT;
          const scale = Math.min(scaleX, scaleY);

          const mapScaledWidth = MAP_WIDTH * scale;
          const mapScaledHeight = MAP_HEIGHT * scale;
          const offsetX = (containerWidth - mapScaledWidth) / 2;
          const offsetY = (containerHeight - mapScaledHeight) / 2;

          setTransform({ scale, x: offsetX, y: offsetY });
        }
      }
    };

    initializeMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle Zone Selection (Zoom to area)
  const handleZoneSelect = (zone: string) => {
    const normalizedZone = zone.trim();
    setSelectedZone(normalizedZone);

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

      if (normalizedZone === "Full Map" || normalizedZone === "FullMap") {
        const scaleX = containerWidth / MAP_WIDTH;
        const scaleY = containerHeight / MAP_HEIGHT;
        const scale = Math.min(scaleX, scaleY);

        const mapScaledWidth = MAP_WIDTH * scale;
        const mapScaledHeight = MAP_HEIGHT * scale;
        const offsetX = (containerWidth - mapScaledWidth) / 2;
        const offsetY = (containerHeight - mapScaledHeight) / 2;

        setTransform({ scale, x: offsetX, y: offsetY });
      } else {
        const zoneData = ZONES.find((z) => z.id === zone);
        if (!zoneData) return;

        const leftPercent = parseFloat(zoneData.left) / 100;
        const topPercent = parseFloat(zoneData.top) / 100;
        const widthPercent = parseFloat(zoneData.width) / 100;
        const heightPercent = parseFloat(zoneData.height) / 100;

        const x = leftPercent * MAP_WIDTH;
        const y = topPercent * MAP_HEIGHT;
        const width = widthPercent * MAP_WIDTH;
        const height = heightPercent * MAP_HEIGHT;

        const cx = x + width / 2;
        const cy = y + height / 2;

        const scaleX = containerWidth / width;
        const scaleY = containerHeight / height;
        const scale = Math.min(scaleX, scaleY) * 0.55;

        const offsetX = -(cx * scale - containerWidth / 2);
        const offsetY = -(cy * scale - containerHeight / 2);

        setTransform({ scale, x: offsetX, y: offsetY });
      }
    });
  };

  // Zone Hotspots (must be defined before use)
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

  // Buggy coordinates and data (all buggies - 80 total)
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

  // Filter buggies to only show those in the supervisor's assigned zone
  const filteredBuggies = assignedZone
    ? BUGGIES.filter((buggy) => buggy.zone === assignedZone)
    : BUGGIES;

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

  // Initialize map centered on assigned zone
  useEffect(() => {
    if (!mapRef.current || !assignedZone) return;

    const container = mapRef.current;
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;

    // Find the assigned zone
    const zone = ZONES.find((z) => z.id === assignedZone);
    if (!zone) return;

    // Calculate zone position and dimensions
    const leftPercent = parseFloat(zone.left) / 100;
    const topPercent = parseFloat(zone.top) / 100;
    const widthPercent = parseFloat(zone.width) / 100;
    const heightPercent = parseFloat(zone.height) / 100;

    const x = leftPercent * MAP_WIDTH;
    const y = topPercent * MAP_HEIGHT;
    const width = widthPercent * MAP_WIDTH;
    const height = heightPercent * MAP_HEIGHT;

    // Calculate centroid
    const cx = x + width / 2;
    const cy = y + height / 2;

    // Calculate scale to fit zone
    const scaleX = containerWidth / width;
    const scaleY = containerHeight / height;
    const scale = Math.min(scaleX, scaleY) * 0.6;

    // Compute pan offset
    const offsetX = -(cx * scale - containerWidth / 2);
    const offsetY = -(cy * scale - containerHeight / 2);

    setTransform({ scale, x: offsetX, y: offsetY });
  }, [assignedZone, selectedZone]);

  // Handle buggy marker click
  const handleBuggyClick = (buggy: BuggyData) => {
    setSelectedBuggy(buggy);
    setIsDrawerOpen(true);
  };

  return (
    <>
      {/* Zone Tabs - Right below header */}
      <div className="flex justify-center mb-6">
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
              const isAssignedZone = zone.id === assignedZone;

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
                                      : isAssignedZone
                                      ? "bg-[#efc07b]/5 border-[#efc07b]/30"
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
                    className={`px-2 py-1 bg-[#16213e]/90 text-white text-[10px] rounded-md opacity-0 group-hover/zone:opacity-100 transition-opacity pointer-events-none border border-white/10 shadow-xl font-bold tracking-wide transform scale-90 group-hover/zone:scale-100 ${
                      selectedZone === zone.id || isAssignedZone
                        ? "opacity-100"
                        : ""
                    }`}
                  >
                    {zone.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Buggy Markers Overlay */}
          {filteredBuggies.map((buggy) => {
            // Check for unassigned buggies first (driver == null)
            const statusColor = !buggy.driver
              ? "#F6A723" // Orange for unassigned
              : getBuggyStatusColor(buggy.status);
            const isActive = buggy.status === BuggyStatus.Active;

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
                  {isActive && (
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 w-4 h-1.5 bg-black/30 rounded-full blur-[2px]"></div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Zone Indicator */}
        {assignedZone && (
          <div className="absolute bottom-4 left-4 z-20 bg-[#16213e]/80 backdrop-blur-md px-3 py-2 rounded-lg border border-white/10">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: getZoneColor(assignedZone) }}
              />
              <span className="text-xs font-semibold text-white">
                Your Assigned Zone: {assignedZone}
              </span>
            </div>
          </div>
        )}

        {/* Guide Text */}
        <div className="absolute bottom-4 right-4 z-20 pointer-events-none opacity-60 hover:opacity-100 transition-opacity">
          <div className="bg-[#16213e]/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2">
            <Move size={12} className="text-white" />
            <span className="text-[10px] text-white font-semibold font-inter">
              Scroll to Zoom • Drag to Pan
            </span>
          </div>
        </div>
      </GlassCard>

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
    </>
  );
};

// Active Drivers Table
const ActiveDriversTable: React.FC<{ drivers: Driver[] }> = ({ drivers }) => {
  const getStatusColor = (status: DriverStatus) => {
    switch (status) {
      case DriverStatus.OnRide:
        return THEME.success;
      case DriverStatus.Available:
        return THEME.info;
      case DriverStatus.Break:
        return THEME.warning;
      case DriverStatus.Idle:
        return THEME.textDim;
      default:
        return THEME.textMuted;
    }
  };

  return (
    <GlassCard className="p-0 overflow-hidden">
      <div
        className="p-4 border-b border-white/5 flex justify-between items-center"
        style={{ backgroundColor: `${THEME.cardBg}80` }}
      >
        <h3
          className="font-manrope font-semibold text-sm uppercase tracking-wider"
          style={{ color: THEME.accent }}
        >
          Active Drivers in Zone
        </h3>
        <span
          className="text-xs font-bold font-inter"
          style={{ color: THEME.textDim }}
        >
          {drivers.length} drivers
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead
            className="text-[10px] uppercase font-semibold font-inter"
            style={{ backgroundColor: THEME.cardBg, color: THEME.textMuted }}
          >
            <tr>
              <th className="px-4 py-2 border-b border-white/5">Driver</th>
              <th className="px-4 py-2 border-b border-white/5">Status</th>
              <th className="px-4 py-2 border-b border-white/5">Buggy</th>
              <th className="px-4 py-2 border-b border-white/5 text-right">
                Trips Today
              </th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {drivers.length > 0 ? (
              drivers.map((driver) => (
                <tr
                  key={driver.id}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors last:border-0"
                >
                  <td
                    className="px-4 py-3 font-medium font-inter"
                    style={{ color: THEME.textMain }}
                  >
                    {driver.name}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs font-semibold font-inter"
                      style={{ color: getStatusColor(driver.status) }}
                    >
                      {driver.status}
                    </span>
                  </td>
                  <td
                    className="px-4 py-3 font-inter"
                    style={{ color: THEME.textDim }}
                  >
                    {driver.assignedBuggy || "Unassigned"}
                  </td>
                  <td
                    className="px-4 py-3 font-bold text-right font-inter"
                    style={{ color: THEME.heading }}
                  >
                    {driver.tripsToday}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center">
                  <p
                    className="text-sm font-inter"
                    style={{ color: THEME.textDim }}
                  >
                    No drivers assigned to this zone
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
};

// Pending Requests Table
const PendingRequestsTable: React.FC<{ requests: Request[] }> = ({
  requests,
}) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Critical":
        return THEME.error;
      case "VIP":
        return THEME.accent;
      default:
        return THEME.info;
    }
  };

  const pendingRequests = requests.filter(
    (r) => r.status === RequestStatus.Pending
  );

  return (
    <GlassCard className="p-0 overflow-hidden">
      <div
        className="p-4 border-b border-white/5"
        style={{ backgroundColor: `${THEME.cardBg}80` }}
      >
        <h3
          className="font-manrope font-semibold text-sm uppercase tracking-wider"
          style={{ color: THEME.accent }}
        >
          Pending Requests
        </h3>
      </div>

      <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto">
        {pendingRequests.length > 0 ? (
          pendingRequests.slice(0, 6).map((request) => (
            <div
              key={request.id}
              className="p-3 rounded-xl border border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
              style={{ backgroundColor: THEME.cardBg }}
            >
              <div className="flex justify-between items-start mb-2">
                <span
                  className="text-xs font-bold uppercase font-inter"
                  style={{ color: getPriorityColor(request.priority) }}
                >
                  {request.priority}
                </span>
                <span
                  className="text-[10px] font-mono font-inter"
                  style={{ color: THEME.textMuted }}
                >
                  {request.requestedAt}
                </span>
              </div>
              <p
                className="text-sm font-medium font-inter"
                style={{ color: THEME.textMain }}
              >
                {request.pickupLocation} → {request.dropoffLocation}
              </p>
              <p
                className="text-xs mt-1 font-inter"
                style={{ color: THEME.textDim }}
              >
                Guest: {request.guestName}
              </p>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-center py-8">
            <p className="text-sm font-inter" style={{ color: THEME.textDim }}>
              No pending requests
            </p>
          </div>
        )}
      </div>
    </GlassCard>
  );
};

// Main SupervisorDashboard Component
export const SupervisorDashboard: React.FC = () => {
  const { supervisorAssignedZone } = useRole();

  // Filter data by assigned zone
  const zoneDrivers = filterDriversByZone(MOCK_DRIVERS, supervisorAssignedZone);
  const zoneRequests = filterRequestsByZone(
    MOCK_REQUESTS,
    supervisorAssignedZone
  );
  const zoneAlerts = filterNotificationsByZone(
    MOCK_NOTIFICATIONS,
    supervisorAssignedZone
  );
  const fleetStats = getZoneFleetStats(MOCK_DRIVERS, supervisorAssignedZone);
  const buggyStats = getZoneBuggyFleetStats(supervisorAssignedZone);

  // Calculate actual stats
  const pendingRequestsCount = zoneRequests.filter(
    (r) => r.status === RequestStatus.Pending
  ).length;
  const unreadAlertsCount = zoneAlerts.filter((a) => !a.isRead).length;

  return (
    <div className="w-full px-6 py-6">
      <div className="max-w-7xl mx-auto">
        {/* 1. Supervisor Header Row - Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Left Column: Supervisor Details Card */}
          <SupervisorDetailsCard zone={supervisorAssignedZone} />

          {/* Right Column: Zone Summary Grid (2x2) */}
          <ZoneSummaryGridCard
            stats={fleetStats}
            buggyStats={buggyStats}
            pendingRequests={pendingRequestsCount}
            unreadAlerts={unreadAlertsCount}
          />
        </div>

        {/* 2. Main Layout: Map + Sidebar */}
        <div className="grid grid-cols-12 gap-6 mb-6">
          {/* Left: Full Interactive Map (9 columns) */}
          <div className="col-span-12 lg:col-span-9">
            <FullInteractiveMap assignedZone={supervisorAssignedZone} />
          </div>

          {/* Right: Sidebar Cards (3 columns) */}
          <div className="col-span-12 lg:col-span-3 space-y-6">
            <ZoneFleetStatusCard
              buggyStats={buggyStats}
              zone={supervisorAssignedZone}
            />
            <ZoneAlertsCard alerts={zoneAlerts} />
          </div>
        </div>

        {/* 3. Bottom Data Tables */}
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-7">
            <ActiveDriversTable drivers={zoneDrivers} />
          </div>
          <div className="col-span-12 lg:col-span-5">
            <PendingRequestsTable requests={zoneRequests} />
          </div>
        </div>
      </div>
    </div>
  );
};
