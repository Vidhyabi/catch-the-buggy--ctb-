import React, { useState, useMemo } from 'react';
import { 
  Search, Filter, MapPin, User, MoreVertical, 
  CheckSquare, Square, X, ChevronRight, 
  Car, Clock, AlertTriangle, Phone,
  CheckCircle2, XCircle, Loader2, Star
} from 'lucide-react';
import { ZoneId, RequestStatus, RequestPriority, Request } from '../types';

// --- MOCK DATA ---

const MOCK_REQUESTS: Request[] = [
  { id: 'R001', requestNumber: 'REQ-001', status: RequestStatus.Pending, priority: RequestPriority.High, pickupLocation: 'Grand Lobby', dropoffLocation: 'Villa 102', pickupZone: ZoneId.A, dropoffZone: ZoneId.B, guestName: 'John Smith', guestRoom: 'Villa 102', assignedDriver: null, assignedBuggy: null, requestedAt: '2 mins ago', estimatedPickup: null, completedAt: null, notes: 'VIP guest' },
  { id: 'R002', requestNumber: 'REQ-002', status: RequestStatus.InProgress, priority: RequestPriority.Normal, pickupLocation: 'Arrival Porch', dropoffLocation: 'Pool Bar', pickupZone: ZoneId.A, dropoffZone: ZoneId.D, guestName: 'Sarah Johnson', guestRoom: 'Villa 205', assignedDriver: 'John Davis', assignedBuggy: 'A2', requestedAt: '5 mins ago', estimatedPickup: '3 mins', completedAt: null, notes: null },
  { id: 'R003', requestNumber: 'REQ-003', status: RequestStatus.Pending, priority: RequestPriority.Normal, pickupLocation: 'Beach Shack', dropoffLocation: 'Grand Lobby', pickupZone: ZoneId.E, dropoffZone: ZoneId.A, guestName: 'Michael Brown', guestRoom: 'Villa 301', assignedDriver: null, assignedBuggy: null, requestedAt: '8 mins ago', estimatedPickup: null, completedAt: null, notes: null },
  { id: 'R004', requestNumber: 'REQ-004', status: RequestStatus.InProgress, priority: RequestPriority.High, pickupLocation: 'Villa 105', dropoffLocation: 'Dining Hall', pickupZone: ZoneId.B, dropoffZone: ZoneId.D, guestName: 'Emily Davis', guestRoom: 'Villa 105', assignedDriver: 'Sarah Martinez', assignedBuggy: 'A1', requestedAt: '10 mins ago', estimatedPickup: '2 mins', completedAt: null, notes: 'Wheelchair accessible' },
  { id: 'R005', requestNumber: 'REQ-005', status: RequestStatus.Completed, priority: RequestPriority.Normal, pickupLocation: 'Pool Bar', dropoffLocation: 'Villa 201', pickupZone: ZoneId.D, dropoffZone: ZoneId.C, guestName: 'David Wilson', guestRoom: 'Villa 201', assignedDriver: 'Lisa Anderson', assignedBuggy: 'A5', requestedAt: '15 mins ago', estimatedPickup: '5 mins', completedAt: '2 mins ago', notes: null },
  { id: 'R006', requestNumber: 'REQ-006', status: RequestStatus.Pending, priority: RequestPriority.Low, pickupLocation: 'Concierge', dropoffLocation: 'Sunset Deck', pickupZone: ZoneId.A, dropoffZone: ZoneId.E, guestName: 'Jessica Lee', guestRoom: 'Villa 401', assignedDriver: null, assignedBuggy: null, requestedAt: '12 mins ago', estimatedPickup: null, completedAt: null, notes: null },
  { id: 'R007', requestNumber: 'REQ-007', status: RequestStatus.InProgress, priority: RequestPriority.Normal, pickupLocation: 'Banquet Hall', dropoffLocation: 'Grand Lobby', pickupZone: ZoneId.F, dropoffZone: ZoneId.A, guestName: 'Robert Taylor', guestRoom: 'Villa 502', assignedDriver: 'Alex Rodriguez', assignedBuggy: 'A6', requestedAt: '18 mins ago', estimatedPickup: '1 min', completedAt: null, notes: null },
  { id: 'R008', requestNumber: 'REQ-008', status: RequestStatus.Pending, priority: RequestPriority.High, pickupLocation: 'Villa 110', dropoffLocation: 'Beach Shack', pickupZone: ZoneId.B, dropoffZone: ZoneId.E, guestName: 'Maria Garcia', guestRoom: 'Villa 110', assignedDriver: null, assignedBuggy: null, requestedAt: '20 mins ago', estimatedPickup: null, completedAt: null, notes: 'Multiple guests' },
  { id: 'R009', requestNumber: 'REQ-009', status: RequestStatus.Completed, priority: RequestPriority.Normal, pickupLocation: 'Lagoon View', dropoffLocation: 'Pool Bar', pickupZone: ZoneId.C, dropoffZone: ZoneId.D, guestName: 'James White', guestRoom: 'Villa 203', assignedDriver: 'Emily Wilson', assignedBuggy: 'A4', requestedAt: '25 mins ago', estimatedPickup: '4 mins', completedAt: '5 mins ago', notes: null },
  { id: 'R010', requestNumber: 'REQ-010', status: RequestStatus.Cancelled, priority: RequestPriority.Low, pickupLocation: 'Dining Hall', dropoffLocation: 'Villa 305', pickupZone: ZoneId.D, dropoffZone: ZoneId.C, guestName: 'Patricia Moore', guestRoom: 'Villa 305', assignedDriver: null, assignedBuggy: null, requestedAt: '30 mins ago', estimatedPickup: null, completedAt: null, notes: 'Guest cancelled' },
  { id: 'R011', requestNumber: 'REQ-011', status: RequestStatus.Pending, priority: RequestPriority.Normal, pickupLocation: 'Events Center', dropoffLocation: 'Villa 402', pickupZone: ZoneId.F, dropoffZone: ZoneId.B, guestName: 'Thomas Lewis', guestRoom: 'Villa 402', assignedDriver: null, assignedBuggy: null, requestedAt: '1 min ago', estimatedPickup: null, completedAt: null, notes: null },
  { id: 'R012', requestNumber: 'REQ-012', status: RequestStatus.InProgress, priority: RequestPriority.High, pickupLocation: 'Grand Lobby', dropoffLocation: 'Villa 501', pickupZone: ZoneId.A, dropoffZone: ZoneId.B, guestName: 'Susan Lee', guestRoom: 'Villa 501', assignedDriver: 'Jessica Lee', assignedBuggy: 'A7', requestedAt: '3 mins ago', estimatedPickup: '1 min', completedAt: null, notes: 'VIP - Priority handling' },
  { id: 'R013', requestNumber: 'REQ-013', status: RequestStatus.Pending, priority: RequestPriority.Normal, pickupLocation: 'Villa 115', dropoffLocation: 'Sunset Deck', pickupZone: ZoneId.B, dropoffZone: ZoneId.E, guestName: 'Christopher Walker', guestRoom: 'Villa 115', assignedDriver: null, assignedBuggy: null, requestedAt: '6 mins ago', estimatedPickup: null, completedAt: null, notes: null },
  { id: 'R014', requestNumber: 'REQ-014', status: RequestStatus.Completed, priority: RequestPriority.Normal, pickupLocation: 'Beach Shack', dropoffLocation: 'Villa 206', pickupZone: ZoneId.E, dropoffZone: ZoneId.C, guestName: 'Jennifer Rodriguez', guestRoom: 'Villa 206', assignedDriver: 'Patricia Moore', assignedBuggy: 'B2', requestedAt: '35 mins ago', estimatedPickup: '6 mins', completedAt: '10 mins ago', notes: null },
  { id: 'R015', requestNumber: 'REQ-015', status: RequestStatus.Pending, priority: RequestPriority.Low, pickupLocation: 'Pool Bar', dropoffLocation: 'Concierge', pickupZone: ZoneId.D, dropoffZone: ZoneId.A, guestName: 'Daniel Allen', guestRoom: 'Villa 303', assignedDriver: null, assignedBuggy: null, requestedAt: '9 mins ago', estimatedPickup: null, completedAt: null, notes: null },
];

const FILTERS = [
  'Pending', 'In Progress', 'Completed', 'Cancelled',
  'High Priority', 'Normal Priority', 'Low Priority',
  'Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E', 'Zone F',
  'Assigned', 'Unassigned'
];

// Status priority for sorting
const STATUS_PRIORITY: Record<RequestStatus, number> = {
  [RequestStatus.Pending]: 1,
  [RequestStatus.InProgress]: 2,
  [RequestStatus.Completed]: 3,
  [RequestStatus.Cancelled]: 4,
};

// --- COMPONENTS ---

export const Requests: React.FC = () => {
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // --- FILTERS LOGIC ---
  const toggleFilter = (filter: string) => {
    setActiveFilters(prev => 
      prev.includes(filter) 
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
  };

  const filteredRequests = useMemo(() => {
    return MOCK_REQUESTS.filter(request => {
      // 1. Search Filter
      const matchesSearch = 
        request.requestNumber.toLowerCase().includes(searchQuery.toLowerCase()) || 
        request.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.pickupLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.dropoffLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (request.guestRoom && request.guestRoom.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // 2. Chip Filters
      if (activeFilters.length === 0) return true;

      const statusMatch = activeFilters.some(f => {
        if (f === 'Pending') return request.status === RequestStatus.Pending;
        if (f === 'In Progress') return request.status === RequestStatus.InProgress;
        if (f === 'Completed') return request.status === RequestStatus.Completed;
        if (f === 'Cancelled') return request.status === RequestStatus.Cancelled;
        return false;
      });

      const priorityMatch = activeFilters.some(f => {
        if (f === 'High Priority') return request.priority === RequestPriority.High;
        if (f === 'Normal Priority') return request.priority === RequestPriority.Normal;
        if (f === 'Low Priority') return request.priority === RequestPriority.Low;
        return false;
      });

      const zoneMatch = activeFilters.some(f => {
        if (f.startsWith('Zone ')) {
          const zoneLetter = f.split(' ')[1];
          return request.pickupZone === zoneLetter || request.dropoffZone === zoneLetter;
        }
        return false;
      });

      const assignmentMatch = activeFilters.some(f => {
        if (f === 'Assigned') return request.assignedDriver !== null;
        if (f === 'Unassigned') return request.assignedDriver === null;
        return false;
      });

      const hasStatusFilters = activeFilters.some(f => ['Pending', 'In Progress', 'Completed', 'Cancelled'].includes(f));
      const hasPriorityFilters = activeFilters.some(f => ['High Priority', 'Normal Priority', 'Low Priority'].includes(f));
      const hasZoneFilters = activeFilters.some(f => f.startsWith('Zone '));
      const hasAssignmentFilters = activeFilters.some(f => ['Assigned', 'Unassigned'].includes(f));

      let matches = true;
      if (hasStatusFilters) matches = matches && statusMatch;
      if (hasPriorityFilters) matches = matches && priorityMatch;
      if (hasZoneFilters) matches = matches && zoneMatch;
      if (hasAssignmentFilters) matches = matches && assignmentMatch;

      return matches;
    });
  }, [activeFilters, searchQuery]);

  // Sort requests: Status → Priority → Requested Time
  const sortedRequests = useMemo(() => {
    return [...filteredRequests].sort((a, b) => {
      // First by status priority
      const statusDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
      if (statusDiff !== 0) return statusDiff;
      // Then by priority (High > Normal > Low)
      const priorityOrder = { [RequestPriority.High]: 1, [RequestPriority.Normal]: 2, [RequestPriority.Low]: 3 };
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      // Then by request number (newer first)
      return b.requestNumber.localeCompare(a.requestNumber);
    });
  }, [filteredRequests]);

  // --- SELECTION LOGIC ---
  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const newSelection = prev.includes(id) 
        ? prev.filter(i => i !== id) 
        : [...prev, id];
      
      setIsPanelOpen(newSelection.length > 0);
      return newSelection;
    });
  };

  // --- COLORS HELPER ---
  const getStatusColor = (status: RequestStatus) => {
    switch (status) {
      case RequestStatus.Pending: return '#ffdd63'; // Yellow
      case RequestStatus.InProgress: return '#61b5ff'; // Blue
      case RequestStatus.Completed: return '#65d686'; // Green
      case RequestStatus.Cancelled: return '#94a3b8'; // Grey
      default: return '#dfe6f2';
    }
  };

  const getPriorityColor = (priority: RequestPriority) => {
    switch (priority) {
      case RequestPriority.High: return '#ff5f56'; // Red
      case RequestPriority.Normal: return '#61b5ff'; // Blue
      case RequestPriority.Low: return '#94a3b8'; // Grey
      default: return '#dfe6f2';
    }
  };

  const getStatusIcon = (status: RequestStatus) => {
    switch (status) {
      case RequestStatus.Pending: return Clock;
      case RequestStatus.InProgress: return Loader2;
      case RequestStatus.Completed: return CheckCircle2;
      case RequestStatus.Cancelled: return XCircle;
      default: return Clock;
    }
  };

  const selectedRequest = selectedIds.length === 1 
    ? MOCK_REQUESTS.find(r => r.id === selectedIds[0]) 
    : null;

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden relative">
      
      {/* MAIN CONTENT AREA */}
      <div className={`flex-1 flex flex-col gap-6 p-6 overflow-hidden transition-all duration-300 ${isPanelOpen ? 'mr-[400px]' : ''}`}>
        
        {/* 1. TOP SECTION: Title and Search */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-manrope font-bold text-[#0f3460]">Requests</h1>
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Search requests by number, guest name, or location..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#efc07b] shadow-sm transition-all"
            />
          </div>
        </div>

        {/* 2. FILTER CHIPS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
          <Filter size={16} className="text-[#efc07b] min-w-[16px]" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Filters:</span>
          {FILTERS.map(filter => (
            <button
              key={filter}
              onClick={() => toggleFilter(filter)}
              className={`
                whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all border
                ${activeFilters.includes(filter)
                  ? 'bg-[#efc07b] text-[#0f3460] border-[#efc07b]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-[#efc07b]/50 hover:text-[#0f3460]'}
              `}
            >
              {filter}
            </button>
          ))}
          {activeFilters.length > 0 && (
            <button onClick={() => setActiveFilters([])} className="ml-auto text-xs text-red-400 hover:text-red-500 font-semibold whitespace-nowrap px-2">
              Clear All
            </button>
          )}
        </div>

        {/* 3. REQUESTS LIST */}
        <div className="flex-1 overflow-y-auto pr-2 pb-10">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            {sortedRequests.map((request) => {
              const isSelected = selectedIds.includes(request.id);
              const statusColor = getStatusColor(request.status);
              const priorityColor = getPriorityColor(request.priority);
              const StatusIcon = getStatusIcon(request.status);

              return (
                <div 
                  key={request.id}
                  onClick={() => toggleSelection(request.id)}
                  className={`
                    flex items-center p-4 border-b border-slate-100 last:border-0 cursor-pointer transition-colors group
                    ${isSelected ? 'bg-slate-50' : 'hover:bg-slate-50'}
                  `}
                >
                  {/* Checkbox */}
                  <div className="w-10 flex-none">
                    {isSelected ? (
                      <CheckSquare className="text-[#efc07b]" size={20} />
                    ) : (
                      <Square className="text-slate-300 group-hover:text-slate-400" size={20} />
                    )}
                  </div>

                  {/* Request Number */}
                  <div className="w-32 flex-none">
                    <div className="font-manrope font-bold text-slate-900">{request.requestNumber}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{request.requestedAt}</div>
                  </div>

                  {/* Status Badge */}
                  <div className="w-32 flex-none">
                    <div className="flex items-center gap-1.5">
                      <StatusIcon size={14} style={{ color: statusColor }} />
                      <span className="text-xs font-medium text-slate-600">{request.status}</span>
                    </div>
                  </div>

                  {/* Priority Badge */}
                  <div className="w-28 flex-none">
                    <div className="flex items-center gap-1.5">
                      <Star size={12} style={{ color: priorityColor }} fill={request.priority === RequestPriority.High ? priorityColor : 'none'} />
                      <span className="text-xs font-medium text-slate-600">{request.priority}</span>
                    </div>
                  </div>

                  {/* Guest Info */}
                  <div className="w-48 flex-none">
                    <div className="font-medium text-slate-900">{request.guestName}</div>
                    {request.guestRoom && (
                      <div className="text-xs text-slate-500 mt-0.5">{request.guestRoom}</div>
                    )}
                  </div>

                  {/* Pickup Location */}
                  <div className="flex-1 min-w-[180px]">
                    <div className="flex items-center gap-1.5 text-slate-600 mb-1">
                      <MapPin size={12} className="text-slate-400" />
                      <span className="text-sm font-medium">{request.pickupLocation}</span>
                      <span className="text-xs text-slate-400">(Zone {request.pickupZone})</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <MapPin size={12} className="text-slate-400" />
                      <span className="text-sm font-medium">{request.dropoffLocation}</span>
                      <span className="text-xs text-slate-400">(Zone {request.dropoffZone})</span>
                    </div>
                  </div>

                  {/* Assigned Driver/Buggy */}
                  <div className="w-40 flex-none">
                    {request.assignedDriver ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-slate-600">
                          <User size={12} />
                          <span className="text-xs font-medium">{request.assignedDriver}</span>
                        </div>
                        {request.assignedBuggy && (
                          <div className="flex items-center gap-1 text-slate-600">
                            <Car size={12} />
                            <span className="text-xs font-medium">{request.assignedBuggy}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Unassigned</span>
                    )}
                  </div>

                  {/* Estimated Pickup */}
                  <div className="w-32 flex-none text-right">
                    {request.estimatedPickup ? (
                      <div className="text-xs font-semibold text-blue-600">{request.estimatedPickup}</div>
                    ) : request.status === RequestStatus.Completed ? (
                      <div className="text-xs text-slate-400">{request.completedAt}</div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </div>

                  {/* More Icon */}
                  <div className="w-10 flex-none flex justify-end">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelection(request.id);
                      }}
                      className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-700"
                    >
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          
          {sortedRequests.length === 0 && (
             <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <Search size={48} className="mb-4 opacity-50" />
                <p className="text-lg font-semibold">No requests found</p>
                <p className="text-sm">Try adjusting your filters or search query.</p>
             </div>
          )}
        </div>
      </div>

      {/* 4. RIGHT SIDE PANEL (SLIDE-IN) */}
      <div 
        className={`
          absolute top-0 right-0 h-full w-[400px] 
          bg-white shadow-2xl border-l border-slate-200 
          transform transition-transform duration-300 ease-in-out z-20
          ${isPanelOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-manrope font-bold text-[#0f3460]">
                {selectedIds.length > 1 ? 'Bulk Actions' : selectedRequest?.requestNumber || 'Request Details'}
              </h2>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                {selectedIds.length > 1 ? `${selectedIds.length} Selected` : 'Request Details'}
              </p>
            </div>
            <button 
              onClick={() => { setSelectedIds([]); setIsPanelOpen(false); }}
              className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            
            {/* A. SINGLE REQUEST SELECTED STATE */}
            {selectedIds.length === 1 && selectedRequest && (
              <div className="space-y-6">
                
                {/* Request Info */}
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-manrope font-bold text-slate-900">{selectedRequest.requestNumber}</h3>
                      <p className="text-sm text-slate-500 mt-1">Requested {selectedRequest.requestedAt}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span 
                        className="px-3 py-1 rounded-full text-xs font-bold border"
                        style={{ 
                          color: getStatusColor(selectedRequest.status), 
                          borderColor: getStatusColor(selectedRequest.status),
                          backgroundColor: `${getStatusColor(selectedRequest.status)}15`
                        }}
                      >
                        {selectedRequest.status}
                      </span>
                      <span 
                        className="px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1"
                        style={{ 
                          color: getPriorityColor(selectedRequest.priority), 
                          borderColor: getPriorityColor(selectedRequest.priority),
                          backgroundColor: `${getPriorityColor(selectedRequest.priority)}15`
                        }}
                      >
                        <Star size={10} fill={selectedRequest.priority === RequestPriority.High ? getPriorityColor(selectedRequest.priority) : 'none'} />
                        {selectedRequest.priority}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Guest Information */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">Guest Information</h3>
                  <div className="space-y-2">
                    <div className="p-3 border border-slate-100 rounded-xl">
                      <div className="text-xs text-slate-400 mb-1 flex items-center gap-1"><User size={12}/> Guest Name</div>
                      <div className="text-sm font-bold text-slate-800">{selectedRequest.guestName}</div>
                    </div>
                    {selectedRequest.guestRoom && (
                      <div className="p-3 border border-slate-100 rounded-xl">
                        <div className="text-xs text-slate-400 mb-1 flex items-center gap-1"><MapPin size={12}/> Room</div>
                        <div className="text-sm font-bold text-slate-800">{selectedRequest.guestRoom}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Route Information */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">Route</h3>
                  <div className="space-y-3">
                    <div className="p-3 border border-slate-100 rounded-xl bg-blue-50">
                      <div className="text-xs text-blue-600 mb-1 flex items-center gap-1"><MapPin size={12}/> Pickup Location</div>
                      <div className="text-sm font-bold text-blue-800">{selectedRequest.pickupLocation}</div>
                      <div className="text-xs text-blue-600 mt-1">Zone {selectedRequest.pickupZone}</div>
                    </div>
                    <div className="p-3 border border-slate-100 rounded-xl bg-green-50">
                      <div className="text-xs text-green-600 mb-1 flex items-center gap-1"><MapPin size={12}/> Dropoff Location</div>
                      <div className="text-sm font-bold text-green-800">{selectedRequest.dropoffLocation}</div>
                      <div className="text-xs text-green-600 mt-1">Zone {selectedRequest.dropoffZone}</div>
                    </div>
                  </div>
                </div>

                {/* Assignment */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">Assignment</h3>
                  <div className="space-y-2">
                    {selectedRequest.assignedDriver ? (
                      <div className="p-3 border border-slate-100 rounded-xl">
                        <div className="text-xs text-slate-400 mb-1 flex items-center gap-1"><User size={12}/> Assigned Driver</div>
                        <div className="text-sm font-bold text-slate-800">{selectedRequest.assignedDriver}</div>
                      </div>
                    ) : (
                      <div className="p-3 border border-slate-100 rounded-xl bg-yellow-50">
                        <div className="text-xs text-yellow-600 mb-1">No Driver Assigned</div>
                        <div className="text-sm text-yellow-700">Assign a driver to this request</div>
                      </div>
                    )}
                    {selectedRequest.assignedBuggy ? (
                      <div className="p-3 border border-slate-100 rounded-xl">
                        <div className="text-xs text-slate-400 mb-1 flex items-center gap-1"><Car size={12}/> Assigned Buggy</div>
                        <div className="text-sm font-bold text-slate-800">{selectedRequest.assignedBuggy}</div>
                      </div>
                    ) : selectedRequest.assignedDriver && (
                      <div className="p-3 border border-slate-100 rounded-xl bg-yellow-50">
                        <div className="text-xs text-yellow-600 mb-1">No Buggy Assigned</div>
                        <div className="text-sm text-yellow-700">Assign a buggy to this request</div>
                      </div>
                    )}
                    {selectedRequest.estimatedPickup && (
                      <div className="p-3 border border-blue-100 rounded-xl bg-blue-50">
                        <div className="text-xs text-blue-600 mb-1 flex items-center gap-1"><Clock size={12}/> Estimated Pickup</div>
                        <div className="text-sm font-bold text-blue-800">{selectedRequest.estimatedPickup}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Notes */}
                {selectedRequest.notes && (
                  <div>
                    <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">Notes</h3>
                    <div className="p-3 border border-slate-100 rounded-xl bg-slate-50">
                      <p className="text-sm text-slate-700">{selectedRequest.notes}</p>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div>
                  <h3 className="text-sm font-bold text-[#0f3460] uppercase tracking-wider mb-3">Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedRequest.status === RequestStatus.Pending && (
                      <>
                        <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                          <User size={20} className="text-[#0f3460] group-hover:text-[#efc07b]" />
                          <span className="text-xs font-bold">Assign Driver</span>
                        </button>
                        <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                          <Car size={20} className="text-[#0f3460] group-hover:text-[#efc07b]" />
                          <span className="text-xs font-bold">Assign Buggy</span>
                        </button>
                        <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                          <CheckCircle2 size={20} className="text-[#0f3460] group-hover:text-[#efc07b]" />
                          <span className="text-xs font-bold">Start Request</span>
                        </button>
                        <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                          <XCircle size={20} className="text-[#0f3460] group-hover:text-[#efc07b]" />
                          <span className="text-xs font-bold">Cancel</span>
                        </button>
                      </>
                    )}
                    {selectedRequest.status === RequestStatus.InProgress && (
                      <>
                        <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                          <CheckCircle2 size={20} className="text-[#0f3460] group-hover:text-[#efc07b]" />
                          <span className="text-xs font-bold">Complete</span>
                        </button>
                        <button className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-[#0f3460] hover:bg-[#0f3460] hover:text-white transition-all group gap-2">
                          <XCircle size={20} className="text-[#0f3460] group-hover:text-[#efc07b]" />
                          <span className="text-xs font-bold">Cancel</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* B. BULK ACTIONS STATE */}
            {selectedIds.length > 1 && (
              <div className="space-y-6">
                 <div className="p-4 bg-blue-50 text-blue-900 rounded-xl text-sm font-medium flex items-center gap-3">
                    <CheckCircle2 size={18} />
                    You have selected {selectedIds.length} requests.
                 </div>

                 <div className="space-y-2">
                    <button className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-[#0f3460] hover:shadow-md transition-all group">
                       <span className="flex items-center gap-3 font-semibold text-slate-700 group-hover:text-[#0f3460]">
                          <User size={18} /> Assign Driver...
                       </span>
                       <ChevronRight size={16} className="text-slate-300" />
                    </button>
                    <button className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-[#0f3460] hover:shadow-md transition-all group">
                       <span className="flex items-center gap-3 font-semibold text-slate-700 group-hover:text-[#0f3460]">
                          <Car size={18} /> Assign Buggy...
                       </span>
                       <ChevronRight size={16} className="text-slate-300" />
                    </button>
                    <button className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-[#0f3460] hover:shadow-md transition-all group">
                       <span className="flex items-center gap-3 font-semibold text-slate-700 group-hover:text-[#0f3460]">
                          <CheckCircle2 size={18} /> Mark as Completed
                       </span>
                       <ChevronRight size={16} className="text-slate-300" />
                    </button>
                    <button className="w-full flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-[#0f3460] hover:shadow-md transition-all group">
                       <span className="flex items-center gap-3 font-semibold text-slate-700 group-hover:text-[#0f3460]">
                          <XCircle size={18} /> Cancel Requests
                       </span>
                       <ChevronRight size={16} className="text-slate-300" />
                    </button>
                 </div>
              </div>
            )}

          </div>

        </div>
      </div>

    </div>
  );
};

