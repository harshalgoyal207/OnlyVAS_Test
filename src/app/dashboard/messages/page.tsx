"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { getPusherClient } from "@/lib/pusher";
import { Loader2, Send, Paperclip, Check, CheckCheck, FileText, Image as ImageIcon, XCircle } from "lucide-react";

export default function MessagesPage() {
  const { data: session } = useSession();
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [attachment, setAttachment] = useState<{url: string, type: string, name: string} | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pusherChannelRef = useRef<any>(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations');
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchMessages = async (convId: string) => {
    try {
      const res = await fetch(`/api/conversations/${convId}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
        setTimeout(scrollToBottom, 100);
        
        // Mark as read
        const unreadFromOther = data.some((m: any) => m.senderId !== session?.user?.id && !m.read);
        if (unreadFromOther) {
          await fetch(`/api/conversations/${convId}/read`, { method: "POST" });
          fetchConversations(); // refresh unread counts
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (activeConvId) {
      fetchMessages(activeConvId);
    }
  }, [activeConvId]);

  // Setup Pusher for Active Conversation
  useEffect(() => {
    if (!session?.user?.id || !activeConvId) return;

    const pusher = getPusherClient();
    if (!pusher) return;

    const channelName = `private-conversation-${activeConvId}`;
    const channel = pusher.subscribe(channelName);
    pusherChannelRef.current = channel;

    channel.bind('new-message', (newMessage: any) => {
      setMessages(prev => [...prev, newMessage]);
      setTimeout(scrollToBottom, 100);
      
      // If we received a message from the other person while looking at the chat, mark it read immediately
      if (newMessage.senderId !== session.user.id) {
        fetch(`/api/conversations/${activeConvId}/read`, { method: "POST" });
      } else {
        // We sent this message, refresh convo list to bump it to top
        fetchConversations();
      }
    });

    channel.bind('client-typing', (data: { userId: string }) => {
      if (data.userId !== session.user.id) {
        setOtherUserTyping(true);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => setOtherUserTyping(false), 3000);
      }
    });

    channel.bind('messages-read', (data: any) => {
      // The other user read our messages
      if (data.readBy !== session.user.id) {
        setMessages(prev => prev.map(m => m.senderId === session.user.id && !m.read ? { ...m, read: true, readAt: data.readAt } : m));
      }
    });

    return () => {
      channel.unbind('new-message');
      channel.unbind('client-typing');
      channel.unbind('messages-read');
      pusher.unsubscribe(channelName);
      pusherChannelRef.current = null;
    };
  }, [activeConvId, session?.user?.id]);

  // Global Pusher for Inbox Unread Counts
  useEffect(() => {
    if (!session?.user?.id) return;
    const pusher = getPusherClient();
    if (!pusher) return;

    const channelName = `private-user-${session.user.id}`;
    const channel = pusher.subscribe(channelName);

    channel.bind('new-message-alert', (data: any) => {
      // If we are NOT in the active conversation, fetch conversations to update unread counts and sort order
      if (data.conversationId !== activeConvId) {
        fetchConversations();
      }
    });

    return () => {
      channel.unbind('new-message-alert');
      pusher.unsubscribe(channelName);
    };
  }, [session?.user?.id, activeConvId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !attachment) || !activeConvId) return;

    const msgContent = inputText.trim() || (attachment ? `Sent an attachment: ${attachment.name}` : "");
    const msgAttachmentUrl = attachment?.url;
    const msgAttachmentType = attachment?.type;

    setInputText("");
    setAttachment(null);
    setOtherUserTyping(false);

    try {
      await fetch(`/api/conversations/${activeConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: msgContent,
          attachmentUrl: msgAttachmentUrl,
          attachmentType: msgAttachmentType
        })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    
    if (pusherChannelRef.current && session?.user?.id) {
      // Trigger client event (throttled implicitly by pusher, but good to be careful)
      pusherChannelRef.current.trigger('client-typing', { userId: session.user.id });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // Get presigned URL
      const presignRes = await fetch('/api/uploads/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          size: file.size
        })
      });

      if (!presignRes.ok) {
        const error = await presignRes.json();
        alert(`Failed to get upload URL: ${error.error}`);
        setUploading(false);
        return;
      }

      const { url, publicUrl } = await presignRes.json();

      // Upload to R2 directly
      const uploadRes = await fetch(url, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadRes.ok) throw new Error("Upload failed");

      setAttachment({
        url: publicUrl,
        type: file.type,
        name: file.name
      });
    } catch (err) {
      alert("Error uploading file.");
    } finally {
      setUploading(false);
    }
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const activeConvDetails = conversations.find(c => c.id === activeConvId);

  return (
    <div className="flex h-[calc(100vh-80px)] bg-slate-50 overflow-hidden">
      {/* Sidebar: Conversation List */}
      <div className={`w-full md:w-80 bg-white border-r border-black/5 flex flex-col flex-shrink-0 ${activeConvId ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 border-b border-black/5 bg-brand-navy text-white">
          <h2 className="text-xl font-bold">Messages</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-brand-navy/40 text-sm font-medium">
              No conversations yet.
            </div>
          ) : (
            conversations.map(conv => (
              <div 
                key={conv.id} 
                onClick={() => setActiveConvId(conv.id)}
                className={`p-4 border-b border-black/5 cursor-pointer hover:bg-slate-50 transition-colors flex items-start gap-4 ${activeConvId === conv.id ? 'bg-brand-cyan/5 border-l-4 border-l-brand-cyan' : 'border-l-4 border-l-transparent'}`}
              >
                {conv.otherUser.image ? (
                  <img src={conv.otherUser.image} alt="Avatar" className="w-12 h-12 rounded-full object-cover shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-brand-navy/10 flex items-center justify-center text-brand-navy font-bold shrink-0">
                    {conv.otherUser.name?.[0]}
                  </div>
                )}
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="font-bold text-sm text-brand-navy truncate pr-2">{conv.otherUser.name}</h4>
                    {conv.lastMessageAt && (
                      <span className="text-[10px] text-brand-navy/40 font-medium shrink-0">
                        {new Date(conv.lastMessageAt).toLocaleDateString() === new Date().toLocaleDateString() 
                          ? formatTime(conv.lastMessageAt) 
                          : new Date(conv.lastMessageAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  
                  {conv.job && (
                    <div className="text-[10px] font-bold text-brand-cyan mb-1 truncate">{conv.job.title}</div>
                  )}
                  
                  <div className="flex justify-between items-center">
                    <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'font-bold text-brand-navy' : 'text-brand-navy/50'}`}>
                      {conv.lastMessage?.content || "No messages yet"}
                    </p>
                    {conv.unreadCount > 0 && (
                      <span className="bg-brand-cyan text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full shrink-0 ml-2">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex flex-col ${!activeConvId ? 'hidden md:flex' : 'flex'}`}>
        {!activeConvId ? (
          <div className="flex-1 flex items-center justify-center bg-slate-50 text-brand-navy/30">
            <div className="text-center">
              <div className="w-20 h-20 bg-brand-navy/5 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="w-10 h-10" />
              </div>
              <p className="font-medium">Select a conversation to start messaging</p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="h-20 bg-white border-b border-black/5 flex items-center px-6 gap-4 shrink-0 shadow-sm z-10">
              <button 
                onClick={() => setActiveConvId(null)}
                className="md:hidden p-2 -ml-2 rounded-lg hover:bg-slate-100"
              >
                ← Back
              </button>
              
              {activeConvDetails?.otherUser.image ? (
                <img src={activeConvDetails.otherUser.image} alt="Avatar" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-brand-navy/10 flex items-center justify-center text-brand-navy font-bold">
                  {activeConvDetails?.otherUser.name?.[0]}
                </div>
              )}
              <div>
                <h3 className="font-bold text-brand-navy">{activeConvDetails?.otherUser.name}</h3>
                {activeConvDetails?.job && (
                  <p className="text-xs text-brand-navy/50">{activeConvDetails.job.title}</p>
                )}
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
              {messages.map((msg, idx) => {
                const isMe = msg.senderId === session?.user?.id;
                const showAvatar = !isMe && (idx === 0 || messages[idx - 1].senderId !== msg.senderId);
                
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} gap-3 max-w-full`}>
                    
                    {!isMe && showAvatar && (
                       activeConvDetails?.otherUser.image ? (
                        <img src={activeConvDetails.otherUser.image} alt="Avatar" className="w-8 h-8 rounded-full object-cover shrink-0 mt-auto" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-brand-navy/10 flex items-center justify-center text-brand-navy font-bold shrink-0 mt-auto text-xs">
                          {activeConvDetails?.otherUser.name?.[0]}
                        </div>
                      )
                    )}
                    
                    {!isMe && !showAvatar && <div className="w-8 shrink-0"></div>}
                    
                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[70%]`}>
                      <div className={`px-5 py-3 rounded-2xl ${isMe ? 'bg-brand-cyan text-white rounded-br-sm shadow-sm shadow-brand-cyan/20' : 'bg-white border border-black/5 text-brand-navy rounded-bl-sm shadow-sm'}`}>
                        
                        {msg.attachmentUrl && (
                          <div className="mb-2">
                            {msg.attachmentType?.startsWith('image/') ? (
                              <a href={msg.attachmentUrl} target="_blank" rel="noreferrer">
                                <img src={msg.attachmentUrl} alt="Attachment" className="max-w-[200px] rounded-xl cursor-pointer hover:opacity-90 transition-opacity border border-white/20" />
                              </a>
                            ) : (
                              <a href={msg.attachmentUrl} target="_blank" rel="noreferrer" className={`flex items-center gap-2 p-3 rounded-xl text-sm font-medium ${isMe ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-slate-100 hover:bg-slate-200 text-brand-navy'} transition-colors`}>
                                <FileText className="w-4 h-4 shrink-0" /> Open Attachment
                              </a>
                            )}
                          </div>
                        )}
                        
                        <p className="text-sm break-words whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-[10px] text-brand-navy/40 font-medium">{formatTime(msg.createdAt)}</span>
                        {isMe && (
                          <span className={msg.read ? "text-brand-cyan" : "text-brand-navy/30"}>
                            {msg.read ? <CheckCheck className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {otherUserTyping && (
                <div className="flex justify-start gap-3 max-w-full">
                  <div className="w-8 shrink-0"></div>
                  <div className="bg-white border border-black/5 px-5 py-4 rounded-2xl rounded-bl-sm shadow-sm flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-brand-navy/30 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-1.5 h-1.5 bg-brand-navy/30 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-1.5 h-1.5 bg-brand-navy/30 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-4 bg-white border-t border-black/5 shrink-0 z-10">
              
              {attachment && (
                <div className="mb-3 flex items-center justify-between bg-slate-100 p-3 rounded-xl border border-black/5">
                  <div className="flex items-center gap-3">
                    {attachment.type.startsWith('image/') ? <ImageIcon className="w-5 h-5 text-brand-cyan" /> : <FileText className="w-5 h-5 text-brand-cyan" />}
                    <span className="text-sm font-medium text-brand-navy truncate max-w-[200px]">{attachment.name}</span>
                  </div>
                  <button onClick={() => setAttachment(null)} className="text-brand-navy/50 hover:text-red-500">
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              )}
              
              <form onSubmit={handleSendMessage} className="flex items-end gap-2">
                <div className="relative flex-1 bg-slate-50 border border-black/10 rounded-2xl focus-within:border-brand-cyan focus-within:ring-2 focus-within:ring-brand-cyan/20 transition-all flex items-end min-h-[56px] pl-4 pr-1 py-1">
                  
                  <input
                    type="text"
                    value={inputText}
                    onChange={handleTyping}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-brand-navy py-3 min-w-0"
                  />
                  
                  <div className="relative">
                    <input 
                      type="file" 
                      id="file-upload" 
                      className="hidden" 
                      onChange={handleFileUpload} 
                      disabled={uploading}
                      accept="image/*,application/pdf,video/*"
                    />
                    <label 
                      htmlFor="file-upload"
                      className={`p-2 rounded-xl flex items-center justify-center transition-colors cursor-pointer mr-1 mb-1
                        ${uploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-200 text-brand-navy/50 hover:text-brand-navy'}`}
                    >
                      {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
                    </label>
                  </div>
                  
                </div>
                
                <button 
                  type="submit"
                  disabled={(!inputText.trim() && !attachment) || uploading}
                  className="bg-brand-cyan text-white p-4 rounded-2xl hover:bg-brand-cyan/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-brand-cyan/20 shrink-0 h-[56px] w-[56px] flex items-center justify-center"
                >
                  <Send className="w-5 h-5 ml-1" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
