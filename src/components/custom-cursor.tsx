"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function CustomCursor() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isHoveringText, setIsHoveringText] = useState(false);

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Check for buttons/links
      if (
        target.tagName.toLowerCase() === 'button' ||
        target.tagName.toLowerCase() === 'a' ||
        target.closest('button') ||
        target.closest('a')
      ) {
        setIsHovering(true);
        setIsHoveringText(false);
      } 
      // Check for prominent text elements (headings)
      else if (
        target.tagName.toLowerCase() === 'h1' ||
        target.tagName.toLowerCase() === 'h2' ||
        target.tagName.toLowerCase() === 'h3'
      ) {
        setIsHoveringText(true);
        setIsHovering(false);
      }
      else {
        setIsHovering(false);
        setIsHoveringText(false);
      }
    };

    window.addEventListener("mousemove", updateMousePosition);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("mousemove", updateMousePosition);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, []);

  return (
    <>
      {/* Inner Dot */}
      <motion.div
        className="fixed top-0 left-0 w-3 h-3 bg-brand-navy rounded-full pointer-events-none z-[100] hidden md:block"
        animate={{
          x: mousePosition.x - 6,
          y: mousePosition.y - 6,
          scale: isHovering ? 0 : isHoveringText ? 0.5 : 1,
          opacity: isHovering ? 0 : 1
        }}
        transition={{ type: "spring", stiffness: 800, damping: 35, mass: 0.1 }}
      />
      {/* Outer Ring / Hover Spotlight */}
      <motion.div
        className="fixed top-0 left-0 rounded-full pointer-events-none z-[99] hidden md:block border"
        animate={{
          x: isHovering ? mousePosition.x - 20 : isHoveringText ? mousePosition.x - 24 : mousePosition.x - 16,
          y: isHovering ? mousePosition.y - 20 : isHoveringText ? mousePosition.y - 24 : mousePosition.y - 16,
          width: isHovering ? 40 : isHoveringText ? 48 : 32,
          height: isHovering ? 40 : isHoveringText ? 48 : 32,
          backgroundColor: isHovering ? "rgba(0, 195, 249, 0.1)" : isHoveringText ? "rgba(10, 25, 49, 0.03)" : "transparent",
          borderColor: isHovering ? "rgba(0, 195, 249, 0.4)" : "rgba(10, 25, 49, 0.2)",
          backdropFilter: isHovering || isHoveringText ? "blur(4px)" : "blur(0px)",
        }}
        transition={{ type: "spring", stiffness: 400, damping: 28, mass: 0.5 }}
      />
    </>
  );
}
