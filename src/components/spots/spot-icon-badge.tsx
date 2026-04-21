"use client";

import { getSpotAccentTone } from "@/lib/spot-appearance";
import { getSpotIconSymbol } from "@/lib/spot-icons";
import type {
  SpotAccentColor,
  SpotCategory,
  SpotEntryType,
  SpotIcon,
} from "@/types";

type SpotIconBadgeProps = {
  icon: SpotIcon;
  accentColor?: SpotAccentColor;
  entryType: SpotEntryType;
  category: SpotCategory;
  size?: "sm" | "md";
  className?: string;
};

export function SpotIconBadge({
  icon,
  accentColor = null,
  entryType,
  category,
  size = "md",
  className = "",
}: SpotIconBadgeProps) {
  const symbol = getSpotIconSymbol(icon, entryType, category);
  const accentTone = getSpotAccentTone(accentColor, entryType, category);

  return (
    <span
      aria-hidden="true"
      className={[
        "inline-flex shrink-0 items-center justify-center rounded-full border shadow-sm shadow-black/5",
        accentTone.badge,
        size === "sm" ? "h-8 w-8 text-sm" : "h-10 w-10 text-base",
        className,
      ].join(" ")}
    >
      <span className="translate-y-[0.5px] leading-none">{symbol}</span>
    </span>
  );
}
