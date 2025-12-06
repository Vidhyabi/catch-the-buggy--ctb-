import React, { useState } from "react";
import { MessageCircle, Send, User, Phone } from "lucide-react";

interface Message {
  id: string;
  sender: "driver" | "supervisor" | "system";
  message: string;
  timestamp: string;
  senderName: string;
}

const MOCK_MESSAGES: Message[] = [
  {
    id: "1",
    sender: "supervisor",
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
];

export const DriverChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [newMessage, setNewMessage] = useState("");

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

    setMessages([...messages, message]);
    setNewMessage("");
  };

  return (
    <div className="w-full px-6 py-6 relative pr-[400px]">
      <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
        <div className="mb-6">
          <h1 className="text-2xl font-manrope font-bold text-slate-900 mb-2">
            Chat
          </h1>
          <p className="text-sm text-slate-600">
            Communicate with supervisors and support team
          </p>
        </div>

        <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0f3460] to-[#1a1a2e] flex items-center justify-center">
                <User size={20} className="text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Support Team
                </h3>
                <p className="text-xs text-slate-500">Online</p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.sender === "driver" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.sender !== "driver" && (
                  <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                    <User size={16} className="text-slate-600" />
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
                  {msg.sender !== "driver" && (
                    <p className="text-xs font-semibold mb-1 opacity-80">
                      {msg.senderName}
                    </p>
                  )}
                  <p className="text-sm">{msg.message}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.sender === "driver"
                        ? "text-white/70"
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
          </div>

          {/* Input */}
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
      </div>
    </div>
  );
};
