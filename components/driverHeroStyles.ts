/**
 * Standardized Hero Image and Glass Card Styles for Driver Screens
 *
 * This file contains reusable style constants to ensure consistency
 * across all driver screens (Dashboard, My Buggy, Map, Tasks, Chat, Notifications).
 */

import React from "react";

// Hero Image Standard Dimensions
export const HERO_IMAGE_STANDARDS = {
  // Main buggy page (My Buggy)
  FULL_HEIGHT: "100vh",
  // Other pages (Dashboard, Map, Tasks, etc.)
  REDUCED_HEIGHT: "70vh",
  // Aspect ratio
  ASPECT_RATIO: "16/9",
  // Image paths (served from public folder)
  IMAGE_PATH: "/electric-buggy-6-seater.png",
  FALLBACK_IMAGE_PATH: "/electric-buggy-6-seater.png",
} as const;

// Glass Card Overlay Styles (Standardized)
export const GLASS_CARD_STYLES = {
  background: "rgba(255, 255, 255, 0.22)",
  border: "1px solid rgba(255, 255, 255, 0.3)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  borderRadius: "24px",
  boxShadow: "0px 8px 32px rgba(0, 0, 0, 0.25)",
} as const;

// Bottom Gradient Overlay
export const BOTTOM_GRADIENT_OVERLAY = {
  background: "linear-gradient(to top, rgba(0,0,0,0.25), rgba(0,0,0,0))",
  height: "40%",
} as const;

// Typography Tokens (for consistency)
export const TYPOGRAPHY_TOKENS = {
  title: {
    fontSize: "text-2xl",
    fontWeight: "font-bold",
    fontFamily: "font-manrope",
    color: "text-white",
    dropShadow: "drop-shadow-lg",
  },
  subtitle: {
    fontSize: "text-sm",
    color: "text-white/90",
    dropShadow: "drop-shadow-md",
  },
  label: {
    fontSize: "text-[10px]",
    fontWeight: "font-semibold",
    color: "text-white/80",
    uppercase: "uppercase",
    dropShadow: "drop-shadow-sm",
  },
  value: {
    fontSize: "text-sm",
    fontWeight: "font-semibold",
    color: "text-white",
    dropShadow: "drop-shadow-md",
  },
  badge: {
    fontSize: "text-sm",
    fontWeight: "font-bold",
    padding: "px-5 py-2.5",
  },
} as const;

// Helper function to get glass card inline styles
export const getGlassCardStyles = (
  additionalStyles?: Record<string, string | number>
) => {
  return {
    ...GLASS_CARD_STYLES,
    ...additionalStyles,
  };
};

// Helper function to get hero image container styles
export const getHeroImageContainerStyles = (
  height: "full" | "reduced" = "full",
  additionalStyles?: Record<string, string | number>
) => {
  return {
    height:
      height === "full"
        ? HERO_IMAGE_STANDARDS.FULL_HEIGHT
        : HERO_IMAGE_STANDARDS.REDUCED_HEIGHT,
    aspectRatio: HERO_IMAGE_STANDARDS.ASPECT_RATIO,
    ...additionalStyles,
  };
};
