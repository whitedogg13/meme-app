"use client";

import { useEffect, useRef } from "react";
import {
  Check,
  Clock,
  Copy,
  Download,
  Flame,
  Link2,
  MessageSquareQuote,
  Sparkles,
  X,
} from "lucide-react";
import type { ComicAccent, MemeEntry } from "@/types/meme";

interface MemeDetailDialogProps {
  meme: MemeEntry | null;
  allMemes: MemeEntry[];
  isCopied: boolean;
  isLinkCopied: boolean;
  userVote: "stillFunny" | "outdated" | null;
  onClose: () => void;
  onCopyImage: (meme: MemeEntry) => void;
  onDownloadImage: (meme: MemeEntry) => void;
  onCopyLink: (meme: MemeEntry) => void;
  onVote: (meme: MemeEntry, voteType: "stillFunny" | "outdated") => void;
  onSelectRelated: (meme: MemeEntry) => void;
  onTagClick: (tag: string) => void;
}

const CAPTION_BG: Record<ComicAccent, string> = {
  yellow: "bg-[#FFE135] text-[#111111]",
  red: "bg-[#FF2E4C] text-white",
  cyan: "bg-[#00C2FF] text-[#111111]",
  magenta: "bg-[#FF4DC4] text-white",
};

export function MemeDetailDialog({
  meme,
  allMemes,
  isCopied,
  isLinkCopied,
  userVote,
  onClose,
  onCopyImage,
  onDownloadImage,
  onCopyLink,
  onVote,
  onSelectRelated,
  onTagClick,
}: MemeDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Sync native <dialog> showModal() / close() lifecycle
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (meme) {
      if (!dialog.open) {
        dialog.showModal();
      }
      dialog.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
    }
  }, [meme]);

  // Fallback light-dismiss for browsers without native closedby="any" support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = "";
    }
    onClose();
  };

  const relatedMemes = meme
    ? meme.relatedIds
        .map((id) => allMemes.find((m) => m.id === id))
        .filter((m): m is MemeEntry => Boolean(m))
    : [];

  const totalVotes = meme ? meme.votes.stillFunny + meme.votes.outdated : 0;
  const funnyPercent =
    totalVotes > 0 && meme ? Math.round((meme.votes.stillFunny / totalVotes) * 100) : 100;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="meme-detail-title"
      onClose={handleClose}
      className="comic-dialog"
    >
      {meme && (
        <div className="comic-box-lg overflow-hidden bg-[#FFF8E7]">
          {/* Comic book spread header bar */}
          <div className="flex items-center justify-between gap-3 border-b-4 border-[#111111] halftone-yellow px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="border-3 border-[#111111] bg-[#111111] px-2.5 py-0.5 font-comic-display text-lg tracking-wider text-[#FFE135]">
                ISSUE {meme.issueNumber}
              </span>
              <h1
                id="meme-detail-title"
                className="text-2xl font-black text-[#111111] sm:text-3xl"
              >
                {meme.title}
              </h1>
              {meme.originalName && (
                <span className="border-2 border-[#111111] bg-[#00C2FF] px-2 py-0.5 font-comic-display text-sm tracking-wider text-[#111111]">
                  {meme.originalName}
                </span>
              )}
              <span className="border-2 border-[#111111] bg-white px-2 py-0.5 text-xs font-black">
                {meme.category}
              </span>
            </div>

            <form method="dialog">
              <button
                type="submit"
                autoFocus
                aria-label="關閉梗百科視窗"
                className="comic-btn flex h-10 w-10 items-center justify-center bg-[#FF2E4C] text-white"
              >
                <X className="h-5 w-5 stroke-[3]" aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Two-page comic spread content */}
          <div className="grid max-h-[calc(92dvh-76px)] grid-cols-1 gap-6 overflow-y-auto p-4 sm:p-6 lg:grid-cols-12">
            {/* Left page: Artwork + Instant Support Tools + Vote Meter */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              <div className="comic-box overflow-hidden bg-white">
                <div className="relative aspect-square w-full bg-[#111111]">
                  <img
                    src={meme.imageUrl}
                    alt={`${meme.title} — ${meme.caption}`}
                    width={720}
                    height={720}
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="pointer-events-none absolute top-3 right-3 flex h-18 w-18 rotate-6 items-center justify-center bg-[#111111] p-1 comic-starburst"
                    aria-hidden="true"
                  >
                    <div className="flex h-full w-full items-center justify-center bg-[#FFE135] px-1 text-center text-xs font-black text-[#111111] comic-starburst">
                      {meme.sfxBadge}
                    </div>
                  </div>
                </div>
                <div
                  className={`border-t-4 border-[#111111] px-4 py-3 text-center ${CAPTION_BG[meme.accentColor]}`}
                >
                  <p className="text-xl font-black tracking-wide sm:text-2xl">
                    {meme.caption}
                  </p>
                  {meme.subtitle && (
                    <p className="mt-0.5 text-xs font-bold opacity-90">
                      {meme.subtitle}
                    </p>
                  )}
                </div>
              </div>

              {/* Action buttons for LINE / Threads / Discord */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onCopyImage(meme)}
                  className={`comic-btn flex items-center justify-center gap-2 px-4 py-3 text-sm font-black sm:col-span-2 ${
                    isCopied
                      ? "bg-[#22D36B] text-[#111111]"
                      : "bg-[#00C2FF] text-[#111111]"
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="h-5 w-5 stroke-[3]" aria-hidden="true" />
                      已複製含字梗圖！直接去 LINE / 脆 貼上
                    </>
                  ) : (
                    <>
                      <Copy className="h-5 w-5" aria-hidden="true" />
                      一鍵複製含字梗圖（已被支援 {meme.copies} 次）
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadImage(meme)}
                  className="comic-btn flex items-center justify-center gap-2 bg-white px-3 py-2.5 text-xs font-black text-[#111111] hover:bg-[#FFE135]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  下載 PNG 梗圖
                </button>

                <button
                  type="button"
                  onClick={() => onCopyLink(meme)}
                  className="comic-btn flex items-center justify-center gap-2 bg-white px-3 py-2.5 text-xs font-black text-[#111111] hover:bg-[#FFE135]"
                >
                  {isLinkCopied ? (
                    <>
                      <Check className="h-4 w-4 text-[#128a43]" aria-hidden="true" />
                      連結已複製
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4" aria-hidden="true" />
                      分享梗百科連結
                    </>
                  )}
                </button>
              </div>

              {/* Community freshness vote widget */}
              <section
                className="comic-box bg-white p-4"
                aria-label="梗熱度投票"
              >
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
                    台灣鄉民實測：這梗還扛得住嗎？
                  </span>
                  <span className="font-comic-display text-sm text-[#FF2E4C]">
                    {funnyPercent}% STILL HOT
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-2.5 flex h-4 w-full overflow-hidden border-2 border-[#111111] bg-[#FFF8E7]">
                  <div
                    className="h-full bg-[#FF2E4C] transition-all duration-300"
                    style={{ width: `${funnyPercent}%` }}
                  />
                  <div
                    className="h-full bg-[#00C2FF] transition-all duration-300"
                    style={{ width: `${100 - funnyPercent}%` }}
                  />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={Boolean(userVote)}
                    onClick={() => onVote(meme, "stillFunny")}
                    className={`comic-btn flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-black disabled:cursor-not-allowed disabled:opacity-75 ${
                      userVote === "stillFunny"
                        ? "bg-[#FF2E4C] text-white"
                        : "bg-[#FFE135] text-[#111111]"
                    }`}
                  >
                    <Flame className="h-4 w-4" aria-hidden="true" />
                    還是超有梗 ({meme.votes.stillFunny})
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(userVote)}
                    onClick={() => onVote(meme, "outdated")}
                    className={`comic-btn flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-black disabled:cursor-not-allowed disabled:opacity-75 ${
                      userVote === "outdated"
                        ? "bg-[#111111] text-[#00C2FF]"
                        : "bg-white text-[#111111]"
                    }`}
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    微過氣但經典 ({meme.votes.outdated})
                  </button>
                </div>
                {userVote && (
                  <p className="mt-2 text-center text-xs font-bold text-[#128a43]">
                    感謝鑑定！你的投票紀錄已保存在此瀏覽器中。
                  </p>
                )}
              </section>
            </div>

            {/* Right page: Plain-language Taiwanese Encyclopedia */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              {/* 1. One-liner yellow narration box */}
              <div className="comic-narration p-4">
                <p className="text-xs font-black uppercase tracking-wider text-[#FF2E4C]">
                  ⚡ 一句話秒懂
                </p>
                <p className="mt-1 text-lg font-black leading-snug text-[#111111]">
                  {meme.oneLiner}
                </p>
              </div>

              {/* 2. Full explanation */}
              <section className="comic-box bg-white p-4">
                <h2 className="inline-block border-2 border-[#111111] bg-[#00C2FF] px-2.5 py-0.5 text-sm font-black text-[#111111]">
                  白話梗百科
                </h2>
                <p className="mt-3 text-sm font-medium leading-7 text-[#1a1a1a] sm:text-base">
                  {meme.explanation}
                </p>
                <div className="mt-4 border-t-2 border-dashed border-[#111111]/30 pt-3">
                  <p className="text-xs font-black text-[#FF2E4C]">出處考據</p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-[#333333]">
                    {meme.origin}
                  </p>
                </div>
              </section>

              {/* 3. Comic speech bubble example dialogue */}
              <section className="comic-box halftone-cyan p-4">
                <h2 className="flex items-center gap-1.5 text-sm font-black text-[#111111]">
                  <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
                  漫畫小劇場：台灣人這樣用最道地
                </h2>
                <div className="mt-3 flex flex-col gap-5 pb-2">
                  <div className="max-w-[88%] self-start bg-white px-4 py-3 text-sm font-bold text-[#111111] speech-bubble-left">
                    <span className="mb-1 block text-[11px] font-black text-[#FF2E4C]">
                      路人甲 / 同事 / 朋友：
                    </span>
                    「{meme.exampleDialogue.speakerA}」
                  </div>
                  <div className="max-w-[88%] self-end bg-[#FFE135] px-4 py-3 text-sm font-black text-[#111111] speech-bubble-right">
                    <span className="mb-1 block text-[11px] font-black text-[#111111]/70">
                      你（神回支援）：
                    </span>
                    「{meme.exampleDialogue.speakerB}」
                  </div>
                </div>
              </section>

              {/* 4. Everyday Taiwan scenarios */}
              <section className="comic-box bg-white p-4">
                <h2 className="inline-block border-2 border-[#111111] bg-[#FF2E4C] px-2.5 py-0.5 text-sm font-black text-white">
                  台灣日常適用情境
                </h2>
                <ul className="mt-3 space-y-2">
                  {meme.usageScenarios.map((scenario, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm font-medium leading-relaxed text-[#1a1a1a]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border-2 border-[#111111] bg-[#FFE135] font-comic-display text-xs text-[#111111]">
                        {idx + 1}
                      </span>
                      <span>{scenario}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 5. Tags & Related Memes */}
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black text-[#111111]">搜尋標籤：</span>
                  {meme.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        onTagClick(tag);
                        onClose();
                      }}
                      className="cursor-pointer border-2 border-[#111111] bg-white px-2.5 py-0.5 text-xs font-bold text-[#111111] hover:bg-[#FFE135]"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                {relatedMemes.length > 0 && (
                  <div className="comic-box bg-white p-3.5">
                    <p className="text-xs font-black text-[#111111]">
                      延伸閱讀 • 同場加映衍生梗
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {relatedMemes.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => onSelectRelated(rel)}
                          className="comic-btn flex items-center gap-3 bg-[#FFF8E7] p-2 text-left hover:bg-[#FFE135]"
                        >
                          <img
                            src={rel.imageUrl}
                            alt={rel.title}
                            width={56}
                            height={56}
                            loading="lazy"
                            className="h-14 w-14 shrink-0 border-2 border-[#111111] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-black text-[#111111]">
                              {rel.title}
                            </p>
                            <p className="truncate text-xs font-bold text-[#444444]">
                              {rel.caption}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {meme.authorCredit && (
                  <p className="text-right text-xs font-bold text-[#555555]">
                    收錄來源：{meme.authorCredit}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
