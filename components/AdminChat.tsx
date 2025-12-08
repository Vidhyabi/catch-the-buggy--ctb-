import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Send,
  User,
  Search,
  Paperclip,
  Image as ImageIcon,
  Users,
} from "lucide-react";
import { ZoneId } from "../types";
import {
  ZONE_SUPERVISORS,
  ALL_DRIVERS,
  ALL_MAINTENANCE_STAFF,
  OPERATIONS_MANAGER,
} from "../data/users";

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

  // Section 3: Assistant Supervisors (removed - not in provided data)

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
        senderName: "Richard Martinez",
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
          contact.role.toLowerCase().includes(searchQuery.toLowerCase())
      );
      if (filteredContacts.length > 0) {
        filtered[group] = filteredContacts;
      }
    });
    return filtered;
  }, [groupedContacts, searchQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages]);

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

  return (
    <div className="w-full h-[calc(100vh-4rem)] flex overflow-hidden">
      {/* LEFT PANEL: Contacts Sidebar */}
      <div className="flex-[1] bg-white border-r border-slate-200 overflow-y-auto">
        {/* Search Bar */}
        <div className="p-4 border-b border-slate-200 sticky top-0 bg-white z-10">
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
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b] text-sm"
            />
          </div>
        </div>

        {/* Grouped Contact List */}
        <div className="p-2">
          {Object.entries(filteredGroupedContacts).map(
            ([groupName, groupContacts]) => (
              <div key={groupName} className="mb-4">
                <div className="px-3 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {groupName}
                </div>
                {groupContacts.map((contact) => (
                  <button
                    key={contact.id}
                    onClick={() => setActiveContactId(contact.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1 ${
                      activeContactId === contact.id
                        ? "bg-[#0f3460] text-white"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="relative">
                      {contact.avatar ? (
                        <img
                          src={contact.avatar}
                          alt={contact.name}
                          className="w-10 h-10 rounded-full"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                          <User size={18} className="text-slate-600" />
                        </div>
                      )}
                      {contact.isOnline && (
                        <div
                          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(
                            contact.status
                          )}`}
                        />
                      )}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="font-semibold text-sm truncate">
                        {contact.name}
                      </div>
                      <div
                        className={`text-xs truncate ${
                          activeContactId === contact.id
                            ? "text-white/80"
                            : "text-slate-500"
                        }`}
                      >
                        {contact.role}
                      </div>
                      {contact.roleBadge && (
                        <div className="text-xs mt-1">
                          <span
                            className={`px-1.5 py-0.5 rounded text-xs ${
                              activeContactId === contact.id
                                ? "bg-white/20 text-white"
                                : "bg-[#efc07b]/20 text-[#0f3460]"
                            }`}
                          >
                            {contact.roleBadge}
                          </span>
                        </div>
                      )}
                    </div>
                    {contact.unreadCount && contact.unreadCount > 0 && (
                      <div className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {contact.unreadCount > 9 ? "9+" : contact.unreadCount}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Chat Window */}
      <div className="flex-[3] flex flex-col bg-white border-l border-slate-200">
        {activeContact ? (
          <>
            {/* Chat Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="relative">
                  {activeContact.avatar ? (
                    <img
                      src={activeContact.avatar}
                      alt={activeContact.name}
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                      <User size={18} className="text-slate-600" />
                    </div>
                  )}
                  {activeContact.isOnline && (
                    <div
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${getStatusColor(
                        activeContact.status
                      )}`}
                    />
                  )}
                </div>
                <div>
                  <div className="font-semibold text-slate-900">
                    {activeContact.name}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span>{activeContact.role}</span>
                    {activeContact.zone && (
                      <>
                        <span>•</span>
                        <span>Zone {activeContact.zone}</span>
                      </>
                    )}
                    {activeContact.status && (
                      <>
                        <span>•</span>
                        <span>{activeContact.status}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {activeMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender === "admin" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[70%] rounded-xl p-3 ${
                      message.sender === "admin"
                        ? "bg-[#0f3460] text-white"
                        : "bg-white border border-slate-200 text-slate-900"
                    }`}
                  >
                    {message.sender !== "admin" && (
                      <div className="text-xs font-semibold mb-1 text-slate-600">
                        {message.senderName}
                      </div>
                    )}
                    <div className="text-sm">{message.message}</div>
                    <div
                      className={`text-xs mt-1 ${
                        message.sender === "admin"
                          ? "text-white/70"
                          : "text-slate-500"
                      }`}
                    >
                      {message.timestamp}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input Bar */}
            <div className="p-4 border-t border-slate-200 bg-white">
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors">
                  <Paperclip size={20} />
                </button>
                <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors">
                  <ImageIcon size={20} />
                </button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b]"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className="p-2 bg-[#0f3460] text-white rounded-lg hover:bg-[#1a1a2e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            <div className="text-center">
              <Users size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg font-semibold">
                Select a contact to start chatting
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
