import React, { useState, useRef, useEffect } from "react";
import { Send, User, Circle } from "lucide-react";

interface Message {
  id: string;
  sender: "driver" | "contact" | "system";
  message: string;
  timestamp: string;
  senderName: string;
}

interface Contact {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: string;
}

// Mock Contacts
const CONTACTS: Contact[] = [
  { id: "supervisor", name: "Sarah Chen", role: "Supervisor", isOnline: true },
  {
    id: "ops-manager",
    name: "Mike Thompson",
    role: "Operations Manager",
    isOnline: true,
  },
  {
    id: "maintenance",
    name: "Maintenance Team",
    role: "Maintenance",
    isOnline: false,
    lastSeen: "2 hours ago",
  },
  { id: "security", name: "Security", role: "Security", isOnline: true },
  {
    id: "admin",
    name: "Admin",
    role: "Admin",
    isOnline: false,
    lastSeen: "1 day ago",
  },
];

// Mock Conversations - Separate message history per contact
const INITIAL_CONVERSATIONS: Record<string, Message[]> = {
  supervisor: [
    {
      id: "1",
      sender: "contact",
      message: "Hi John, please proceed to Villa 105 for pickup.",
      timestamp: "10:30 AM",
      senderName: "Sarah Chen",
    },
    {
      id: "2",
      sender: "driver",
      message: "On my way, ETA 5 minutes.",
      timestamp: "10:31 AM",
      senderName: "You",
    },
    {
      id: "3",
      sender: "system",
      message: "New task assigned: VIP pickup at Grand Lobby",
      timestamp: "10:35 AM",
      senderName: "System",
    },
  ],
  "ops-manager": [
    {
      id: "1",
      sender: "contact",
      message: "Good morning! How's your shift going?",
      timestamp: "09:15 AM",
      senderName: "Mike Thompson",
    },
    {
      id: "2",
      sender: "driver",
      message: "Going well, thanks! Just completed 3 trips.",
      timestamp: "09:16 AM",
      senderName: "You",
    },
  ],
  maintenance: [
    {
      id: "1",
      sender: "contact",
      message: "Buggy A12 maintenance scheduled for tomorrow.",
      timestamp: "Yesterday",
      senderName: "Maintenance Team",
    },
  ],
  security: [
    {
      id: "1",
      sender: "contact",
      message: "All clear in Zone A. No issues to report.",
      timestamp: "11:00 AM",
      senderName: "Security",
    },
  ],
  admin: [],
};

export const DriverChat: React.FC = () => {
  const [activeContactId, setActiveContactId] = useState<string>("supervisor");
  const [conversations, setConversations] = useState<Record<string, Message[]>>(
    INITIAL_CONVERSATIONS
  );
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeContact =
    CONTACTS.find((c) => c.id === activeContactId) || CONTACTS[0];
  const activeMessages = conversations[activeContactId] || [];

  // Auto-scroll to bottom when messages change or contact switches
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages, activeContactId]);

  const handleSend = () => {
    if (!newMessage.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      sender: "driver",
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
  };

  return (
    <div className="w-full h-[calc(100vh-4rem)] flex overflow-hidden">
      {/* LEFT PANEL: Chat Window (70-75% width) */}
      <div className="flex-[3] flex flex-col bg-white border-r border-slate-200">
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
                <div className="flex items-center gap-1">
                  <Circle
                    size={8}
                    className={`${
                      activeContact.isOnline
                        ? "fill-green-500"
                        : "fill-slate-400"
                    } text-transparent`}
                  />
                  <span className="text-xs text-slate-500">
                    {activeContact.isOnline
                      ? "Online"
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
          {activeMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${
                msg.sender === "driver" ? "justify-end" : "justify-start"
              } ${msg.sender === "system" ? "justify-center" : ""}`}
            >
              {msg.sender !== "driver" && msg.sender !== "system" && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0f3460] to-[#1a1a2e] flex items-center justify-center flex-shrink-0">
                  <User size={16} className="text-white" />
                </div>
              )}
              <div
                className={`max-w-[70%] rounded-xl p-3 ${
                  msg.sender === "driver"
                    ? "bg-[#0f3460] text-white"
                    : msg.sender === "system"
                    ? "bg-yellow-50 text-yellow-900 border border-yellow-200"
                    : "bg-slate-100 text-slate-900"
                }`}
              >
                {msg.sender !== "driver" && msg.sender !== "system" && (
                  <p className="text-xs font-semibold mb-1 opacity-80">
                    {msg.senderName}
                  </p>
                )}
                <p className="text-sm">{msg.message}</p>
                <p
                  className={`text-xs mt-1 ${
                    msg.sender === "driver"
                      ? "text-white/70"
                      : msg.sender === "system"
                      ? "text-yellow-700"
                      : "text-slate-500"
                  }`}
                >
                  {msg.timestamp}
                </p>
              </div>
              {msg.sender === "driver" && (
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
              placeholder="Type a message..."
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
      </div>

      {/* RIGHT PANEL: Contacts Sidebar (25-30% width) */}
      <div className="flex-[1] bg-white border-l border-slate-200 overflow-y-auto">
        <div className="p-4">
          <h2 className="text-sm font-manrope font-bold text-slate-900 mb-4 uppercase tracking-wider">
            Contacts
          </h2>
          <div className="space-y-2">
            {CONTACTS.map((contact) => (
              <button
                key={contact.id}
                onClick={() => handleContactClick(contact.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  activeContactId === contact.id
                    ? "bg-[#0f3460] text-white"
                    : "hover:bg-slate-100 text-slate-900"
                }`}
              >
                <div className="relative flex-shrink-0">
                  <div
                    className={`w-10 h-10 rounded-full bg-gradient-to-br from-[#0f3460] to-[#1a1a2e] flex items-center justify-center ${
                      activeContactId === contact.id ? "ring-2 ring-white" : ""
                    }`}
                  >
                    {contact.avatar ? (
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User size={20} className="text-white" />
                    )}
                  </div>
                  <Circle
                    size={10}
                    className={`absolute -bottom-0.5 -right-0.5 ${
                      contact.isOnline ? "fill-green-500" : "fill-slate-400"
                    } text-transparent border-2 border-white rounded-full`}
                  />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p
                    className={`text-sm font-semibold truncate ${
                      activeContactId === contact.id
                        ? "text-white"
                        : "text-slate-900"
                    }`}
                  >
                    {contact.name}
                  </p>
                  <p
                    className={`text-xs truncate ${
                      activeContactId === contact.id
                        ? "text-white/80"
                        : "text-slate-500"
                    }`}
                  >
                    {contact.role}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
