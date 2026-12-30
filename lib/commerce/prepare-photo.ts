import { hangShirt } from "./hanger";

// This runs in the owner's browser. Preserve the entire garment, including the hem and hanger.
export async function preparePhoto(file: File, hanger = false): Promise<string> {
  if (file.size > 20_000_000 || !["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Choose a JPEG, PNG or WebP photo under 20 MB.");
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("Unable to open this photo. Try a JPEG.");
  });
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1500;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Photo processing is unavailable in this browser.");
    const scale = Math.min(canvas.width / bitmap.width, canvas.height / bitmap.height);
    const width = bitmap.width * scale;
    const height = bitmap.height * scale;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    if (hanger) hangShirt(context, bitmap);
    else context.drawImage(bitmap, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    for (const quality of [.9, .82, .72, .62]) {
      const data = canvas.toDataURL("image/jpeg", quality);
      if (data.length <= 640_000) return data;
    }
    throw new Error("This image is too detailed. Photograph the garment against a plain wall.");
  } finally {
    bitmap.close();
  }
}
