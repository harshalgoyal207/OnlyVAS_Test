"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  MessageSquare,
  Settings,
  Search,
  LogOut,
  Shield,
  Award,
  Calendar,
  Users,
  Menu,
  X,
  Home,
  ChevronRight,
} from "lucide-react";
import { NotificationDropdown } from "@/components/notification-dropdown";
import { signOut } from "next-auth/react";

export default function DashboardLayoutClient({ children, user }: { children: React.ReactNode; user: any }) {
  const pathname = usePathname();
  const isEmployer = user.role === "EMPLOYER";
  const isAdmin = user.role === "ADMIN";
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { name: "Overview", icon: LayoutDashboard, href: `/dashboard`, hidden: isAdmin },
    { name: isEmployer ? "Manage Jobs" : "Find Jobs", icon: Briefcase, href: isEmployer ? `/dashboard/employer/jobs` : `/jobs`, hidden: isAdmin },
    { name: "Talent Search", icon: Search, href: `/dashboard/employer/search`, hidden: !isEmployer },
    { name: "Team", icon: Users, href: `/dashboard/employer/team`, hidden: !isEmployer },
    { name: "Trial Shifts", icon: Calendar, href: isEmployer ? `/dashboard/employer/trials` : `/dashboard/talent/trials`, hidden: isAdmin },
    { name: "Messages", icon: MessageSquare, href: `/dashboard/messages`, hidden: isAdmin },
    { name: "Assessments", icon: Award, href: `/dashboard/talent/assessments`, hidden: isEmployer || isAdmin },
    { name: "Verification", icon: Shield, href: isEmployer ? `/dashboard/employer/verification` : `/dashboard/talent/verification`, hidden: isAdmin },
    { name: "Settings", icon: Settings, href: `/dashboard/settings`, hidden: isAdmin },
    { name: "Overview", icon: LayoutDashboard, href: `/dashboard/admin`, hidden: !isAdmin },
    { name: "Users", icon: Users, href: `/dashboard/admin/users`, hidden: !isAdmin },
    { name: "Jobs Moderation", icon: Briefcase, href: `/dashboard/admin/jobs`, hidden: !isAdmin },
    { name: "Reports & Disputes", icon: Shield, href: `/dashboard/admin/reports`, hidden: !isAdmin },
    { name: "Staff Referrals", icon: Users, href: `/dashboard/admin/referrals`, hidden: !isAdmin },
  ].filter((item) => !item.hidden);

  const breadcrumb = pathname.split("/").filter(Boolean).slice(1).join(" / ") || "Overview";

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-brand-navy/10 shrink-0">
        <Link href="/" className="font-bold tracking-tighter text-xl text-brand-navy">
          Only<span className="text-brand-cyan">VAs</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
          return (
            <Link key={item.name + item.href} href={item.href} onClick={() => setMobileOpen(false)}>
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-brand-cyan/10 text-brand-cyan"
                  : "text-brand-navy/60 hover:bg-slate-50 hover:text-brand-navy"
              }`}>
                <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-brand-cyan" : "text-brand-navy/50"}`} />
                {item.name}
                {isActive && <ChevronRight className="w-3 h-3 ml-auto text-brand-cyan/50" />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-brand-navy/10 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-cyan to-brand-navy flex items-center justify-center text-white text-sm font-bold shrink-0">
            {user.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-brand-navy truncate">{user.name}</div>
            <div className="text-xs text-brand-navy/50 truncate capitalize">{user.role?.toLowerCase()}</div>
          </div>
        </div>
        <Link
          href="/"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-brand-navy/60 hover:bg-slate-50 hover:text-brand-navy transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Website
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-brand-navy/60 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden selection:bg-brand-cyan/20">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 border-r border-brand-navy/10 bg-white flex-col shadow-sm z-20 shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-white shadow-2xl z-40 lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-4 md:px-8 border-b border-brand-navy/10 bg-white/90 backdrop-blur-sm z-10 shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 text-brand-navy/60 hover:text-brand-navy hover:bg-slate-100 rounded-xl transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-medium text-brand-navy/60 capitalize hidden sm:block">
              {breadcrumb}
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <NotificationDropdown userId={user.id} />
            {/* Mobile user avatar */}
            <div className="lg:hidden w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-cyan to-brand-navy flex items-center justify-center text-white text-xs font-bold">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto bg-slate-50">
          <div className="p-4 md:p-6 lg:p-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
