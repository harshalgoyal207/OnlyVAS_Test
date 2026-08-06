"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useLoading } from "@/components/loading-context";
import { BrandLogo } from "./navbar";

export default function Preloader() {
  const [isLoading, setIsLoading] = useState(true);
  const { isReady, setReady } = useLoading();

  useEffect(() => {
    // If it's already ready (e.g. navigated back), don't show preloader
    if (isReady) {
      setIsLoading(false);
      return;
    }

    // Wait for initial load/simulated loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
      setTimeout(() => {
        setReady(true);
      }, 600); // Wait for the exit animation of the grey blocks
    }, 1800); // 1.8 seconds of loading screen

    return () => clearTimeout(timer);
  }, [isReady, setReady]);

  // 12 columns by 8 rows = 96 blocks (Roughly covers desktop nicely with large blocks)
  const columns = 12;
  const rows = 8;
  const totalBlocks = columns * rows;
  const blocks = Array.from({ length: totalBlocks }, (_, i) => i);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-0 z-[999] flex items-center justify-center pointer-events-none"
          exit={{ opacity: 1 }} // The container stays while children animate out
        >
          {/* The grid of blocks covering the screen */}
          <div className="absolute inset-0 grid grid-cols-12 grid-rows-8 w-full h-full pointer-events-auto">
            {blocks.map((index) => {
              const rowIndex = Math.floor(index / columns);
              
              // Delay logic: 
              // 1. Math.random() gives it that "randomly" shattering feel.
              // 2. We subtract rowIndex so the bottom rows have shorter delays (remove from downside first).
              const randomDelay = Math.random() * 0.2;
              const rowDelay = (rows - 1 - rowIndex) * 0.08; 
              
              return (
                <motion.div
                  key={index}
                  className="w-full h-full bg-white"
                  initial={{ opacity: 1, backgroundColor: "#ffffff" }}
                  exit={{
                    opacity: 0,
                    backgroundColor: "#f1f5f9", // The grey box flash requested by user
                    scale: 0.9,
                    transition: {
                      duration: 0.6,
                      ease: [0.16, 1, 0.3, 1],
                      delay: rowDelay + randomDelay,
                    },
                  }}
                />
              );
            })}
          </div>

          {/* Centered Logo (Massive, without background container) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ 
              opacity: 0, 
              scale: 1.1,
              transition: { duration: 0.4, ease: "easeInOut" } 
            }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center gap-8 pointer-events-auto"
          >
            <BrandLogo imageOnly={true} width={300} height={120} className="h-24 md:h-32" />
            <div className="w-48 h-1.5 bg-black/5 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-brand-cyan"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
