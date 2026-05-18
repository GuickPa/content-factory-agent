import sharp from 'sharp';
import { createCanvas } from 'canvas';
import path from 'path';
import { randomId, resolveFormat } from '../utils.js';

export async function generateImage({ text, template, format, assets }) {
  const { width, height } = resolveFormat(format);
  const outputPath = path.resolve('output', `${randomId()}.png`);

  // Create text overlay with canvas
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background color or transparent (will composite over background image)
  ctx.fillStyle = template?.bgColor || '#1a1a2e';
  ctx.fillRect(0, 0, width, height);

  // Text
  const fontSize = template?.fontSize || Math.floor(height / 12);
  ctx.font = `bold ${fontSize}px ${template?.font || 'sans-serif'}`;
  ctx.fillStyle = template?.textColor || '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Word wrap
  const words = text.split(' ');
  const maxWidth = width * 0.8;
  const lines = [];
  let currentLine = '';
  for (const word of words) {
    const test = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = test;
    }
  }
  lines.push(currentLine);

  const lineHeight = fontSize * 1.3;
  const startY = height / 2 - (lines.length * lineHeight) / 2;
  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, startY + i * lineHeight);
  });

  const textBuffer = canvas.toBuffer('image/png');

  // Composite: background image (if provided) + text overlay
  let pipeline = sharp(textBuffer);
  if (assets?.background) {
    const bg = await sharp(path.resolve(assets.background)).resize(width, height).toBuffer();
    pipeline = sharp(bg).composite([{ input: textBuffer }]);
  }

  await pipeline.png().toFile(outputPath);
  return outputPath;
}
