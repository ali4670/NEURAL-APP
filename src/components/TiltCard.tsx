import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, HTMLMotionProps } from "framer-motion";

interface TiltCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  className?: string;
  degree?: number;
  glareOpacity?: number;
  spotlightColor?: string;
  borderGlow?: boolean;
}

const TiltCard: React.FC<TiltCardProps> = ({ 
  children, 
  className = "", 
  degree = 15,
  glareOpacity = 0.15,
  spotlightColor = "rgba(255, 255, 255, 0.2)",
  borderGlow = true,
  ...props 
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  // Rotate based on mouse position relative to center of card
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], [`${degree}deg`, `-${degree}deg`]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], [`-${degree}deg`, `${degree}deg`]);

  const [isHovered, setIsHovered] = useState(false);

  // For glare/spotlight position
  const glareX = useTransform(mouseXSpring, [-0.5, 0.5], ["0%", "100%"]);
  const glareY = useTransform(mouseYSpring, [-0.5, 0.5], ["0%", "100%"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();

    const width = rect.width;
    const height = rect.height;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      {...props}
      style={{
        rotateY,
        rotateX,
        transformStyle: "preserve-3d",
        perspective: "1000px",
      }}
      className={`relative cursor-pointer group ${className}`}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {/* Background with Border Glow */}
      <div 
        className={`absolute inset-0 rounded-[inherit] bg-white/5 dark:bg-black/20 backdrop-blur-xl border border-white/10 transition-colors duration-500 group-hover:border-white/20 -z-10`}
      />
      
      {/* Animated Border Glow (follows mouse) */}
      {borderGlow && (
        <motion.div
            style={{
                background: `radial-gradient(circle at ${glareX} ${glareY}, ${spotlightColor}, transparent 50%)`,
                opacity: isHovered ? 1 : 0,
            }}
            className="absolute -inset-[1px] rounded-[inherit] opacity-0 transition-opacity duration-500 -z-10"
        />
      )}

      {/* Glare Effect */}
      <motion.div
        style={{
          background: `radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,${glareOpacity}), transparent 80%)`,
          opacity: isHovered ? 1 : 0,
          pointerEvents: "none",
        }}
        className="absolute inset-0 rounded-[inherit] z-50 transition-opacity duration-300"
      />

      {/* Internal Content Container with 3D depth */}
      <div 
        style={{ transform: "translateZ(40px)", transformStyle: "preserve-3d" }} 
        className="h-full w-full relative z-10"
      >
         {children}
      </div>
    </motion.div>
  );
};

export default TiltCard;
