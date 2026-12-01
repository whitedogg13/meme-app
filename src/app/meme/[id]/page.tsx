import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MemeStandalonePage } from "@/components/MemeStandalonePage";
import { getAllMemes, getMemeById } from "@/data/memes";
import type { MemeEntry } from "@/types/meme";

export function generateStaticParams() {
  return getAllMemes().map((meme) => ({ id: meme.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const meme = getMemeById(id);
  if (!meme) return {};

  return {
    title: `${meme.title}（${meme.caption}）`,
    description: `${meme.oneLiner} — ${meme.origin}`,
    openGraph: {
      title: `${meme.title}｜梗王大百科 MEME POW!`,
      description: meme.oneLiner,
      type: "article",
      locale: "zh_TW",
      images: [
        {
          url: meme.imageUrl,
          width: 900,
          height: 900,
          alt: `${meme.title} — ${meme.caption}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${meme.title}｜梗王大百科 MEME POW!`,
      description: meme.oneLiner,
      images: [meme.imageUrl],
    },
  };
}

export default async function MemePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const meme = getMemeById(id);
  if (!meme) notFound();

  const all = getAllMemes();
  const relatedMemes = meme.relatedIds
    .map((relId) => all.find((item) => item.id === relId))
    .filter((item): item is MemeEntry => Boolean(item));

  return <MemeStandalonePage meme={meme} relatedMemes={relatedMemes} />;
}
