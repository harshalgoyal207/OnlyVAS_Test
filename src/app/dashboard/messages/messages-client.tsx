"use client";

import { useState, useEffect } from "react";
import { Search, Send, MoreVertical, CheckCircle2 } from "lucide-react";
import { sendMessage } from "@/actions/messages";
import { pusherClient } from "@/lib/pusher";

export function MessagesClient({ conversations, initialMessages, currentUserId, isEmployer }: { conversations: any[], initialMessages: any, currentUserId: string, isEmployer: boolean }) {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(conversations.length > 0 ? conversations[0].id : null);
  const [messagesMap, setMessagesMap] = useState<Record<string, any[]>>(initialMessages);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const selectedConversation = conversations.find(c => c.id === selectedChatId);
  const activeMessages = selectedChatId ? (messagesMap[selectedChatId] || []) : [];

  useEffect(() => {
    if (!selectedChatId) return;

    const channel = pusherClient.subscribe(selectedChatId);
    
    channel.bind("messages:new", (message: any) => {
      // Don't duplicate if we just sent it optimistically
      setMessagesMap(prev => {
        const currentMessages = prev[selectedChatId] || [];
        const exists = currentMessages.some(m => m.id === message.id || (m.content === message.content && m.senderId === message.senderId && m.id.startsWith("temp-")));
        if (exists) {
          // Replace temp message with real one
          return {
            ...prev,
            [selectedChatId]: currentMessages.map(m => (m.content === message.content && m.id.startsWith("temp-")) ? message : m)
          };
        }
        return {
          ...prev,
          [selectedChatId]: [...currentMessages, message]
        };
      });
    });

    return () => {
      pusherClient.unsubscribe(selectedChatId);
    };
  }, [selectedChatId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChatId || isSending) return;

    setIsSending(true);
    
    // Optimistic update
    const tempMessage = {
      id: "temp-" + Date.now(),
      content: newMessage,
      senderId: currentUserId,
      createdAt: new Date(),
    };
    
    setMessagesMap(prev => ({
      ...prev,
      [selectedChatId]: [...(prev[selectedChatId] || []), tempMessage]
    }));
    
    const msg = newMessage;
    setNewMessage("");

    await sendMessage(selectedChatId, msg);
    // Ideally we would fetch the actual created message here or rely on real-time sockets
    
    setIsSending(false);
  };

  const getChatName = (chat: any) => {
    return isEmployer ? chat.worker.name : chat.employer.name;
  };

  if (conversations.length === 0) {
    return (
      <div className="h-[calc(100vh-8rem)] flex items-center justify-center rounded-2xl border border-brand-navy/10 bg-white overflow-hidden shadow-sm">
        <div className="text-center">
          <div className="text-brand-navy/40 mb-2">No messages yet</div>
          <div className="text-sm text-brand-navy/60">
            {isEmployer ? "Message applicants from the job board." : "Employers will contact you here."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex rounded-2xl border border-brand-navy/10 bg-white overflow-hidden shadow-sm">
      {/* Sidebar List */}
      <div className="w-80 border-r border-brand-navy/10 flex flex-col bg-slate-50">
        <div className="p-4 border-b border-brand-navy/10 bg-white">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-navy/40" />
            <input 
              type="text" 
              placeholder="Search messages..." 
              className="w-full bg-slate-50 border border-brand-navy/10 rounded-lg pl-9 pr-4 py-2 text-sm text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-cyan/50"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {conversations.map((chat) => {
            const lastMsg = chat.messages?.[0]?.content || "New conversation";
            return (
              <div 
                key={chat.id} 
                onClick={() => setSelectedChatId(chat.id)}
                className={`p-4 border-b border-brand-navy/5 cursor-pointer transition-colors ${selectedChatId === chat.id ? 'bg-white border-l-2 border-l-brand-cyan shadow-sm' : 'hover:bg-white border-l-2 border-l-transparent'}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="font-bold text-brand-navy text-sm truncate pr-2">{getChatName(chat)}</div>
                  <div className="text-xs text-brand-navy/40 whitespace-nowrap">
                    {new Date(chat.updatedAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <div className="text-xs text-brand-navy/60 truncate pr-4">{lastMsg}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white relative">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="h-16 border-b border-brand-navy/10 flex items-center justify-between px-6 bg-white z-10 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-navy flex items-center justify-center text-white font-bold text-sm">
                  {getChatName(selectedConversation)?.[0]?.toUpperCase() || "U"}
                </div>
                <div>
                  <div className="font-bold text-brand-navy text-sm flex items-center gap-1">
                    {getChatName(selectedConversation)} {isEmployer && <CheckCircle2 className="w-3 h-3 text-brand-cyan" />}
                  </div>
                  <div className="text-xs text-brand-navy/60">Active now</div>
                </div>
              </div>
              <button className="p-2 text-brand-navy/40 hover:text-brand-navy transition-colors rounded-lg hover:bg-slate-50">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
              {activeMessages.map((msg, i) => {
                const isMe = msg.senderId === currentUserId;
                return (
                  <div key={msg.id || i} className={`flex flex-col gap-1 ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className={`text-[10px] font-semibold tracking-wider text-brand-navy/40 ${isMe ? 'mr-2' : 'ml-2'} mb-1`}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className={`px-4 py-2.5 rounded-2xl text-sm max-w-[80%] ${
                      isMe 
                        ? 'bg-brand-navy text-white rounded-tr-none shadow-sm' 
                        : 'bg-white text-brand-navy rounded-tl-none border border-brand-navy/10 shadow-sm'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-brand-navy/10 bg-white">
              <form onSubmit={handleSend} className="flex items-center gap-2 bg-slate-50 border border-brand-navy/10 rounded-xl p-2 focus-within:border-brand-cyan/50 transition-colors">
                <input 
                  type="text" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..." 
                  className="flex-1 bg-transparent border-none outline-none text-sm text-brand-navy px-2"
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim() || isSending}
                  className="p-2.5 bg-brand-cyan text-brand-navy rounded-lg hover:bg-brand-cyan/90 transition-colors shadow-sm disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-brand-navy/40 text-sm">
            Select a conversation to start messaging
          </div>
        )}
      </div>
    </div>
  );
}
