import React from "react";
import { Shield, Users, MapPin, TrendingUp } from "lucide-react";

export const SupervisorDashboard: React.FC = () => {
  return (
    <div className="w-full px-6 py-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-manrope font-bold text-slate-900 mb-2">
            Zone Supervisor Dashboard
          </h1>
          <p className="text-slate-500">
            Monitor zone operations, coordinate resources, and manage zone activities
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Shield size={20} className="text-blue-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Assigned Zone
              </h2>
            </div>
            <p className="text-slate-500 text-sm">No zone assigned</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Users size={20} className="text-green-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Active Drivers
              </h2>
            </div>
            <p className="text-2xl font-bold text-slate-900">0</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <MapPin size={20} className="text-yellow-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Pending Requests
              </h2>
            </div>
            <p className="text-2xl font-bold text-slate-900">0</p>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp size={20} className="text-purple-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                Zone Performance
              </h2>
            </div>
            <p className="text-slate-500 text-sm">View metrics</p>
          </div>
        </div>
      </div>
    </div>
  );
};







