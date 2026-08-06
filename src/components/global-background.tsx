"use client";

import { motion } from "framer-motion";

export default function GlobalBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden bg-brand-light">
      <div className="absolute inset-0 bg-grid-pattern opacity-30" />
      <div className="absolute inset-0 bg-mesh-bg opacity-30" />
      
      <motion.div 
        animate={{ 
          x: [0, 100, 50, -50, 0],
          y: [0, -100, 50, 100, 0],
          scale: [1, 1.2, 0.9, 1.1, 1]
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute top-1/4 right-[-10%] w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] bg-brand-cyan/20 rounded-full blur-[120px] opacity-70" 
      />
      
      <motion.div 
        animate={{ 
          x: [0, -100, -50, 50, 0],
          y: [0, 100, -50, -100, 0],
          scale: [1, 1.1, 1.2, 0.9, 1]
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-[-10%] -left-[10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-blue-300/20 rounded-full blur-[120px] opacity-50" 
      />
    </div>
  );
}
