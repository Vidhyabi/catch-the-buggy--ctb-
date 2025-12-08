import { ZoneId } from "../types";

// Zone names mapping
export const ZONE_NAMES: Record<ZoneId, string> = {
  [ZoneId.A]: "Lakeside Villas",
  [ZoneId.B]: "Villas North",
  [ZoneId.C]: "Garden View",
  [ZoneId.D]: "Forest Trails",
  [ZoneId.E]: "Cliffside Suites",
  [ZoneId.F]: "Beachfront & Clubhouse",
};

// Zone stops - each stop is a named location where buggy pickup/drop happens
export const ZONE_STOPS: Record<ZoneId, string[]> = {
  [ZoneId.A]: [
    "Lakeside Entrance",
    "Villa A1",
    "Villa A2",
    "Villa A3",
    "Sunset Deck",
    "Lakeside Dock",
    "Meditation Jetty",
  ],
  [ZoneId.B]: [
    "Terraced Hillside Villas",
    "Forest Trails Junction",
    "Garden Villas",
    "Villa B1",
    "Villa B7",
    "North Gate Entrance",
    "Spa & Wellness Center",
  ],
  [ZoneId.C]: [
    "Garden Lobby",
    "Central Garden Pavilion",
    "Orchid Walkway",
    "Lotus Courtyard",
    "Children's Play Garden",
    "Garden Poolside",
  ],
  [ZoneId.D]: [
    "Forest Trail Entrance",
    "Hilltop Scenic Point",
    "Jungle Walk Start",
    "Waterfall Deck",
    "Buggy Charging Point (D)",
  ],
  [ZoneId.E]: [
    "Cliffside Reception",
    "Suite E1",
    "Suite E2",
    "Infinity Pool",
    "Cliff Bar",
    "Cliffside Parking",
  ],
  [ZoneId.F]: [
    "Main Lobby",
    "Clubhouse Entrance",
    "Beachfront Cottages",
    "Beach Deck",
    "Watersports Center",
    "Sunset Bar",
    "Buggy Charging Point (F)",
  ],
};

// Helper function to get zone display name (e.g., "Zone A — Lakeside Villas")
export const getZoneDisplayName = (zone: ZoneId | null): string => {
  if (!zone) return "All Zones";
  return `Zone ${zone} — ${ZONE_NAMES[zone]}`;
};

// Helper function to get zone name only (e.g., "Lakeside Villas")
export const getZoneName = (zone: ZoneId | null): string => {
  if (!zone) return "All Zones";
  return ZONE_NAMES[zone];
};

