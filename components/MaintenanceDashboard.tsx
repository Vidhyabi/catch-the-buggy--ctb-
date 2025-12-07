import React, { useState } from "react";
import {
  AlertTriangle,
  Wrench,
  Car,
  Clock,
  CheckCircle,
  Package,
  Battery,
  Settings,
  User,
  Calendar,
  ChevronRight,
  Play,
  UserCheck,
  Eye,
  TrendingUp,
} from "lucide-react";
import { BuggyStatus, ZoneId } from "../types";

// Mock data
const MOCK_ISSUES = [
  {
    id: "ISS-001",
    buggyId: "A3",
    issueType: "Battery Replacement",
    priority: "Critical",
    reportedTime: "5 mins ago",
    category: "Battery",
  },
  {
    id: "ISS-002",
    buggyId: "B3",
    issueType: "Motor Inspection",
    priority: "Major",
    reportedTime: "1 hour ago",
    category: "Mechanical",
  },
  {
    id: "ISS-003",
    buggyId: "C5",
    issueType: "Tyre Puncture",
    priority: "Minor",
    reportedTime: "2 hours ago",
    category: "Tyre",
  },
  {
    id: "ISS-004",
    buggyId: "D2",
    issueType: "Electrical Fault",
    priority: "Major",
    reportedTime: "3 hours ago",
    category: "Electrical",
  },
];

const MOCK_UNDER_MAINTENANCE = [
  {
    id: "A3",
    assignedMechanic: "John Smith",
    currentStep: "Inspection",
    partsWaiting: true,
    etaToCompletion: "2 hours",
    issueType: "Battery replacement required",
  },
  {
    id: "B3",
    assignedMechanic: "Mike Johnson",
    currentStep: "Repairing",
    partsWaiting: false,
    etaToCompletion: "4 hours",
    issueType: "Motor inspection needed",
  },
];

const MOCK_UPCOMING_SERVICE = [
  {
    id: "A1",
    lastServiceDate: "2024-01-15",
    nextServiceDue: "2024-02-12",
    mileage: 1250,
    daysUntil: 5,
  },
  {
    id: "A2",
    lastServiceDate: "2024-01-10",
    nextServiceDue: "2024-02-08",
    mileage: 2100,
    daysUntil: 3,
  },
  {
    id: "B1",
    lastServiceDate: "2024-01-12",
    nextServiceDue: "2024-02-09",
    mileage: 1800,
    daysUntil: 4,
  },
];

// Summary Stat Card Component
const SummaryCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  subtitle?: string;
  badges?: { label: string; value: string | number }[];
}> = ({ title, value, icon: Icon, color, subtitle, badges }) => {
  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="p-2.5 rounded-lg"
            style={{ backgroundColor: `${color}15` }}
          >
            <Icon size={20} style={{ color }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider font-inter">
              {title}
            </h3>
            <p className="text-2xl font-manrope font-bold text-slate-900 mt-1">
              {value}
            </p>
          </div>
        </div>
      </div>
      {badges && badges.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {badges.map((badge, idx) => (
            <span
              key={idx}
              className="px-2 py-1 rounded-md text-xs font-semibold"
              style={{
                backgroundColor: `${color}20`,
                color: color,
              }}
            >
              {badge.label}: {badge.value}
            </span>
          ))}
        </div>
      )}
      {subtitle && (
        <p className="text-xs text-slate-500 font-inter">{subtitle}</p>
      )}
    </div>
  );
};

export const MaintenanceDashboard: React.FC = () => {
  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);

  return (
    <div className="w-full px-6 py-6 space-y-6">
      {/* Summary Stats Section - 6 cards in 2 columns, 3 rows */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
        {/* Card 1 - Issues Reported (Red) */}
        <SummaryCard
          title="Issues Reported"
          value={12}
          icon={AlertTriangle}
          color="#ff5f56"
          subtitle="Last issue reported: 5 mins ago"
          badges={[
            { label: "Critical", value: 2 },
            { label: "Major", value: 5 },
            { label: "Minor", value: 5 },
          ]}
        />

        {/* Card 2 - Pending Maintenance Requests (Orange) */}
        <SummaryCard
          title="Pending Maintenance Requests"
          value={8}
          icon={Clock}
          color="#F6A723"
          subtitle="Oldest request: 3 hrs"
          badges={[
            { label: "Battery", value: 3 },
            { label: "Mechanical", value: 2 },
            { label: "Electrical", value: 2 },
            { label: "Tyre", value: 1 },
          ]}
        />

        {/* Card 3 - Buggies Under Maintenance (Blue) */}
        <SummaryCard
          title="Buggies Under Maintenance"
          value={2}
          icon={Wrench}
          color="#61b5ff"
          subtitle="Currently in workshop"
          badges={[
            { label: "Inspection", value: 1 },
            { label: "Repairing", value: 1 },
            { label: "Testing", value: 0 },
          ]}
        />

        {/* Card 4 - Due for Service Soon (Yellow) */}
        <SummaryCard
          title="Due for Service Soon"
          value={3}
          icon={Calendar}
          color="#ffdd63"
          subtitle="Next: A2 in 3 days"
          badges={[
            { label: "< 7 days", value: 3 },
            { label: "7-14 days", value: 5 },
          ]}
        />

        {/* Card 5 - Operational Fleet Health (Green) */}
        <SummaryCard
          title="Operational Fleet Health"
          value="68 / 80"
          icon={TrendingUp}
          color="#65d686"
          subtitle="85% operational"
        />

        {/* Card 6 - Spare Parts Status (Purple) */}
        <SummaryCard
          title="Spare Parts Status"
          value={5}
          icon={Package}
          color="#8F7FD3"
          subtitle="Low stock items"
          badges={[
            { label: "Tyres", value: "x3" },
            { label: "Brake pads", value: "x2" },
          ]}
        />
      </div>

      {/* Main Content Panels */}
      <div className="space-y-6">
        {/* Panel 1: Maintenance Queue */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-lg font-manrope font-bold text-[#0f3460]">
              Maintenance Queue
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Unresolved issues and pending requests
            </p>
          </div>
          <div className="p-5">
            <div className="space-y-3">
              {MOCK_ISSUES.map((issue) => (
                <div
                  key={issue.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-white border border-slate-200">
                      <span className="text-xs font-semibold text-slate-600">
                        {issue.buggyId}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {issue.issueType}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            issue.priority === "Critical"
                              ? "bg-red-100 text-red-700 border border-red-300"
                              : issue.priority === "Major"
                              ? "bg-orange-100 text-orange-700 border border-orange-300"
                              : "bg-yellow-100 text-yellow-700 border border-yellow-300"
                          }`}
                        >
                          {issue.priority}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-200 text-slate-600">
                          {issue.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Reported {issue.reportedTime}
                      </p>
                    </div>
                  </div>
                  <button className="px-4 py-2 bg-[#0f3460] text-white text-sm font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors flex items-center gap-2">
                    <Play size={14} />
                    Start
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Panel 2: Buggies Under Maintenance */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-lg font-manrope font-bold text-[#0f3460]">
              Buggies Under Maintenance
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Currently being serviced in the workshop
            </p>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MOCK_UNDER_MAINTENANCE.map((buggy) => (
                <div
                  key={buggy.id}
                  className="bg-slate-50 rounded-xl p-4 border border-slate-200"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-white border-2 border-slate-300 flex items-center justify-center">
                        <span className="text-lg font-manrope font-bold text-[#0f3460]">
                          {buggy.id}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {buggy.assignedMechanic}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Assigned Mechanic
                        </p>
                      </div>
                    </div>
                    {buggy.partsWaiting && (
                      <span className="px-2 py-1 rounded-md text-xs font-semibold bg-orange-100 text-orange-700 border border-orange-300">
                        Parts Waiting
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Settings size={14} />
                      <span>
                        Current Step: <strong>{buggy.currentStep}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock size={14} />
                      <span>
                        ETA: <strong>{buggy.etaToCompletion}</strong>
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 italic">
                      {buggy.issueType}
                    </p>
                  </div>
                  <button className="w-full py-2 bg-[#0f3460] text-white text-sm font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors">
                    Update Status
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Panel 3: Upcoming Service Deadlines */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-lg font-manrope font-bold text-[#0f3460]">
              Upcoming Service Deadlines
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Buggies with service due within 7 days
            </p>
          </div>
          <div className="p-5">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Buggy ID
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Last Service
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Next Service Due
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Mileage
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Days Until
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_UPCOMING_SERVICE.map((buggy) => (
                    <tr
                      key={buggy.id}
                      className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <span className="text-sm font-semibold text-slate-900">
                          {buggy.id}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-600">
                          {buggy.lastServiceDate}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-600">
                          {buggy.nextServiceDue}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-600">
                          {buggy.mileage} km
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            buggy.daysUntil <= 3
                              ? "bg-red-100 text-red-700 border border-red-300"
                              : "bg-yellow-100 text-yellow-700 border border-yellow-300"
                          }`}
                        >
                          {buggy.daysUntil} days
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button className="px-3 py-1.5 bg-[#0f3460] text-white text-xs font-semibold rounded-lg hover:bg-[#1a1a2e] transition-colors">
                          Schedule
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
