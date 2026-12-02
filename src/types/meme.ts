export type MemeCategory =
  | "社畜日常"
  | "PTT 老梗"
  | "脆上熱梗"
  | "迷因貓狗"
  | "諧音與反諷"
  | "聊天支援"
  | "世界經典梗";

export type MemeEra = "經典永流傳" | "近年爆紅" | "熱騰騰新梗";

export type ComicAccent = "yellow" | "red" | "cyan" | "magenta";

export interface MemeEntry {
  id: string;
  issueNumber: string;
  title: string;
  originalName?: string;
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
  "世界經典梗",
];

export const MEME_ERAS: MemeEra[] = [
  "經典永流傳",
  "近年爆紅",
  "熱騰騰新梗",
];

export const QUICK_MOOD_TAGS = [
  "我就爛",
  "蛤",
  "This is fine",
  "週一上班",
  "留友看",
  "已讀亂回",
  "躺平",
  "拒絕神器",
  "強顏歡笑",
] as const;
