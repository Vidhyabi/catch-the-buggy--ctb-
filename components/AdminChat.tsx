import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Send,
  User,
  Search,
  Paperclip,
  Image as ImageIcon,
  Users,
  Circle,
  MapPin,
} from "lucide-react";
import { ZoneId } from "../types";
import {
  ZONE_SUPERVISORS,
  ALL_DRIVERS,
  ALL_MAINTENANCE_STAFF,
  OPERATIONS_MANAGER,
} from "../data/users";
import { getZoneDisplayName } from "../utils/zoneConstants";

interface Message {
  id: string;
  sender: "admin" | "contact" | "system";
  message: string;
  timestamp: string;
  senderName: string;
  tags?: string[];
  isEmergency?: boolean;
}

interface Contact {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: string;
  status?: "Active" | "On Break" | "Offline" | "Busy";
  zone?: ZoneId;
  unreadCount?: number;
  contactType:
    | "operations"
    | "supervisor"
    | "assistant_supervisor"
    | "driver"
    | "maintenance"
    | "admin";
  roleBadge?: string;
}

// Mock Contacts Data - Admin can see everyone
const getContacts = (): Contact[] => {
  const contacts: Contact[] = [];

  // Section 1: Operations Manager
  contacts.push({
    id: "ops-manager",
    name: OPERATIONS_MANAGER.name,
    role: "Operations Manager",
    isOnline: true,
    status: "Active",
    unreadCount: 0,
    contactType: "operations",
    avatar: OPERATIONS_MANAGER.avatar,
  });

  // Section 2: Zone Supervisors (A-F)
  const zoneSupervisors = ZONE_SUPERVISORS.map((s) => ({
    id: `supervisor-${s.zone.toLowerCase()}`,
    name: s.name,
    zone: s.zone,
  }));

  zoneSupervisors.forEach((supervisor) => {
    contacts.push({
      id: supervisor.id,
      name: supervisor.name,
      role: "Zone Supervisor",
      avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 50)}`,
      isOnline: Math.random() > 0.3,
      status: Math.random() > 0.3 ? "Active" : "On Break",
      zone: supervisor.zone,
      unreadCount: Math.random() > 0.7 ? Math.floor(Math.random() * 5) : 0,
      contactType: "supervisor",
      roleBadge: `Zone ${supervisor.zone}`,
    });
  });

  // Section 3: Assistant Supervisors (6 total - one per zone)
  const assistantSupervisors = [
    { name: "Rajesh P.", zone: ZoneId.A },
    { name: "Sophia M.", zone: ZoneId.B },
    { name: "Kiran V.", zone: ZoneId.C },
    { name: "David L.", zone: ZoneId.D },
    { name: "Anita R.", zone: ZoneId.E },
    { name: "Michael T.", zone: ZoneId.F },
  ];

  assistantSupervisors.forEach((supervisor) => {
    contacts.push({
      id: `assistant-supervisor-${supervisor.zone.toLowerCase()}`,
      name: supervisor.name,
      role: "Assistant Supervisor",
      avatar: `https://i.pravatar.cc/150?img=${
        Math.floor(Math.random() * 50) + 60
      }`,
      isOnline: Math.random() > 0.3,
      status: Math.random() > 0.3 ? "Active" : "On Break",
      zone: supervisor.zone,
      unreadCount: Math.random() > 0.7 ? Math.floor(Math.random() * 3) : 0,
      contactType: "assistant_supervisor",
      roleBadge: `Zone ${supervisor.zone}`,
    });
  });

  // Section 4: Drivers (All 51 drivers)
  ALL_DRIVERS.forEach((driver) => {
    contacts.push({
      id: `driver-${driver.id.toLowerCase()}`,
      name: driver.name,
      role: `Driver • Buggy ${driver.assignedBuggy || "Unassigned"}`,
      avatar: driver.avatar,
      isOnline: Math.random() > 0.3,
      status: Math.random() > 0.5 ? "Active" : "Busy",
      zone: driver.assignedZone,
      unreadCount: Math.random() > 0.7 ? Math.floor(Math.random() * 2) : 0,
      contactType: "driver",
      roleBadge: driver.assignedZone
        ? `Zone ${driver.assignedZone}`
        : undefined,
    });
  });

  // Section 5: Maintenance Staff (All 6 maintenance staff)
  ALL_MAINTENANCE_STAFF.forEach((staff) => {
    contacts.push({
      id: `maintenance-${staff.id}`,
      name: staff.name,
      role: staff.role,
      avatar: staff.avatar,
      isOnline: Math.random() > 0.3,
      status:
        staff.status === "Active"
          ? "Active"
          : staff.status === "Break"
          ? "On Break"
          : "Offline",
      unreadCount: Math.random() > 0.8 ? Math.floor(Math.random() * 2) : 0,
      contactType: "maintenance",
      roleBadge: staff.role,
    });
  });

  // Section 6: Admin
  contacts.push({
    id: "admin",
    name: "System Admin",
    role: "Admin",
    isOnline: false,
    status: "Offline",
    lastSeen: "1 hour ago",
    unreadCount: 0,
    contactType: "admin",
    avatar: "https://i.pravatar.cc/150?img=66",
  });

  return contacts;
};

// Mock Conversations
const getInitialConversations = (): Record<string, Message[]> => {
  return {
    "ops-manager": [
      {
        id: "1",
        sender: "contact",
        message: "Good morning! System status update needed.",
        timestamp: "09:15 AM",
        senderName: "Operations Manager",
      },
      {
        id: "2",
        sender: "admin",
        message:
          "Morning! All systems operational. 45 active users, 12 buggies in service.",
        timestamp: "09:16 AM",
        senderName: "You",
      },
    ],
    "supervisor-a": [
      {
        id: "1",
        sender: "contact",
        message: "Need to update zone A configuration.",
        timestamp: "10:30 AM",
        senderName: "Ramesh K.",
      },
      {
        id: "2",
        sender: "admin",
        message:
          "I'll review and update the settings. Will notify you once done.",
        timestamp: "10:31 AM",
        senderName: "You",
      },
    ],
  };
};

export const AdminChat: React.FC = () => {
  const [contacts] = useState<Contact[]>(getContacts());
  const [conversations, setConversations] = useState<Record<string, Message[]>>(
    getInitialConversations()
  );
  const [activeContactId, setActiveContactId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeContact = useMemo(
    () => contacts.find((c) => c.id === activeContactId) || null,
    [contacts, activeContactId]
  );

  const activeMessages = useMemo(
    () => (activeContactId ? conversations[activeContactId] || [] : []),
    [activeContactId, conversations]
  );

  // Group contacts by type - Supervisors and Assistant Supervisors grouped together
  const groupedContacts = useMemo(() => {
    const groups: Record<string, Contact[]> = {
      Operations: [],
      Supervisors: [], // Includes both Zone Supervisors and Assistant Supervisors
      Drivers: [],
      Maintenance: [],
      Admin: [],
    };

    contacts.forEach((contact) => {
      if (contact.contactType === "operations") {
        groups.Operations.push(contact);
      } else if (
        contact.contactType === "supervisor" ||
        contact.contactType === "assistant_supervisor"
      ) {
        groups.Supervisors.push(contact); // Group both types together
      } else if (contact.contactType === "driver") {
        groups.Drivers.push(contact);
      } else if (contact.contactType === "maintenance") {
        groups.Maintenance.push(contact);
      } else if (contact.contactType === "admin") {
        groups.Admin.push(contact);
      }
    });

    return groups;
  }, [contacts]);

  // Filter contacts by search
  const filteredGroupedContacts = useMemo(() => {
    if (!searchQuery.trim()) return groupedContacts;

    const filtered: Record<string, Contact[]> = {};
    Object.keys(groupedContacts).forEach((group) => {
      const filteredContacts = groupedContacts[group].filter(
        (contact) =>
          contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          contact.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
          contact.roleBadge?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      if (filteredContacts.length > 0) {
        filtered[group] = filteredContacts;
      }
    });
    return filtered;
  }, [groupedContacts, searchQuery]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages]);

  // Set first contact as active on mount
  useEffect(() => {
    if (!activeContactId && contacts.length > 0) {
      setActiveContactId(contacts[0].id);
    }
  }, [contacts, activeContactId]);

  const handleSendMessage = () => {
    if (!activeContactId || !newMessage.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      sender: "admin",
      message: newMessage.trim(),
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      senderName: "You",
    };

    setConversations((prev) => ({
      ...prev,
      [activeContactId]: [...(prev[activeContactId] || []), message],
    }));

    setNewMessage("");

    // Simulate typing indicator
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
    }, 1500);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "Active":
        return "bg-green-500";
      case "On Break":
        return "bg-yellow-500";
      case "Busy":
        return "bg-orange-500";
      default:
        return "bg-slate-400";
    }
  };

  const getRoleBadgeColor = (contactType: string) => {
    switch (contactType) {
      case "operations":
        return "bg-purple-100 text-purple-700";
      case "supervisor":
      case "assistant_supervisor":
        return "bg-blue-100 text-blue-700";
      case "driver":
        return "bg-green-100 text-green-700";
      case "maintenance":
        return "bg-orange-100 text-orange-700";
      case "admin":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="w-full h-[calc(100vh-4rem)] flex overflow-hidden">
      {/* LEFT SIDE (70%): Chat Window */}
      <div className="flex-[7] flex flex-col bg-white border-r border-slate-200">
        {activeContact ? (
          <>
            {/* Chat Header */}
            <div className="flex-none p-4 border-b border-slate-200 bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    {activeContact.avatar ? (
                      <img
                        src={activeContact.avatar}
                        alt={activeContact.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-slate-200"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center border-2 border-slate-200">
                        <User size={20} className="text-slate-600" />
                      </div>
                    )}
                    {activeContact.isOnline && (
                      <div
                        className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${getStatusColor(
                          activeContact.status
                        )}`}
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-manrope font-bold text-slate-900">
                        {activeContact.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-semibold ${getRoleBadgeColor(
                          activeContact.contactType
                        )}`}
                      >
                        {activeContact.role.split(" • ")[0]}
                      </span>
                      {activeContact.zone && (
                        <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 flex items-center gap-1">
                          <MapPin size={12} />
                          {getZoneDisplayName(activeContact.zone)}
                        </span>
                      )}
                      <div className="flex items-center gap-1 ml-1">
                        <Circle
                          size={8}
                          className={`${getStatusColor(
                            activeContact.status
                          )} text-transparent`}
                        />
                        <span className="text-xs text-slate-500">
                          {activeContact.isOnline
                            ? activeContact.status || "Online"
                            : activeContact.lastSeen || "Offline"}
                        </span>
                      </div>
                    </div>
                    {activeContact.role.includes(" • ") && (
                      <p className="text-xs text-slate-500">
                        {activeContact.role.split(" • ")[1]}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
              {activeMessages.map((message) => {
                const isAdmin = message.sender === "admin";
                return (
                  <div
                    key={message.id}
                    className={`flex ${
                      isAdmin ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-3 shadow-sm ${
                        isAdmin
                          ? "bg-[#0f3460] text-white rounded-br-sm"
                          : "bg-white border border-slate-200 text-slate-900 rounded-bl-sm"
                      }`}
                    >
                      {!isAdmin && (
                        <div className="text-xs font-semibold mb-1.5 text-slate-600">
                          {message.senderName}
                        </div>
                      )}
                      <div className="text-sm leading-relaxed whitespace-pre-wrap">
                        {message.message}
                      </div>
                      {message.tags && message.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {message.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className={`px-2 py-0.5 rounded text-xs font-semibold ${
                                isAdmin
                                  ? "bg-white/20 text-white"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      <div
                        className={`text-xs mt-2 ${
                          isAdmin ? "text-white/70" : "text-slate-500"
                        }`}
                      >
                        {message.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                      <div
                        className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      />
                      <div
                        className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input Bar */}
            <div className="flex-none p-4 border-t border-slate-200 bg-white">
              <div className="flex items-center gap-2">
                <button
                  className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
                  title="Attach file"
                >
                  <Paperclip size={20} />
                </button>
                <button
                  className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
                  title="Attach image"
                >
                  <ImageIcon size={20} />
                </button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b] text-slate-900 placeholder-slate-400"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className="p-2.5 bg-[#0f3460] text-white rounded-xl hover:bg-[#1a1a2e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Send message"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 bg-slate-50">
            <div className="text-center">
              <Users size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg font-semibold text-slate-500">
                Select a contact to start chatting
              </p>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT SIDE (30%): Contacts List */}
      <div className="flex-[3] flex flex-col bg-white border-l border-slate-200">
        {/* Search Bar */}
        <div className="flex-none p-4 border-b border-slate-200 bg-white sticky top-0 z-10">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b] text-sm text-slate-900 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Grouped Contact List */}
        <div className="flex-1 overflow-y-auto">
          {Object.entries(filteredGroupedContacts).map(
            ([groupName, groupContacts]) => {
              if (groupContacts.length === 0) return null;
              return (
                <div key={groupName} className="mb-4">
                  {/* Group Header */}
                  <div className="px-4 py-2 sticky top-0 bg-white z-10 border-b border-slate-100">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {groupName}
                    </div>
                  </div>
                  {/* Contact Items */}
                  <div className="px-2 py-2">
                    {groupContacts.map((contact) => {
                      const isActive = activeContactId === contact.id;
                      return (
                        <button
                          key={contact.id}
                          onClick={() => setActiveContactId(contact.id)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all mb-1 ${
                            isActive
                              ? "bg-[#0f3460] text-white shadow-sm"
                              : "hover:bg-slate-50"
                          }`}
                        >
                          <div className="relative flex-shrink-0">
                            {contact.avatar ? (
                              <img
                                src={contact.avatar}
                                alt={contact.name}
                                className="w-11 h-11 rounded-full object-cover border-2 border-white"
                              />
                            ) : (
                              <div
                                className={`w-11 h-11 rounded-full flex items-center justify-center border-2 ${
                                  isActive
                                    ? "bg-white/20 border-white/30"
                                    : "bg-slate-200 border-slate-300"
                                }`}
                              >
                                <User
                                  size={18}
                                  className={
                                    isActive ? "text-white" : "text-slate-600"
                                  }
                                />
                              </div>
                            )}
                            {contact.isOnline && (
                              <div
                                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 ${
                                  isActive ? "border-[#0f3460]" : "border-white"
                                } ${getStatusColor(contact.status)}`}
                              />
                            )}
                          </div>
                          <div className="flex-1 text-left min-w-0">
                            <div
                              className={`font-semibold text-sm truncate mb-0.5 ${
                                isActive ? "text-white" : "text-slate-900"
                              }`}
                            >
                              {contact.name}
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`px-1.5 py-0.5 rounded text-xs font-semibold ${
                                  isActive
                                    ? "bg-white/20 text-white"
                                    : getRoleBadgeColor(contact.contactType)
                                }`}
                              >
                                {contact.role.split(" • ")[0]}
                              </span>
                              {contact.roleBadge && (
                                <span
                                  className={`px-1.5 py-0.5 rounded text-xs font-semibold ${
                                    isActive
                                      ? "bg-white/20 text-white"
                                      : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {contact.roleBadge}
                                </span>
                              )}
                            </div>
                          </div>
                          {contact.unreadCount && contact.unreadCount > 0 && (
                            <div
                              className={`rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                                isActive
                                  ? "bg-white text-[#0f3460]"
                                  : "bg-red-500 text-white"
                              }`}
                            >
                              {contact.unreadCount > 9
                                ? "9+"
                                : contact.unreadCount}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }
          )}
          {Object.keys(filteredGroupedContacts).length === 0 && (
            <div className="text-center py-12 text-slate-500">
              <Search size={32} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">No contacts found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
