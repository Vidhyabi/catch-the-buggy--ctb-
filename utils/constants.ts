import { ZoneId } from "../types";
import { ZONE_STOPS as ZONE_STOPS_DATA } from "./zoneConstants";

// Zone and Stop Data - Re-export from zoneConstants for backward compatibility
export const ZONE_STOPS: Record<ZoneId | "Full Map", string[]> = {
  "Full Map": [],
  ...ZONE_STOPS_DATA,
} as Record<ZoneId | "Full Map", string[]>;

