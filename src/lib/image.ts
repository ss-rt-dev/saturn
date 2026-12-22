/** Resize & compress an image file to a small JPEG data URL (client-side). */
export function fileToDataUrl(
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality = 0.75
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Bitte eine Bilddatei wählen"));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("Bild darf max. 8MB groß sein"));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Datei konnte nicht gelesen werden"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Ungültiges Bild"));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas nicht unterstützt"));
          return;
        }
        // white background so transparent PNGs look fine as JPEG
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Aim for small payload so Vercel body limit is fine
        let q = quality;
        let dataUrl = canvas.toDataURL("image/jpeg", q);
        // ~120KB characters ≈ safe for API
        while (dataUrl.length > 160_000 && q > 0.35) {
          q -= 0.1;
          dataUrl = canvas.toDataURL("image/jpeg", q);
        }
        // last resort: shrink canvas
        if (dataUrl.length > 160_000) {
          const scale = 0.6;
          const c2 = document.createElement("canvas");
          c2.width = Math.max(1, Math.round(width * scale));
          c2.height = Math.max(1, Math.round(height * scale));
          const ctx2 = c2.getContext("2d")!;
          ctx2.fillStyle = "#000";
          ctx2.fillRect(0, 0, c2.width, c2.height);
          ctx2.drawImage(canvas, 0, 0, c2.width, c2.height);
          dataUrl = c2.toDataURL("image/jpeg", 0.55);
        }
        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
