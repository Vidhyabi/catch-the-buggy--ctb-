import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  User,
  Circle,
  Search,
  Paperclip,
  Image as ImageIcon,
  Wrench,
  Users,
  Settings,
  Shield,
  MapPin,
} from "lucide-react";
import { ZoneId, StaffRole, StaffStatus } from "../types";

interface Message {
  id: string;
  sender: "maintenance" | "contact" | "system";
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

// Mock Contacts Data
const getContacts = (): Contact[] => {
  const contacts: Contact[] = [];

  // Section 1: Operations Manager
  contacts.push({
    id: "ops-manager",
    name: "Operations Manager",
    role: "Operations",
    isOnline: true,
    status: "Active",
    unreadCount: 0,
    contactType: "operations",
  });

  // Section 2: Zone Supervisors (A-F)
  const zoneSupervisors = [
    { id: "supervisor-a", name: "Richard Martinez", zone: ZoneId.A },
    { id: "supervisor-b", name: "Joseph Clark", zone: ZoneId.B },
    { id: "supervisor-c", name: "Thomas Lewis", zone: ZoneId.C },
    { id: "supervisor-d", name: "David Walker", zone: ZoneId.D },
    { id: "supervisor-e", name: "Robert Hall", zone: ZoneId.E },
    { id: "supervisor-f", name: "James Young", zone: ZoneId.F },
  ];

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

  // Section 3: Assistant Supervisors
  const assistantSupervisors = [
    { id: "assistant-a", name: "Elizabeth Robinson", zone: ZoneId.A },
    { id: "assistant-b", name: "Jennifer Rodriguez", zone: ZoneId.B },
    { id: "assistant-c", name: "Linda White", zone: ZoneId.C },
  ];

  assistantSupervisors.forEach((assistant) => {
    contacts.push({
      id: assistant.id,
      name: assistant.name,
      role: "Assistant Supervisor",
      avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 50)}`,
      isOnline: Math.random() > 0.4,
      status: Math.random() > 0.4 ? "Active" : "On Break",
      zone: assistant.zone,
      unreadCount: Math.random() > 0.8 ? Math.floor(Math.random() * 3) : 0,
      contactType: "assistant_supervisor",
      roleBadge: `Zone ${assistant.zone}`,
    });
  });

  // Section 4: Drivers (Sample from each zone)
  const drivers = [
    { id: "driver-a1", name: "Alex Rodriguez", zone: ZoneId.A, buggy: "A1" },
    { id: "driver-a2", name: "Patricia Martinez", zone: ZoneId.A, buggy: "A2" },
    { id: "driver-b1", name: "Samuel Lee", zone: ZoneId.B, buggy: "B1" },
    { id: "driver-c1", name: "Rachel Kim", zone: ZoneId.C, buggy: "C1" },
  ];

  drivers.forEach((driver) => {
    contacts.push({
      id: driver.id,
      name: driver.name,
      role: `Driver • Buggy ${driver.buggy}`,
      avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 50)}`,
      isOnline: Math.random() > 0.3,
      status: Math.random() > 0.5 ? "Active" : "Busy",
      zone: driver.zone,
      unreadCount: Math.random() > 0.7 ? Math.floor(Math.random() * 2) : 0,
      contactType: "driver",
      roleBadge: `Zone ${driver.zone}`,
    });
  });

  // Section 5: Maintenance Team
  contacts.push({
    id: "maintenance-team",
    name: "Maintenance Team",
    role: "Maintenance",
    isOnline: true,
    status: "Active",
    unreadCount: 0,
    contactType: "maintenance",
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
        message: "Good morning! Any critical maintenance issues today?",
        timestamp: "09:15 AM",
        senderName: "Operations Manager",
      },
      {
        id: "2",
        sender: "maintenance",
        message: "Morning! We have 3 buggies in maintenance - A3 (battery), B2 (brake), and C5 (tyre). All progressing well.",
        timestamp: "09:16 AM",
        senderName: "You",
      },
    ],
    "supervisor-a": [
      {
        id: "1",
        sender: "contact",
        message: "Buggy A3 needs immediate attention - battery issue reported.",
        timestamp: "10:30 AM",
        senderName: "Richard Martinez",
        tags: ["Urgent", "Buggy Issue"],
      },
      {
        id: "2",
        sender: "maintenance",
        message: "Received. Assigning technician now. ETA 15 minutes.",
        timestamp: "10:31 AM",
        senderName: "You",
      },
    ],
    "maintenance-team": [
      {
        id: "1",
        sender: "contact",
        message: "Team meeting at 2 PM in the workshop.",
        timestamp: "11:00 AM",
        senderName: "Maintenance Team",
      },
    ],
  };
};

export const MaintenanceChat: React.FC = () => {
  const [activeContactId, setActiveContactId] = useState<string>("");
  const [conversations, setConversations] = useState<Record<string, Message[]>>(
    getInitialConversations()
  );
  const [newMessage, setNewMessage] = useState("");
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const contacts = getContacts();
  const activeContact = contacts.find((c) => c.id === activeContactId);
  const activeMessages = conversations[activeContactId] || [];

  // Filter contacts by search
  const filteredContacts = contacts.filter((contact) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      contact.name.toLowerCase().includes(query) ||
      contact.role.toLowerCase().includes(query) ||
      contact.roleBadge?.toLowerCase().includes(query)
    );
  });

  // Group contacts
  const groupedContacts = React.useMemo(() => {
    const groups: Record<string, Contact[]> = {
      Operations: [],
      "Zone Supervisors": [],
      "Assistant Supervisors": [],
      Drivers: [],
      Maintenance: [],
      Admin: [],
    };

    filteredContacts.forEach((contact) => {
      switch (contact.contactType) {
        case "operations":
          groups.Operations.push(contact);
          break;
        case "supervisor":
          groups["Zone Supervisors"].push(contact);
          break;
        case "assistant_supervisor":
          groups["Assistant Supervisors"].push(contact);
          break;
        case "driver":
          groups.Drivers.push(contact);
          break;
        case "maintenance":
          groups.Maintenance.push(contact);
          break;
        case "admin":
          groups.Admin.push(contact);
          break;
      }
    });

    return groups;
  }, [filteredContacts]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages, activeContactId]);

  // Set first contact as active on mount
  useEffect(() => {
    if (!activeContactId && contacts.length > 0) {
      setActiveContactId(contacts[0].id);
    }
  }, [contacts, activeContactId]);

  const handleSend = () => {
    if (!newMessage.trim() || !activeContactId) return;

    const message: Message = {
      id: Date.now().toString(),
      sender: "maintenance",
      message: newMessage,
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

  const handleContactClick = (contactId: string) => {
    setActiveContactId(contactId);
    // Clear unread count when opening chat
    setUnreadCounts((prev) => ({ ...prev, [contactId]: 0 }));
  };

  const getStatusColor = (status?: string): string => {
    switch (status) {
      case "Active":
        return "fill-green-500";
      case "Busy":
        return "fill-blue-500";
      case "On Break":
        return "fill-yellow-500";
      case "Offline":
        return "fill-slate-400";
      default:
        return "fill-slate-400";
    }
  };

  const getContactIcon = (contactType: string) => {
    switch (contactType) {
      case "operations":
        return Settings;
      case "supervisor":
      case "assistant_supervisor":
        return User;
      case "driver":
        return User;
      case "maintenance":
        return Wrench;
      case "admin":
        return Shield;
      default:
        return User;
    }
  };

  return (
    <div className="w-full h-[calc(100vh-4rem)] flex overflow-hidden">
      {/* LEFT PANEL: Chat Window (70-75% width) */}
      <div className="flex-[3] flex flex-col bg-white border-r border-slate-200">
        {activeContact ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0f3460] to-[#1a1a2e] flex items-center justify-center flex-shrink-0">
                  {activeContact.avatar ? (
                    <img
                      src={activeContact.avatar}
                      alt={activeContact.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User size={20} className="text-white" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-manrope font-bold text-slate-900">
                      {activeContact.name}
                    </h3>
                    {activeContact.zone && (
                      <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-600">
                        Zone {activeContact.zone}
                      </span>
                    )}
                    <div className="flex items-center gap-1">
                      <Circle
                        size={8}
                        className={`${getStatusColor(activeContact.status)} text-transparent`}
                      />
                      <span className="text-xs text-slate-500">
                        {activeContact.isOnline
                          ? activeContact.status || "Online"
                          : activeContact.lastSeen || "Offline"}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">{activeContact.role}</p>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
              {activeMessages.map((msg) => {
                const isMaintenance = msg.sender === "maintenance";
                const isSystem = msg.sender === "system";

                if (isSystem) {
                  return (
                    <div
                      key={msg.id}
                      className="flex justify-center items-center my-2"
                    >
                      <div className="px-3 py-1.5 bg-slate-100 rounded-full text-xs text-slate-600 font-medium">
                        {msg.message}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMaintenance ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                        isMaintenance
                          ? "bg-[#0f3460] text-white rounded-br-sm"
                          : "bg-slate-100 text-slate-900 rounded-bl-sm"
                      }`}
                    >
                      {!isMaintenance && (
                        <p className="text-xs font-semibold mb-1 text-slate-600">
                          {msg.senderName}
                        </p>
                      )}
                      <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                      {msg.tags && msg.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {msg.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded text-xs font-semibold bg-white/20 text-white"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      <p
                        className={`text-xs mt-1 ${
                          isMaintenance ? "text-white/70" : "text-slate-500"
                        }`}
                      >
                        {msg.timestamp}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                  <Paperclip size={20} className="text-slate-600" />
                </button>
                <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                  <ImageIcon size={20} className="text-slate-600" />
                </button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b] text-slate-900"
                />
                <button
                  onClick={handleSend}
                  disabled={!newMessage.trim()}
                  className="p-2 bg-[#0f3460] text-white rounded-lg hover:bg-[#1a1a2e] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-slate-50">
            <div className="text-center">
              <User size={48} className="text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 font-manrope">
                Select a contact to start chatting
              </p>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT PANEL: Contacts List (25-30% width) */}
      <div className="flex-[1] flex flex-col bg-slate-50 border-l border-slate-200">
        {/* Search Bar */}
        <div className="p-4 border-b border-slate-200 bg-white">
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
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#efc07b] text-sm text-slate-900"
            />
          </div>
        </div>

        {/* Contacts List */}
        <div className="flex-1 overflow-y-auto">
          {Object.entries(groupedContacts).map(([groupName, groupContacts]) => {
            if (groupContacts.length === 0) return null;

            return (
              <div key={groupName} className="mb-4">
                {/* Group Header */}
                <div className="px-4 py-2 bg-slate-100 border-b border-slate-200">
                  <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    {groupName}
                  </h3>
                </div>

                {/* Contacts in Group */}
                {groupContacts.map((contact) => {
                  const isActive = activeContactId === contact.id;
                  const ContactIcon = getContactIcon(contact.contactType);

                  return (
                    <div
                      key={contact.id}
                      onClick={() => handleContactClick(contact.id)}
                      className={`
                        px-4 py-3 cursor-pointer transition-colors border-b border-slate-100
                        ${isActive ? "bg-[#efc07b] bg-opacity-10" : "hover:bg-white"}
                      `}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative flex-shrink-0">
                          {contact.avatar ? (
                            <img
                              src={contact.avatar}
                              alt={contact.name}
                              className="w-10 h-10 rounded-full object-cover border-2 border-slate-200"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0f3460] to-[#1a1a2e] flex items-center justify-center">
                              <ContactIcon size={18} className="text-white" />
                            </div>
                          )}
                          <Circle
                            size={10}
                            className={`absolute -bottom-0.5 -right-0.5 ${getStatusColor(
                              contact.status
                            )} text-transparent border-2 border-white rounded-full`}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {contact.name}
                            </p>
                            {contact.unreadCount && contact.unreadCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold min-w-[18px] text-center">
                                {contact.unreadCount}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <p className="text-xs text-slate-500 truncate">
                              {contact.role}
                            </p>
                            {contact.roleBadge && (
                              <span className="px-1.5 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-600 whitespace-nowrap">
                                {contact.roleBadge}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

