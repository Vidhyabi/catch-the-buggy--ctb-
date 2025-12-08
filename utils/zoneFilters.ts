import {
  ZoneId,
  Driver,
  Request,
  StaffMember,
  Notification,
  DriverStatus,
} from "../types";

/**
 * Filter drivers by their assigned zone
 */
export const filterDriversByZone = (
  drivers: Driver[],
  zone: ZoneId | null
): Driver[] => {
  if (!zone) return drivers;
  return drivers.filter((driver) => driver.assignedZone === zone);
};

/**
 * Filter requests by pickup or dropoff zone
 */
export const filterRequestsByZone = (
  requests: Request[],
  zone: ZoneId | null
): Request[] => {
  if (!zone) return requests;
  return requests.filter(
    (request) => request.pickupZone === zone || request.dropoffZone === zone
  );
};

/**
 * Filter staff members by their assigned zone
 */
export const filterStaffByZone = (
  staff: StaffMember[],
  zone: ZoneId | null
): StaffMember[] => {
  if (!zone) return staff;
  return staff.filter((member) => member.assignedZone === zone);
};

/**
 * Filter notifications by zone
 */
export const filterNotificationsByZone = (
  notifications: Notification[],
  zone: ZoneId | null
): Notification[] => {
  if (!zone) return notifications;
  return notifications.filter((notif) => notif.zone === zone);
};

/**
 * Get fleet statistics for a specific zone
 */
export const getZoneFleetStats = (drivers: Driver[], zone: ZoneId | null) => {
  const zoneDrivers = filterDriversByZone(drivers, zone);

  return {
    total: zoneDrivers.length,
    active: zoneDrivers.filter((d) => d.status === DriverStatus.OnRide).length,
    idle: zoneDrivers.filter((d) => d.status === DriverStatus.Idle).length,
    onBreak: zoneDrivers.filter((d) => d.status === DriverStatus.Break).length,
    available: zoneDrivers.filter((d) => d.status === DriverStatus.Available)
      .length,
  };
};

/**
 * Get zone name from zone ID
 * @deprecated Use getZoneName from utils/zoneConstants instead
 */
export const getZoneName = (zone: ZoneId | null): string => {
  // Import from zoneConstants to avoid circular dependency
  const zoneNames: Record<ZoneId, string> = {
    [ZoneId.A]: "Lakeside Villas",
    [ZoneId.B]: "Villas North",
    [ZoneId.C]: "Garden View",
    [ZoneId.D]: "Forest Trails",
    [ZoneId.E]: "Cliffside Suites",
    [ZoneId.F]: "Beachfront & Clubhouse",
  };

  return zone ? zoneNames[zone] : "All Zones";
};

/**
 * Get zone color from zone ID
 */
export const getZoneColor = (zone: ZoneId | null): string => {
  const zoneColors: Record<ZoneId, string> = {
    [ZoneId.A]: "#0f3460", // Navy Blue
    [ZoneId.B]: "#0B6B2E", // Forest Green
    [ZoneId.C]: "#8F7FD3", // Soft Purple
    [ZoneId.D]: "#E67E22", // Orange
    [ZoneId.E]: "#49AEEF", // Light Blue
    [ZoneId.F]: "#8B1E3F", // Maroon
  };

  return zone ? zoneColors[zone] : "#64748b";
};
