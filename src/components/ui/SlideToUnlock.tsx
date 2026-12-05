"use client";

import React, { useRef, useState } from "react";
import { ChevronRight, Lock, LockOpen } from "lucide-react";

interface SlideToUnlockProps {
  onUnlock: () => void;
  label?: string;
}

/**
 * Interactive Slide-to-Unlock pill matching the ElderNet Dribbble welcome screen.
 * Supports touch drag, mouse drag, keyboard Enter/Space, and tap-to-unlock for elders.
 */
export function SlideToUnlock({
  onUnlock,
  label = "Slide to unlock",
}: SlideToUnlockProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const startXRef = useRef<number>(0);
  const maxDragRef = useRef<number>(0);
  const movedRef = useRef<boolean>(false);

  const [offsetX, setOffsetX] = useState(0);
  const [maxDrag, setMaxDrag] = useState(190);
  const [dragging, setDragging] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const THUMB_SIZE = 56;
  const PADDING = 7;

  function getMaxDrag() {
    const width = trackRef.current?.clientWidth ?? 264;
    return Math.max(40, width - THUMB_SIZE - PADDING * 2);
  }

  function triggerUnlock() {
    if (unlocked) return;
    const max = getMaxDrag();
    maxDragRef.current = max;
    setMaxDrag(max);
    setUnlocked(true);
    setDragging(false);
    setOffsetX(max);
    setTimeout(() => {
      onUnlock();
    }, 240);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    if (unlocked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const max = getMaxDrag();
    maxDragRef.current = max;
    setMaxDrag(max);
    startXRef.current = e.clientX - offsetX;
    movedRef.current = false;
    setDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!dragging || unlocked) return;
    const raw = e.clientX - startXRef.current;
    const clamped = Math.max(0, Math.min(maxDragRef.current, raw));
    if (Math.abs(clamped - offsetX) > 3) {
      movedRef.current = true;
    }
    setOffsetX(clamped);

    if (clamped >= maxDragRef.current * 0.8) {
      triggerUnlock();
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLButtonElement>) {
    if (!dragging || unlocked) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);

    if (offsetX >= maxDragRef.current * 0.72) {
      triggerUnlock();
    } else if (!movedRef.current) {
      // Gentle elder-friendly tap fallback: tapping the lock glides it across and unlocks
      triggerUnlock();
    } else {
      setOffsetX(0);
    }
  }

  const progress = Math.min(1, offsetX / maxDrag);

  return (
    <div
      ref={trackRef}
      className="relative w-full max-w-[268px] min-w-[220px] h-[70px] rounded-full bg-gradient-to-r from-[#4A95EC] via-[#4BB6DC] to-[#46D2AD] p-[7px] shadow-[0_14px_34px_rgba(74,154,239,0.34)] select-none touch-none flex items-center"
      aria-label={label}
    >
      {/* Animated >>> Chevrons Track Cue */}
      <div
        aria-hidden="true"
        style={{ opacity: Math.max(0, 1 - progress * 1.4) }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center pl-14 text-white transition-opacity"
      >
        <ChevronRight
          className="h-6 w-6 opacity-45 -mr-2.5 animate-pulse"
          strokeWidth={2.4}
        />
        <ChevronRight
          className="h-6 w-6 opacity-75 -mr-2.5 animate-pulse"
          style={{ animationDelay: "150ms" }}
          strokeWidth={2.4}
        />
        <ChevronRight
          className="h-6 w-6 opacity-100 animate-pulse"
          style={{ animationDelay: "300ms" }}
          strokeWidth={2.4}
        />
      </div>

      {/* Draggable White Circular Lock Thumb */}
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          setDragging(false);
          if (!unlocked) setOffsetX(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            triggerUnlock();
          }
        }}
        aria-label={label}
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: dragging
            ? "none"
            : "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative z-10 h-[56px] w-[56px] rounded-full bg-white text-[#44C7AF] flex items-center justify-center shadow-[0_4px_14px_rgba(24,38,53,0.16)] cursor-grab active:cursor-grabbing"
      >
        {unlocked ? (
          <LockOpen className="h-5 w-5 text-[#2EB88B]" strokeWidth={2.5} />
        ) : (
          <Lock className="h-5 w-5 text-[#44C7AF]" strokeWidth={2.5} />
        )}
      </button>
    </div>
  );
}
