import React from "react";
import { Wrench, AlertTriangle, CheckCircle, Clock } from "lucide-react";

export const MaintenanceDashboard: React.FC = () => {
  return (
    <div className="w-full px-6 py-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-manrope font-bold text-slate-900 mb-2">
            Maintenance Dashboard
          </h1>
          <p className="text-slate-500">
            Manage buggy maintenance, repairs, and service schedules
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle size={20} className="text-red-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Pending Repairs
              </h2>
            </div>
            <p className="text-2xl font-bold text-slate-900">0</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock size={20} className="text-blue-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                In Progress
              </h2>
            </div>
            <p className="text-2xl font-bold text-slate-900">0</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle size={20} className="text-green-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Completed Today
              </h2>
            </div>
            <p className="text-2xl font-bold text-slate-900">0</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Wrench size={20} className="text-purple-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Scheduled Maintenance
              </h2>
            </div>
            <p className="text-2xl font-bold text-slate-900">0</p>
          </div>
        </div>
      </div>
    </div>
  );
};







