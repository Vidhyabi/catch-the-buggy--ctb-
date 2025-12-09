import { ZoneId } from "../types";

// Zone names mapping
export const ZONE_NAMES: Record<ZoneId, string> = {
  [ZoneId.A]: "Lobby & Arrival Zone",
  [ZoneId.B]: "Villas North",
  [ZoneId.C]: "Villas South",
  [ZoneId.D]: "Dining & Activity Zone",
  [ZoneId.E]: "Beach Zone",
  [ZoneId.F]: "Events & Conference Zone",
};

// Zone stops - each stop is a named location where buggy pickup/drop happens
export const ZONE_STOPS: Record<ZoneId, string[]> = {
  [ZoneId.A]: [
    "Grand Lobby",
    "Arrival Porch",
    "Departure Porch",
    "Main Reception",
    "Concierge Desk",
    "Parking Hub A",
    "Charging Bay A",
    "Zone A Hub",
  ],
  [ZoneId.B]: [
    "Villa 101",
    "Villa 102",
    "Villa 103",
    "Villa 104",
    "Villa 105",
    "Villa 106",
    "Villa 107",
    "Villa 108",
    "Villa 110",
    "Villas B Hub",
  ],
  [ZoneId.C]: [
    "Villa 201",
    "Villa 202",
    "Villa 203",
    "Villa 204",
    "Villa 205",
    "Villa 206",
    "Villa 207",
    "Villa 208",
    "Villas C Hub",
  ],
  [ZoneId.D]: [
    "Dining Hall",
    "Sunset Deck",
    "Pool Bar",
    "Spa & Wellness Center",
    "Gym & Activity Center",
    "Kids Club",
    "Zone D Hub",
  ],
  [ZoneId.E]: [
    "Beach Shack",
    "Sea View Cabanas",
    "Water Sports Center",
    "Beach Access Gate",
    "Zone E Hub",
  ],
  [ZoneId.F]: [
    "Event Hall 1",
    "Event Hall 2",
    "Conference Center",
    "Banquet Lobby",
    "Parking Hub F",
    "Zone F Hub",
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

