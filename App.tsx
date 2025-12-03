import React, { useState } from "react";
import {
  LayoutDashboard,
  Car,
  Users,
  Briefcase,
  FileText,
  Bell,
  Search,
  Settings,
  ChevronDown,
} from "lucide-react";
import { Dashboard } from "./components/Dashboard";
import { Buggies } from "./components/Buggies";

// Define the navigation tabs
const NAV_TABS = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Buggies", icon: Car },
  { name: "Drivers", icon: Users },
  { name: "Staff", icon: Briefcase },
  { name: "Requests", icon: FileText },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState("Dashboard");

  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-50 font-inter text-slate-900">
      {/* Top App Bar */}
      <header className="flex-none h-16 px-6 flex items-center justify-between border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-50">
        {/* Left: Logo */}
        <div className="flex items-center gap-3 w-64">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0f3460] to-[#1a1a2e] flex items-center justify-center shadow-lg border border-white/10">
            <div className="w-4 h-4 rounded-full border-2 border-[#efc07b]" />
          </div>
          <div>
            <h1 className="font-manrope font-bold text-lg tracking-tight text-slate-900">
              Catch The Buggy
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
              Resort Ops
            </p>
          </div>
        </div>

        {/* Center: Main Nav */}
        <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-full border border-slate-200">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.name;
            const Icon = tab.icon;
            return (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300
                  ${
                    isActive
                      ? "bg-white text-[#0f3460] shadow-sm ring-1 ring-slate-200"
                      : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                  }
                `}
              >
                <Icon size={16} className={isActive ? "text-[#efc07b]" : ""} />
                {tab.name}
              </button>
            );
          })}

          {/* Notifications Badge (Separate from tabs) */}
          <button className="relative p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-white ml-2">
            <Bell size={18} />
            <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#efc07b]" />
          </button>
        </nav>

        {/* Right: User & Meta */}
        <div className="flex items-center justify-end gap-5 w-64">
          <div className="hidden xl:block text-right">
            <p className="text-xs font-semibold text-slate-800 font-manrope">
              Oct 24, 2023
            </p>
            <p className="text-[10px] text-slate-500">09:42 AM</p>
          </div>

          <div className="h-8 w-px bg-slate-200 mx-1" />

          <div className="flex items-center gap-3">
            <button className="p-2 text-slate-400 hover:text-slate-700 transition-colors">
              <Search size={18} />
            </button>
            <div className="flex items-center gap-2 cursor-pointer hover:bg-slate-100 p-1 rounded-lg transition-colors">
              <img
                src="https://picsum.photos/40/40"
                alt="User"
                className="w-8 h-8 rounded-lg object-cover border border-slate-200 shadow-sm"
              />
              <ChevronDown size={14} className="text-slate-400" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area - Flows naturally with the page */}
      <main className="w-full max-w-[1600px] mx-auto">
        {activeTab === "Dashboard" && <Dashboard />}
        {activeTab === "Buggies" && <Buggies />}

        {/* Placeholder for other tabs */}
        {["Drivers", "Staff", "Requests"].includes(activeTab) && (
          <div className="flex flex-col items-center justify-center min-h-[600px] text-slate-400">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
              <Settings size={32} className="text-slate-300" />
            </div>
            <h2 className="text-xl font-bold text-slate-600 mb-2">
              {activeTab} Module
            </h2>
            <p className="text-sm">
              This module is currently under development.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
