"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import logoImg from "../../assests/logo.png";
import MagneticButton from "./magnetic-button";
import NotificationBell from "./NotificationBell";

export function BrandLogo({ 
  imageOnly = false,
  width = 140,
  height = 40,
  className = "h-8"
}: { 
  imageOnly?: boolean;
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Image 
        src={logoImg} 
        alt="OnlyVAs Logo" 
        width={width} 
        height={height} 
        className={`object-contain w-auto ${className}`}
        priority
      />
      {!imageOnly && (
        <span className="font-extrabold text-2xl tracking-tighter">
          <span className="text-brand-navy">Only</span>
          <span className="text-brand-cyan">VAS</span>
        </span>
      )}
    </div>
  );
}

export default function Navbar({ session }: { session?: any }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Don't show the global navbar on dashboard pages
  // if (pathname.startsWith("/dashboard")) {
  //   return null;
  // }

  const navLinks = [
    { name: "Jobs", href: "/jobs" },
    { name: "Talent", href: "/talent" },
    { name: "Agencies", href: "/agencies" },
    { name: "Pricing", href: "/pricing" },
    { name: "Apply", href: "/apply" },
  ];

  return (
    <>
      {/* Floating Oval Header */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] w-[92%] max-w-5xl">
        <motion.header
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="flex items-center justify-between px-6 h-16 w-full bg-white/70 backdrop-blur-2xl border border-white rounded-full shadow-[0_8px_32px_rgba(10,25,49,0.08)]"
        >
          <div className="flex items-center gap-10">
            <Link href="/">
              <BrandLogo />
            </Link>
          </div>

          <nav className="absolute left-1/2 -translate-x-1/2 hidden md:flex items-center gap-8 text-sm font-semibold text-brand-navy/60">
            {navLinks.map((link) => (
              <Link key={link.name} href={link.href} className="hover:text-brand-cyan transition-colors">
                {link.name}
              </Link>
            ))}
          </nav>
          
          <div className="flex items-center gap-3">
            {session?.user ? (
              <>
                <NotificationBell userId={session.user.id} />
                <div className="relative group hidden md:block">
                <MagneticButton>
                  <button className="flex items-center gap-2 px-4 py-2 text-sm font-bold bg-brand-navy/5 text-brand-navy rounded-full hover:bg-brand-navy/10 transition-colors">
                    <div className="w-7 h-7 rounded-full bg-brand-cyan text-white flex items-center justify-center text-xs">
                      {session.user.name?.[0]?.toUpperCase() || "U"}
                    </div>
                    Profile
                  </button>
                </MagneticButton>
                
                {/* Dropdown Menu */}
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-brand-navy/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right scale-95 group-hover:scale-100">
                  <div className="p-2 flex flex-col gap-1">
                    <Link href="/dashboard" className="px-4 py-2.5 text-sm font-semibold text-brand-navy hover:bg-brand-cyan/10 hover:text-brand-cyan rounded-xl transition-colors">
                      Go to Dashboard
                    </Link>
                    <Link href="/api/auth/signout" className="px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors">
                      Sign Out
                    </Link>
                  </div>
                </div>
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="hidden md:block text-sm font-semibold text-brand-navy/60 hover:text-brand-cyan transition-colors px-4">
                  Log in
                </Link>
                <Link href="/register" className="hidden md:block">
                  <MagneticButton>
                    <div className="px-6 py-2.5 text-sm font-bold bg-brand-navy text-white rounded-full hover:bg-brand-navy/90 transition-colors shadow-lg hover:shadow-xl">
                      Sign up
                    </div>
                  </MagneticButton>
                </Link>
              </>
            )}

            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden p-2 text-brand-navy"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </motion.header>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[55] bg-white/95 backdrop-blur-3xl pt-32 px-8 flex flex-col md:hidden"
          >
            <nav className="flex flex-col gap-8 text-3xl font-bold text-brand-navy">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  href={link.href} 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="hover:text-brand-cyan transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              <div className="h-px w-full bg-black/10 my-4" />
              {session?.user ? (
                <Link 
                  href="/dashboard" 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-brand-cyan flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-brand-cyan/20 flex items-center justify-center text-xl text-brand-cyan">
                    {session.user.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link 
                    href="/login" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="hover:text-brand-cyan transition-colors"
                  >
                    Log in
                  </Link>
                  <Link 
                    href="/register" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-brand-cyan"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
