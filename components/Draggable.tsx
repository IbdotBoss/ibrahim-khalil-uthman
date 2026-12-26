"use client";

import { useDraggable } from "./useDraggable";

/** Anything on the desk that can be picked up and moved. */
export default function Draggable({ className, children }: { className: string; children: React.ReactNode }) {
  const { bind } = useDraggable();
  return (
    <div className={`thing ${className}`} {...bind}>
      {children}
    </div>
  );
}
