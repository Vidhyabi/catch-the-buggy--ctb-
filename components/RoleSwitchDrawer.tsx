import React from "react";
import { X, User, Wrench, Shield, Settings, Briefcase } from "lucide-react";
import { useRole, UserRole } from "../contexts/RoleContext";

interface RoleOption {
  id: UserRole;
  name: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const ROLES: RoleOption[] = [
  {
    id: "operations_manager",
    name: "Operations Manager",
    icon: Briefcase,
  },
  {
    id: "driver",
    name: "Driver",
    icon: User,
  },
  {
    id: "maintenance_staff",
    name: "Maintenance Staff",
    icon: Wrench,
  },
  {
    id: "zone_supervisor",
    name: "Zone Supervisor",
    icon: Shield,
  },
  {
    id: "admin",
    name: "Admin",
    icon: Settings,
  },
];

interface RoleSwitchDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleSwitchDrawer: React.FC<RoleSwitchDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const { activeRole, setActiveRole } = useRole();

  const handleRoleSelect = (role: UserRole) => {
    setActiveRole(role);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`
          fixed top-0 right-0 h-full w-[400px] 
          bg-white shadow-2xl border-l border-slate-200 
          transform transition-transform duration-300 ease-in-out z-50
          ${isOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
                Switch Profile
              </h2>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                Select Your Role
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-2">
              {ROLES.map((role) => {
                const Icon = role.icon;
                const isActive = activeRole === role.id;

                return (
                  <button
                    key={role.id}
                    onClick={() => handleRoleSelect(role.id)}
                    className={`
                      w-full flex items-center justify-between p-4 
                      rounded-xl border transition-all
                      ${
                        isActive
                          ? "bg-[#0f3460] text-white border-[#0f3460] shadow-md"
                          : "bg-white border-slate-200 hover:border-[#0f3460] hover:bg-slate-50"
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`
                          p-2 rounded-lg
                          ${
                            isActive
                              ? "bg-white/20"
                              : "bg-slate-100 text-slate-600"
                          }
                        `}
                      >
                        <Icon
                          size={20}
                          className={isActive ? "text-white" : "text-[#0f3460]"}
                        />
                      </div>
                      <span
                        className={`font-semibold ${
                          isActive ? "text-white" : "text-slate-800"
                        }`}
                      >
                        {role.name}
                      </span>
                    </div>
                    {isActive && (
                      <span className="px-3 py-1 bg-white/20 text-white text-xs font-bold rounded-full">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};







