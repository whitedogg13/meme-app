"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownWideNarrow,
  Flame,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { ComicHeader } from "@/components/ComicHeader";
import { MemeCard } from "@/components/MemeCard";
import { MemeDetailDialog } from "@/components/MemeDetailDialog";
import { copyMemeImageToClipboard, downloadMemePng } from "@/lib/meme-canvas";
import {
  MEME_CATEGORIES,
  MEME_ERAS,
  QUICK_MOOD_TAGS,
  type MemeCategory,
  type MemeEntry,
  type MemeEra,
} from "@/types/meme";

interface MemeEncyclopediaAppProps {
  initialMemes: MemeEntry[];
}

type SortOption = "hot" | "newest" | "funny";

const VOTES_STORAGE_KEY = "tw-meme-votes-v1";
const COPIES_STORAGE_KEY = "tw-meme-copies-v1";

export function MemeEncyclopediaApp({
  initialMemes,
}: MemeEncyclopediaAppProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<MemeCategory | "全部">("全部");
  const [selectedEra, setSelectedEra] = useState<MemeEra | "全部">("全部");
  const [sortBy, setSortBy] = useState<SortOption>("hot");

  const [activeMemeId, setActiveMemeId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [linkCopiedId, setLinkCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [votesMap, setVotesMap] = useState<Record<string, "stillFunny" | "outdated">>({});
  const [localCopyCounts, setLocalCopyCounts] = useState<Record<string, number>>({});

  // Restore local vote & copy records and check ?meme= query on mount
  useEffect(() => {
    try {
      const savedVotes = window.localStorage.getItem(VOTES_STORAGE_KEY);
      if (savedVotes) setVotesMap(JSON.parse(savedVotes));
      const savedCopies = window.localStorage.getItem(COPIES_STORAGE_KEY);
      if (savedCopies) setLocalCopyCounts(JSON.parse(savedCopies));
    } catch {
      // Ignore storage errors in restricted environments
    }

    const params = new URLSearchParams(window.location.search);
    const memeParam = params.get("meme");
    if (memeParam && initialMemes.some((m) => m.id === memeParam)) {
      setActiveMemeId(memeParam);
    }
  }, [initialMemes]);

  // Merge static curated base metrics with this browser's local interactions
  const memes = useMemo(
    () =>
      initialMemes.map((m) => {
        const userVote = votesMap[m.id];
        const extraCopies = localCopyCounts[m.id] ?? 0;
        return {
          ...m,
          copies: m.copies + extraCopies,
          votes: {
            stillFunny: m.votes.stillFunny + (userVote === "stillFunny" ? 1 : 0),
            outdated: m.votes.outdated + (userVote === "outdated" ? 1 : 0),
          },
        };
      }),
    [initialMemes, votesMap, localCopyCounts]
  );

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const activeMeme = useMemo(
    () => memes.find((m) => m.id === activeMemeId) ?? null,
    [memes, activeMemeId]
  );

  const filteredMemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = memes.filter((m) => {
      if (selectedCategory !== "全部" && m.category !== selectedCategory) {
        return false;
      }
      if (selectedEra !== "全部" && m.era !== selectedEra) {
        return false;
      }
      if (q) {
        const haystack = [
          m.title,
          m.originalName ?? "",
          m.caption,
          m.subtitle ?? "",
          m.oneLiner,
          m.explanation,
          m.origin,
          m.category,
          m.sfxBadge,
          ...m.tags,
          ...m.usageScenarios,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === "funny") {
        return b.votes.stillFunny - a.votes.stillFunny;
      }
      return (
        b.copies +
        b.votes.stillFunny * 2 -
        (a.copies + a.votes.stillFunny * 2)
      );
    });
  }, [memes, searchQuery, selectedCategory, selectedEra, sortBy]);

  const openMeme = useCallback((meme: MemeEntry) => {
    setActiveMemeId(meme.id);
    const url = new URL(window.location.href);
    url.searchParams.set("meme", meme.id);
    window.history.replaceState({}, "", url.toString());
  }, []);

  const closeMeme = useCallback(() => {
    setActiveMemeId(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("meme");
    window.history.replaceState({}, "", url.toString());
  }, []);

  const handleRandomMeme = useCallback(() => {
    const pool = filteredMemes.length > 0 ? filteredMemes : memes;
    if (pool.length === 0) return;
    const candidate = pool[Math.floor(Math.random() * pool.length)];
    openMeme(candidate);
  }, [filteredMemes, memes, openMeme]);

  const handleCopyMeme = useCallback(
    async (meme: MemeEntry) => {
      const mode = await copyMemeImageToClipboard(meme);
      setCopiedId(meme.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === meme.id ? null : prev));
      }, 2200);

      setLocalCopyCounts((prev) => {
        const next = { ...prev, [meme.id]: (prev[meme.id] ?? 0) + 1 };
        try {
          window.localStorage.setItem(COPIES_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });

      showToast(
        mode === "image"
          ? `💥 已複製「${meme.title}」含字梗圖！直接貼去 LINE／脆 支援`
          : `📋 已複製「${meme.title}」台詞與梗說明！`
      );
    },
    [showToast]
  );

  const handleDownloadMeme = useCallback(
    async (meme: MemeEntry) => {
      try {
        await downloadMemePng(meme);
        showToast(`⬇️ 已下載「${meme.title}」美式漫畫梗圖 PNG！`);
      } catch {
        showToast("下載圖片失敗，請稍後再試");
      }
    },
    [showToast]
  );

  const handleCopyLink = useCallback(
    async (meme: MemeEntry) => {
      const shareUrl = `${window.location.origin}/meme/${meme.id}`;
      try {
        await navigator.clipboard.writeText(shareUrl);
        setLinkCopiedId(meme.id);
        setTimeout(() => {
          setLinkCopiedId((prev) => (prev === meme.id ? null : prev));
        }, 2000);
        showToast(`🔗 已複製「${meme.title}」專屬分享連結！貼到 LINE／脆 會顯示梗圖預覽`);
      } catch {
        showToast("無法存取剪貼簿，請直接複製網址列");
      }
    },
    [showToast]
  );

  const handleVote = useCallback(
    (meme: MemeEntry, voteType: "stillFunny" | "outdated") => {
      if (votesMap[meme.id]) return;

      const nextVotes = { ...votesMap, [meme.id]: voteType };
      setVotesMap(nextVotes);
      try {
        window.localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(nextVotes));
      } catch {
        // Ignore
      }

      showToast(
        voteType === "stillFunny"
          ? `🔥 已投給「${meme.title}」超有梗！`
          : `🕰️ 已標記「${meme.title}」微過氣但經典！`
      );
    },
    [votesMap, showToast]
  );

  const handleTagClick = useCallback((tag: string) => {
    setSearchQuery(tag);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("全部");
    setSelectedEra("全部");
    setSortBy("hot");
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <ComicHeader totalCount={memes.length} onRandomMeme={handleRandomMeme} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Search & Taiwanese Filter Command Panel */}
        <section
          aria-label="搜尋與篩選台灣迷因"
          className="comic-box-lg mb-8 bg-white p-4 sm:p-5"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            {/* Search box */}
            <div className="relative flex-1">
              <label htmlFor="meme-search-input" className="sr-only">
                搜尋迷因台詞、標題、情緒或出處
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#111111]"
                aria-hidden="true"
              />
              <input
                id="meme-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜台詞、情緒或情境：例如「我就爛」、「蛤」、「週一」、「已讀亂回」..."
                className="comic-field-input w-full py-3 pr-10 pl-11 text-sm font-bold text-[#111111] placeholder:font-medium placeholder:text-[#666666] sm:text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="清除搜尋關鍵字"
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border-2 border-[#111111] bg-[#FFE135] p-0.5 text-[#111111]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Era & Sort selects */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="era-filter"
                  className="text-xs font-black text-[#111111]"
                >
                  年代
                </label>
                <select
                  id="era-filter"
                  value={selectedEra}
                  onChange={(e) =>
                    setSelectedEra(e.target.value as MemeEra | "全部")
                  }
                  className="comic-field-input cursor-pointer px-3 py-2 text-xs font-black sm:text-sm"
                >
                  <option value="全部">全部年代</option>
                  {MEME_ERAS.map((era) => (
                    <option key={era} value={era}>
                      {era}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <ArrowDownWideNarrow
                  className="h-4 w-4 text-[#111111]"
                  aria-hidden="true"
                />
                <label htmlFor="sort-select" className="sr-only">
                  排序方式
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="comic-field-input cursor-pointer px-3 py-2 text-xs font-black sm:text-sm"
                >
                  <option value="hot">最熱門支援</option>
                  <option value="funny">鄉民最愛笑</option>
                  <option value="newest">最新收錄</option>
                </select>
              </div>
            </div>
          </div>

          {/* Hot Taiwanese quick mood chips */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-[#111111]/25 pt-3.5">
            <span className="inline-flex items-center gap-1 text-xs font-black text-[#FF2E4C]">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              台灣熱搜關鍵字：
            </span>
            {QUICK_MOOD_TAGS.map((tag) => {
              const active = searchQuery.trim() === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(active ? "" : tag)}
                  className={`cursor-pointer border-2 border-[#111111] px-2.5 py-0.5 text-xs font-black transition-colors ${
                    active
                      ? "bg-[#FF2E4C] text-white shadow-[2px_2px_0_#111111]"
                      : "bg-[#FFF8E7] text-[#111111] hover:bg-[#FFE135]"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          {/* Category filter tabs */}
          <div
            className="mt-4 flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="台灣迷因分類"
          >
            {(["全部", ...MEME_CATEGORIES] as const).map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`comic-btn px-3.5 py-1.5 text-xs font-black sm:text-sm ${
                    isSelected
                      ? "bg-[#111111] text-[#FFE135]"
                      : "bg-white text-[#111111] hover:bg-[#FFE135]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Results status strip */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-2 border-3 border-[#111111] bg-[#FFE135] px-3 py-1 text-sm font-black shadow-[3px_3px_0_#111111]">
            <Sparkles className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
            目前顯示{" "}
            <span className="font-comic-display text-lg">
              {filteredMemes.length}
            </span>{" "}
            篇台灣迷因梗百科
          </p>

          {(searchQuery || selectedCategory !== "全部" || selectedEra !== "全部") && (
            <button
              type="button"
              onClick={resetFilters}
              className="comic-btn inline-flex items-center gap-1.5 bg-white px-3 py-1 text-xs font-black text-[#111111]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              重設篩選
            </button>
          )}
        </div>

        {/* Comic Panel Meme Grid */}
        {filteredMemes.length > 0 ? (
          <section
            aria-label="台灣迷因圖庫清單"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredMemes.map((meme, idx) => (
              <MemeCard
                key={meme.id}
                meme={meme}
                index={idx}
                isCopied={copiedId === meme.id}
                onSelect={openMeme}
                onCopy={handleCopyMeme}
                onTagClick={handleTagClick}
              />
            ))}
          </section>
        ) : (
          <section className="comic-box-lg halftone-cyan flex flex-col items-center justify-center px-6 py-14 text-center">
            <span className="border-3 border-[#111111] bg-[#FFE135] px-4 py-1 font-comic-display text-3xl text-[#111111] shadow-[4px_4px_0_#111111]">
              蛤?! NOT FOUND!
            </span>
            <h2 className="mt-4 text-2xl font-black text-[#111111]">
              翻遍整個編輯部都沒找到這個梗
            </h2>
            <p className="mt-2 max-w-md border-2 border-[#111111] bg-white px-4 py-2 text-sm font-bold text-[#222222]">
              換個台詞關鍵字試試，或先逛逛全部台灣迷因收藏吧！
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="comic-btn bg-white px-5 py-2.5 text-sm font-black text-[#111111]"
              >
                看全部迷因
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t-4 border-[#111111] bg-[#111111] px-4 py-6 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-black text-[#FFE135]">
              梗王大百科 MEME POW! — 台灣迷因圖庫 × 白話梗百科
            </p>
            <p className="mt-1 text-xs font-medium text-white/75">
              由編輯部定期策展更新，專注記錄台灣網路文化脈絡與日常梗圖用法，純屬文化整理與交流用途。
            </p>
          </div>
          <span className="border-2 border-[#FFE135] px-3 py-1 font-comic-display text-sm tracking-widest text-[#FFE135]">
            MADE FOR TAIWAN READERS
          </span>
        </div>
      </footer>

      {/* Native <dialog> Encyclopedia Spread */}
      <MemeDetailDialog
        meme={activeMeme}
        allMemes={memes}
        isCopied={Boolean(activeMeme && copiedId === activeMeme.id)}
        isLinkCopied={Boolean(activeMeme && linkCopiedId === activeMeme.id)}
        userVote={activeMeme ? votesMap[activeMeme.id] ?? null : null}
        onClose={closeMeme}
        onCopyImage={handleCopyMeme}
        onDownloadImage={handleDownloadMeme}
        onCopyLink={handleCopyLink}
        onVote={handleVote}
        onSelectRelated={openMeme}
        onTagClick={handleTagClick}
      />

      {/* Comic Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-5 left-4 z-50 mx-auto max-w-md border-4 border-[#111111] bg-[#FFE135] px-4 py-3 text-center text-sm font-black text-[#111111] shadow-[6px_6px_0_#111111] sm:left-auto sm:mx-0"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
