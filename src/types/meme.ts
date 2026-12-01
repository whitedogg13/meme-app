export type MemeCategory =
  | "社畜日常"
  | "PTT 老梗"
  | "脆上熱梗"
  | "迷因貓狗"
  | "諧音與反諷"
  | "聊天支援";

export type MemeEra = "經典永流傳" | "近年爆紅" | "熱騰騰新梗";

export type ComicAccent = "yellow" | "red" | "cyan" | "magenta";

export interface MemeEntry {
  id: string;
  issueNumber: string;
  title: string;
  caption: string;
  subtitle?: string;
  imageUrl: string;
  sfxBadge: string;
  accentColor: ComicAccent;
  category: MemeCategory;
  era: MemeEra;
  origin: string;
  oneLiner: string;
  explanation: string;
  usageScenarios: string[];
  exampleDialogue: {
    speakerA: string;
    speakerB: string;
  };
  tags: string[];
  relatedIds: string[];
  votes: {
    stillFunny: number;
    outdated: number;
  };
  copies: number;
  createdAt: string;
  authorCredit?: string;
}

export const MEME_CATEGORIES: MemeCategory[] = [
  "社畜日常",
  "PTT 老梗",
  "脆上熱梗",
  "迷因貓狗",
  "諧音與反諷",
  "聊天支援",
];

export const MEME_ERAS: MemeEra[] = [
  "經典永流傳",
  "近年爆紅",
  "熱騰騰新梗",
];

export const QUICK_MOOD_TAGS = [
  "我就爛",
  "蛤",
  "週一上班",
  "已讀亂回",
  "躺平",
  "崩潰",
  "笑死",
  "拒絕神器",
  "選擇困難",
] as const;
