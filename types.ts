export enum BuggyStatus {
  Active = 'Active',
  Idle = 'Idle',
  Charging = 'Charging',
  Maintenance = 'Maintenance',
}

export enum ZoneId {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E = 'E',
  F = 'F',
  G = 'G',
}

export interface ZoneData {
  id: ZoneId;
  name: string;
  color: string;
  buggyCount: number;
  status: 'Shortage' | 'OK' | 'Excess';
  demandLevel: number; // 0-100
}

export interface PickupPoint {
  id: string;
  name: string;
  zone: ZoneId;
  queueCount: number;
  buggiesEnRoute: number;
  avgWaitTime: string;
  status: 'Normal' | 'Busy' | 'Critical';
}

export interface Alert {
  id: string;
  type: 'Warning' | 'Info' | 'Critical';
  message: string;
  timestamp: string;
  zone?: ZoneId;
}

export interface FleetStats {
  total: number;
  active: number;
  idle: number;
  charging: number;
  maintenance: number;
}