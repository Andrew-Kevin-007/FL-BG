// Remove only pixels connected to the outside of a plain backdrop.
// Reject an ambiguous outline rather than trying to reconstruct garment details.
export function outline(pixels: Uint8ClampedArray, width: number, height: number) {
  const error = () => new Error("Use a plain, contrasting background with space on all sides, or choose Original photo.");
  const count = width * height;
  const visited = new Uint8Array(count);
  const queue = new Uint32Array(count);
  let head = 0, tail = 0;
  const [r, g, b, alpha] = pixels;
  function visit(pos: number) {
    if (visited[pos]) return;
    visited[pos] = 1;
    const i = pos * 4;
    const distance = Math.max(Math.abs(pixels[i] - r), Math.abs(pixels[i+1] - g), Math.abs(pixels[i+2] - b));
    if (pixels[i+3] > 8 && (distance > 35 || alpha <= 8)) return;
    pixels[i+3] = 0;
    queue[tail++] = pos;
  }
  visit(0);
  while (head < tail) {
    const i = queue[head++];
    if (i % width) visit(i - 1);
    if (i % width < width - 1) visit(i + 1);
    if (i >= width) visit(i - width);
    if (i + width < count) visit(i + width);
  }
  if (tail < count * .13 || tail > count * .92) throw error();
  let left = width, right = 0, top = height, bottom = 0, centre = 0, samples = 0;
  for (let i = 0; i < count; i++) {
    if (!pixels[i*4 + 3]) continue;
    const x = i % width, y = Math.floor(i/width);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = y;
    if (y < top + height * .045) {
      centre += x;
      samples++;
    }
  }
  if (left < 2 || top < 2 || right > width - 3 || bottom > height - 3 || !samples ||
      Math.abs(centre / samples - (left + right)/2) > width * .09 ||
      samples < count * .0015) throw error();
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

export function hangShirt(context: CanvasRenderingContext2D, bitmap: ImageBitmap) {
  const layer = document.createElement("canvas");
  const scale = Math.min(context.canvas.width / bitmap.width, context.canvas.height / bitmap.height);
  layer.width = Math.round(bitmap.width * scale);
  layer.height = Math.round(bitmap.height * scale);
  const source = layer.getContext("2d");
  if (!source || layer.width < 280 || layer.height < 280) throw new Error("Use a larger, front-facing photo.");
  source.drawImage(bitmap, 0, 0, layer.width, layer.height);
  const frame = source.getImageData(0, 0, layer.width, layer.height);
  const box = outline(frame.data, frame.width, frame.height);
  source.putImageData(frame, 0, 0);

  // Seat the garment over the wood. Never stretch the photographed fabric to fit.
  const fit = Math.min(1080 / box.width, 1240 / box.height);
  const width = box.width * fit, height = box.height * fit;
  const top = 180 + (1240 - height) * .3;
  context.save();
  // Draw hanger coordinates in a fixed 1200 × 1500 design space.
  const ratio = context.canvas.width / 1200;
  context.scale(ratio, ratio);
  context.translate(600, top);
  context.strokeStyle = "#77736b";
  context.lineWidth = 6;
  context.lineCap = "round";
  context.stroke(new Path2D("M-47 -102 C-48 -166 48 -169 48 -109 C48 -65 0 -76 0 -30"));
  context.fillStyle = "#b68855";
  context.fill(new Path2D("M-180 66 Q-26 -38 0 -38 Q26 -38 180 66 L180 88 Q0 12 -180 88 Z"));
  context.fillStyle = "#d9b581";
  context.fill(new Path2D("M-180 66 Q-26 -38 0 -38 Q26 -38 180 66 L180 79 Q0 1 -180 79 Z"));
  context.shadowColor = "rgba(40,32,20,.12)";
  context.shadowBlur = 18 * ratio;
  context.shadowOffsetY = 9 * ratio;
  context.drawImage(layer, box.left, box.top, box.width, box.height, -width/2, 0, width, height);
  context.restore();
}
