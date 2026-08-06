"use client";

import Link from "next/link";
import { Twitter, Linkedin, Github, Disc as Discord } from "lucide-react";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  
  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="border-t border-border mt-20 bg-background/50 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-1">
            <Link href="/" className="text-2xl font-bold tracking-tighter mb-4 block">
              OnlyVAS
            </Link>
            <p className="text-muted-foreground mb-6 max-w-sm">
              The premium network connecting elite chatters and agencies with top-tier digital media talent.
            </p>
            <div className="flex items-center gap-4 text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="hover:text-foreground transition-colors"><Linkedin className="w-5 h-5" /></a>
              <a href="#" className="hover:text-foreground transition-colors"><Github className="w-5 h-5" /></a>
              <a href="#" className="hover:text-foreground transition-colors"><Discord className="w-5 h-5" /></a>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-foreground mb-4">Platform</h4>
            <ul className="space-y-3 text-muted-foreground">
              <li><Link href="/jobs" className="hover:text-foreground transition-colors">Find Jobs</Link></li>
              <li><Link href="/talent" className="hover:text-foreground transition-colors">Hire Talent</Link></li>
              <li><Link href="/agencies" className="hover:text-foreground transition-colors">Agencies</Link></li>
              <li><Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Resources</h4>
            <ul className="space-y-3 text-muted-foreground">
              <li><Link href="/blog" className="hover:text-foreground transition-colors">Blog</Link></li>
              <li><Link href="/how-it-works" className="hover:text-foreground transition-colors">How it works</Link></li>
              <li><Link href="/help" className="hover:text-foreground transition-colors">Help Center</Link></li>
              <li><Link href="/community" className="hover:text-foreground transition-colors">Community</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-3 text-muted-foreground">
              <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
              <li><Link href="/cookies" className="hover:text-foreground transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} OnlyVAS. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span>Built with</span>
            <span className="text-red-500">♥</span>
            <span>for Chatters and Agencies</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
