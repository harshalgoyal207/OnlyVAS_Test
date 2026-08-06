"use client";

import { useState, useEffect } from "react";
import { Bell, Check, Loader2 } from "lucide-react";
import { getNotifications, markNotificationsAsRead } from "@/actions/notifications";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { getPusherClient } from "@/lib/pusher";

export function NotificationDropdown({ userId }: { userId?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const pathname = usePathname();

  const fetchNotifications = async () => {
    const data = await getNotifications();
    setNotifications(data);
  };

  useEffect(() => {
    fetchNotifications();
  }, [pathname]);

  useEffect(() => {
    if (!userId) return;
    const client = getPusherClient();
    if (!client) return;
    
    const channel = client.subscribe(userId);
    
    channel.bind("notifications:new", (notification: any) => {
      setNotifications(prev => [notification, ...prev]);
    });

    return () => {
      client.unsubscribe(userId);
    };
  }, [userId]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleOpen = async () => {
    setIsOpen(!isOpen);
    if (!isOpen && unreadCount > 0) {
      await markNotificationsAsRead();
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={handleOpen}
        className="relative p-2 text-brand-navy/60 hover:text-brand-navy hover:bg-slate-100 rounded-full transition-colors"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-brand-cyan ring-2 ring-white" />
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-brand-navy/10 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between px-4 py-3 border-b border-brand-navy/5 bg-slate-50/50">
              <h3 className="font-bold text-brand-navy text-sm">Notifications</h3>
              {unreadCount > 0 && (
                <span className="bg-brand-cyan/20 text-brand-cyan text-xs font-bold px-2 py-0.5 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            
            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-brand-navy/40 text-sm font-medium">
                  You have no notifications.
                </div>
              ) : (
                <div className="divide-y divide-brand-navy/5">
                  {notifications.map((n) => (
                    <Link 
                      key={n.id} 
                      href={n.link || "#"}
                      onClick={() => setIsOpen(false)}
                      className={`block p-4 hover:bg-slate-50 transition-colors ${!n.isRead ? 'bg-brand-cyan/5' : ''}`}
                    >
                      <h4 className={`text-sm font-bold text-brand-navy mb-1 ${!n.isRead ? 'text-brand-cyan' : ''}`}>
                        {n.title}
                      </h4>
                      <p className="text-xs text-brand-navy/70 mb-2 leading-relaxed">{n.message}</p>
                      <span className="text-[10px] font-bold text-brand-navy/40 uppercase tracking-wider">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
