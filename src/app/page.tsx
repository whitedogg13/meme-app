import { MemeEncyclopediaApp } from "@/components/MemeEncyclopediaApp";
import { getAllMemes } from "@/data/memes";

export default function HomePage() {
  const memes = getAllMemes();
  return <MemeEncyclopediaApp initialMemes={memes} />;
}
