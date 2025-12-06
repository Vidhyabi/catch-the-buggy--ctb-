import React from "react";
import { Settings, Users, Database, BarChart3 } from "lucide-react";

export const AdminDashboard: React.FC = () => {
  return (
    <div className="w-full px-6 py-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-manrope font-bold text-slate-900 mb-2">
            Admin Panel
          </h1>
          <p className="text-slate-500">
            System administration, user management, and analytics
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users size={20} className="text-blue-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                User Management
              </h2>
            </div>
            <p className="text-slate-500 text-sm">Manage users and permissions</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Database size={20} className="text-green-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                System Settings
              </h2>
            </div>
            <p className="text-slate-500 text-sm">Configure system parameters</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <BarChart3 size={20} className="text-yellow-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Analytics & Reports
              </h2>
            </div>
            <p className="text-slate-500 text-sm">View system analytics</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Settings size={20} className="text-purple-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Configuration
              </h2>
            </div>
            <p className="text-slate-500 text-sm">System configuration</p>
          </div>
        </div>
      </div>
    </div>
  );
};







