# 梗王大百科 MEME POW!｜台灣迷因圖庫 × 白話梗百科

專為台灣讀者打造的美式漫畫風迷因圖庫與白話梗百科 Web App：搜台詞、找支援圖、三句話看懂出處與用法，支援一鍵複製含字梗圖 PNG 貼去 LINE／Threads（脆）／Discord，採全站靜態策展（SSG）架構，可直接零設定部署至 Vercel。

## 主要功能

- **美式漫畫風介面**：網點（Ben-Day Halftone）、粗黑墨線、高對比漫畫黃／英雄紅／爆裂藍、狀聲詞貼紙與跨頁漫畫詳情。
- **台灣語境搜尋與分類**：支援搜尋台詞、標題、情緒、出處與情境，內建「台灣熱搜關鍵字快選」與六大主題分類（社畜日常、PTT 老梗、脆上熱梗、迷因貓狗、諧音與反諷、聊天支援）。
- **白話梗百科跨頁詳情與專屬分享頁**：每篇迷因皆自動靜態產生 `/meme/[id]` 頁面與 OpenGraph 標籤，貼到 LINE／Threads／Discord 可顯示專屬插畫與一句話梗解說。
- **一鍵複製含字梗圖**：使用 Canvas 將插畫、粗黑框與繁體中文台詞合成高畫質 PNG，一鍵複製進剪貼簿或下載 PNG。

## 開發者如何新增新迷因

1. 將新迷因圖片放到 `public/memes/`（建議 900×900 方形 JPG 或 WebP）。
2. 在 [`src/data/memes.ts`](src/data/memes.ts) 的 `MEMES` 陣列新增一筆資料。
3. 執行 `git push` 推送至 GitHub，Vercel 會自動重新建置並上線新迷因與專屬 `/meme/[id]` 分享頁。

## 本地啟動方式

```bash
npm install
npm run dev
```

啟動後於瀏覽器開啟：`http://localhost:3000`
