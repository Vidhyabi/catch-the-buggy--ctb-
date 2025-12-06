import React, { createContext, useContext, useState, ReactNode } from "react";
import { ZoneId } from "../types";

export type UserRole =
  | "operations_manager"
  | "driver"
  | "maintenance_staff"
  | "zone_supervisor"
  | "admin";

interface RoleContextType {
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  supervisorAssignedZone: ZoneId | null;
  setSupervisorAssignedZone: (zone: ZoneId | null) => void;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [activeRole, setActiveRole] = useState<UserRole>("operations_manager");
  const [supervisorAssignedZone, setSupervisorAssignedZone] = useState<ZoneId | null>(ZoneId.B);

  return (
    <RoleContext.Provider value={{
      activeRole,
      setActiveRole,
      supervisorAssignedZone,
      setSupervisorAssignedZone
    }}>
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = () => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
};







