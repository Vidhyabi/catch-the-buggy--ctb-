import React, { createContext, useContext, useState, ReactNode } from "react";

export type UserRole =
  | "operations_manager"
  | "driver"
  | "maintenance_staff"
  | "zone_supervisor"
  | "admin";

interface RoleContextType {
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [activeRole, setActiveRole] = useState<UserRole>("operations_manager");

  return (
    <RoleContext.Provider value={{ activeRole, setActiveRole }}>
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







