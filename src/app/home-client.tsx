"use client";

import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { ArrowRight, Sparkles, Command, Zap, Search, ShieldCheck, Play, Users, Globe, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import MagneticButton from "@/components/magnetic-button";
import { useLoading } from "@/components/loading-context";

// Awwwards-style staggered text reveal
const sentence = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.1,
      staggerChildren: 0.1,
    },
  },
};

const letter = {
  hidden: { opacity: 0, y: 50, rotateX: -90 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { type: "spring", damping: 14, stiffness: 200 },
  },
};

// Premium Light Mode Hover Card with Parallax
function PremiumCard({ children, className = "", delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2, delay: 0 } }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      style={{ willChange: "transform" }}
      className={`relative overflow-hidden rounded-[2.5rem] border border-white/40 bg-white/60 backdrop-blur-2xl p-10 transition-shadow duration-500 hover:shadow-[0_40px_80px_-20px_rgba(0,195,249,0.15)] group ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-brand-cyan/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

// Reusable scroll reveal component
function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HomeClient() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -400]);
  const opacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const { isReady } = useLoading();


  return (
    <div className="flex flex-col min-h-screen pt-36 pb-24 relative overflow-hidden">

      {/* Animated Background Blobs */}
      <div className="absolute top-0 right-0 w-full h-full bg-mesh-bg opacity-30 pointer-events-none z-[0]" />
      <motion.div 
        animate={{
          x: [0, 150, -150, 0],
          y: [0, -150, 100, 0],
          scale: [1, 1.2, 0.9, 1],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-[10%] right-[10%] w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] bg-brand-cyan/20 rounded-full blur-[120px] opacity-80 pointer-events-none z-[0]" 
        style={{ transform: "translate3d(0,0,0)", willChange: "transform" }}
      />
      <motion.div 
        animate={{
          x: [0, -150, 150, 0],
          y: [0, 150, -100, 0],
          scale: [1, 1.3, 0.8, 1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-[20%] left-[5%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-blue-400/30 rounded-full blur-[120px] opacity-70 pointer-events-none z-[0]" 
        style={{ transform: "translate3d(0,0,0)", willChange: "transform" }}
      />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto w-full flex flex-col items-center text-center relative z-10 px-6">
        
        {/* Trust Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/60 bg-white/80 backdrop-blur-xl shadow-sm mb-12"
        >
          <div className="flex -space-x-2 mr-2">
            {[1,2,3].map(i => (
              <div key={i} className="w-6 h-6 rounded-full bg-brand-cyan/20 border-2 border-white flex items-center justify-center">
                <ShieldCheck className="w-3 h-3 text-brand-cyan" />
              </div>
            ))}
          </div>
          <span className="text-xs font-bold text-brand-navy tracking-wide">Trusted by 10,000+ Chatters and Agencies</span>
        </motion.div>

        {/* Staggered Animated Title */}
        <motion.h1
          variants={sentence}
          initial="hidden"
          animate={isReady ? "visible" : "hidden"}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-[6.5rem] font-extrabold tracking-tighter leading-[1.05] mb-8 text-brand-navy flex flex-col items-center justify-center relative z-20 pointer-events-none w-full"
        >
          <div className="flex flex-wrap justify-center gap-x-3 md:gap-x-4 lg:gap-x-6">
            {["Verified", "Talent."].map((word, index) => (
              <span key={word + "-" + index} className="inline-block overflow-hidden pb-2 md:pb-4">
                <motion.span variants={letter} className="inline-block">
                  {word}
                </motion.span>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-x-3 md:gap-x-4 lg:gap-x-6">
            {["Verified", "Agencies."].map((word, index) => (
              <span key={word + "-" + index} className="inline-block overflow-hidden pb-2 md:pb-4">
                <motion.span variants={letter} className="inline-block">
                  {word}
                </motion.span>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-x-3 md:gap-x-4 lg:gap-x-6">
            {["Better", "Hiring"].map((word, index) => (
              <span key={word + "-" + index} className="inline-block overflow-hidden pb-2 md:pb-4">
                <motion.span variants={letter} className="inline-block text-brand-cyan">
                  {word}
                </motion.span>
              </span>
            ))}
          </div>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
          className="text-lg md:text-2xl text-brand-navy/50 max-w-2xl mb-14 font-medium"
        >
          The only platform where top-tier chatters and virtual assistants meet the world's fastest-growing agencies!
        </motion.p>

        {/* Premium Interactive Search/Action Bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.6 }}
          className="w-full max-w-3xl bg-white/80 backdrop-blur-2xl rounded-full p-2.5 border border-white shadow-[0_20px_40px_-10px_rgba(10,25,49,0.05)] flex flex-col sm:flex-row items-center gap-2"
        >
          <div className="flex-1 flex items-center gap-4 px-6 py-4 w-full">
            <Search className="w-6 h-6 text-brand-navy/30" />
            <input 
              type="text" 
              placeholder="Search For Chatter Role" 
              className="w-full bg-transparent border-none outline-none text-brand-navy placeholder:text-brand-navy/40 font-semibold text-lg"
            />
          </div>
          <MagneticButton className="w-full sm:w-auto">
            <Link href="/register" className="flex items-center justify-center h-16 px-10 bg-brand-navy text-white rounded-full font-bold text-lg gap-2 hover:bg-brand-navy/90 transition-colors w-full shadow-lg">
              Explore Talent
              <ArrowRight className="w-5 h-5" />
            </Link>
          </MagneticButton>
        </motion.div>


      </section>

      {/* Early Access CTA Section */}
      <section className="max-w-5xl mx-auto w-full px-6 mt-20 relative z-10">
        <PremiumCard className="!p-8 md:!p-12 text-center border-brand-cyan/30 bg-gradient-to-b from-white/80 to-brand-cyan/5">
          <h2 className="text-3xl md:text-4xl font-extrabold text-brand-navy mb-4 tracking-tight">
            Get hired by top chatters and agencies. Join the early access waitlist.
          </h2>
          <p className="text-brand-navy/60 font-medium text-lg mb-8 max-w-2xl mx-auto">
            Create one profile and get matched with verified agencies that are actively hiring.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-lg mx-auto">
            <input 
              type="text" 
              placeholder="Full Name" 
              className="w-full bg-white/80 border border-brand-navy/10 rounded-full px-6 py-4 text-brand-navy outline-none focus:border-brand-cyan focus:ring-4 focus:ring-brand-cyan/10 transition-all font-medium h-14"
            />
            <Link href="/register" className="w-full sm:w-auto flex items-center justify-center h-14 px-8 bg-brand-navy text-white rounded-full font-bold hover:bg-brand-navy/90 transition-all shadow-lg hover:shadow-xl whitespace-nowrap flex-shrink-0 group">
              Apply <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </PremiumCard>
      </section>


      {/* Value Props Section */}
      <section className="max-w-7xl mx-auto w-full px-6 mt-32 relative z-10">
        <FadeIn className="mb-16">
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-brand-navy mb-4">
            Built for <span className="text-brand-cyan">Speed.</span><br/>Designed for Trust.
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <PremiumCard delay={0.1}>
            <div className="w-16 h-16 rounded-3xl bg-brand-cyan/10 flex items-center justify-center mb-10 border border-brand-cyan/20">
              <Zap className="w-8 h-8 text-brand-cyan" />
            </div>
            <h3 className="text-3xl font-bold text-brand-navy mb-4 tracking-tight">Zero Friction</h3>
            <p className="text-brand-navy/60 text-lg font-medium leading-relaxed">
              No more scrolling through infinite bad portfolios. Our curation engine surfaces only the exact talent you need in milliseconds.
            </p>
          </PremiumCard>

          <PremiumCard delay={0.2}>
            <div className="w-16 h-16 rounded-3xl bg-brand-navy flex items-center justify-center mb-10 shadow-xl shadow-brand-navy/20">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-3xl font-bold text-brand-navy mb-4 tracking-tight">100% Verified</h3>
            <p className="text-brand-navy/60 text-lg font-medium leading-relaxed">
              Every single chatter and agency on OnlyVAs undergoes a rigorous 4-step portfolio and identity verification process.
            </p>
          </PremiumCard>

          <PremiumCard className="md:col-span-2 lg:col-span-1" delay={0.3}>
            <div className="w-16 h-16 rounded-3xl bg-brand-cyan/10 flex items-center justify-center mb-10 border border-brand-cyan/20">
              <Globe className="w-8 h-8 text-brand-cyan" />
            </div>
            <h3 className="text-3xl font-bold text-brand-navy mb-4 tracking-tight">Global Reach</h3>
            <p className="text-brand-navy/60 text-lg font-medium leading-relaxed">
              Hire globally with confidence. We handle the discovery, you focus on creating the next viral sensation.
            </p>
          </PremiumCard>
        </div>
      </section>
    </div>
  );
}
