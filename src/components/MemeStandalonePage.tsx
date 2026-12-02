"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Download,
  Flame,
  Link2,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import { copyMemeImageToClipboard, downloadMemePng } from "@/lib/meme-canvas";
import type { ComicAccent, MemeEntry } from "@/types/meme";

interface MemeStandalonePageProps {
  meme: MemeEntry;
  relatedMemes: MemeEntry[];
}

const CAPTION_BG: Record<ComicAccent, string> = {
  yellow: "bg-[#FFE135] text-[#111111]",
  red: "bg-[#FF2E4C] text-white",
  cyan: "bg-[#00C2FF] text-[#111111]",
  magenta: "bg-[#FF4DC4] text-white",
};

const VOTES_STORAGE_KEY = "tw-meme-votes-v1";
const COPIES_STORAGE_KEY = "tw-meme-copies-v1";

export function MemeStandalonePage({
  meme,
  relatedMemes,
}: MemeStandalonePageProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [userVote, setUserVote] = useState<"stillFunny" | "outdated" | null>(null);
  const [extraCopies, setExtraCopies] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedVotes = JSON.parse(
        window.localStorage.getItem(VOTES_STORAGE_KEY) || "{}"
      );
      if (savedVotes[meme.id]) setUserVote(savedVotes[meme.id]);
      const savedCopies = JSON.parse(
        window.localStorage.getItem(COPIES_STORAGE_KEY) || "{}"
      );
      if (savedCopies[meme.id]) setExtraCopies(Number(savedCopies[meme.id]) || 0);
    } catch {
      // Ignore storage errors
    }
  }, [meme.id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const funnyVotes = meme.votes.stillFunny + (userVote === "stillFunny" ? 1 : 0);
  const outdatedVotes = meme.votes.outdated + (userVote === "outdated" ? 1 : 0);
  const totalVotes = funnyVotes + outdatedVotes;
  const funnyPercent =
    totalVotes > 0 ? Math.round((funnyVotes / totalVotes) * 100) : 100;

  const handleCopyImage = useCallback(async () => {
    const mode = await copyMemeImageToClipboard(meme);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2200);

    setExtraCopies((prev) => {
      const nextVal = prev + 1;
      try {
        const saved = JSON.parse(
          window.localStorage.getItem(COPIES_STORAGE_KEY) || "{}"
        );
        saved[meme.id] = nextVal;
        window.localStorage.setItem(COPIES_STORAGE_KEY, JSON.stringify(saved));
      } catch {
        // Ignore
      }
      return nextVal;
    });

    setToast(
      mode === "image"
        ? `💥 已複製「${meme.title}」含字梗圖！直接貼去 LINE／脆 支援`
        : `📋 已複製「${meme.title}」台詞與梗說明！`
    );
  }, [meme]);

  const handleDownload = useCallback(async () => {
    await downloadMemePng(meme);
    setToast(`⬇️ 已下載「${meme.title}」美式漫畫梗圖 PNG！`);
  }, [meme]);

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsLinkCopied(true);
      setTimeout(() => setIsLinkCopied(false), 2000);
      setToast(`🔗 已複製「${meme.title}」專屬分享連結！`);
    } catch {
      setToast("無法存取剪貼簿，請直接複製網址列");
    }
  }, [meme.title]);

  const handleVote = useCallback(
    (voteType: "stillFunny" | "outdated") => {
      if (userVote) return;
      setUserVote(voteType);
      try {
        const saved = JSON.parse(
          window.localStorage.getItem(VOTES_STORAGE_KEY) || "{}"
        );
        saved[meme.id] = voteType;
        window.localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(saved));
      } catch {
        // Ignore
      }
      setToast(
        voteType === "stillFunny"
          ? `🔥 已投給「${meme.title}」超有梗！`
          : `🕰️ 已標記「${meme.title}」微過氣但經典！`
      );
    },
    [meme.id, meme.title, userVote]
  );

  return (
    <div className="min-h-dvh pb-14">
      <header className="border-b-4 border-[#111111] halftone-yellow px-4 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Link
            href="/"
            className="comic-btn inline-flex items-center gap-2 bg-white px-4 py-2 text-sm font-black text-[#111111]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            回梗王大百科首頁
          </Link>
          <span className="border-3 border-[#111111] bg-[#111111] px-3 py-1 font-comic-display text-lg tracking-wider text-[#FFE135]">
            ISSUE {meme.issueNumber}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="comic-box-lg overflow-hidden bg-[#FFF8E7]">
          <div className="flex flex-wrap items-center gap-3 border-b-4 border-[#111111] bg-white px-5 py-4">
            <h1 className="text-3xl font-black text-[#111111] sm:text-4xl">
              {meme.title}
            </h1>
            {meme.originalName && (
              <span className="border-2 border-[#111111] bg-[#00C2FF] px-2.5 py-0.5 font-comic-display text-base tracking-wider text-[#111111]">
                {meme.originalName}
              </span>
            )}
            <span className="border-2 border-[#111111] bg-[#FFE135] px-2.5 py-0.5 text-xs font-black">
              {meme.category}
            </span>
            <span className="border-2 border-[#111111] bg-[#111111] px-2.5 py-0.5 text-xs font-black text-[#FFE135]">
              {meme.era}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12">
            {/* Left column */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              <div className="comic-box overflow-hidden bg-white">
                <div className="relative aspect-square w-full bg-[#111111]">
                  <img
                    src={meme.imageUrl}
                    alt={`${meme.title} — ${meme.caption}`}
                    width={900}
                    height={900}
                    fetchPriority="high"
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

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleCopyImage}
                  className={`comic-btn flex items-center justify-center gap-2 px-4 py-3 text-sm font-black sm:col-span-2 ${
                    isCopied
                      ? "bg-[#22D36B] text-[#111111]"
                      : "bg-[#00C2FF] text-[#111111]"
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="h-5 w-5 stroke-[3]" aria-hidden="true" />
                      已複製含字梗圖！直接貼去 LINE／脆
                    </>
                  ) : (
                    <>
                      <Copy className="h-5 w-5" aria-hidden="true" />
                      一鍵複製含字梗圖（支援 {meme.copies + extraCopies} 次）
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="comic-btn flex items-center justify-center gap-2 bg-white px-3 py-2.5 text-xs font-black text-[#111111] hover:bg-[#FFE135]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  下載 PNG 梗圖
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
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
                      複製分享連結
                    </>
                  )}
                </button>
              </div>

              <section className="comic-box bg-white p-4" aria-label="梗熱度投票">
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
                    台灣鄉民實測：這梗還扛得住嗎？
                  </span>
                  <span className="font-comic-display text-sm text-[#FF2E4C]">
                    {funnyPercent}% STILL HOT
                  </span>
                </div>
                <div className="mt-2.5 flex h-4 w-full overflow-hidden border-2 border-[#111111] bg-[#FFF8E7]">
                  <div
                    className="h-full bg-[#FF2E4C]"
                    style={{ width: `${funnyPercent}%` }}
                  />
                  <div
                    className="h-full bg-[#00C2FF]"
                    style={{ width: `${100 - funnyPercent}%` }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={Boolean(userVote)}
                    onClick={() => handleVote("stillFunny")}
                    className={`comic-btn flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-black disabled:cursor-not-allowed disabled:opacity-75 ${
                      userVote === "stillFunny"
                        ? "bg-[#FF2E4C] text-white"
                        : "bg-[#FFE135] text-[#111111]"
                    }`}
                  >
                    <Flame className="h-4 w-4" aria-hidden="true" />
                    還是超有梗 ({funnyVotes})
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(userVote)}
                    onClick={() => handleVote("outdated")}
                    className={`comic-btn flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-black disabled:cursor-not-allowed disabled:opacity-75 ${
                      userVote === "outdated"
                        ? "bg-[#111111] text-[#00C2FF]"
                        : "bg-white text-[#111111]"
                    }`}
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    微過氣但經典 ({outdatedVotes})
                  </button>
                </div>
              </section>
            </div>

            {/* Right column */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="comic-narration p-4">
                <p className="text-xs font-black uppercase tracking-wider text-[#FF2E4C]">
                  ⚡ 一句話秒懂
                </p>
                <p className="mt-1 text-lg font-black leading-snug text-[#111111]">
                  {meme.oneLiner}
                </p>
              </div>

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

              {relatedMemes.length > 0 && (
                <section className="comic-box bg-white p-4">
                  <h2 className="text-xs font-black text-[#111111]">
                    延伸閱讀 • 同場加映衍生梗
                  </h2>
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {relatedMemes.map((rel) => (
                      <Link
                        key={rel.id}
                        href={`/meme/${rel.id}`}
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
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-5 left-4 z-50 mx-auto max-w-md border-4 border-[#111111] bg-[#FFE135] px-4 py-3 text-center text-sm font-black text-[#111111] shadow-[6px_6px_0_#111111] sm:left-auto sm:mx-0"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
