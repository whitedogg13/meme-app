"use client";

import { BookOpen, Check, Copy, Flame } from "lucide-react";
import type { ComicAccent, MemeEntry } from "@/types/meme";

interface MemeCardProps {
  meme: MemeEntry;
  index: number;
  isCopied: boolean;
  onSelect: (meme: MemeEntry) => void;
  onCopy: (meme: MemeEntry) => void;
  onTagClick: (tag: string) => void;
}

const CAPTION_STYLES: Record<ComicAccent, string> = {
  yellow: "bg-[#FFE135] text-[#111111]",
  red: "bg-[#FF2E4C] text-white",
  cyan: "bg-[#00C2FF] text-[#111111]",
  magenta: "bg-[#FF4DC4] text-white",
};

const STARBURST_STYLES: Record<ComicAccent, string> = {
  yellow: "bg-[#FF2E4C] text-[#FFE135]",
  red: "bg-[#FFE135] text-[#111111]",
  cyan: "bg-[#FFE135] text-[#111111]",
  magenta: "bg-[#00C2FF] text-[#111111]",
};

export function MemeCard({
  meme,
  index,
  isCopied,
  onSelect,
  onCopy,
  onTagClick,
}: MemeCardProps) {
  const isPriorityLcp = index < 2;
  const shouldLazyLoad = index >= 4;

  return (
    <article className="comic-card group relative flex flex-col bg-white">
      {/* Top comic panel header strip */}
      <div className="flex items-center justify-between border-b-3 border-[#111111] bg-[#FFF8E7] px-3 py-1.5 text-xs font-black">
        <div className="flex items-center gap-2">
          <span className="font-comic-display text-base tracking-wider text-[#FF2E4C]">
            {meme.issueNumber}
          </span>
          <span className="border-2 border-[#111111] bg-white px-1.5 py-0.5 text-[11px]">
            {meme.category}
          </span>
        </div>
        <span
          className={`px-1.5 py-0.5 text-[11px] font-black ${
            meme.era === "熱騰騰新梗"
              ? "bg-[#FF2E4C] text-white"
              : meme.era === "近年爆紅"
                ? "bg-[#00C2FF] text-[#111111]"
                : "bg-[#111111] text-[#FFE135]"
          }`}
        >
          {meme.era}
        </span>
      </div>

      {/* Main clickable artwork frame */}
      <button
        type="button"
        onClick={() => onSelect(meme)}
        className="relative block w-full cursor-pointer overflow-hidden border-b-3 border-[#111111] bg-[#111111] text-left focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-[#00C2FF]"
        aria-label={`查看「${meme.title}」的完整梗百科`}
      >
        <div className="relative aspect-square w-full overflow-hidden">
          <img
            src={meme.imageUrl}
            alt={`${meme.title} — ${meme.caption}`}
            width={600}
            height={600}
            fetchPriority={isPriorityLcp ? "high" : undefined}
            loading={shouldLazyLoad ? "lazy" : undefined}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />

          {/* Subtle halftone corner sheen */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
            aria-hidden="true"
          />

          {/* Jagged comic SFX starburst sticker */}
          <div
            className="pointer-events-none absolute top-2 right-2 flex h-16 w-16 rotate-6 items-center justify-center bg-[#111111] p-1 transition-transform duration-200 group-hover:rotate-12 group-hover:scale-110 comic-starburst"
            aria-hidden="true"
          >
            <div
              className={`flex h-full w-full items-center justify-center px-1 text-center text-xs font-black leading-tight comic-starburst ${STARBURST_STYLES[meme.accentColor]}`}
            >
              {meme.sfxBadge}
            </div>
          </div>
        </div>

        {/* Classic comic caption bar */}
        <div
          className={`border-t-3 border-[#111111] px-3 py-2.5 text-center ${CAPTION_STYLES[meme.accentColor]}`}
        >
          <p className="text-lg font-black tracking-wide sm:text-xl">
            {meme.caption}
          </p>
        </div>
      </button>

      {/* Encyclopedia preview body */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-lg font-black leading-snug text-[#111111]">
                <button
                  type="button"
                  onClick={() => onSelect(meme)}
                  className="cursor-pointer text-left hover:underline decoration-3 underline-offset-4"
                >
                  {meme.title}
                </button>
              </h2>
              {meme.originalName && (
                <p className="mt-0.5 truncate font-comic-display text-xs tracking-wider text-[#FF2E4C]">
                  {meme.originalName}
                </p>
              )}
            </div>
            <span
              className="inline-flex shrink-0 items-center gap-1 border-2 border-[#111111] bg-[#FFF8E7] px-1.5 py-0.5 text-xs font-black"
              title="網友票選超有梗次數"
            >
              <Flame className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
              {meme.votes.stillFunny}
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-sm font-medium leading-relaxed text-[#2b2b2b]">
            {meme.oneLiner}
          </p>

          {/* Clickable search tags */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {meme.tags.slice(0, 4).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick(tag)}
                className="cursor-pointer border-2 border-[#111111] bg-[#FFF8E7] px-2 py-0.5 text-xs font-bold text-[#111111] transition-colors hover:bg-[#FFE135]"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* Card footer actions */}
        <div className="mt-4 flex items-center gap-2 border-t-2 border-dashed border-[#111111]/30 pt-3">
          <button
            type="button"
            onClick={() => onSelect(meme)}
            className="comic-btn flex flex-1 items-center justify-center gap-1.5 bg-white px-3 py-2 text-xs font-black text-[#111111] hover:bg-[#FFE135]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            看梗百科
          </button>
          <button
            type="button"
            onClick={() => onCopy(meme)}
            className={`comic-btn flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs font-black ${
              isCopied
                ? "bg-[#22D36B] text-[#111111]"
                : "bg-[#00C2FF] text-[#111111]"
            }`}
          >
            {isCopied ? (
              <>
                <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                已複製！
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                一鍵支援
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
