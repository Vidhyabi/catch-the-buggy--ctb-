import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  User,
  Shield,
  Mail,
  Phone,
  MapPin,
  X,
  Save,
  ChevronDown,
  Key,
  Clock,
  Calendar,
} from "lucide-react";
import { ZoneId } from "../types";
import { getZoneDisplayName } from "../utils/zoneConstants";

interface UserData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  zone?: string;
  status: "Active" | "Inactive" | "Suspended";
  lastLogin?: string;
  createdAt?: string;
  lastModified?: string;
  avatar?: string;
}

// Helper function to generate email from name
const generateEmail = (name: string): string => {
  return name.toLowerCase().replace(/\s+/g, ".") + "@resort.com";
};

// Helper function to generate phone
const generatePhone = (index: number): string => {
  return `+1 234-567-${String(8000 + index).padStart(4, "0")}`;
};

// Mock user data - 70 total users (51 Drivers + 6 Zone Supervisors + 6 Assistant Supervisors + 1 Operations Manager + 6 Maintenance Staff)
const MOCK_USERS: UserData[] = [];

let userIdCounter = 1;

// Zone A Drivers (10)
const zoneADrivers = [
  "Alex R.",
  "Priya K.",
  "Daniel M.",
  "Noor H.",
  "Kevin S.",
  "Riya P.",
  "Omar L.",
  "Stella V.",
  "Harish R.",
  "Zane T.",
];
zoneADrivers.forEach((name) => {
  MOCK_USERS.push({
    id: `U${String(userIdCounter).padStart(3, "0")}`,
    name,
    email: generateEmail(name),
    phone: generatePhone(userIdCounter),
    role: "Driver",
    zone: "A",
    status: "Active",
    lastLogin: `${Math.floor(Math.random() * 24)} hours ago`,
    createdAt: "2024-01-15",
    lastModified: "2024-01-20",
    avatar: `https://i.pravatar.cc/150?img=${userIdCounter}`,
  });
  userIdCounter++;
});

// Zone B Drivers (8)
const zoneBDrivers = [
  "Maria G.",
  "Jason D.",
  "Emma C.",
  "Vijay N.",
  "Chloe W.",
  "Miguel A.",
  "Nina S.",
  "Arjun T.",
];
zoneBDrivers.forEach((name) => {
  MOCK_USERS.push({
    id: `U${String(userIdCounter).padStart(3, "0")}`,
    name,
    email: generateEmail(name),
    phone: generatePhone(userIdCounter),
    role: "Driver",
    zone: "B",
    status: "Active",
    lastLogin: `${Math.floor(Math.random() * 24)} hours ago`,
    createdAt: "2024-01-15",
    lastModified: "2024-01-20",
    avatar: `https://i.pravatar.cc/150?img=${userIdCounter}`,
  });
  userIdCounter++;
});

// Zone C Drivers (9)
const zoneCDrivers = [
  "Sam L.",
  "Leah R.",
  "Carlos J.",
  "Tanvi S.",
  "Ben O.",
  "Farah M.",
  "Karan P.",
  "Julia A.",
  "Ryan K.",
];
zoneCDrivers.forEach((name) => {
  MOCK_USERS.push({
    id: `U${String(userIdCounter).padStart(3, "0")}`,
    name,
    email: generateEmail(name),
    phone: generatePhone(userIdCounter),
    role: "Driver",
    zone: "C",
    status: "Active",
    lastLogin: `${Math.floor(Math.random() * 24)} hours ago`,
    createdAt: "2024-01-15",
    lastModified: "2024-01-20",
    avatar: `https://i.pravatar.cc/150?img=${userIdCounter}`,
  });
  userIdCounter++;
});

// Zone D Drivers (14)
const zoneDDrivers = [
  "Sarah W.",
  "Milind B.",
  "George T.",
  "Priya M.",
  "Connor B.",
  "Meera S.",
  "Stephen Q.",
  "Lakshmi A.",
  "James F.",
  "Iqbal N.",
  "Simran D.",
  "Peter H.",
  "Vishwa R.",
  "Tara Y.",
];
zoneDDrivers.forEach((name) => {
  MOCK_USERS.push({
    id: `U${String(userIdCounter).padStart(3, "0")}`,
    name,
    email: generateEmail(name),
    phone: generatePhone(userIdCounter),
    role: "Driver",
    zone: "D",
    status: "Active",
    lastLogin: `${Math.floor(Math.random() * 24)} hours ago`,
    createdAt: "2024-01-15",
    lastModified: "2024-01-20",
    avatar: `https://i.pravatar.cc/150?img=${userIdCounter}`,
  });
  userIdCounter++;
});

// Zone E Drivers (6)
const zoneEDrivers = [
  "Toby H.",
  "Anika S.",
  "Omar K.",
  "Rohan P.",
  "Sophia J.",
  "Leo A.",
];
zoneEDrivers.forEach((name) => {
  MOCK_USERS.push({
    id: `U${String(userIdCounter).padStart(3, "0")}`,
    name,
    email: generateEmail(name),
    phone: generatePhone(userIdCounter),
    role: "Driver",
    zone: "E",
    status: "Active",
    lastLogin: `${Math.floor(Math.random() * 24)} hours ago`,
    createdAt: "2024-01-15",
    lastModified: "2024-01-20",
    avatar: `https://i.pravatar.cc/150?img=${userIdCounter}`,
  });
  userIdCounter++;
});

// Zone F Drivers (4)
const zoneFDrivers = ["Mia D.", "Naveen R.", "Jacob L.", "Hana P."];
zoneFDrivers.forEach((name) => {
  MOCK_USERS.push({
    id: `U${String(userIdCounter).padStart(3, "0")}`,
    name,
    email: generateEmail(name),
    phone: generatePhone(userIdCounter),
    role: "Driver",
    zone: "F",
    status: "Active",
    lastLogin: `${Math.floor(Math.random() * 24)} hours ago`,
    createdAt: "2024-01-15",
    lastModified: "2024-01-20",
    avatar: `https://i.pravatar.cc/150?img=${userIdCounter}`,
  });
  userIdCounter++;
});

// Zone Supervisors (6)
const supervisors = [
  { name: "Ramesh K.", zone: "A" },
  { name: "Olivia H.", zone: "B" },
  { name: "Mohan S.", zone: "C" },
  { name: "Clara J.", zone: "D" },
  { name: "Faizal M.", zone: "E" },
  { name: "Tina L.", zone: "F" },
];
supervisors.forEach(({ name, zone }) => {
  MOCK_USERS.push({
    id: `U${String(userIdCounter).padStart(3, "0")}`,
    name,
    email: generateEmail(name),
    phone: generatePhone(userIdCounter),
    role: "Zone Supervisor",
    zone,
    status: "Active",
    lastLogin: `${Math.floor(Math.random() * 12)} hours ago`,
    createdAt: "2024-01-10",
    lastModified: "2024-01-18",
    avatar: `https://i.pravatar.cc/150?img=${userIdCounter}`,
  });
  userIdCounter++;
});

// Assistant Supervisors (6) - One per zone
const assistantSupervisors = [
  { name: "Rajesh P.", zone: "A" },
  { name: "Sophia M.", zone: "B" },
  { name: "Kiran V.", zone: "C" },
  { name: "David L.", zone: "D" },
  { name: "Anita R.", zone: "E" },
  { name: "Michael T.", zone: "F" },
];
assistantSupervisors.forEach(({ name, zone }) => {
  MOCK_USERS.push({
    id: `U${String(userIdCounter).padStart(3, "0")}`,
    name,
    email: generateEmail(name),
    phone: generatePhone(userIdCounter),
    role: "Assistant Supervisor",
    zone,
    status: "Active",
    lastLogin: `${Math.floor(Math.random() * 12)} hours ago`,
    createdAt: "2024-01-10",
    lastModified: "2024-01-18",
    avatar: `https://i.pravatar.cc/150?img=${userIdCounter}`,
  });
  userIdCounter++;
});

// Operations Manager (1)
MOCK_USERS.push({
  id: `U${String(userIdCounter).padStart(3, "0")}`,
  name: "Jonathan Reed",
  email: generateEmail("Jonathan Reed"),
  phone: generatePhone(userIdCounter),
  role: "Operations Manager",
  status: "Active",
  lastLogin: "1 hour ago",
  createdAt: "2024-01-01",
  lastModified: "2024-01-20",
  avatar: `https://i.pravatar.cc/150?img=${userIdCounter}`,
});
userIdCounter++;

// Maintenance Staff (6)
const maintenanceStaff = [
  "Suresh P.",
  "Daniel Cho",
  "Abhinav Rao",
  "Mohd. Irfan",
  "Kavya D.",
  "George L.",
];
maintenanceStaff.forEach((name) => {
  MOCK_USERS.push({
    id: `U${String(userIdCounter).padStart(3, "0")}`,
    name,
    email: generateEmail(name),
    phone: generatePhone(userIdCounter),
    role: "Maintenance Staff",
    status: "Active",
    lastLogin: `${Math.floor(Math.random() * 24)} hours ago`,
    createdAt: "2024-01-08",
    lastModified: "2024-01-17",
    avatar: `https://i.pravatar.cc/150?img=${userIdCounter}`,
  });
  userIdCounter++;
});

const ROLES = [
  "Operations Manager",
  "Zone Supervisor",
  "Assistant Supervisor",
  "Driver",
  "Maintenance Staff",
  "Admin",
];

const ZONES = ["A", "B", "C", "D", "E", "F"];

const ROLE_TABS = [
  "All",
  "Supervisors",
  "Drivers",
  "Maintenance Staff",
  "Managers",
  "Admins",
];

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<UserData[]>(MOCK_USERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<string>("All");
  const [zoneFilter, setZoneFilter] = useState<string>("All");
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [isZoneDropdownOpen, setIsZoneDropdownOpen] = useState(false);
  const [isPanelRoleDropdownOpen, setIsPanelRoleDropdownOpen] = useState(false);
  const [isPanelZoneDropdownOpen, setIsPanelZoneDropdownOpen] = useState(false);

  // Form state for detail panel
  const [editFormData, setEditFormData] = useState<Partial<UserData>>({});

  // Filter users by tab
  const filteredByTab = useMemo(() => {
    if (activeTab === "All") return users;
    if (activeTab === "Supervisors")
      return users.filter(
        (u) => u.role === "Zone Supervisor" || u.role === "Assistant Supervisor"
      );
    if (activeTab === "Drivers")
      return users.filter((u) => u.role === "Driver");
    if (activeTab === "Maintenance Staff")
      return users.filter((u) => u.role === "Maintenance Staff");
    if (activeTab === "Managers")
      return users.filter((u) => u.role === "Operations Manager");
    if (activeTab === "Admins") return users.filter((u) => u.role === "Admin");
    return users;
  }, [users, activeTab]);

  // Apply search and zone filter, then sort by zone
  const filteredUsers = useMemo(() => {
    const filtered = filteredByTab.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.phone?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesZone = zoneFilter === "All" || user.zone === zoneFilter;
      return matchesSearch && matchesZone;
    });

    // Sort by zone (A, B, C, D, E, F) for supervisors
    // Within each zone, Zone Supervisors come before Assistant Supervisors
    if (activeTab === "Supervisors") {
      return [...filtered].sort((a, b) => {
        // Users without zones go to the end
        if (!a.zone && !b.zone) {
          // If both have no zone, sort by role (Zone Supervisor before Assistant Supervisor)
          if (a.role === "Zone Supervisor" && b.role === "Assistant Supervisor")
            return -1;
          if (a.role === "Assistant Supervisor" && b.role === "Zone Supervisor")
            return 1;
          return 0;
        }
        if (!a.zone) return 1;
        if (!b.zone) return -1;

        // Sort by zone alphabetically (A, B, C, D, E, F)
        const zoneCompare = a.zone.localeCompare(b.zone);
        if (zoneCompare !== 0) return zoneCompare;

        // Within the same zone, Zone Supervisor comes before Assistant Supervisor
        if (a.role === "Zone Supervisor" && b.role === "Assistant Supervisor")
          return -1;
        if (a.role === "Assistant Supervisor" && b.role === "Zone Supervisor")
          return 1;

        return 0;
      });
    }

    return filtered;
  }, [filteredByTab, searchQuery, zoneFilter, activeTab]);

  // Stats - includes all users: Supervisors, Assistant Supervisors, Drivers, Maintenance Staff, Operations Managers, Admins
  const stats = useMemo(() => {
    const supervisors = users.filter(
      (u) => u.role === "Zone Supervisor" || u.role === "Assistant Supervisor"
    ).length;
    const drivers = users.filter((u) => u.role === "Driver").length;
    const maintenance = users.filter(
      (u) => u.role === "Maintenance Staff"
    ).length;
    const managers = users.filter(
      (u) => u.role === "Operations Manager"
    ).length;
    const admins = users.filter((u) => u.role === "Admin").length;

    return {
      total: users.length, // Total includes: supervisors + assistantSupervisors + drivers + maintenance + managers + admins
      active: users.filter((u) => u.status === "Active").length,
      inactive: users.filter((u) => u.status === "Inactive").length,
      suspended: users.filter((u) => u.status === "Suspended").length,
      supervisors, // Count includes both Zone Supervisors and Assistant Supervisors
      drivers,
      maintenance,
      managers,
      admins,
    };
  }, [users]);

  // Initialize edit form when user is selected
  useEffect(() => {
    if (selectedUser) {
      setEditFormData({
        name: selectedUser.name,
        email: selectedUser.email,
        phone: selectedUser.phone,
        role: selectedUser.role,
        zone: selectedUser.zone,
        status: selectedUser.status,
      });
    }
  }, [selectedUser]);

  const handleUserClick = (user: UserData) => {
    setSelectedUser(user);
  };

  const handleUpdateUser = () => {
    if (!selectedUser) return;
    setUsers(
      users.map((u) =>
        u.id === selectedUser.id
          ? {
              ...u,
              ...editFormData,
              lastModified: new Date().toISOString().split("T")[0],
            }
          : u
      )
    );
    setSelectedUser(null);
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      setUsers(users.filter((u) => u.id !== userId));
      if (selectedUser?.id === userId) {
        setSelectedUser(null);
      }
    }
  };

  const handleResetPassword = () => {
    if (window.confirm("Reset password for this user?")) {
      // In a real app, this would trigger a password reset
      alert("Password reset email sent!");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700 border-green-200";
      case "Inactive":
        return "bg-slate-100 text-slate-700 border-slate-200";
      case "Suspended":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  // Prevent body scroll when panel is open
  useEffect(() => {
    if (selectedUser) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedUser]);

  return (
    <div className="w-full px-6 py-6 relative">
      <div className="max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-manrope font-bold text-[#0f3460] mb-1">
            User Management
          </h1>
          <p className="text-sm text-slate-500">
            Manage users, roles, and permissions
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 border border-slate-200 shadow-sm">
            <div className="text-sm text-slate-500 mb-1">Total Users</div>
            <div className="text-2xl font-bold text-[#0f3460]">
              {stats.total}
            </div>
          </div>
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 border border-slate-200 shadow-sm">
            <div className="text-sm text-slate-500 mb-1">Active</div>
            <div className="text-2xl font-bold text-green-600">
              {stats.active}
            </div>
          </div>
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 border border-slate-200 shadow-sm">
            <div className="text-sm text-slate-500 mb-1">Inactive</div>
            <div className="text-2xl font-bold text-slate-600">
              {stats.inactive}
            </div>
          </div>
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 border border-slate-200 shadow-sm">
            <div className="text-sm text-slate-500 mb-1">Suspended</div>
            <div className="text-2xl font-bold text-red-600">
              {stats.suspended}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          {ROLE_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? "bg-[#0f3460] text-white"
                  : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search and Zone Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search users by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#efc07b] shadow-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setIsZoneDropdownOpen(!isZoneDropdownOpen)}
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors min-w-[120px]"
              >
                <span className="text-sm">
                  {zoneFilter === "All"
                    ? "All zones"
                    : getZoneDisplayName(zoneFilter as ZoneId)}
                </span>
                <ChevronDown size={16} />
              </button>
              {isZoneDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsZoneDropdownOpen(false)}
                  />
                  <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20">
                    {["All", ...ZONES].map((zone) => (
                      <button
                        key={zone}
                        onClick={() => {
                          setZoneFilter(zone);
                          setIsZoneDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl text-sm"
                      >
                        {zone === "All"
                          ? "All zones"
                          : getZoneDisplayName(zone as ZoneId)}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <button
              onClick={() => {
                // Open add user modal
                alert("Add user functionality");
              }}
              className="flex items-center gap-2 px-4 py-3 bg-[#0f3460] text-white rounded-xl hover:bg-[#1a1a2e] transition-colors font-semibold"
            >
              <Plus size={18} />
              Add User
            </button>
          </div>
        </div>

        {/* User Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Zone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Last Login
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => handleUserClick(user)}
                    className="hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User size={20} className="text-slate-600" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate">
                            {user.name}
                          </div>
                          <div className="text-sm text-slate-500 flex items-center gap-1 truncate">
                            <Mail size={12} />
                            {user.email}
                          </div>
                          {user.phone && (
                            <div className="text-sm text-slate-500 flex items-center gap-1 truncate">
                              <Phone size={12} />
                              {user.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Shield size={14} className="text-slate-400" />
                        <span className="text-sm text-slate-700">
                          {user.role}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {user.zone ? (
                        <div className="flex items-center gap-1">
                          <MapPin size={14} className="text-slate-400" />
                          <span className="text-sm text-slate-700">
                            {getZoneDisplayName(user.zone as ZoneId)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-md text-xs font-semibold border ${getStatusColor(
                          user.status
                        )}`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {user.lastLogin || "Never"}
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className="flex items-center justify-end gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => handleUserClick(user)}
                          className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-[#0f3460] transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2 hover:bg-red-50 rounded-lg text-slate-600 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <User size={48} className="mx-auto mb-4 opacity-50" />
                <p className="text-lg font-semibold font-manrope">
                  No users found
                </p>
                <p className="text-sm">
                  Try adjusting your filters or search query
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Side Detail Panel */}
      {selectedUser && (
        <div
          className="fixed top-16 right-0 h-[calc(100vh-4rem)] w-[400px] bg-white shadow-2xl border-l border-slate-200 transform transition-transform duration-300 ease-in-out z-40 translate-x-0 overflow-hidden"
          onWheel={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
                  User Details
                </h2>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                  {selectedUser.id}
                </p>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Profile Photo */}
              <div className="flex justify-center">
                <div className="w-24 h-24 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
                  {selectedUser.avatar ? (
                    <img
                      src={selectedUser.avatar}
                      alt={selectedUser.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={40} className="text-slate-600" />
                  )}
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editFormData.name || ""}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, name: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b]"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={editFormData.email || ""}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, email: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b]"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={editFormData.phone || ""}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, phone: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b]"
                />
              </div>

              {/* Role */}
              <div className="relative">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Role
                </label>
                <button
                  onClick={() =>
                    setIsPanelRoleDropdownOpen(!isPanelRoleDropdownOpen)
                  }
                  className="w-full flex items-center justify-between px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                >
                  <span>{editFormData.role || "Select role"}</span>
                  <ChevronDown size={16} />
                </button>
                {isPanelRoleDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setIsPanelRoleDropdownOpen(false)}
                    />
                    <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20">
                      {ROLES.map((role) => (
                        <button
                          key={role}
                          onClick={() => {
                            setEditFormData({ ...editFormData, role });
                            setIsPanelRoleDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl text-sm"
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Zone (if applicable) */}
              {(editFormData.role === "Zone Supervisor" ||
                editFormData.role === "Assistant Supervisor" ||
                editFormData.role === "Driver") && (
                <div className="relative">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Zone
                  </label>
                  <button
                    onClick={() =>
                      setIsPanelZoneDropdownOpen(!isPanelZoneDropdownOpen)
                    }
                    className="w-full flex items-center justify-between px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  >
                    <span>
                      {editFormData.zone
                        ? `Zone ${editFormData.zone}`
                        : "Select zone"}
                    </span>
                    <ChevronDown size={16} />
                  </button>
                  {isPanelZoneDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsPanelZoneDropdownOpen(false)}
                      />
                      <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20">
                        {ZONES.map((zone) => (
                          <button
                            key={zone}
                            onClick={() => {
                              setEditFormData({ ...editFormData, zone });
                              setIsPanelZoneDropdownOpen(false);
                            }}
                            className="w-full text-left px-4 py-2 hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl text-sm"
                          >
                            Zone {zone}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Status */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Status
                </label>
                <div className="flex gap-2">
                  {(["Active", "Suspended"] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() =>
                        setEditFormData({ ...editFormData, status })
                      }
                      className={`flex-1 px-4 py-2 rounded-lg border-2 font-semibold transition-colors ${
                        editFormData.status === status
                          ? status === "Active"
                            ? "bg-green-50 border-green-500 text-green-700"
                            : "bg-red-50 border-red-500 text-red-700"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <button
                  onClick={handleResetPassword}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold transition-colors"
                >
                  <Key size={16} />
                  Reset Password
                </button>
                <button
                  onClick={() => handleDeleteUser(selectedUser.id)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border-2 border-red-200 text-red-600 hover:bg-red-50 font-semibold transition-colors"
                >
                  <Trash2 size={16} />
                  Delete User
                </button>
              </div>

              {/* Audit Info */}
              <div className="pt-4 border-t border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Calendar size={14} />
                  <span>Created: {selectedUser.createdAt || "N/A"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock size={14} />
                  <span>
                    Last modified: {selectedUser.lastModified || "N/A"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock size={14} />
                  <span>Last login: {selectedUser.lastLogin || "Never"}</span>
                </div>
              </div>

              {/* Save Button */}
              <button
                onClick={handleUpdateUser}
                className="w-full px-4 py-3 bg-[#0f3460] text-white rounded-lg hover:bg-[#1a1a2e] font-semibold transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
