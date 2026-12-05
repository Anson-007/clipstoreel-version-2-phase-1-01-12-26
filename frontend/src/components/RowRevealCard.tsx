"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const ROW_FADE_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Matches the responsive gallery grid: grid-cols-2 md:grid-cols-3 lg:grid-cols-5
 */
export function useTemplateGridColumns(): number {
  const [cols, setCols] = useState(5);

  useEffect(() => {
    const lgQuery = window.matchMedia("(min-width: 1024px)");
    const mdQuery = window.matchMedia("(min-width: 768px)");

    const update = () => {
      if (lgQuery.matches) setCols(5);
      else if (mdQuery.matches) setCols(3);
      else setCols(2);
    };

    update();
    lgQuery.addEventListener("change", update);
    mdQuery.addEventListener("change", update);
    return () => {
      lgQuery.removeEventListener("change", update);
      mdQuery.removeEventListener("change", update);
    };
  }, []);

  return cols;
}

interface RowRevealCardProps {
  index: number;
  columns: number;
  className?: string;
  children: React.ReactNode;
}

export const RowRevealCard: React.FC<RowRevealCardProps> = ({
  index,
  columns,
  className,
  children,
}) => {
  const rowIndex = Math.floor(index / Math.max(1, columns));
  const rowDelay = Math.min(rowIndex, 2) * 0.16;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08, margin: "0px 0px 40px 0px" }}
      transition={{
        duration: 0.58,
        ease: ROW_FADE_EASE,
        delay: rowDelay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
