"use client";

import { Dices, Sparkles } from "lucide-react";

interface ComicHeaderProps {
  totalCount: number;
  onRandomMeme: () => void;
}

export function ComicHeader({ totalCount, onRandomMeme }: ComicHeaderProps) {
  return (
    <header className="relative overflow-hidden border-b-4 border-[#111111] halftone-yellow">
      {/* Top comic strip ticker */}
      <div className="border-b-3 border-[#111111] bg-[#111111] px-4 py-1.5 text-xs font-bold tracking-wider text-[#FFE135]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#00C2FF]" aria-hidden="true" />
            台灣網路文化保存計畫 • PTT × 脆 (Threads) × LINE 群組支援圖總匯
          </span>
          <span className="font-comic-display text-sm tracking-widest text-white">
            TAIWAN MEME ARCHIVE • VOL. 01 • {totalCount} ISSUES
          </span>
        </div>
      </div>

      {/* Main comic book cover masthead */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
          {/* Left: Corner issue stamp + Title */}
          <div className="flex items-center gap-4 sm:gap-5">
            {/* Classic comic cover price/issue box */}
            <div
              className="hidden shrink-0 flex-col items-center justify-center border-3 border-[#111111] bg-white px-3 py-2 text-center shadow-[4px_4px_0_#111111] sm:flex"
              aria-hidden="true"
            >
              <span className="font-comic-display text-xs leading-none text-[#FF2E4C]">
                TW EDITION
              </span>
              <span className="my-0.5 border-y-2 border-[#111111] px-1.5 font-comic-display text-2xl leading-tight text-[#111111]">
                NT$0
              </span>
              <span className="text-[11px] font-black leading-none text-[#111111]">
                全民免費看
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-4xl font-black tracking-tight text-[#111111] drop-shadow-[3px_3px_0_#FFFFFF] sm:text-5xl">
                  梗王大百科
                </h1>
                <span className="inline-block -rotate-3 border-3 border-[#111111] bg-[#FF2E4C] px-2.5 py-0.5 font-comic-display text-xl tracking-wider text-white shadow-[3px_3px_0_#111111] sm:text-2xl">
                  MEME POW!
                </span>
              </div>
              <p className="mt-1.5 inline-block border-2 border-[#111111] bg-white px-2.5 py-0.5 text-sm font-bold text-[#111111] shadow-[2px_2px_0_#111111] sm:text-base">
                編輯部嚴選策展：搜台詞、找支援圖、三句話看懂台灣網路梗！
              </p>
            </div>
          </div>

          {/* Right: Editorial badge & random discovery button */}
          <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto lg:justify-end">
            <span className="hidden border-3 border-[#111111] bg-white px-3.5 py-2 text-xs font-black text-[#111111] shadow-[3px_3px_0_#111111] sm:inline-flex">
              📚 目前收錄 {totalCount} 篇台灣經典梗
            </span>
            <button
              type="button"
              onClick={onRandomMeme}
              className="comic-btn flex flex-1 items-center justify-center gap-2 bg-[#00C2FF] px-5 py-2.5 text-sm font-black text-[#111111] sm:flex-none sm:text-base"
            >
              <Dices className="h-5 w-5" aria-hidden="true" />
              隨機抽一梗
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
