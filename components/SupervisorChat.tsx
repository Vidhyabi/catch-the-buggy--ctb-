import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  User,
  Circle,
  AlertTriangle,
  Wrench,
  Shield,
  Users,
  Settings,
} from "lucide-react";
import { useRole } from "../contexts/RoleContext";
import { filterDriversByZone } from "../utils/zoneFilters";
import { Driver, DriverStatus, ZoneId } from "../types";

// Mock drivers data - would come from context/API in production
const MOCK_DRIVERS: Driver[] = [
  // Zone B Drivers (Villas North)
  {
    id: "D007",
    name: "Alex Rodriguez",
    employeeId: "EMP-007",
    avatar: "https://i.pravatar.cc/150?img=7",
    status: DriverStatus.OnRide,
    assignedBuggy: "B1",
    assignedZone: ZoneId.B,
    tripsToday: 12,
    lastUpdated: "Just now",
    contactNumber: "+1-555-0107",
    yearsExperience: 4,
    currentPickupPoint: "Villa 102",
    activeRequest: "REQ-B001",
    hasAlerts: false,
    avgTripTime: "8 mins",
    historicalTrips: [],
  },
  {
    id: "D008",
    name: "Patricia Martinez",
    employeeId: "EMP-008",
    avatar: "https://i.pravatar.cc/150?img=8",
    status: DriverStatus.Available,
    assignedBuggy: "B4",
    assignedZone: ZoneId.B,
    tripsToday: 9,
    lastUpdated: "2 mins ago",
    contactNumber: "+1-555-0108",
    yearsExperience: 3,
    currentPickupPoint: "Villa Junction",
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "7 mins",
    historicalTrips: [],
  },
  {
    id: "D009",
    name: "Samuel Lee",
    employeeId: "EMP-009",
    avatar: "https://i.pravatar.cc/150?img=9",
    status: DriverStatus.OnRide,
    assignedBuggy: "B6",
    assignedZone: ZoneId.B,
    tripsToday: 14,
    lastUpdated: "1 min ago",
    contactNumber: "+1-555-0109",
    yearsExperience: 5,
    currentPickupPoint: "Villa 110",
    activeRequest: "REQ-B002",
    hasAlerts: false,
    avgTripTime: "6 mins",
    historicalTrips: [],
  },
  {
    id: "D010",
    name: "Rachel Kim",
    employeeId: "EMP-010",
    avatar: "https://i.pravatar.cc/150?img=10",
    status: DriverStatus.Break,
    assignedBuggy: null,
    assignedZone: ZoneId.B,
    tripsToday: 8,
    lastUpdated: "15 mins ago",
    contactNumber: "+1-555-0110",
    yearsExperience: 2,
    currentPickupPoint: null,
    activeRequest: null,
    hasAlerts: false,
    avgTripTime: "9 mins",
    historicalTrips: [],
  },
];

interface Message {
  id: string;
  sender: "supervisor" | "contact" | "system";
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
  contactType: "driver" | "operations" | "maintenance" | "security" | "supervisor" | "admin";
}

// Helper: Get driver status label
const getDriverStatusLabel = (status: DriverStatus): "Active" | "On Break" | "Offline" | "Busy" => {
  switch (status) {
    case DriverStatus.Available:
    case DriverStatus.Idle:
      return "Active";
    case DriverStatus.Break:
      return "On Break";
    case DriverStatus.OnRide:
      return "Busy";
    case DriverStatus.OffShift:
      return "Offline";
    default:
      return "Offline";
  }
};

// Helper: Auto-detect message tags
const detectMessageTags = (message: string): string[] => {
  const tags: string[] = [];
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("urgent") || lowerMessage.includes("asap")) {
    tags.push("Urgent");
  }
  if (lowerMessage.includes("buggy") || lowerMessage.includes("vehicle")) {
    tags.push("Buggy Issue");
  }
  if (lowerMessage.includes("guest") || lowerMessage.includes("pickup") || lowerMessage.includes("request")) {
    tags.push("Guest Request");
  }
  if (lowerMessage.includes("eta") || lowerMessage.includes("estimated") || lowerMessage.includes("arrival")) {
    tags.push("ETA Update");
  }

  return tags;
};

// Helper: Check if message contains emergency keywords
const isEmergencyMessage = (message: string): boolean => {
  const emergencyKeywords = ["emergency", "urgent", "critical", "help", "asap"];
  const lowerMessage = message.toLowerCase();
  return emergencyKeywords.some((keyword) => lowerMessage.includes(keyword));
};

// Helper: Load conversations from localStorage
const loadConversations = (contactId: string): Message[] => {
  try {
    const stored = localStorage.getItem(`supervisor_chat_${contactId}`);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

// Helper: Save conversations to localStorage
const saveConversations = (contactId: string, messages: Message[]) => {
  try {
    localStorage.setItem(`supervisor_chat_${contactId}`, JSON.stringify(messages));
  } catch (error) {
    console.error("Failed to save conversation:", error);
  }
};

// Helper: Load unread counts
const loadUnreadCounts = (): Record<string, number> => {
  try {
    const stored = localStorage.getItem("supervisor_chat_unread");
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

// Helper: Save unread counts
const saveUnreadCounts = (counts: Record<string, number>) => {
  try {
    localStorage.setItem("supervisor_chat_unread", JSON.stringify(counts));
  } catch (error) {
    console.error("Failed to save unread counts:", error);
  }
};

// Initial conversations with sample data
const getInitialConversations = (): Record<string, Message[]> => {
  const conversations: Record<string, Message[]> = {};

  // Load from localStorage or use defaults
  const defaultConversations: Record<string, Message[]> = {
    "driver-D007": [
      {
        id: "1",
        sender: "contact",
        message: "Hi, I'm heading to Villa 102 for pickup. ETA 5 minutes.",
        timestamp: "10:30 AM",
        senderName: "Alex Rodriguez",
        tags: ["ETA Update", "Guest Request"],
      },
      {
        id: "2",
        sender: "supervisor",
        message: "Thanks for the update. Please confirm when you arrive.",
        timestamp: "10:31 AM",
        senderName: "You",
      },
    ],
    "ops-manager": [
      {
        id: "1",
        sender: "contact",
        message: "Good morning! Zone B is running smoothly today.",
        timestamp: "09:15 AM",
        senderName: "Operations Manager",
      },
    ],
    "maintenance-lead": [
      {
        id: "1",
        sender: "contact",
        message: "Buggy B2 maintenance completed. Ready for service.",
        timestamp: "Yesterday",
        senderName: "Maintenance Lead",
        tags: ["Buggy Issue"],
      },
    ],
  };

  // Load existing or use defaults
  Object.keys(defaultConversations).forEach((contactId) => {
    const stored = loadConversations(contactId);
    conversations[contactId] = stored.length > 0 ? stored : defaultConversations[contactId];
  });

  return conversations;
};

export const SupervisorChat: React.FC = () => {
  const { supervisorAssignedZone } = useRole();
  const [activeContactId, setActiveContactId] = useState<string>("");
  const [conversations, setConversations] = useState<Record<string, Message[]>>(
    getInitialConversations()
  );
  const [newMessage, setNewMessage] = useState("");
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>(
    loadUnreadCounts()
  );
  const [isEmergencyMode, setIsEmergencyMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Build contacts list
  const contacts: Contact[] = React.useMemo(() => {
    const contactList: Contact[] = [];

    // Section 1: Drivers (Zone-specific)
    if (supervisorAssignedZone) {
      const zoneDrivers = filterDriversByZone(MOCK_DRIVERS, supervisorAssignedZone);
      zoneDrivers.forEach((driver) => {
        const isOnline = driver.status !== DriverStatus.OffShift;
        const isBusy = driver.status === DriverStatus.OnRide;
        contactList.push({
          id: `driver-${driver.id}`,
          name: driver.name,
          role: `Driver • Buggy ${driver.assignedBuggy || "Unassigned"}`,
          avatar: driver.avatar,
          isOnline,
          status: getDriverStatusLabel(driver.status),
          zone: driver.assignedZone,
          unreadCount: unreadCounts[`driver-${driver.id}`] || 0,
          contactType: "driver",
        });
      });
    }

    // Section 2: Operations
    contactList.push({
      id: "ops-manager",
      name: "Operations Manager",
      role: "Operations",
      isOnline: true,
      unreadCount: unreadCounts["ops-manager"] || 0,
      contactType: "operations",
    });

    // Section 3: Maintenance Team
    contactList.push({
      id: "maintenance-lead",
      name: "Maintenance Lead",
      role: "Maintenance",
      isOnline: true,
      unreadCount: unreadCounts["maintenance-lead"] || 0,
      contactType: "maintenance",
    });
    contactList.push({
      id: "workshop-team",
      name: "Workshop Team",
      role: "Maintenance",
      isOnline: false,
      lastSeen: "1 hour ago",
      unreadCount: unreadCounts["workshop-team"] || 0,
      contactType: "maintenance",
    });

    // Section 4: Security
    contactList.push({
      id: "security-desk",
      name: "Security Desk",
      role: "Security",
      isOnline: true,
      unreadCount: unreadCounts["security-desk"] || 0,
      contactType: "security",
    });

    // Section 5: Supervisors (Other zones)
    Object.values(ZoneId).forEach((zone) => {
      if (zone !== supervisorAssignedZone) {
        contactList.push({
          id: `supervisor-${zone}`,
          name: `Zone ${zone} Supervisor`,
          role: "Supervisor",
          isOnline: true,
          zone,
          unreadCount: unreadCounts[`supervisor-${zone}`] || 0,
          contactType: "supervisor",
        });
      }
    });

    // Section 6: Admin
    contactList.push({
      id: "admin",
      name: "System Admin / Control Room",
      role: "Admin",
      isOnline: true,
      unreadCount: unreadCounts["admin"] || 0,
      contactType: "admin",
    });

    return contactList;
  }, [supervisorAssignedZone, unreadCounts]);

  // Set initial active contact
  useEffect(() => {
    if (!activeContactId && contacts.length > 0) {
      setActiveContactId(contacts[0].id);
    }
  }, [contacts, activeContactId]);

  const activeContact =
    contacts.find((c) => c.id === activeContactId) || contacts[0];
  const activeMessages = conversations[activeContactId] || [];

  // Auto-scroll to bottom when messages change or contact switches
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages, activeContactId]);

  // Mark messages as read when chat is opened
  useEffect(() => {
    if (activeContactId && unreadCounts[activeContactId] > 0) {
      const newCounts = { ...unreadCounts };
      newCounts[activeContactId] = 0;
      setUnreadCounts(newCounts);
      saveUnreadCounts(newCounts);
    }
  }, [activeContactId]);

  const handleSend = () => {
    if (!newMessage.trim()) return;

    const messageText = newMessage.trim();
    const tags = detectMessageTags(messageText);
    const isEmergency = isEmergencyMessage(messageText);

    if (isEmergency) {
      setIsEmergencyMode(true);
    }

    const message: Message = {
      id: Date.now().toString(),
      sender: "supervisor",
      message: messageText,
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      senderName: "You",
      tags: tags.length > 0 ? tags : undefined,
      isEmergency,
    };

    const updatedMessages = [...(conversations[activeContactId] || []), message];
    setConversations((prev) => ({
      ...prev,
      [activeContactId]: updatedMessages,
    }));

    // Save to localStorage
    saveConversations(activeContactId, updatedMessages);

    // If emergency, add system message
    if (isEmergency) {
      setTimeout(() => {
        const systemMessage: Message = {
          id: (Date.now() + 1).toString(),
          sender: "system",
          message: "⚠ Emergency message flagged. Appropriate teams have been notified.",
          timestamp: new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          senderName: "System",
        };
        const withSystem = [...updatedMessages, systemMessage];
        setConversations((prev) => ({
          ...prev,
          [activeContactId]: withSystem,
        }));
        saveConversations(activeContactId, withSystem);
      }, 500);
    }

    setNewMessage("");
  };

  const handleContactClick = (contactId: string) => {
    setActiveContactId(contactId);
    setIsEmergencyMode(false);

    // Mark as read
    if (unreadCounts[contactId] > 0) {
      const newCounts = { ...unreadCounts };
      newCounts[contactId] = 0;
      setUnreadCounts(newCounts);
      saveUnreadCounts(newCounts);
    }
  };

  const handleQuickAction = (action: string) => {
    // Placeholder functionality
    console.log(`Quick action: ${action} for ${activeContact.name}`);
    
    const actionMessages: Record<string, string> = {
      "Request Status": "What's the status of your current request?",
      "Assign Task": "I'm assigning you a new task. Please check your dashboard.",
      "Reassign": "I need to reassign your current task. Stand by for updates.",
      "Mark Emergency": "⚠ EMERGENCY: Please respond immediately.",
      "Ask Location": "What's your current location?",
    };

    const messageText = actionMessages[action] || action;
    const isEmergency = action === "Mark Emergency";

    if (isEmergency) {
      setIsEmergencyMode(true);
    }

    const message: Message = {
      id: Date.now().toString(),
      sender: "supervisor",
      message: messageText,
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      senderName: "You",
      isEmergency,
    };

    const updatedMessages = [...(conversations[activeContactId] || []), message];
    setConversations((prev) => ({
      ...prev,
      [activeContactId]: updatedMessages,
    }));

    saveConversations(activeContactId, updatedMessages);
  };

  // Group contacts by type for display
  const groupedContacts = React.useMemo(() => {
    const groups: Record<string, Contact[]> = {
      drivers: [],
      operations: [],
      maintenance: [],
      security: [],
      supervisors: [],
      admin: [],
    };

    contacts.forEach((contact) => {
      switch (contact.contactType) {
        case "driver":
          groups.drivers.push(contact);
          break;
        case "operations":
          groups.operations.push(contact);
          break;
        case "maintenance":
          groups.maintenance.push(contact);
          break;
        case "security":
          groups.security.push(contact);
          break;
        case "supervisor":
          groups.supervisors.push(contact);
          break;
        case "admin":
          groups.admin.push(contact);
          break;
      }
    });

    return groups;
  }, [contacts]);

  const getContactIcon = (contactType: string) => {
    switch (contactType) {
      case "driver":
        return User;
      case "operations":
        return Users;
      case "maintenance":
        return Wrench;
      case "security":
        return Shield;
      case "supervisor":
        return Users;
      case "admin":
        return Settings;
      default:
        return User;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "Active":
        return "fill-green-500";
      case "Busy":
        return "fill-yellow-500";
      case "On Break":
        return "fill-orange-500";
      default:
        return "fill-slate-400";
    }
  };

  return (
    <div className="w-full h-[calc(100vh-4rem)] flex overflow-hidden">
      {/* LEFT PANEL: Chat Window (70-75% width) */}
      <div className="flex-[3] flex flex-col bg-white border-r border-slate-200">
        {activeContact && (
          <>
            {/* Chat Header */}
            <div
              className={`p-4 border-b border-slate-200 bg-slate-50 transition-all ${
                isEmergencyMode ? "border-red-500 border-b-2" : ""
              }`}
            >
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
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-manrope font-bold text-slate-900">
                      {activeContact.name}
                    </h3>
                    <div className="flex items-center gap-1">
                      <Circle
                        size={8}
                        className={`${
                          activeContact.isOnline
                            ? getStatusColor(activeContact.status)
                            : "fill-slate-400"
                        } text-transparent`}
                      />
                      <span className="text-xs text-slate-500">
                        {activeContact.isOnline
                          ? activeContact.status || "Online"
                          : activeContact.lastSeen || "Offline"}
                      </span>
                    </div>
                    {/* Role Tag */}
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-200 text-slate-700 capitalize">
                      {activeContact.contactType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{activeContact.role}</p>
                </div>
              </div>
            </div>

            {/* Quick Actions (Only for Drivers) */}
            {activeContact.contactType === "driver" && (
              <div className="px-4 py-2 border-b border-slate-200 bg-slate-50 flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => handleQuickAction("Request Status")}
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors text-slate-700"
                >
                  Request Status
                </button>
                <button
                  onClick={() => handleQuickAction("Assign Task")}
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors text-slate-700"
                >
                  Assign Task
                </button>
                <button
                  onClick={() => handleQuickAction("Reassign")}
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors text-slate-700"
                >
                  Reassign
                </button>
                <button
                  onClick={() => handleQuickAction("Mark Emergency")}
                  className="px-3 py-1.5 text-xs font-semibold bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors text-red-700"
                >
                  Mark Emergency
                </button>
                <button
                  onClick={() => handleQuickAction("Ask Location")}
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors text-slate-700"
                >
                  Ask Location
                </button>
              </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
              {activeMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${
                    msg.sender === "supervisor" ? "justify-end" : "justify-start"
                  } ${msg.sender === "system" ? "justify-center" : ""}`}
                >
                  {msg.sender !== "supervisor" && msg.sender !== "system" && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0f3460] to-[#1a1a2e] flex items-center justify-center flex-shrink-0">
                      {activeContact.avatar ? (
                        <img
                          src={activeContact.avatar}
                          alt={activeContact.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <User size={16} className="text-white" />
                      )}
                    </div>
                  )}
                  <div className="flex flex-col max-w-[70%]">
                    {/* Tags */}
                    {msg.tags && msg.tags.length > 0 && (
                      <div className="flex gap-1 mb-1 flex-wrap">
                        {msg.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700 border border-blue-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {/* Emergency Tag */}
                    {msg.isEmergency && (
                      <div className="mb-1">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-700 border border-red-200 flex items-center gap-1 w-fit">
                          <AlertTriangle size={10} />
                          Emergency
                        </span>
                      </div>
                    )}
                    {/* Message Bubble */}
                    <div
                      className={`rounded-xl p-3 ${
                        msg.sender === "supervisor"
                          ? "bg-[#0f3460] text-white"
                          : msg.sender === "system"
                          ? "bg-yellow-50 text-yellow-900 border border-yellow-200"
                          : "bg-slate-100 text-slate-900"
                      } ${msg.isEmergency ? "border-2 border-red-500" : ""}`}
                    >
                      {msg.sender !== "supervisor" && msg.sender !== "system" && (
                        <p className="text-xs font-semibold mb-1 opacity-80">
                          {msg.senderName}
                        </p>
                      )}
                      <p className="text-sm">{msg.message}</p>
                      <p
                        className={`text-xs mt-1 ${
                          msg.sender === "supervisor"
                            ? "text-white/70"
                            : msg.sender === "system"
                            ? "text-yellow-700"
                            : "text-slate-500"
                        }`}
                      >
                        {msg.timestamp}
                      </p>
                    </div>
                  </div>
                  {msg.sender === "supervisor" && (
                    <div className="w-8 h-8 rounded-full bg-[#0f3460] flex items-center justify-center flex-shrink-0">
                      <User size={16} className="text-white" />
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input Bar (Fixed at Bottom) */}
            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Type a message…"
                  className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0f3460] focus:border-transparent"
                />
                <button
                  onClick={handleSend}
                  className="p-2 bg-[#0f3460] text-white rounded-lg hover:bg-[#1a1a2e] transition-colors"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* RIGHT PANEL: Contacts Sidebar (25-30% width) */}
      <div className="flex-[1] bg-white border-l border-slate-200 overflow-y-auto">
        <div className="p-4">
          <h2 className="text-sm font-manrope font-bold text-slate-900 mb-4 uppercase tracking-wider">
            Contacts
          </h2>

          {/* Drivers Section */}
          {groupedContacts.drivers.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Drivers
              </h3>
              <div className="space-y-1">
                {groupedContacts.drivers.map((contact) => (
                  <ContactItem
                    key={contact.id}
                    contact={contact}
                    isActive={activeContactId === contact.id}
                    onClick={() => handleContactClick(contact.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Operations Section */}
          {groupedContacts.operations.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Operations
              </h3>
              <div className="space-y-1">
                {groupedContacts.operations.map((contact) => (
                  <ContactItem
                    key={contact.id}
                    contact={contact}
                    isActive={activeContactId === contact.id}
                    onClick={() => handleContactClick(contact.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Maintenance Section */}
          {groupedContacts.maintenance.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Maintenance Team
              </h3>
              <div className="space-y-1">
                {groupedContacts.maintenance.map((contact) => (
                  <ContactItem
                    key={contact.id}
                    contact={contact}
                    isActive={activeContactId === contact.id}
                    onClick={() => handleContactClick(contact.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Security Section */}
          {groupedContacts.security.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Security
              </h3>
              <div className="space-y-1">
                {groupedContacts.security.map((contact) => (
                  <ContactItem
                    key={contact.id}
                    contact={contact}
                    isActive={activeContactId === contact.id}
                    onClick={() => handleContactClick(contact.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Supervisors Section */}
          {groupedContacts.supervisors.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Supervisors
              </h3>
              <div className="space-y-1">
                {groupedContacts.supervisors.map((contact) => (
                  <ContactItem
                    key={contact.id}
                    contact={contact}
                    isActive={activeContactId === contact.id}
                    onClick={() => handleContactClick(contact.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Admin Section */}
          {groupedContacts.admin.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Admin
              </h3>
              <div className="space-y-1">
                {groupedContacts.admin.map((contact) => (
                  <ContactItem
                    key={contact.id}
                    contact={contact}
                    isActive={activeContactId === contact.id}
                    onClick={() => handleContactClick(contact.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Contact Item Component
const ContactItem: React.FC<{
  contact: Contact;
  isActive: boolean;
  onClick: () => void;
}> = ({ contact, isActive, onClick }) => {
  const getContactIcon = (contactType: string) => {
    switch (contactType) {
      case "driver":
        return User;
      case "operations":
        return Users;
      case "maintenance":
        return Wrench;
      case "security":
        return Shield;
      case "supervisor":
        return Users;
      case "admin":
        return Settings;
      default:
        return User;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "Active":
        return "fill-green-500";
      case "Busy":
        return "fill-yellow-500";
      case "On Break":
        return "fill-orange-500";
      default:
        return "fill-slate-400";
    }
  };

  const Icon = getContactIcon(contact.contactType);

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
        isActive
          ? "bg-[#0f3460] text-white"
          : "hover:bg-slate-100 text-slate-900"
      }`}
    >
      <div className="relative flex-shrink-0">
        <div
          className={`w-10 h-10 rounded-full bg-gradient-to-br from-[#0f3460] to-[#1a1a2e] flex items-center justify-center ${
            isActive ? "ring-2 ring-white" : ""
          }`}
        >
          {contact.avatar ? (
            <img
              src={contact.avatar}
              alt={contact.name}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <Icon size={20} className="text-white" />
          )}
        </div>
        <Circle
          size={10}
          className={`absolute -bottom-0.5 -right-0.5 ${
            contact.isOnline ? getStatusColor(contact.status) : "fill-slate-400"
          } text-transparent border-2 border-white rounded-full`}
        />
      </div>
      <div className="flex-1 text-left min-w-0">
        <div className="flex items-center gap-2">
          <p
            className={`text-sm font-semibold truncate ${
              isActive ? "text-white" : "text-slate-900"
            }`}
          >
            {contact.name}
          </p>
          {contact.status === "Busy" && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-yellow-100 text-yellow-700 border border-yellow-300 flex-shrink-0">
              Busy
            </span>
          )}
          {contact.unreadCount && contact.unreadCount > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                isActive
                  ? "bg-white text-[#0f3460]"
                  : "bg-[#0f3460] text-white"
              } flex-shrink-0`}
            >
              {contact.unreadCount}
            </span>
          )}
        </div>
        <p
          className={`text-xs truncate ${
            isActive ? "text-white/80" : "text-slate-500"
          }`}
        >
          {contact.role}
        </p>
      </div>
    </button>
  );
};

