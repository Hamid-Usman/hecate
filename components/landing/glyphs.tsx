"use client";

import type { SVGProps } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

export type IconProps = SVGProps<SVGSVGElement> & {
  animated?: boolean;
};

export function Mark({
  className,
  animated = false,
  interactive = true,
}: {
  className?: string;
  animated?: boolean;
  interactive?: boolean;
}) {
  const reduce = useReducedMotion();
  const shouldAnimate = animated && !reduce;
  const syncVariants: Variants = {
    initial: { pathLength: 1 },
    hover: { pathLength: [0, 1], transition: { duration: 0.45, ease: "easeOut" } },
    animate: {
      pathLength: [0.3, 1, 0.3],
      transition: { duration: 3.6, repeat: Infinity, ease: "easeInOut" },
    },
  };
  const returnVariants: Variants = {
    initial: { pathLength: 1 },
    hover: { pathLength: [0, 1], transition: { duration: 0.45, delay: 0.15, ease: "easeOut" } },
    animate: {
      pathLength: [0.3, 1, 0.3],
      transition: { duration: 3.6, delay: 0.25, repeat: Infinity, ease: "easeInOut" },
    },
  };

  return (
    <motion.svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden
      whileHover={interactive && !reduce ? "hover" : undefined}
      initial="initial"
      animate={shouldAnimate ? "animate" : "initial"}
    >
      <rect width="64" height="64" rx="17" fill="var(--ink)" />
      <motion.path
        d="M18 25c3.5-6.4 8.5-9.5 14-9.5S42.5 18.6 46 25"
        fill="none"
        stroke="#a14c32"
        strokeWidth="4"
        strokeLinecap="round"
        variants={syncVariants}
      />
      <motion.path
        d="m39.5 23.5 6.5 2 2-6.5"
        fill="none"
        stroke="#a14c32"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={syncVariants}
      />
      <motion.path
        d="M46 39c-3.5 6.4-8.5 9.5-14 9.5S21.5 45.4 18 39"
        fill="none"
        stroke="var(--paper)"
        strokeWidth="4"
        strokeLinecap="round"
        variants={returnVariants}
      />
      <motion.path
        d="m24.5 40.5-6.5-2-2 6.5"
        fill="none"
        stroke="var(--paper)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={returnVariants}
      />
      <circle cx="32" cy="32" r="4" fill="var(--paper)" />
    </motion.svg>
  );
}

export function DatabaseGlyph({ animated = true, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <ellipse cx="24" cy="12" rx="14" ry="6" />
      <path d="M10 12v16c0 3.3 6.3 6 14 6s14-2.7 14-6V12" />
      <path d="M10 20c0 3.3 6.3 6 14 6s14-2.7 14-6" />
      {animated && (
        <path
          d="M10 20c0 3.3 6.3 6 14 6s14-2.7 14-6"
          stroke="#a14c32"
          strokeWidth="1.6"
          className="stroke-packet-travel"
          opacity="0.8"
        />
      )}
    </svg>
  );
}

export function SyncGlyph({ animated = true, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M14 18h18l-5-5M34 30H16l5 5" strokeLinecap="round" strokeLinejoin="round" />
      <circle
        cx="24"
        cy="24"
        r="16"
        strokeDasharray="3 4"
        className={animated ? "stroke-flow-sync" : undefined}
      />
      {animated && (
        <path
          d="M14 18h18l-5-5M34 30H16l5 5"
          stroke="#a14c32"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-packet-travel"
          opacity="0.75"
        />
      )}
    </svg>
  );
}

export function BoltGlyph({ animated = true, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M26 8 14 26h10l-2 14 14-20H26l0-12Z" strokeLinejoin="round" />
      {animated && (
        <path
          d="M26 8 14 26h10l-2 14 14-20H26l0-12Z"
          stroke="#a14c32"
          strokeWidth="1.6"
          strokeLinejoin="round"
          className="stroke-packet-travel"
          opacity="0.85"
        />
      )}
    </svg>
  );
}

export function KeyGlyph({ animated = true, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <circle cx="18" cy="20" r="7" />
      <path d="M23.5 24.5 38 39M32 33l5 1M34 37l4 1" strokeLinecap="round" />
      {animated && (
        <>
          <circle
            cx="18"
            cy="20"
            r="7"
            stroke="#a14c32"
            strokeWidth="1.3"
            strokeDasharray="3 5"
            className="stroke-flow-sync"
            opacity="0.7"
          />
          <path
            d="M23.5 24.5 38 39"
            stroke="#a14c32"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="dash-flow-fast"
            opacity="0.75"
          />
        </>
      )}
    </svg>
  );
}

export function BranchGlyph({ animated = true, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <circle cx="14" cy="14" r="4" />
      <circle cx="34" cy="18" r="4" />
      <circle cx="22" cy="34" r="4" />
      <path d="M14 18v6c0 6 8 6 8 10M34 22c0 6-8 4-10 8" />
      {animated && (
        <path
          d="M14 18v6c0 6 8 6 8 10M34 22c0 6-8 4-10 8"
          stroke="#a14c32"
          strokeWidth="1.5"
          className="dash-flow-fast"
          opacity="0.8"
        />
      )}
    </svg>
  );
}

export function WaveGlyph({ animated = true, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M6 30c4-8 8-8 12 0s8 8 12 0 8-8 12 0" strokeLinecap="round" />
      <path d="M8 18h6M34 14h8M12 38h10" strokeLinecap="round" />
      {animated && (
        <path
          d="M6 30c4-8 8-8 12 0s8 8 12 0 8-8 12 0"
          stroke="#a14c32"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="dash-flow-fast"
          opacity="0.8"
        />
      )}
    </svg>
  );
}

export function CubeGlyph({ animated = true, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M24 8 40 16 24 24 8 16 24 8Z" />
      <path d="M8 16v14l16 8V24M40 16v14L24 38" />
      {animated && (
        <path
          d="M24 8 40 16 24 24 8 16 24 8Z"
          stroke="#a14c32"
          strokeWidth="1.5"
          className="stroke-packet-travel"
          opacity="0.7"
        />
      )}
    </svg>
  );
}

export function FlagGlyph({ animated = true, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M16 40V8" strokeLinecap="round" />
      <path d="M16 10h18l-4 6 4 6H16" />
      {animated && (
        <path
          d="M16 10h18l-4 6 4 6H16"
          stroke="#a14c32"
          strokeWidth="1.5"
          className="dash-flow-fast"
          opacity="0.75"
        />
      )}
    </svg>
  );
}
