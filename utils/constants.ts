import { ZoneId } from "../types";

// Zone and Stop Data
export const ZONE_STOPS: Record<ZoneId | "Full Map", string[]> = {
  "Full Map": [],
  A: ["Grand Lobby", "Arrival Porch", "Main Entrance", "Reception Desk"],
  B: [
    "Villa 101",
    "Villa 102",
    "Villa 103",
    "Villa 105",
    "Villa 110",
    "Villa 115",
    "Villa 120",
    "Villa 125",
    "Villas B Junction",
  ],
  C: ["Villa 201", "Villa 202", "Villa 203", "Villa 205", "Villa 207", "Villa 209", "Villa 211", "Villa 215", "Villa 220", "Villas C Junction"],
  D: ["Dining Hall", "Restaurant", "Cafe", "Bar", "Pool Area", "Terrace", "Garden View", "Main Dining", "Outdoor Seating", "Private Dining", "Wine Bar", "Buffet Area"],
  E: ["Beach Shack", "Pool Bar", "Sunset Deck", "Beach Access", "Water Sports", "Pool Area", "Recreation Zone"],
  F: ["Event Hall", "Conference Center", "Ballroom", "Banquet Hall", "Conference Room", "Event Space", "Meeting Room", "Exhibition Hall"],
} as Record<ZoneId | "Full Map", string[]>;

