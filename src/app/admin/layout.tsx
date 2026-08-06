"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  BarChart, 
  Users, 
  Building2, 
  Settings,
  ShieldAlert,
  LogOut
} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { name: "Overview", icon: BarChart, href: `/admin` },
    { name: "Users", icon: Users, href: `/admin/users` },
    { name: "Agencies", icon: Building2, href: `/admin/agencies` },
    { name: "Moderation", icon: ShieldAlert, href: `/admin/moderation` },
    { name: "Settings", icon: Settings, href: `/admin/settings` },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-accent/20">
      <aside className="w-64 border-r border-border bg-dark/80 backdrop-blur-xl flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <Link href="/" className="font-bold tracking-tighter text-lg flex items-center gap-2">
            OnlyVAs <span className="px-2 py-0.5 text-[10px] uppercase tracking-widest bg-accent/20 text-accent rounded border border-accent/30 font-bold">Admin</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <div className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-accent/10 text-accent' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'}`}>
                  <item.icon className={`w-4 h-4 ${isActive ? 'text-accent' : 'text-muted-foreground'}`} />
                  {item.name}
                </div>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-white/5 hover:text-danger transition-colors">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8 relative z-0 bg-mesh">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
