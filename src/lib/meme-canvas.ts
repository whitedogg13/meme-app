import type { MemeEntry } from "@/types/meme";

const ACCENT_HEX: Record<MemeEntry["accentColor"], string> = {
  yellow: "#FFE135",
  red: "#FF2E4C",
  cyan: "#00C2FF",
  magenta: "#FF4DC4",
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Renders the meme artwork + American comic book border + Traditional Chinese caption bar
 * onto an offscreen canvas and returns a PNG Blob ready for clipboard copy or download.
 */
export async function renderMemeCardPng(meme: MemeEntry): Promise<Blob> {
  const size = 900;
  const captionBarHeight = 148;
  const border = 22;
  const totalHeight = size + captionBarHeight;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = totalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("無法初始化畫布");

  // White paper background
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 0, size, totalHeight);

  // Inner image frame
  const img = await loadImage(meme.imageUrl);
  const frameSize = size - border * 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(border, border, frameSize, frameSize);
  ctx.clip();

  // Cover crop
  const scale = Math.max(frameSize / img.width, frameSize / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const drawX = border + (frameSize - drawW) / 2;
  const drawY = border + (frameSize - drawH) / 2;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();

  // Issue badge top-left
  ctx.fillStyle = "#FFE135";
  ctx.fillRect(border + 18, border + 18, 175, 48);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 6;
  ctx.strokeRect(border + 18, border + 18, 175, 48);
  ctx.fillStyle = "#111111";
  ctx.font = '900 24px "Noto Sans TC", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`梗王 ${meme.issueNumber}`, border + 18 + 87.5, border + 18 + 25);

  // Bottom comic caption strip
  const barY = size;
  ctx.fillStyle = ACCENT_HEX[meme.accentColor] || "#FFE135";
  ctx.fillRect(border, barY, frameSize, captionBarHeight - border);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 8;
  ctx.strokeRect(border, barY, frameSize, captionBarHeight - border);

  // Bold Taiwanese caption text
  const textColor =
    meme.accentColor === "red" || meme.accentColor === "magenta"
      ? "#FFFFFF"
      : "#111111";
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Auto-fit font size for long captions
  let fontSize = 54;
  while (fontSize > 28) {
    ctx.font = `900 ${fontSize}px "Noto Sans TC", "PingFang TC", sans-serif`;
    if (ctx.measureText(meme.caption).width <= frameSize - 56) break;
    fontSize -= 4;
  }

  // Thick comic outline on caption when white text
  if (textColor === "#FFFFFF") {
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 10;
    ctx.lineJoin = "round";
    ctx.strokeText(meme.caption, size / 2, barY + (captionBarHeight - border) / 2);
  }
  ctx.fillText(meme.caption, size / 2, barY + (captionBarHeight - border) / 2);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("無法產生圖片"));
    }, "image/png");
  });
}

export async function copyMemeImageToClipboard(meme: MemeEntry): Promise<"image" | "text"> {
  try {
    const blob = await renderMemeCardPng(meme);
    if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      return "image";
    }
  } catch {
    // Fallback to copying shareable text caption
  }

  const fallbackText = `【${meme.title}】${meme.caption}\n一句話看懂：${meme.oneLiner}`;
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(fallbackText);
  }
  return "text";
}

export async function downloadMemePng(meme: MemeEntry): Promise<void> {
  const blob = await renderMemeCardPng(meme);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${meme.title}-梗王大百科.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
